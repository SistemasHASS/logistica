import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import * as XLSX from 'xlsx-js-style';
import FileSaver from 'file-saver';
import { DexieService } from '@/app/shared/dixiedb/dexie-db.service';
import { Usuario } from '@/app/shared/interfaces/Tables';
import { LogisticaService } from '../../services/logistica.service';
import { PrioridadRequerimientoService } from '@/app/shared/services/prioridad-requerimiento.service';
import moment from 'moment';
import { firstValueFrom, timeout } from 'rxjs';
import { MaestrasService } from '../../services/maestras.service';

/* --- filtro anterior: estados de atención logística (comentado) ---
const ESTADOS = ['PENDIENTE', 'APROBADO', 'EN_PROCESO', 'CON_OC', 'RECIBIDO', 'ATENDIDO', 'ANULADO'];
const EST_LBL: Record<string, string> = {
  PENDIENTE: 'Pendiente', APROBADO: 'Aprobado', EN_PROCESO: 'En Proceso',
  CON_OC: 'Con OC', RECIBIDO: 'Recibido', ATENDIDO: 'Atendido', ANULADO: 'Anulado'
};
const EST_CLS: Record<string, string> = {
  PENDIENTE: 'b-pend', APROBADO: 'b-ap', EN_PROCESO: 'b-ep',
  CON_OC: 'b-oc', RECIBIDO: 'b-rec', ATENDIDO: 'b-at', ANULADO: 'b-anul'
};
------------------------------------------------------------------ */
// "Estado" del reporte = etapa del flujo de aprobación del requerimiento
// (COMPRA: N1 jefatura -> N2 gerencia -> N3 administrativo).
const ESTADOS = ['PENDIENTE', 'APROBADO_JEFATURA', 'APROBADO_GERENCIA', 'APROBADO_ADMINISTRATIVO'];
const EST_LBL: Record<string, string> = {
  PENDIENTE: 'Pendiente', APROBADO_JEFATURA: 'Aprobado jefatura',
  APROBADO_GERENCIA: 'Aprobado gerencia', APROBADO_ADMINISTRATIVO: 'Aprobado administrativo',
  ANULADO: 'Anulado'
};
const EST_CLS: Record<string, string> = {
  PENDIENTE: 'b-pend', APROBADO_JEFATURA: 'b-apj',
  APROBADO_GERENCIA: 'b-apg', APROBADO_ADMINISTRATIVO: 'b-apa', ANULADO: 'b-anul'
};
const TIPOS = [{ v: 'TODOS', lbl: 'Todos' }, { v: 'Urgente', lbl: 'Urgente' }, { v: 'Regular', lbl: 'Regular' }];

const AMBITOS = [{ v: 'TODOS', lbl: 'Todos' }, { v: 'MIOS', lbl: 'Míos' }, { v: 'AREA', lbl: 'De mi área' }];

interface CeldaFecha { f: string; sub: string; cls: string; }

@Component({
  selector: 'app-reporte-mis-req-compra',
  imports: [CommonModule, FormsModule, TableModule],
  templateUrl: './reporte-mis-req-compra.component.html',
  styleUrl: './reporte-mis-req-compra.component.scss'
})
export class ReporteMisReqCompraComponent implements OnInit {

  readonly estados = ESTADOS;
  readonly estLbl = EST_LBL;
  readonly estCls = EST_CLS;
  readonly tipos = TIPOS;
  readonly ambitos = AMBITOS;

  // filtros (client-side)
  busqueda = '';
  filtroTipo = 'TODOS';
  filtroEstado = 'TODOS';
  filtroAmbito = 'TODOS';
  first = 0;         // primer registro de la página visible
  readonly estadoOpciones = [{ v: 'TODOS', lbl: 'Todos' }, ...ESTADOS.map(e => ({ v: e, lbl: EST_LBL[e] }))];

  // data
  data: any[] = [];
  dataFiltrada: any[] = [];   // se recalcula en aplicarFiltros()
  avisoSpring = false;        // el SP no pudo consultar SPRING
  expanded = new Set<string>();
  cargando = false;
  error = '';

  usuario: Usuario | null = null;
  private fundos = new Map<string, string>();   // código → nombre (para el Excel)
  exportando = false;

