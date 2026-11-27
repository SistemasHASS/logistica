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

const ESTADOS = ['PENDIENTE', 'APROBADO', 'EN_PROCESO', 'CON_OC', 'RECIBIDO', 'ATENDIDO', 'ANULADO'];
const EST_LBL: Record<string, string> = {
  PENDIENTE: 'Pendiente', APROBADO: 'Aprobado', EN_PROCESO: 'En Proceso',
  CON_OC: 'Con OC', RECIBIDO: 'Recibido', ATENDIDO: 'Atendido', ANULADO: 'Anulado'
};
const EST_CLS: Record<string, string> = {
  PENDIENTE: 'b-pend', APROBADO: 'b-ap', EN_PROCESO: 'b-ep',
  CON_OC: 'b-oc', RECIBIDO: 'b-rec', ATENDIDO: 'b-at', ANULADO: 'b-anul'
};
const TIPOS = [{ v: 'TODOS', lbl: 'Todos' }, { v: 'Urgente', lbl: 'Urgente' }, { v: 'Regular', lbl: 'Regular' }];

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

  // filtros (client-side)
  busqueda = '';
  filtroTipo = 'TODOS';
  filtroEstado = 'TODOS';
  readonly estadoOpciones = [{ v: 'TODOS', lbl: 'Todos' }, ...ESTADOS.map(e => ({ v: e, lbl: EST_LBL[e] }))];

  // data
  data: any[] = [];
  expanded = new Set<string>();
  cargando = false;
  error = '';

  usuario: Usuario | null = null;

  constructor(
    private logisticaService: LogisticaService,
    private dexieService: DexieService,
    private prioridadService: PrioridadRequerimientoService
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
        this.cargando = false;
      },
      error: () => {
        this.data = [];
        this.error = 'No se pudo cargar el reporte. Intente nuevamente.';
        this.cargando = false;
      }
    });
  }

  /* ===================== derivados ===================== */

  estadoReq(r: any): string { return r.est || 'APROBADO'; }

  reqnum(r: any): string { return r.spr || r.id || ''; }

  private enriquecerFila(r: any): any {
    // fecha estimada = creación + plazo según prioridad (PRIORIDADES_COMPRA)
    const base = moment(r.freg, 'DD/MM/YYYY');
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
    r.alerta = this.estadoReq(r) === 'ANULADO' || (r.diasVenc > 0 && !['ATENDIDO'].includes(this.estadoReq(r)));
    return r;
  }

  /** Celda "Fecha gerencia": fecha aprobación N2 / rechazo. */
  gerencia(r: any): CeldaFecha {
    if (this.estadoReq(r) === 'ANULADO')
      return { f: r.fap || '—', sub: r.estadosReq === 'DEVUELTO' ? 'Devuelto' : 'Rechazado', cls: 'neg' };
    if (r.fap) return { f: r.fap, sub: '', cls: '' };
    return { f: '—', sub: 'Pendiente', cls: 'muted' };
  }

  /** Celda "Fecha atención": real si atendió, estimada (creación+plazo) si no. */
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
    // urgente con OC ya aprobada → mostrar hito de OC en vez de estimada
    if (esUrgente) {
      const oc = (r.ocs || []).find((o: any) => o.faprob);
      if (oc) return { f: '—', sub: `Urgente · OC aprobada ${oc.faprob}`, cls: 'warn' };
    }
    if (r.fEstimadaTxt) {
      return r.diasVenc > 0
        ? { f: r.fEstimadaTxt, sub: `Vencida ${r.diasVenc} d`, cls: 'neg' }
        : { f: r.fEstimadaTxt, sub: 'Estimada · en plazo', cls: 'info' };
    }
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

  fechaItem(r: any, d: any): CeldaFecha {
    if (d.fing) return { f: d.fing, sub: '', cls: 'ok' };
    if (this.estadoReq(r) === 'ANULADO') return { f: '—', sub: '', cls: 'muted' };
    if (r.fEstimadaTxt)
      return r.diasVenc > 0
        ? { f: r.fEstimadaTxt, sub: 'Vencida', cls: 'neg' }
        : { f: r.fEstimadaTxt, sub: 'Estimada', cls: 'info' };
    return { f: '—', sub: '', cls: 'muted' };
  }

  pctItem(d: any): number {
    if (d.etapa === 'ATENDIDO') return 100;
    const base = d.ped > 0 ? d.ped : d.cant;
    if (!base || base <= 0) return 0;
    return Math.min(100, Math.round(((d.rec ?? 0) / base) * 100));
  }

  itemAlerta(r: any, d: any): boolean {
    return this.estadoReq(r) !== 'ANULADO' && r.diasVenc > 0 && d.etapa !== 'ATENDIDO';
  }

  notaPct(r: any): string {
    return `% Atención del requerimiento = ítems completos ÷ ítems vigentes = ${r.linAtend ?? 0} ÷ ${r.totVig ?? 0} = ${this.pctReq(r)}`;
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

  get dataFiltrada(): any[] {
    return this.data.filter(r =>
      (this.filtroTipo === 'TODOS' || r.tipo === this.filtroTipo)
      && (this.filtroEstado === 'TODOS' || this.estadoReq(r) === this.filtroEstado)
      && this.matchBusqueda(r));
  }

  toggleExpand(id: string) {
    this.expanded.has(id) ? this.expanded.delete(id) : this.expanded.add(id);
  }

  /* ---------------- exportar ---------------- */

  exportarExcel() {
    const rows = this.dataFiltrada;
    if (!rows.length) return;

    const headFill = { fgColor: { rgb: '1F3864' } };
    const headFont = { color: { rgb: 'FFFFFF' }, bold: true, sz: 10 };
    const estFill: Record<string, any> = {
      PENDIENTE: { fgColor: { rgb: 'E2E8F0' } }, APROBADO: { fgColor: { rgb: 'DBEAFE' } },
      EN_PROCESO: { fgColor: { rgb: 'FEF3C7' } }, CON_OC: { fgColor: { rgb: 'CCFBF1' } },
      RECIBIDO: { fgColor: { rgb: 'FEF9C3' } }, ATENDIDO: { fgColor: { rgb: 'DCFCE7' } },
      ANULADO: { fgColor: { rgb: 'FEE2E2' } }
    };

    const wb = XLSX.utils.book_new();

    // ---- hoja 1: resumen por requerimiento ----
    const res: any[][] = [[
      'Requerimiento', 'N° Req SPRING', 'Tipo', 'F. Creación', 'F. Gerencia',
      'F. Atención', 'Estado', '% Atención', 'Ítems completos', 'Ítems vigentes',
      'Fondo', 'Área', 'Glosa'
    ]];
    rows.forEach(r => {
      const at = this.atencion(r);
      res.push([
        this.reqnum(r), r.spr || '', r.tipo || '', r.freg || '', this.gerencia(r).f,
        at.sub ? `${at.f} (${at.sub})` : at.f,
        EST_LBL[this.estadoReq(r)], r.pctAtencion == null ? '' : r.pctAtencion / 100,
        r.linAtend ?? 0, r.totVig ?? 0, r.fundo || '', r.area || '', r.glosa || ''
      ]);
    });
    const wsRes = XLSX.utils.aoa_to_sheet(res);
    wsRes['!cols'] = [{ wch: 16 }, { wch: 14 }, { wch: 9 }, { wch: 11 }, { wch: 11 },
      { wch: 24 }, { wch: 11 }, { wch: 10 }, { wch: 15 }, { wch: 13 },
      { wch: 14 }, { wch: 16 }, { wch: 40 }];
    res[0].forEach((_c: any, i: number) => {
      const cell = wsRes[XLSX.utils.encode_cell({ r: 0, c: i })];
      if (cell) cell.s = { fill: headFill, font: headFont };
    });
    res.forEach((_row: any[], ri: number) => {
      if (ri === 0) return;
      const estCell = wsRes[XLSX.utils.encode_cell({ r: ri, c: 6 })];
      const key = Object.keys(EST_LBL).find(k => EST_LBL[k] === estCell?.v);
      if (key) estCell.s = { fill: estFill[key], font: { bold: true } };
      const pct = wsRes[XLSX.utils.encode_cell({ r: ri, c: 7 })];
      if (pct && typeof pct.v === 'number') pct.z = '0%';
    });
    XLSX.utils.book_append_sheet(wb, wsRes, 'Mis requerimientos');

    // ---- hoja 2: detalle por ítem ----
    const det: any[][] = [[
      'Requerimiento', 'Ítem', 'Descripción', 'UM', 'Solicitado', 'Recibido',
      'F. Atención', '% Ítem', 'Estado Ítem', 'N° OC', 'Proveedor', 'N° NI', 'Guía'
    ]];
    rows.forEach(r => {
      (r.det || []).forEach((d: any) => {
        const fi = this.fechaItem(r, d);
        det.push([
          this.reqnum(r), d.cod, d.desc, d.um || '', d.cant ?? '', d.rec ?? '',
          fi.sub ? `${fi.f} (${fi.sub})` : fi.f,
          this.pctItem(d) / 100, this.estadoItem(r, d).lbl,
          d.oc || '', d.prov || '', d.ni || '', d.guia || ''
        ]);
      });
    });
    const wsDet = XLSX.utils.aoa_to_sheet(det);
    wsDet['!cols'] = [{ wch: 16 }, { wch: 12 }, { wch: 36 }, { wch: 7 }, { wch: 10 },
      { wch: 9 }, { wch: 20 }, { wch: 8 }, { wch: 12 }, { wch: 16 },
      { wch: 26 }, { wch: 12 }, { wch: 14 }];
    det[0].forEach((_c: any, i: number) => {
      const cell = wsDet[XLSX.utils.encode_cell({ r: 0, c: i })];
      if (cell) cell.s = { fill: headFill, font: headFont };
    });
    det.forEach((_row: any[], ri: number) => {
      if (ri === 0) return;
      const pct = wsDet[XLSX.utils.encode_cell({ r: ri, c: 7 })];
      if (pct && typeof pct.v === 'number') pct.z = '0%';
    });
    XLSX.utils.book_append_sheet(wb, wsDet, 'Detalle por ítem');

    const suf = this.filtroEstado === 'TODOS' ? '' : '_' + this.filtroEstado.toLowerCase();
    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    FileSaver.saveAs(new Blob([buf]), `mis_requerimientos_compra${suf}.xlsx`);
  }
}