  constructor(
    private logisticaService: LogisticaService,
    private dexieService: DexieService,
    private prioridadService: PrioridadRequerimientoService,
    private maestrasService: MaestrasService
  ) {}

  async ngOnInit() {
    this.usuario = (await this.dexieService.obtenerPrimerUsuario()) ?? null;
    this.buscar();
  }

  buscar() {
    if (!this.usuario?.ruc) return;
    this.cargando = true;
    this.error = '';
    this.expanded.clear();
    const payload = [{
      ruc: this.usuario.ruc,
      desde: '',
      hasta: '',
      estado: 'TODOS',
      tipo: 'TODOS',
      dniusuario: this.usuario.documentoidentidad,
      idrol: this.usuario.idrol ?? '',
      busqueda: ''
    }];
    this.logisticaService.reporteMisReqCompra(payload).subscribe({
      next: (res: any) => {
        this.data = (Array.isArray(res) ? res : []).map(r => this.enriquecerFila(r));
        this.avisoSpring = this.data.some(r => !!r.sprError);
        this.aplicarFiltros();
        this.cargando = false;
      },
      error: () => {
        this.data = [];
        this.avisoSpring = false;
        this.aplicarFiltros();
        this.error = 'No se pudo cargar el reporte. Intente nuevamente.';
        this.cargando = false;
      }
    });
  }

  /* ===================== derivados ===================== */

  // estadoReq anterior (estado de atención, estFinal del SP):
  // estadoReq(r: any): string { return r.est || 'APROBADO'; }

  /**
   * Etapa del flujo de aprobación del requerimiento:
   *  PENDIENTE               : sin aprobación aún (espera N1 jefatura)
   *  APROBADO_JEFATURA       : pasó N1 (jefatura), espera N2
   *  APROBADO_GERENCIA       : pasó N2 (gerencia), espera N3 — o cerró en N2
   *  APROBADO_ADMINISTRATIVO : cerró en N3 (administrativo)
   *  ANULADO                 : anulado/rechazado/devuelto
   * En flujos cerrados el nivel que aprobó = nivAp (log) o nivelReq (config).
   */
  estadoReq(r: any): string {
    if (r.est === 'ANULADO') return 'ANULADO';
    if (r.estadosReq === 'APROBACION1') return 'APROBADO_JEFATURA';
    if (r.estadosReq === 'APROBACION2') return 'APROBADO_GERENCIA';
    if (r.est === 'PENDIENTE') return 'PENDIENTE';
    const niv = r.nivAp ?? r.nivelReq ?? 1;
    return niv >= 3 ? 'APROBADO_ADMINISTRATIVO' : niv === 2 ? 'APROBADO_GERENCIA' : 'APROBADO_JEFATURA';
  }

  // sin numero SPRING se muestran los ultimos 10 chars del idrequerimiento
  reqnum(r: any): string { return r.spr || (r.id || '').slice(-10); }

  private enriquecerFila(r: any): any {
    // fecha estimada = aprobación final (fGer) + plazo según prioridad
    // (PRIORIDADES_COMPRA). Logística solo puede atender lo ya aprobado;
    // contar desde la creación incluiría la espera de aprobación.
    // Si el backend no emite fGer se cae a fap cuando el req está APROBADO;
    // en flujo de aprobación no hay fecha compromiso (se muestra "En aprobación").
    const fBase = r.fGer ?? (r.estadosReq === 'APROBADO' ? r.fap : null);
    const base = fBase ? moment(fBase, 'DD/MM/YYYY') : moment.invalid();
    if (base.isValid() && r.est !== 'ANULADO') {
      const res = this.prioridadService.calcularPrioridad(
        (r.pri || '1') as any, 'COMPRA', undefined, false, base.toDate());
      r.fEstimada = res.fechaEntregaEstimada;
      r.fEstimadaTxt = moment(res.fechaEntregaEstimada).format('DD/MM/YYYY');
    } else {
      r.fEstimada = null;
      r.fEstimadaTxt = '';
    }
    r.fAtencDate = r.fAtenc ? moment(r.fAtenc, 'DD/MM/YYYY').toDate() : null;
    r.diasVenc = r.fEstimada ? Math.max(0, moment().startOf('day').diff(moment(r.fEstimada).startOf('day'), 'days')) : 0;
    r.alerta = this.estadoReq(r) === 'ANULADO' || (r.diasVenc > 0 && r.est !== 'ATENDIDO');
    r.vGerencia = this.gerencia(r);
    r.vAtencion = this.atencion(r);
    return r;
  }

  /* --- versión anterior con sub-etiquetas ("Pendiente N2", "Estimada", etc.)
  gerencia(r: any): CeldaFecha {
    if (this.estadoReq(r) === 'ANULADO')
      return { f: r.fap || '—', sub: r.estadosReq === 'DEVUELTO' ? 'Devuelto' : 'Rechazado', cls: 'neg' };
    const fFinal = r.fGer ?? (r.estadosReq === 'APROBADO' ? r.fap : null);
    if (fFinal) {
      const niv = r.nivAp ?? r.nivelReq;
      return { f: fFinal, sub: niv >= 2 ? `Aprobado N${niv}` : '', cls: '' };
    }
    if (r.estadosReq === 'APROBACION2')
      return { f: r.fN2 || '—', sub: 'Pendiente N3', cls: 'warn' };
    if (r.estadosReq === 'APROBACION1')
      return { f: '—', sub: 'Pendiente N2', cls: 'muted' };
    return { f: '—', sub: 'Pendiente', cls: 'muted' };
  }
  ------------------------------------------------------------------------ */

  /**
   * Celda "Fecha aprobación": fecha del nivel FINAL del flujo (fGer del SP;
   * fallback fap cuando el req ya está APROBADO). Solo la fecha o '—':
   * mientras el flujo siga abierto no hay fecha de aprobación final.
   * En ANULADO se muestra la fecha del rechazo (fap).
   */
  gerencia(r: any): CeldaFecha {
    if (this.estadoReq(r) === 'ANULADO')
      return { f: r.fap || '—', sub: '', cls: 'neg' };
    const f = r.fGer ?? (r.estadosReq === 'APROBADO' ? r.fap : null);
    return { f: f || '—', sub: '', cls: f ? '' : 'muted' };
  }

  /* --- versión anterior con sub-etiquetas
  atencion(r: any): CeldaFecha {
    const est = this.estadoReq(r);
    if (est === 'ANULADO') return { f: '—', sub: 'No se atenderá', cls: 'muted' };

    const esUrgente = r.pri === '2' || r.pri === '3';
    if (est === 'ATENDIDO') {
      const aTiempo = r.fAtencDate && r.fEstimada && r.fAtencDate <= r.fEstimada;
      return aTiempo
        ? { f: r.fAtenc, sub: 'Atendido a tiempo', cls: 'ok' }
        : { f: r.fAtenc || '—', sub: 'Atendido con retraso', cls: 'warn' };
    }
    if (esUrgente) {
      const oc = (r.ocs || []).find((o: any) => o.faprob);
      if (oc) return { f: '—', sub: `Urgente · OC aprobada ${oc.faprob}`, cls: 'warn' };
    }
    if (est === 'PENDIENTE') {
      const nivel = r.estadosReq === 'APROBACION2' ? 'N3'
                  : r.estadosReq === 'APROBACION1' ? 'N2' : 'N1';
      return { f: '—', sub: `En aprobación ${nivel}`, cls: 'muted' };
    }
    if (r.fEstimadaTxt) {
      return r.diasVenc > 0
        ? { f: r.fEstimadaTxt, sub: `Vencida ${r.diasVenc} d`, cls: 'neg' }
        : { f: r.fEstimadaTxt, sub: 'Estimada · en plazo', cls: 'info' };
    }
    return { f: '—', sub: '', cls: 'muted' };
  }
  ------------------------------------------------------------------------ */

  /**
   * Celda "Fecha atención": real (fAtenc) si el req ya fue atendido; si no,
   * la estimada = fecha aprobación final (fGer) + plazo por prioridad
   * (calculada en enriquecerFila). '—' si aún no existe (en aprobación o
   * anulado). El conteo parte de la aprobación, no de la creación.
   */
  atencion(r: any): CeldaFecha {
    if (this.estadoReq(r) === 'ANULADO') return { f: '—', sub: '', cls: 'muted' };
    if (r.est === 'ATENDIDO' && r.fAtenc) return { f: r.fAtenc, sub: '', cls: 'ok' };
    if (r.fEstimadaTxt) return { f: r.fEstimadaTxt, sub: '', cls: r.diasVenc > 0 ? 'neg' : 'info' };
    return { f: '—', sub: '', cls: 'muted' };
  }

  /** % atención del requerimiento (ítems completos ÷ ítems vigentes). */
  pctReq(r: any): string { return r.pctAtencion == null ? '—' : r.pctAtencion + '%'; }

  /* ---------------- ítems del detalle ---------------- */

  estadoItem(r: any, d: any): { lbl: string; cls: string } {
    if (this.estadoReq(r) === 'ANULADO') return { lbl: 'No se atenderá', cls: 'muted' };
    return d.etapa === 'ATENDIDO'
      ? { lbl: 'Completo', cls: 'ok' }
      : { lbl: 'Pendiente', cls: r.diasVenc > 0 ? 'neg' : 'warn' };
  }

  /* --- versión anterior con sub-etiquetas
  fechaItem(r: any, d: any): CeldaFecha {
    if (d.fing) return { f: d.fing, sub: '', cls: 'ok' };
    if (this.estadoReq(r) === 'ANULADO') return { f: '—', sub: '', cls: 'muted' };
    if (this.estadoReq(r) === 'PENDIENTE') return { f: '—', sub: 'En aprobación', cls: 'muted' };
    if (r.fEstimadaTxt)
      return r.diasVenc > 0
        ? { f: r.fEstimadaTxt, sub: 'Vencida', cls: 'neg' }
        : { f: r.fEstimadaTxt, sub: '', cls: 'info' };
    return { f: '—', sub: '', cls: 'muted' };
  }
  ------------------------------------------------------------------------ */

  /** Fecha del ítem: ingreso real (fing) o la misma regla de atención del req. */
  fechaItem(r: any, d: any): CeldaFecha {
    if (d.fing) return { f: d.fing, sub: '', cls: 'ok' };
    const a = this.atencion(r);
    return { f: a.f, sub: '', cls: a.f === '—' ? 'muted' : a.cls };
  }

  pctItem(d: any): number {
    // % del ítem = recibido / solicitado (sin piso por hito de etapa)
    if (d.etapa === 'ATENDIDO') return 100;
    if (!d.cant || d.cant <= 0) return 0;
    return Math.min(100, Math.round(((d.rec ?? 0) / d.cant) * 100));
  }

  itemAlerta(r: any, d: any): boolean {
    return this.estadoReq(r) !== 'ANULADO' && r.diasVenc > 0 && d.etapa !== 'ATENDIDO';
  }

  /* ---------------- filtros / tabla ---------------- */

  private matchBusqueda(r: any): boolean {
    const q = this.busqueda.trim().toLowerCase();
    if (!q) return true;
    return (r.id || '').toLowerCase().includes(q)
        || (r.spr || '').toLowerCase().includes(q)
        || (r.det || []).some((d: any) =>
             (d.cod || '').toLowerCase().includes(q)
             || (d.desc || '').toLowerCase().includes(q))
        || (r.ocs || []).some((o: any) => (o.n || '').toLowerCase().includes(q));
  }

  /** APLOGIST ve además los requerimientos de sus áreas. */
  get esJefeArea(): boolean { return (this.usuario?.idrol ?? '').includes('APLOGIST'); }

  private esMio(r: any): boolean {
    return String(r.dni ?? '').trim() === String(this.usuario?.documentoidentidad ?? '').trim();
  }

  private matchAmbito(r: any): boolean {
    if (this.filtroAmbito === 'TODOS') return true;
    return this.filtroAmbito === 'MIOS' ? this.esMio(r) : !this.esMio(r);
  }

  /**
   * Recalcula la tabla y vuelve a la página 1.
   * Se llama solo al cargar datos o cambiar un filtro, no en cada refresco de la vista.
   */
  aplicarFiltros() {
    // el orden es el que entrega el SP
    const base = this.data.filter(r =>
      (this.filtroTipo === 'TODOS' || r.tipo === this.filtroTipo)
      && this.matchAmbito(r)
      && this.matchBusqueda(r));

    this.dataFiltrada = base.filter(r =>
      this.filtroEstado === 'TODOS' || this.estadoReq(r) === this.filtroEstado);
    this.first = 0;
  }

  toggleExpand(id: string) {
    this.expanded.has(id) ? this.expanded.delete(id) : this.expanded.add(id);
  }

  /* ---------------- exportar ---------------- */

  /**
   * Carga los nombres de fundo que falten: primero del maestro local y, si no
   * alcanza, del servicio de maestras. El login vacía las tablas locales, así que
   * al entrar directo al reporte pueden no estar. No se guarda en local para no
   * interferir con la sincronización de otras pantallas.
   */
  private async cargarFundos(filas: any[]): Promise<void> {
    const faltan = () => filas.some(r => {
      const c = String(r.fundo ?? '').trim();
      return !!c && !this.fundos.has(c);
    });
    if (!faltan()) return;

    try {
      this.registrarFundos(await this.dexieService.showFundos());
    } catch { /* sin maestro local: se consulta el servicio */ }
    if (!faltan()) return;

    try {
      const resp = await firstValueFrom(this.maestrasService
        .getFundos([{ idempresa: this.usuario?.idempresa }])
        .pipe(timeout(10000)));
      this.registrarFundos(Array.isArray(resp) ? resp : []);
    } catch (e) {
      console.warn('No se pudo obtener el maestro de fundos; se exporta el código.', e);
    }
  }

  private registrarFundos(lista: any[]) {
    // un mismo código puede repetirse entre sociedades: la del usuario va al final y prevalece
    const sociedad = String((this.usuario as any)?.sociedad ?? '');
    const esPropia = (f: any) => Number(String(f.empresa) === sociedad);
    [...lista].sort((a, b) => esPropia(a) - esPropia(b)).forEach(f => {
      const codigo = String(f.codigoFundo ?? '').trim();
      if (codigo && f.nombreFundo) this.fundos.set(codigo, String(f.nombreFundo).trim());
    });
  }

  private nombreFundo(codigo: any): string {
    const c = String(codigo ?? '').trim();
    return this.fundos.get(c) || c;
  }

  /**
   * 'DD/MM/YYYY' → celda de fecha de Excel. El serial se calcula en UTC para que
   * la zona horaria no desplace el día. Sin fecha válida, celda vacía.
   */
  private celdaFecha(txt: string): any {
    const m = moment.utc(txt, 'DD/MM/YYYY', true);
    if (!m.isValid()) return '';
    return { t: 'n', v: m.diff(moment.utc('1899-12-30'), 'days'), z: 'dd/mm/yyyy' };
  }

  async exportarExcel() {
    const rows = this.dataFiltrada;
    if (!rows.length || this.exportando) return;
    this.exportando = true;
    try {
      await this.cargarFundos(rows);
      this.generarExcel(rows);
    } finally {
      this.exportando = false;
    }
  }

  private generarExcel(rows: any[]) {

    const headFill = { fgColor: { rgb: '1F3864' } };
    const headFont = { color: { rgb: 'FFFFFF' }, bold: true, sz: 10 };
    const estFill: Record<string, any> = {
      PENDIENTE: { fgColor: { rgb: 'E2E8F0' } }, APROBADO_JEFATURA: { fgColor: { rgb: 'DBEAFE' } },
      APROBADO_GERENCIA: { fgColor: { rgb: 'CCFBF1' } }, APROBADO_ADMINISTRATIVO: { fgColor: { rgb: 'DCFCE7' } },
      ANULADO: { fgColor: { rgb: 'FEE2E2' } }
    };

    const wb = XLSX.utils.book_new();

    // ---- hoja 1: resumen por requerimiento ----
    const res: any[][] = [[
      'Requerimiento', 'N° Req SPRING', 'Solicitante', 'Prioridad', 'F. Creación',
      'F. Aprobación', 'F. Atención', 'Estado',
      '% Atención', 'Ítems completos', 'Ítems vigentes', 'Fundo', 'Área', 'Glosa'
    ]];
    rows.forEach(r => {
      const ger = this.gerencia(r);
      const at = this.atencion(r);
      res.push([
        this.reqnum(r), r.spr || '', r.sol || '', r.tipo || '', this.celdaFecha(r.freg),
        this.celdaFecha(ger.f), this.celdaFecha(at.f),
        EST_LBL[this.estadoReq(r)], r.pctAtencion == null ? '' : r.pctAtencion / 100,
        r.linAtend ?? 0, r.totVig ?? 0, this.nombreFundo(r.fundo), r.area || '', r.glosa || ''
      ]);
    });
    const wsRes = XLSX.utils.aoa_to_sheet(res);
    wsRes['!cols'] = [{ wch: 16 }, { wch: 14 }, { wch: 30 }, { wch: 9 }, { wch: 12 },
      { wch: 12 }, { wch: 12 }, { wch: 11 },
      { wch: 10 }, { wch: 15 }, { wch: 13 }, { wch: 20 }, { wch: 16 }, { wch: 40 }];
    wsRes['!autofilter'] = { ref: wsRes['!ref']! };
    const colEstado = res[0].indexOf('Estado');
    const colPct = res[0].indexOf('% Atención');
    res[0].forEach((_c: any, i: number) => {
      const cell = wsRes[XLSX.utils.encode_cell({ r: 0, c: i })];
      if (cell) cell.s = { fill: headFill, font: headFont };
    });
    res.forEach((_row: any[], ri: number) => {
      if (ri === 0) return;
      const estCell = wsRes[XLSX.utils.encode_cell({ r: ri, c: colEstado })];
      const key = Object.keys(EST_LBL).find(k => EST_LBL[k] === estCell?.v);
      if (key) estCell.s = { fill: estFill[key], font: { bold: true } };
      const pct = wsRes[XLSX.utils.encode_cell({ r: ri, c: colPct })];
      if (pct && typeof pct.v === 'number') pct.z = '0%';
    });
    XLSX.utils.book_append_sheet(wb, wsRes, 'Mis requerimientos');

    // ---- hoja 2: detalle por ítem ----
    const det: any[][] = [[
      'Requerimiento', 'Solicitante', 'Ítem', 'Descripción', 'UM', 'Solicitado', 'Recibido',
      'F. Atención', '% Ítem', 'Estado Ítem', 'N° OC', 'Proveedor', 'N° NI', 'Guía'
    ]];
    rows.forEach(r => {
      (r.det || []).forEach((d: any) => {
        const fi = this.fechaItem(r, d);
        det.push([
          this.reqnum(r), r.sol || '', d.cod, d.desc, d.um || '', d.cant ?? '', d.rec ?? '',
          this.celdaFecha(fi.f),
          this.pctItem(d) / 100, this.estadoItem(r, d).lbl,
          d.oc || '', d.prov || '', d.ni || '', d.guia || ''
        ]);
      });
    });
    const wsDet = XLSX.utils.aoa_to_sheet(det);
    wsDet['!cols'] = [{ wch: 16 }, { wch: 30 }, { wch: 12 }, { wch: 36 }, { wch: 7 },
      { wch: 10 }, { wch: 9 }, { wch: 12 }, { wch: 8 }, { wch: 14 },
      { wch: 16 }, { wch: 26 }, { wch: 12 }, { wch: 14 }];
    wsDet['!autofilter'] = { ref: wsDet['!ref']! };
    const colPctItem = det[0].indexOf('% Ítem');
    det[0].forEach((_c: any, i: number) => {
      const cell = wsDet[XLSX.utils.encode_cell({ r: 0, c: i })];
      if (cell) cell.s = { fill: headFill, font: headFont };
    });
    det.forEach((_row: any[], ri: number) => {
      if (ri === 0) return;
      const pct = wsDet[XLSX.utils.encode_cell({ r: ri, c: colPctItem })];
      if (pct && typeof pct.v === 'number') pct.z = '0%';
    });
    XLSX.utils.book_append_sheet(wb, wsDet, 'Detalle por ítem');

    const suf = this.filtroEstado === 'TODOS' ? '' : '_' + this.filtroEstado.toLowerCase();
    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    FileSaver.saveAs(new Blob([buf]), `mis_requerimientos_compra${suf}.xlsx`);
  }
}
