import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { DexieService } from '@/app/shared/dixiedb/dexie-db.service';
import { AlertService } from '@/app/shared/alertas/alerts.service';
import { UtilsService } from '@/app/shared/utils/utils.service';
import { RequerimientosService } from '@/app/modules/main/services/requerimientos.service';
import { AprobacionesAreaService } from '@/app/modules/main/services/aprobaciones-area.service';
import { AprobacionesAmbitosService } from '@/app/modules/main/services/aprobaciones-ambitos.service';
import { PrioridadRequerimientoService } from '@/app/shared/services/prioridad-requerimiento.service';
import * as XLSX from 'xlsx';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import {
  Requerimiento, DetalleRequerimiento,
  Ceco, Labor, Proyecto, DetalleExcelPreview, /* PartidaLocal, */
} from '@/app/shared/interfaces/Tables';
// import { construirArbolPartidas, filtrarPartidas } from '@/app/shared/utils/partida-tree.utils';
// import { ModuloNode } from '@/app/modules/main/components/tree-select/tree-select.component';
import { PrioridadSpring, TipoRequerimiento } from '@/app/shared/interfaces/PrioridadRequerimiento';
import { RequerimientosMaestrasService } from './requerimientos-maestras.service';
import { TransferenciaService } from '@/app/modules/main/services/transferencia.service';
import { RequerimientosSyncService } from './requerimientos-sync.service';

@Injectable({ providedIn: 'root' })
export class RequerimientosItemService {

  // â”€â”€ Lista y cabecera activa â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  requerimientos: Requerimiento[] = [];
  requerimiento: Requerimiento = this.emptyReq();
  detalles: DetalleRequerimiento[] = [];
  lineaTemp: DetalleRequerimiento = this.emptyDetalle();

  // â”€â”€ UI state â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  mostrarFormulario = false;
  modoEdicion = false;
  editIndex = -1;
  editingTempIndex = -1;
  modalAbierto = false;
  enModoEdicion = false;
  permitirEditarParametros = false;
  lineasTemporales: DetalleRequerimiento[] = [];

  // â”€â”€ Contadores â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  sinenviar = 0;
  enviados = 0;
  pendientes = 0;

  // â”€â”€ Tipo y prioridad â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  TipoSelecionado: TipoRequerimiento | '' = '';
  RequerimientoSelecionado = 'I';
  SeleccionaPrioridadITEM: PrioridadSpring | '' = '';
  opcionesPrioridadITEM: { value: PrioridadSpring; label: string; descripcion: string }[] = [];
  SeleccionaTipoGasto = '';

  // â”€â”€ Modal filtros cascada â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  turnoModal = '';
  cecoModal = '';
  laborModal = '';
  proyectoModal = '';
  filteredCecosModal: any[] = [];
  filteredLaboresModal: any[] = [];
  filteredProyectosModal: any[] = [];

  // â”€â”€ Otros â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  requerimientosOmitirValidacion: Set<string> = new Set();
  glosa = '';
  itemSeleccionado = '';
  verBotones = false;
  dataSelected: any[] = [];

  // â”€â”€ Stock validaciÃ³n â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  validandoStock = false;
  itemsStockValidacion: any[] = [];
  requerimientoValidandoStock: any = null;
  modalStockAbierto = false;
  stockActualLineaTemp: number | null = null;
  consultandoStock = false;

  constructor(
    private dexieService: DexieService,
    private alertService: AlertService,
    private utilsService: UtilsService,
    private requerimientosService: RequerimientosService,
    private aprobacionesAreaService: AprobacionesAreaService,
    private aprobacionesAmbitosService: AprobacionesAmbitosService,
    public prioridadService: PrioridadRequerimientoService,
    private maestras: RequerimientosMaestrasService,
    private transferenciaService: TransferenciaService,
    private syncService: RequerimientosSyncService,
  ) {}

  get usuario() { return this.maestras.usuario; }

  private emptyReq(): Requerimiento {
    return {
      idrequerimiento: '', fecha: '', almacen: '', glosa: '', tipo: '', itemtipo: '',
      referenciaGasto: '', prioridad: '', ruc: '', estados: 'PENDIENTE', idfundo: '',
      idarea: '', idclasificacion: '', nrodocumento: '', idalmacen: '', idalmacendestino: '',
      idproyecto: '', estado: 0, disabled: false, checked: false, eliminado: 0,
      despachado: false, detalle: [],
    };
  }

  private emptyDetalle(): DetalleRequerimiento {
    return {
      idrequerimiento: '', codigo: '', producto: null, descripcion: '', cantidad: 0,
      unidadMedida: '', proyecto: '', ceco: '', turno: '', labor: '',
      esActivoFijo: false, activoFijo: '', afectoIGV: 'S', estado: 0,
    };
  }

  // â”€â”€ Carga â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  async cargar() {
    const todos = await this.dexieService.showRequerimiento();
    this.requerimientos = todos.filter(
      (r: any) =>
        r.nrodocumento === this.maestras.usuario?.documentoidentidad &&
        !this.syncService.debeOcultar(r.estados),
    );
    this.ordenar();
    this.contarContadores();
  }

  ordenar() {
    this.requerimientos.sort((a, b) => {
      if (a.estado !== b.estado) return a.estado - b.estado;
      return new Date(b.fecha).getTime() - new Date(a.fecha).getTime();
    });
  }

  contarContadores() {
    this.sinenviar = this.requerimientos.filter((r) => r.estado === 0).length;
    this.enviados = this.requerimientos.filter((r) => r.estado === 1).length;
  }

  async cargarPendientes() {
    const arr = await this.dexieService.requerimientos
      .filter((r) => (r.estado === 0 || (r as any).modificado === 1) && r.estado !== 1).toArray();
    this.pendientes = arr.length;
  }

  // â”€â”€ CRUD cabecera â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  private ordenarLista(lista: any[]): void {
    lista.sort((a, b) => {
      if (a.estado !== b.estado) return a.estado - b.estado;
      return new Date(b.fecha).getTime() - new Date(a.fecha).getTime();
    });
  }

  async cargarRequerimientos(nrodocumento: string): Promise<{
    requerimientos: any[];
    requerimientosCommodity: any[];
    requerimientosActivoFijo: any[];
    requerimientosActivoFijoMenor: any[];
  }> {
    const filtrar = (lista: any[]) =>
      lista.filter(
        (r: any) =>
          r.nrodocumento === nrodocumento &&
          !this.syncService.debeOcultar(r.estados),
      );
    const items = filtrar(await this.dexieService.showRequerimiento());
    items.forEach((r: any) => {
      if (r.itemtipo) r.itemtipo = String(r.itemtipo).trim().toUpperCase();
    });
    this.ordenarLista(items);
    const commodity = filtrar(await this.dexieService.showRequerimientoCommodity());
    this.ordenarLista(commodity);
    const activoFijo = filtrar(await this.dexieService.showRequerimientoActivoFijo());
    this.ordenarLista(activoFijo);
    const activoFijoMenor = filtrar(await this.dexieService.showRequerimientoActivoFijoMenor());
    this.ordenarLista(activoFijoMenor);
    await this.inferirServicioDesdeDetalle(activoFijo);
    await this.inferirServicioDesdeDetalle(activoFijoMenor);
    this.requerimientos = items;
    return { requerimientos: items, requerimientosCommodity: commodity, requerimientosActivoFijo: activoFijo, requerimientosActivoFijoMenor: activoFijoMenor };
  }

  private async inferirServicioDesdeDetalle(lista: any[]) {
    if (!lista?.length) return;
    const faltan = lista.some((r: any) => !r.servicio && (r.detalle?.length || r.detalles?.length || r.detalleActivoFijo?.length || r.detalleActivoFijoMenor?.length));
    if (!faltan) return;
    const subs = await this.dexieService.showMaestroSubCommodity();
    lista.forEach((r: any) => {
      if (r.servicio) return;
      const dets = r.detalle?.length ? r.detalle
        : r.detalles?.length ? r.detalles
        : r.detalleActivoFijo?.length ? r.detalleActivoFijo
        : r.detalleActivoFijoMenor || [];
      if (!dets.length) return;
      const match = subs.find((s: any) => s.commodity === dets[0].codigo);
      if (match) r.servicio = match.commodity01;
    });
  }

  async nuevo() {
    this.detalles = [];
    this.lineasTemporales = [];
    this.glosa = await this.maestras.generarGlosaAutomatica();
    this.modalAbierto = false;
    this.modoEdicion = false;
    this.editIndex = -1;
    this.editingTempIndex = -1;
    this.enModoEdicion = false;
    this.permitirEditarParametros = false;
    const cfg = this.maestras.configuracion;
    const rol = this.usuario.idrol;
    const puedeTransferencia = rol === 'LOLOGIST' || rol === 'ALLOGIST' || rol === 'JLOLOGIST' || rol === 'ADLOGIST';

    console.log('🆕 NUEVO REQUERIMIENTO - Configuración:', {
      idTipoItem: cfg?.idTipoItem,
      idalmacen: cfg?.idalmacen,
      idalmacenDestino: (cfg as any)?.idalmacenDestino,
      rol: rol,
      puedeTransferencia: puedeTransferencia,
    });

    if (cfg?.idTipoItem) {
      // Validar que solo LOLOGIST, ALLOGIST, JLOLOGIST y ADLOGIST puedan hacer TRANSFERENCIAS
      if (cfg.idTipoItem === 'TRANSFERENCIA' && !puedeTransferencia) {
        console.log('🚫 TRANSFERENCIA no permitida para este rol, cambiando a COMPRA');
        this.TipoSelecionado = 'COMPRA';
        this.requerimiento.itemtipo = 'COMPRA';
      } else {
        console.log('✅ Tipo establecido desde configuración:', cfg.idTipoItem);
        this.TipoSelecionado = cfg.idTipoItem as TipoRequerimiento | '';
        this.requerimiento.itemtipo = cfg.idTipoItem;
      }
      await this.onTipoChange();
    } else {
      console.log('⚠️ No hay idTipoItem en configuración, default a CONSUMO');
      this.TipoSelecionado = 'CONSUMO';
      this.requerimiento.itemtipo = 'CONSUMO';
      await this.onTipoChange();
    }
    if (cfg?.idalmacen) {
      this.maestras.almacenSeleccionado = cfg.idalmacen;
      this.requerimiento.idalmacen = cfg.idalmacen;
      if (this.TipoSelecionado === 'TRANSFERENCIA') {
        this.maestras.almacenOrigen = cfg.idalmacen;
      }
    }
    if (this.TipoSelecionado === 'TRANSFERENCIA' && (cfg as any)?.idalmacenDestino) {
      this.maestras.almacenDestino = (cfg as any).idalmacenDestino;
    }
    this.maestras.areaSeleccionada = this.maestras.usuario.idarea || cfg?.idarea || '';
    this.requerimiento.idarea = this.maestras.areaSeleccionada;
    this.SeleccionaPrioridadITEM = '1';
    this.maestras.filtroClasificaciones(this.RequerimientoSelecionado);
    this.mostrarFormulario = true;
  }

  editar(index: number) {
    const req = this.requerimientos[index];
    if (!req) return;
    this.requerimiento = { ...req };
    this.detalles = req.detalle || [];
    this.modoEdicion = true;
    this.editIndex = index;
    this.TipoSelecionado = req.itemtipo as TipoRequerimiento | '';
    this.maestras.fundoSeleccionado = req.idfundo;
    this.maestras.areaSeleccionada = req.idarea;
    this.maestras.almacenSeleccionado = req.idalmacen;
    this.maestras.clasificacionSeleccionado = req.idclasificacion;
    this.SeleccionaPrioridadITEM = req.prioridad as PrioridadSpring | '';
    this.glosa = req.glosa;
    if (req.itemtipo === 'TRANSFERENCIA') {
      this.maestras.almacenOrigen = req.idalmacen || '';
      this.maestras.almacenDestino = req.idalmacendestino || '';
    }
    this.opcionesPrioridadITEM = this.TipoSelecionado
      ? this.prioridadService.obtenerOpcionesPrioridad(this.TipoSelecionado as any)
      : [];
    this.mostrarFormulario = true;
  }

  async eliminar(index: number) {
    const req = this.requerimientos[index];
    if (req?.estado === 1 || (req as any)?.fueEnviado === 1) {
      this.alertService.showAlert('Atención', 'No se puede eliminar: el requerimiento ya fue sincronizado.', 'warning');
      return;
    }
    const confirmacion = await this.alertService.showConfirm('Confirmación', '¿Desea eliminar este requerimiento?', 'warning');
    if (!confirmacion) return;
    try {
      await this.dexieService.deleteRequerimiento(req.idrequerimiento);
      this.requerimientos.splice(index, 1);
      this.contarContadores();
      this.alertService.showAlert('Éxito', 'Requerimiento eliminado correctamente.', 'success');
    } catch {
      this.alertService.showAlert('Error', 'Ocurriá un error al eliminar el requerimiento.', 'error');
    }
  }

  cancelar() {
    const confirmar = confirm('¿Seguro que deseas cancelar los cambios? Se perderan los datos no guardados.');
    if (!confirmar) return;
    this.mostrarFormulario = false;
    this.modoEdicion = false;
  }

  // â”€â”€ Tipo de requerimiento â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  async onTipoChange() {
    this.TipoSelecionado = this.requerimiento.itemtipo as TipoRequerimiento | '';
    const clases = this.maestras.clasificaciones;
    if (this.TipoSelecionado === 'TRANSFERENCIA') {
      this.maestras.almacenSeleccionado = '';
      this.maestras.clasificacionSeleccionado = 'TRA';
      this.maestras.clasificacionesFiltrados = clases.filter((c) => c.id === 'TRA');
      this.limpiarCamposCompraConsumo();
      await this.cargarDatosParaTransferencia();
    } else if (this.TipoSelecionado === 'CONSUMO') {
      this.maestras.almacenOrigen = '';
      this.maestras.almacenDestino = '';
      this.maestras.clasificacionSeleccionado = 'STO';
      this.maestras.clasificacionesFiltrados = clases.filter((c) => c.id === 'STO');
      this.limpiarCamposCompraEspecificos();
      await this.cargarDatosParaConsumo();
    } else if (this.TipoSelecionado === 'COMPRA') {
      this.maestras.clasificacionSeleccionado = 'CMP';
      this.maestras.clasificacionesFiltrados = clases.filter((c) => c.id === 'CMP');
      this.limpiarCamposConsumo();
      await this.cargarDatosParaCompra();
      await this.recargarValoresDesdeConfiguracion();
    }
    if (this.TipoSelecionado) {
      this.opcionesPrioridadITEM = this.prioridadService.obtenerOpcionesPrioridad(
        this.TipoSelecionado as 'COMPRA' | 'CONSUMO' | 'TRANSFERENCIA',
      );
      this.SeleccionaPrioridadITEM = '';
    }
  }

  limpiarCamposCompraConsumo() {
    this.maestras.proyectoSeleccionado = null;
    this.maestras.cecoSeleccionado = null;
    this.maestras.laborSeleccionado = null;
    this.maestras.turnoSeleccionado = '';
  }

  limpiarCamposCompraEspecificos() {
    if (this.TipoSelecionado !== 'CONSUMO') {
      this.maestras.proyectoSeleccionado = null;
      this.maestras.cecoSeleccionado = null;
      this.maestras.laborSeleccionado = null;
    }
  }

  limpiarCamposConsumo() {
    if (this.TipoSelecionado !== 'CONSUMO') {
      this.maestras.turnoSeleccionado = '';
      if (this.modalAbierto && this.lineaTemp) this.lineaTemp.turno = '';
    }
  }

  limpiarCamposCompra() {
    if (this.TipoSelecionado !== 'COMPRA') {
      this.maestras.proyectoSeleccionado = null;
      this.maestras.cecoSeleccionado = null;
      this.maestras.laborSeleccionado = null;
    }
  }

  async cargarDatosParaConsumo() {
    try {
      const config = await this.dexieService.obtenerPrimeraConfiguracion();
      if (config) {
        if (config.idturno) this.maestras.turnoSeleccionado = config.idturno;
        if (config.idceco) {
          this.maestras.cecoSeleccionado = (await this.dexieService.getCecoById(config.idceco)) as Ceco | null;
        }
        if (config.idlabor) {
          this.maestras.laborSeleccionado = (await this.dexieService.getLaborById(config.idlabor)) as Labor | null;
        }
        if (config.idproyecto) {
          this.maestras.proyectoSeleccionado = (await this.dexieService.getProyectoByAfe(config.idproyecto)) as Proyecto | null;
        }
      }
      if (!this.maestras.cecos?.length) await this.maestras.ListarCecos();
      if (!this.maestras.labores?.length) await this.maestras.ListarLabores();
      if (!this.maestras.proyectos?.length) await this.maestras.ListarProyectos();
    } catch (error) {
      console.error('Error al cargar datos para CONSUMO:', error);
    }
  }

  async cargarDatosParaCompra() {
    if (!this.maestras.almacenes?.length) await this.maestras.ListarAlmacenes();
    if (!this.maestras.cecos?.length) await this.maestras.ListarCecos();
    if (!this.maestras.labores?.length) await this.maestras.ListarLabores();
    if (!this.maestras.proyectos?.length) await this.maestras.ListarProyectos();
  }

  async cargarDatosParaTransferencia() {
    try {
      if (!this.maestras.alamcenesDestino?.length) await this.maestras.ListarAlmacenDestino();
      if (!this.maestras.almacenes?.length) await this.maestras.ListarAlmacenes();
      if (!this.maestras.cecos?.length) await this.maestras.ListarCecos();
      if (!this.maestras.labores?.length) await this.maestras.ListarLabores();
      if (!this.maestras.proyectos?.length) await this.maestras.ListarProyectos();
      const config = await this.dexieService.obtenerPrimeraConfiguracion();
      if (config) {
        if (config.idalmacen) this.maestras.almacenOrigen = config.idalmacen;
        if ((config as any).idalmacenDestino) this.maestras.almacenDestino = (config as any).idalmacenDestino;
        if (config.idceco) {
          this.maestras.cecoSeleccionado = (await this.dexieService.getCecoById(config.idceco)) as any;
        }
        if (config.idlabor) {
          this.maestras.laborSeleccionado = (await this.dexieService.getLaborById(config.idlabor)) as any;
        }
        if (config.idproyecto) {
          this.maestras.proyectoSeleccionado = (await this.dexieService.getProyectoByAfe(config.idproyecto)) as any;
        }
      }
    } catch (error) {
      console.error('Error al cargar datos para TRANSFERENCIA:', error);
    }
  }

  async recargarValoresDesdeConfiguracion() {
    try {
      if (!this.maestras.cecos?.length) await this.maestras.ListarCecos();
      if (!this.maestras.labores?.length) await this.maestras.ListarLabores();
      if (!this.maestras.proyectos?.length) await this.maestras.ListarProyectos();
      const config = await this.dexieService.obtenerPrimeraConfiguracion();
      if (config && this.TipoSelecionado === 'COMPRA') {
        if (config.idceco) {
          this.maestras.cecoSeleccionado = (await this.dexieService.getCecoById(config.idceco)) as Ceco | null;
        }
        if (config.idlabor) {
          this.maestras.laborSeleccionado = (await this.dexieService.getLaborById(config.idlabor)) as Labor | null;
        }
        if (config.idproyecto) {
          this.maestras.proyectoSeleccionado = (await this.dexieService.getProyectoByAfe(config.idproyecto)) as Proyecto | null;
        }
      }
    } catch (error) {
      console.error('Error al recargar valores desde configuración:', error);
    }
  }

  esCompraConConsumo(): boolean {
    return this.TipoSelecionado === 'COMPRA' || this.TipoSelecionado === 'CONSUMO';
  }

  camposParametrosEditables(): boolean { return false; }

  onClasificacionChange(limpiar = false) {
    if (limpiar) {
      this.maestras.configuracion.idturno = '';
      this.maestras.configuracion.idceco = '';
      this.maestras.configuracion.idlabor = '';
    }
    this.maestras.filtroClasificaciones(this.RequerimientoSelecionado);
  }

  // â”€â”€ Modal de lÃ­neas ITEM â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  async abrirModal() {
    // Forzar modo nuevo detalle y limpiar estado de edición anterior
    this.editIndex = -1;
    this.enModoEdicion = false;
    this.editingTempIndex = -1;
    this.permitirEditarParametros = false;
    this.lineasTemporales = [];
    await this.maestras.cargarConfiguracion();
    if (this.TipoSelecionado === 'CONSUMO' || this.TipoSelecionado === 'COMPRA' || this.TipoSelecionado === 'TRANSFERENCIA') {
      // Mostrar las líneas ya guardadas para poder agregar/editar en el mismo modal
      this.lineasTemporales = (this.detalles || []).map((d) => ({
        ...d,
        descripcion: (d.producto || d.descripcion || '') as string,
      }));
    }
    if (this.maestras.configuracion?.idceco) {
        this.maestras.cecoSeleccionado = (await this.dexieService.getCecoById(this.maestras.configuracion.idceco)) as Ceco | null;
        if (!this.maestras.cecoSeleccionado) {
          this.maestras.cecoSeleccionado = this.maestras.cecos.find(
            (c) => c.localname === this.maestras.configuracion.idceco || c.costcenter === this.maestras.configuracion.idceco,
          ) || null;
        }
      }
      if (this.maestras.configuracion?.idproyecto) {
        this.maestras.proyectoSeleccionado = (await this.dexieService.getProyectoByAfe(this.maestras.configuracion.idproyecto)) as Proyecto | null;
      }
      if (this.maestras.configuracion?.idlabor) {
        this.maestras.laborSeleccionado = (await this.dexieService.getLaborById(this.maestras.configuracion.idlabor)) as Labor | null;
      }
      if (this.maestras.configuracion?.idturno && this.TipoSelecionado === 'CONSUMO') {
        this.maestras.turnoSeleccionado = this.maestras.configuracion.idturno;
      }
      this.inicializarVariablesModal();
      this.lineaTemp = {
        idrequerimiento: '', codigo: '', producto: null, descripcion: '', estado: 0,
        cantidad: 0, unidadMedida: '',
        proyecto: this.maestras.proyectoSeleccionado ? String((this.maestras.proyectoSeleccionado as any).proyectoio) : '',
        ceco: this.maestras.cecoSeleccionado?.localname ?? '',
        turno: this.TipoSelecionado === 'COMPRA' ? '' : (this.maestras.turnoSeleccionado ?? ''),
        labor: this.maestras.laborSeleccionado?.labor ?? '',
        esActivoFijo: false, activoFijo: '', afectoIGV: 'S',
        // partidaId: '', partida: '', subpresupuesto: undefined, partidaDescripcion: '',
      };
      // this.aplicarPartidaPorDefecto();
    this.modalAbierto = true;
  }

  inicializarVariablesModal() {
    this.enModoEdicion = false;
    this.editingTempIndex = -1;
    this.turnoModal = '';
    this.cecoModal = '';
    this.laborModal = '';
    this.proyectoModal = '';
    this.filteredCecosModal = [];
    this.filteredLaboresModal = [];
    this.filteredProyectosModal = [];
    this.stockActualLineaTemp = null;
    this.consultandoStock = false;
  }

  cerrarModal() {
    this.modalAbierto = false;
    this.editIndex = -1;
    this.lineasTemporales = [];
    this.permitirEditarParametros = false;
  }

  // ── Cascada turno → ceco → labor → proyecto en modal ──────────────────────
  onTurnoChangeModal() {
    const turnoActual = this.lineaTemp?.turno || '';
    const turnoObj = this.maestras.turnos.find((t) => t.nombreTurno === turnoActual);
    if (turnoObj && turnoActual) {
      this.filteredCecosModal = this.maestras.cecos.filter((c) => c.conturno?.includes(turnoObj.conturno || ''));
    } else {
      this.filteredCecosModal = [];
    }
    this.lineaTemp.ceco = ''; this.lineaTemp.labor = ''; this.lineaTemp.proyecto = '';
    // this.limpiarPartidaLinea();
    this.filteredLaboresModal = [];
    this.filteredProyectosModal = [];
    if (this.filteredCecosModal.length === 1) {
      this.lineaTemp.ceco = this.filteredCecosModal[0].localname;
      this.onCecoChangeModal();
    }
  }

  onCecoChangeModal() {
    const cecoActual = this.lineaTemp?.ceco || '';
    if (!cecoActual) return;
    const cecoObj = this.maestras.cecos.find((c) => c.localname === cecoActual);
    this.filteredLaboresModal = this.maestras.labores.filter((l) => l.ceco === (cecoObj?.costcenter || ''));
    this.lineaTemp.labor = ''; this.lineaTemp.proyecto = '';
    // this.limpiarPartidaLinea();
    this.filteredProyectosModal = [];
    if (this.filteredLaboresModal.length === 1) {
      this.lineaTemp.labor = this.filteredLaboresModal[0].labor;
      this.onLaborChangeModal();
    }
  }

  onLaborChangeModal() {
    const laborActual = this.lineaTemp?.labor || '';
    const cecoActual = this.lineaTemp?.ceco || '';
    if (!laborActual || !cecoActual) return;
    const laborObj = this.maestras.labores.find((l) => l.labor === laborActual);
    const cecoObj = this.maestras.cecos.find((c) => c.localname === cecoActual);
    this.filteredProyectosModal = this.maestras.proyectos.filter(
      (p) =>
        p.ceco?.trim() === (cecoObj?.costcenter || '')?.trim() &&
        p.idlabor?.trim() === (laborObj?.idlabor || '')?.trim() &&
        p.idcultivo?.trim() === this.maestras.cultivoSeleccionado?.trim(),
    );
    if (this.filteredProyectosModal.length === 1) {
      this.lineaTemp.proyecto = String(this.filteredProyectosModal[0].proyectoio);
    }
    // this.aplicarPartidaPorDefecto();
  }

  // ── Partida presupuestal (opcional, depende del proyecto/AFE de la línea) ──
  // TODO(PARTIDA): comentado temporalmente hasta retomar el desarrollo de partida
  // resolverAfeProyecto(proyectoLinea: string | undefined): string {
  //   const valor = String(proyectoLinea ?? '').trim();
  //   if (!valor) return '';
  //   const proyecto = this.maestras.proyectos.find((p: any) =>
  //     String(p.proyectoio ?? '').trim() === valor || String(p.afe ?? '').trim() === valor);
  //   return String(proyecto?.afe ?? '').trim();
  // }

  // get partidasFiltradasModal(): PartidaLocal[] {
  //   const afe = this.resolverAfeProyecto(this.lineaTemp?.proyecto);
  //   return filtrarPartidas(this.maestras.partidas, afe, this.usuario?.ruc);
  // }

  // get partidaTreeNodesModal(): ModuloNode[] {
  //   return construirArbolPartidas(this.partidasFiltradasModal);
  // }

  // private limpiarPartidaLinea() {
  //   this.lineaTemp.partidaId = '';
  //   this.lineaTemp.subpresupuesto = undefined;
  //   this.lineaTemp.partida = '';
  //   this.lineaTemp.partidaDescripcion = '';
  // }

  // private aplicarPartidaPorDefecto() {
  //   // Hereda la partida global de Parámetros solo si el proyecto de la línea coincide
  //   const global = this.maestras.partidaSeleccionada;
  //   const afe = this.resolverAfeProyecto(this.lineaTemp?.proyecto);
  //   if (global && afe && String(global.proyecto).trim() === afe) {
  //     this.lineaTemp.partidaId = global.id;
  //     this.lineaTemp.subpresupuesto = global.subpresupuesto;
  //     this.lineaTemp.partida = String(global.partida ?? '').trim();
  //     this.lineaTemp.partidaDescripcion = String(global.partida_descripcion ?? '').trim();
  //   } else {
  //     this.limpiarPartidaLinea();
  //   }
  // }

  onProyectoChangeModal() {
    // El proyecto de la línea cambió: la partida seleccionada puede no aplicar
    // this.aplicarPartidaPorDefecto();
  }

  // onPartidaChangeModal() {
  //   const seleccionada = this.partidasFiltradasModal.find((p) => p.id === this.lineaTemp.partidaId);
  //   if (seleccionada) {
  //     this.lineaTemp.subpresupuesto = seleccionada.subpresupuesto;
  //     this.lineaTemp.partida = String(seleccionada.partida ?? '').trim();
  //     this.lineaTemp.partidaDescripcion = String(seleccionada.partida_descripcion ?? '').trim();
  //   } else {
  //     this.limpiarPartidaLinea();
  //   }
  // }

  editarDetalleItem(index: number) {
    this.editIndex = index;
    this.enModoEdicion = true;
    this.lineaTemp = { ...this.detalles[index] };
    this._inicializarFiltrosCascadaEdicion();
    this.actualizarUnidadMedidaDesdeProducto();
    this.modalAbierto = true;
  }

  private _inicializarFiltrosCascadaEdicion() {
    const turno = this.lineaTemp?.turno || '';
    const ceco = this.lineaTemp?.ceco || '';
    const labor = this.lineaTemp?.labor || '';
    if (turno) {
      const turnoObj = this.maestras.turnos.find((t: any) => t.nombreTurno === turno);
      this.filteredCecosModal = turnoObj
        ? this.maestras.cecos.filter((c: any) => c.conturno?.includes(turnoObj.conturno || ''))
        : [...this.maestras.cecos];
    } else {
      this.filteredCecosModal = [...this.maestras.cecos];
    }
    if (ceco) {
      const cecoObj = this.maestras.cecos.find((c: any) => c.localname === ceco);
      this.filteredLaboresModal = cecoObj
        ? this.maestras.labores.filter((l: any) => l.ceco === (cecoObj.costcenter || ''))
        : [...this.maestras.labores];
    } else {
      this.filteredLaboresModal = [...this.maestras.labores];
    }
    if (ceco && labor) {
      const cecoObj = this.maestras.cecos.find((c: any) => c.localname === ceco);
      const laborObj = this.maestras.labores.find((l: any) => l.labor === labor);
      this.filteredProyectosModal = this.maestras.proyectos.filter(
        (p: any) =>
          p.ceco?.trim() === (cecoObj?.costcenter || '')?.trim() &&
          p.idlabor?.trim() === (laborObj?.idlabor || '')?.trim() &&
          p.idcultivo?.trim() === this.maestras.cultivoSeleccionado?.trim(),
      );
    } else {
      this.filteredProyectosModal = [...this.maestras.proyectos];
    }
  }

  async eliminarDetalleItem(index: number) {
    const detalle = this.detalles[index];
    if (detalle.id) await this.dexieService.deleteDetalleRequerimiento(detalle.id);
    this.detalles.splice(index, 1);
    this.alertService.mostrarInfo('Línea eliminada.');
  }

  obtenerDescripcionProducto(producto: any): string {
    if (typeof producto === 'string') {
      const item = this.maestras.items?.find((i: any) => i.codigo === producto || i.descripcion === producto);
      return item?.descripcion || producto;
    }
    return producto?.descripcion || String(producto || '');
  }

  actualizarUnidadMedidaDesdeProducto() {
    const producto = this.lineaTemp?.producto;
    if (producto) {
      const codigo = typeof producto === 'string' ? producto : (producto?.codigo ?? '');
      const codigoItem = codigo || this.lineaTemp?.codigo || '';
      const item = this.maestras.items.find((i: any) => i.codigo === codigoItem || i.id === producto || i.descripcion === producto);
      const unidadMedida = item?.um || item?.unidadMedida || this.maestras.obtenerUnidadMedidaProducto(producto);
      this.lineaTemp.unidadMedida = unidadMedida;
      this.maestras.unidadesMedidaFiltradas = [{ label: unidadMedida, value: unidadMedida }];
      this.lineaTemp.afectoIGV = item?.afectoIGV === 'N' ? 'N' : 'S';
      this.consultarStockItem(codigoItem || producto);
    }
  }

  consultarStockItem(producto: any) {
    const codigo = typeof producto === 'string' ? producto : (producto?.codigo ?? '');
    const idalmacen = this.maestras.almacenSeleccionado ||
                      this.maestras.configuracion?.idalmacen ||
                      (typeof producto === 'object' ? producto?.almacen : '');
    if (!codigo || !idalmacen) { this.stockActualLineaTemp = null; return; }
    this.consultandoStock = true;
    this.stockActualLineaTemp = null;
    this.requerimientosService.validarStockItems(idalmacen, [{ codigo, producto: codigo, cantidad: 0 }])
      .subscribe({
        next: (resp: any[]) => {
          const item = (resp || []).find((r: any) => r.codigo === codigo || r.iditem === codigo);
          this.stockActualLineaTemp = item?.stockDisponible ?? null;
          this.consultandoStock = false;
        },
        error: () => { this.stockActualLineaTemp = null; this.consultandoStock = false; },
      });
  }

  // â”€â”€ Guardar requerimiento ITEM â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  async guardarRequerimiento() {
    if (!this.maestras.fundoSeleccionado) {
      this.alertService.showAlert('Atención', 'Debes seleccionar un Fundo antes de guardar.', 'warning');
      return;
    }
    if (!this.requerimiento.glosa && !this.glosa) {
      this.alertService.showAlert('Atención', 'Debes ingresar una glosa antes de guardar.', 'warning');
      return;
    }
    if (!this.detalles || this.detalles.length === 0) {
      this.alertService.showAlert('Atención', 'Debes agregar al menos una línea de detalle antes de guardar.', 'warning');
      return;
    }
    // El almacén es obligatorio: todo requerimiento ITEM viaja a SPRING
    // (WH_Requisiciones.AlmacenCodigo) y sin él el despacho marca SIN STOCK
    const esTransferencia = this.TipoSelecionado === 'TRANSFERENCIA';
    const idAlmacenSync = esTransferencia
      ? this.maestras.almacenOrigen
      : (this.maestras.almacenes.find((a) => a.idalmacen == this.maestras.almacenSeleccionado)?.idalmacen || '');
    if (!idAlmacenSync) {
      this.alertService.showAlert('Atención',
        esTransferencia ? 'Debes seleccionar el almacén de origen antes de guardar.'
          : 'Debes seleccionar un almacén antes de guardar.', 'warning');
      return;
    }
    if (esTransferencia && !this.maestras.almacenDestino) {
      this.alertService.showAlert('Atención', 'Debes seleccionar el almacén de destino antes de guardar.', 'warning');
      return;
    }
    try {
      this.alertService.mostrarModalCarga();
      const idreq = this.modoEdicion ? this.requerimiento.idrequerimiento
        : this.maestras.usuario.sociedad + this.maestras.usuario.documentoidentidad + this.utilsService.formatoAnioMesDiaHoraMinSec();
      const detallesConIdReq = this.detalles.map((d) => ({ ...d, idrequerimiento: idreq }));
      const req: Requerimiento = {
        idrequerimiento: idreq,
        ruc: this.maestras.usuario.ruc,
        idfundo: this.maestras.fundoSeleccionado,
        idarea: this.maestras.areaSeleccionada,
        idclasificacion: this.TipoSelecionado === 'TRANSFERENCIA' ? 'TRA'
          : (this.maestras.clasificacionSeleccionado || (this.TipoSelecionado === 'COMPRA' ? 'CMP' : 'STO')),
        prioridad: this.SeleccionaPrioridadITEM ?? '1',
        nrodocumento: this.maestras.usuario.documentoidentidad,
        idalmacen: idAlmacenSync,
        idalmacendestino: this.TipoSelecionado === 'TRANSFERENCIA' ? this.maestras.almacenDestino : '',
        glosa: this.requerimiento.glosa || this.glosa,
        referenciaGasto: this.SeleccionaTipoGasto || '',
        eliminado: 0,
        tipo: 'ITEM',
        itemtipo: this.TipoSelecionado || this.requerimiento.itemtipo || 'CONSUMO',
        estados: 'PENDIENTE',
        fecha: new Date().toISOString(),
        almacen: this.maestras.almacenes.find((a) => a.idalmacen == idAlmacenSync)?.almacen || '',
        idproyecto: this.maestras.proyectoSeleccionado?.proyectoio ?? '',
        estado: 0,
        disabled: false,
        checked: false,
        despachado: false,
        detalle: detallesConIdReq,
      };
      await this.dexieService.detalles.where('idrequerimiento').equals(idreq).delete();
      await this.dexieService.detalles.bulkPut(detallesConIdReq);
      if (this.modoEdicion) {
        // Preservar el flag "fueEnviado": la edición regresa estado a 0, pero si
        // el requerimiento ya se sincronizó alguna vez no debe poder eliminarse.
        const fueEnviado = (this.requerimiento as any).fueEnviado === 1 || this.requerimiento.estado === 1 ? 1 : 0;
        await this.dexieService.requerimientos.where('idrequerimiento').equals(req.idrequerimiento).delete();
        await this.dexieService.requerimientos.put({ ...req, modificado: 1, fueEnviado } as any);
        const idx = this.requerimientos.findIndex((r) => r.idrequerimiento === req.idrequerimiento);
        if (idx !== -1) this.requerimientos[idx] = { ...req, fueEnviado };
        this.modoEdicion = false;
      } else {
        await this.dexieService.requerimientos.put(req);
        this.requerimientos.push({ ...req });
      }
      try {
        // TRANSFERENCIA no requiere aprobación: se crea como APROBADA y migra
        // directo a SPRING vía el endpoint de transferencias
        if (req.idarea && req.itemtipo !== 'TRANSFERENCIA') {
          const idrol = this.maestras.usuario?.idrol ?? '';
          const tipoAprobacion = req.itemtipo === 'CONSUMO' ? 'CONSUMO'
            : req.itemtipo === 'COMPRA'
              ? (idrol.includes('APLOGIST') && !idrol.includes('JLOLOGIST') ? 'COMPRA_AREA' : 'COMPRA')
            : 'ITEM';
          let errorEnvio: string | null = null;
          const envioAmbito = await this.aprobacionesAmbitosService.enviarSiCorresponde(
            { ruc: req.ruc, idrequerimiento: req.idrequerimiento, idarea: req.idarea, idfundo: req.idfundo },
            this.maestras.usuario.documentoidentidad,
          ).catch((e: any) => { errorEnvio = e?.message || 'No se pudo registrar la ruta de aprobación'; return undefined; });
          if (envioAmbito) {
            if (envioAmbito.estadoFinal && envioAmbito.estadoFinal !== req.estados) {
              req.estados = envioAmbito.estadoFinal;
              await this.dexieService.requerimientos.where('idrequerimiento').equals(req.idrequerimiento)
                .modify((r: any) => { r.estados = envioAmbito.estadoFinal; });
            }
          } else if (errorEnvio) {
            this.alertService.showAlert('Aviso',
              `El requerimiento quedó guardado pero no pudo enviarse a aprobación: ${errorEnvio}`, 'warning');
          } else {
            await this.aprobacionesAreaService.registrarRequerimiento({
              ruc: req.ruc, idrequerimiento: req.idrequerimiento,
              idarea: Number(req.idarea), tipoRequerimiento: tipoAprobacion,
              descripcion: req.glosa, usuarioSolicitud: this.maestras.usuario.documentoidentidad,
              glosa: req.glosa, monto: 0,
            }).toPromise();
            const respAsig: any = await this.aprobacionesAreaService.asignarAprobadoresRequerimiento({
              ruc: req.ruc, idrequerimiento: req.idrequerimiento,
              idarea: Number(req.idarea), tipoRequerimiento: tipoAprobacion,
              usuarioSolicitud: this.maestras.usuario.documentoidentidad,
            }).toPromise();
            // Si el backend auto-aprobó al registrar (jefe de área = solicitante),
            // el SP devuelve estadoFinal para reflejarlo de inmediato
            const estadoFinalLeg: string | undefined = (Array.isArray(respAsig) ? respAsig[0] : respAsig)?.estadoFinal;
            if (estadoFinalLeg && estadoFinalLeg !== req.estados) {
              req.estados = estadoFinalLeg;
              await this.dexieService.requerimientos.where('idrequerimiento').equals(req.idrequerimiento)
                .modify((r: any) => { r.estados = estadoFinalLeg; });
            }
          }
        }
      } catch { }
      this.alertService.cerrarModalCarga();
      this.ordenar();
      this.contarContadores();
      this.alertService.showAlert('Éxito', 'Requerimiento ITEM guardado correctamente.', 'success');
      this.detalles = [];
      this.mostrarFormulario = false;
      this.editIndex = -1;
    } catch (e) {
      this.alertService.cerrarModalCarga();
      this.alertService.showAlert('Error', 'Hubo un problema al guardar el Requerimiento ITEM.', 'error');
    }
  }

  // â”€â”€ SincronizaciÃ³n â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  async sincronizarRequerimiento() {
    if (this.requerimiento.detalle.length === 0) {
      this.alertService.showAlert('Alerta', 'Debe ingresar al menos un requerimiento', 'warning');
      return;
    }
    const claves = new Set<string>();
    const existeDuplicado = this.requerimiento.detalle.some((d: any) => {
      const key = `${d.codigo}-${d.turno || ''}-${d.activoFijo || d.activofijo || ''}`;
      if (claves.has(key)) return true;
      claves.add(key);
      return false;
    });
    if (existeDuplicado) {
      this.alertService.showAlert('Validación', 'Existen lineas duplicadas con el mismo codigo, turno y activo', 'warning');
      return;
    }
    // El almacén es obligatorio para que el requerimiento viaje a SPRING
    // (WH_Requisiciones.AlmacenCodigo) y pueda despacharse luego
    if (this.TipoSelecionado === 'TRANSFERENCIA') {
      if (!this.maestras.almacenOrigen || !this.maestras.almacenDestino) {
        this.alertService.showAlert('Validación', 'La transferencia requiere almacén de origen y destino.', 'warning');
        return;
      }
    } else if (!String(this.requerimiento.idalmacen || '').trim()) {
      this.alertService.showAlert('Validación', 'El requerimiento no tiene almacén asignado. Edítelo y seleccione un almacén antes de enviar.', 'warning');
      return;
    }
    const confirmacion = await this.alertService.showConfirm('Confirmación', '¿Desea enviar los datos?', 'warning');
    if (!confirmacion) return;
    this.maestras.sincronizando = true;
    this.maestras.progreso = 0;
    const prioridadFinal: PrioridadSpring = (this.SeleccionaPrioridadITEM || this.requerimiento.prioridad || '1') as PrioridadSpring;
    const idReq = this.modoEdicion && this.requerimiento.idrequerimiento
      ? this.requerimiento.idrequerimiento
      : this.maestras.usuario.sociedad + this.maestras.usuario.documentoidentidad + this.utilsService.formatoAnioMesDiaHoraMinSec();

    // TRANSFERENCIA: flujo especial → crear requerimiento de transferencia + migrar a SPRING automáticamente como APROBADA
    if (this.TipoSelecionado === 'TRANSFERENCIA') {
      try {
        const payloadTransf = {
          idrequerimiento: idReq,
          ruc: this.maestras.usuario.ruc,
          idfundo: this.requerimiento.idfundo,
          idarea: this.maestras.areaSeleccionada,
          idclasificacion: 'TRA',
          prioridad: prioridadFinal,
          nrodocumento: this.maestras.usuario.documentoidentidad,
          idalmacen: this.maestras.almacenOrigen,
          idalmacendestino: this.maestras.almacenDestino,
          glosa: this.requerimiento.glosa || '',
          referenciaGasto: this.SeleccionaTipoGasto || '',
          eliminado: 0, tipo: 'ITEM', itemtipo: 'TRANSFERENCIA', estados: 'APROBADA',
          almacenOrigen: this.maestras.almacenOrigen,
          almacenDestino: this.maestras.almacenDestino,
          usuario: this.maestras.usuario.documentoidentidad,
          cantidadItems: this.requerimiento.detalle.length,
          detalle: this.requerimiento.detalle.map((d: any) => ({
            codigo: d.codigo, tipoclasificacion: 'I', cantidad: d.cantidad,
            idproducto: d.producto || '', iddescripcion: d.descripcion || '',
            idproyecto: d.proyecto || '', idcentrocosto: d.ceco || '',
            idturno: d.turno || '', idlabor: d.labor || '', eliminado: 0,
            afectoIGV: d.afectoIGV === 'N' ? 'N' : 'S',
            activofijo: d.activoFijo || d.activofijo || '',
            // TODO(PARTIDA): subpresupuesto: d.subpresupuesto ?? null, partida: d.partida || '',
          })),
        };
        const resp = await this.transferenciaService.crearRequerimientoTransferencia(payloadTransf);
        const parsed = Array.isArray(resp) ? resp[0] : (typeof resp === 'string' ? JSON.parse(resp) : resp);
        if (parsed?.error) {
          this.alertService.showAlertError('Error', parsed.mensaje || parsed.error);
        } else {
          // Migrar a SPRING automáticamente (sin pasar por aprobación)
          await this.migrarTransferenciaASPRING(
            {
              idrequerimiento: idReq,
              detalle: this.requerimiento.detalle,
              glosa: this.requerimiento.glosa,
              idfundo: this.requerimiento.idfundo,
              almacenOrigen: this.maestras.almacenOrigen,
              almacenDestino: this.maestras.almacenDestino,
            },
            prioridadFinal,
          );
          await this.dexieService.requerimientos.update(this.requerimiento.id!, { estado: 1, fueEnviado: 1 } as any);
          await this.cargar();
          this.contarContadores();
        }
      } catch (e: any) {
        this.alertService.showAlertError('Error', e.message || 'No se pudo enviar el requerimiento de transferencia');
      } finally {
        this.maestras.sincronizando = false;
      }
      return;
    }

    const payload = [{
      idrequerimiento: idReq, ruc: this.maestras.usuario.ruc, idfundo: this.requerimiento.idfundo,
      idarea: this.maestras.areaSeleccionada, idclasificacion: this.requerimiento.idclasificacion,
      prioridad: prioridadFinal, nrodocumento: this.maestras.usuario.documentoidentidad,
      idalmacen: this.requerimiento.idalmacen,
      idalmacendestino: '',
      glosa: this.requerimiento.glosa || '', referenciaGasto: this.SeleccionaTipoGasto || '',
      eliminado: 0, tipo: this.requerimiento.tipo, itemtipo: this.requerimiento.itemtipo, estados: 'PENDIENTE',
      detalle: this.requerimiento.detalle.map((d: any) => ({
        codigo: d.codigo, tipoclasificacion: 'I', cantidad: d.cantidad,
        idproducto: d.producto || '', iddescripcion: d.descripcion || '',
        idproyecto: d.proyecto || '', idcentrocosto: d.ceco || '',
        idturno: d.turno || '', idlabor: d.labor || '', eliminado: 0,
        afectoIGV: d.afectoIGV === 'N' ? 'N' : 'S',
        activofijo: d.activoFijo || d.activofijo || '',
        // TODO(PARTIDA): subpresupuesto: d.subpresupuesto ?? null, partida: d.partida || '',
      })),
    }];
    this.requerimientosService.registrarRequerimientos(payload).subscribe({
      next: async (resp) => {
        if (Array.isArray(resp) && resp[0]?.errorgeneral === 0) {
          this.alertService.showAlert('Éxito', 'Requerimiento sincronizado correctamente', 'success');
          await this.dexieService.requerimientos.update(this.requerimiento.id!, { estado: 1, fueEnviado: 1 } as any);
          await this.cargar();
          this.contarContadores();
        } else {
          this.alertService.showAlertError('Error', 'Hubo un problema al sincronizar el requerimiento');
        }
        this.maestras.sincronizando = false;
      },
      error: () => {
        this.maestras.sincronizando = false;
        this.alertService.showAlertError('Error', 'No se pudo conectar con el servidor');
      },
    });
  }

  async sincronizarPendientes() {
    const pendientes = await this.dexieService.requerimientos
      .filter((r) => (r.estado === 0 || (r as any).modificado === 1) && r.estado !== 1).toArray();
    if (pendientes.length === 0) {
      this.alertService.showAlert('Información', 'No hay requerimientos pendientes por sincronizar', 'info');
      return;
    }
    const confirmar = await this.alertService.showConfirm('Confirmación', `Se sincronizarón ${pendientes.length} requerimientos ¿Desea continuar?`, 'warning');
    if (!confirmar) return;
    this.maestras.sincronizando = true;
    this.maestras.progreso = 0;

    // Requerimientos sin almacén no pueden viajar a SPRING
    // (WH_Requisiciones.AlmacenCodigo): se omiten del envío
    const omitidos = pendientes.filter((r: any) =>
      !String(r.idalmacen || '').trim() ||
      (r.itemtipo === 'TRANSFERENCIA' && !String(r.idalmacendestino || '').trim()));
    // Requerimientos sin líneas de detalle tampoco se envían:
    // el SP solo registraría la cabecera en logistica_req
    const omitidosSinDetalle = pendientes.filter((r: any) =>
      !omitidos.includes(r) && !(r.detalle || []).length);
    const pendientesValidos = pendientes.filter((r: any) =>
      !omitidos.includes(r) && !omitidosSinDetalle.includes(r));

    // TRANSFERENCIA no requiere aprobación: van por el endpoint dedicado
    // (APROBADA automática + migración directa a SPRING), no por el SP genérico
    const transferencias = pendientesValidos.filter((r: any) => r.itemtipo === 'TRANSFERENCIA');
    const normales = pendientesValidos.filter((r: any) => r.itemtipo !== 'TRANSFERENCIA');

    const idsOkTransf: string[] = [];
    const idsErrTransf: string[] = [];
    for (const req of transferencias) {
      try {
        const payloadTransf = {
          idrequerimiento: req.idrequerimiento,
          ruc: this.maestras.usuario.ruc,
          idfundo: req.idfundo,
          idarea: req.idarea,
          idclasificacion: 'TRA',
          prioridad: req.prioridad || '1',
          nrodocumento: this.maestras.usuario.documentoidentidad,
          idalmacen: req.idalmacen,
          idalmacendestino: req.idalmacendestino,
          glosa: req.glosa || '',
          referenciaGasto: req.referenciaGasto || '',
          eliminado: 0, tipo: 'ITEM', itemtipo: 'TRANSFERENCIA', estados: 'APROBADA',
          almacenOrigen: req.idalmacen,
          almacenDestino: req.idalmacendestino,
          usuario: this.maestras.usuario.documentoidentidad,
          cantidadItems: (req.detalle || []).length,
          detalle: (req.detalle || []).map((d: any) => ({
            codigo: d.codigo, tipoclasificacion: 'I', cantidad: d.cantidad,
            idproducto: d.producto || '', iddescripcion: d.descripcion || '',
            idproyecto: d.proyecto || '', idcentrocosto: d.ceco || '',
            idturno: d.turno || '', idlabor: d.labor || '', eliminado: 0,
            afectoIGV: d.afectoIGV === 'N' ? 'N' : 'S',
            activofijo: d.activoFijo || d.activofijo || '',
            // TODO(PARTIDA): subpresupuesto: d.subpresupuesto ?? null, partida: d.partida || '',
          })),
        };
        const respTransf = await this.transferenciaService.crearRequerimientoTransferencia(payloadTransf);
        const parsed = Array.isArray(respTransf) ? respTransf[0] : (typeof respTransf === 'string' ? JSON.parse(respTransf) : respTransf);
        if (parsed?.error) {
          console.error('Error creando transferencia', req.idrequerimiento, parsed);
          idsErrTransf.push(req.idrequerimiento);
          continue;
        }
        // Migrar a SPRING automáticamente (sin pasar por aprobación)
        const okSpring = await this.migrarTransferenciaASPRING(
          {
            idrequerimiento: req.idrequerimiento,
            detalle: req.detalle || [],
            glosa: req.glosa,
            idfundo: req.idfundo,
            almacenOrigen: req.idalmacen,
            almacenDestino: req.idalmacendestino,
          },
          (req.prioridad || '1') as PrioridadSpring,
          true,
        );
        if (okSpring) {
          idsOkTransf.push(req.idrequerimiento);
        } else {
          // La transferencia quedó creada como APROBADA pero sin migrar a SPRING:
          // igual se marca sincronizada y se puede reintentar desde Aprobados
          idsOkTransf.push(req.idrequerimiento);
          console.error('SPRING rechazó transferencia', req.idrequerimiento);
        }
      } catch (e) {
        console.error('Error sincronizando transferencia', req.idrequerimiento, e);
        idsErrTransf.push(req.idrequerimiento);
      }
    }
    if (idsOkTransf.length) {
      await this.dexieService.requerimientos
        .where('idrequerimiento').anyOf(idsOkTransf).modify({ estado: 1, fueEnviado: 1 });
    }

    if (normales.length === 0) {
      const msgOmitidos = (omitidos.length
        ? ` Omitidos ${omitidos.length} sin almacén (origen/destino).`
        : '') + (omitidosSinDetalle.length
        ? ` Omitidos ${omitidosSinDetalle.length} sin líneas de detalle.`
        : '');
      this.alertService.showAlert(
        idsErrTransf.length || omitidos.length || omitidosSinDetalle.length ? 'Sincronización parcial' : 'Éxito',
        (idsErrTransf.length
          ? `Transferencias enviadas: ${idsOkTransf.length}, con error: ${idsErrTransf.length}.`
          : 'Todos los requerimientos se sincronizaron correctamente.') + msgOmitidos,
        idsErrTransf.length || omitidos.length || omitidosSinDetalle.length ? 'warning' : 'success',
      );
      await this.cargar();
      this.contarContadores();
      await this.cargarPendientes();
      this.requerimientosOmitirValidacion.clear();
      this.maestras.progreso = 100;
      this.maestras.sincronizando = false;
      return;
    }

    const payload = normales.map((req: any) => ({
      idrequerimiento: req.idrequerimiento, ruc: this.maestras.usuario.ruc,
      idfundo: req.idfundo, idarea: req.idarea, idclasificacion: req.idclasificacion,
      prioridad: req.prioridad || '1', nrodocumento: this.maestras.usuario.documentoidentidad,
      idalmacen: req.idalmacen, idalmacendestino: req.itemtipo === 'TRANSFERENCIA' ? req.idalmacendestino : '',
      glosa: req.glosa || '', referenciaGasto: req.referenciaGasto || '',
      eliminado: 0, tipo: req.tipo, itemtipo: req.itemtipo, estados: 'PENDIENTE',
      detalle: (req.detalle || []).map((d: any) => ({
        codigo: d.codigo, tipoclasificacion: 'I', cantidad: d.cantidad,
        idproducto: d.producto || '', iddescripcion: d.descripcion || '',
        idproyecto: d.proyecto || '', idcentrocosto: d.ceco || '',
        idturno: d.turno || '', idlabor: d.labor || '', eliminado: 0,
        afectoIGV: d.afectoIGV === 'N' ? 'N' : 'S',
        activofijo: d.activoFijo || d.activofijo || '',
        // TODO(PARTIDA): subpresupuesto: d.subpresupuesto ?? null, partida: d.partida || '',
      })),
    }));
    try {
      const resp: any = await firstValueFrom(this.requerimientosService.registrarRequerimientos(payload));
      const resultado = resp?.[0];
      if (resultado?.errorgeneral === 1) {
        this.alertService.showAlert('Error', resultado.mensaje, 'error');
        return;
      }
      const idsConError: string[] = (resultado?.detalle || []).map((d: any) => d.id.split('-')[0]);
      const idsOk = normales.map((r) => r.idrequerimiento).filter((id) => !idsConError.includes(id));
      if (idsOk.length) {
        await this.dexieService.requerimientos.where('idrequerimiento').anyOf(idsOk).modify({ estado: 1, fueEnviado: 1 });
      }
      const totalErr = idsConError.length + idsErrTransf.length;
      const totalOk = idsOk.length + idsOkTransf.length;
      const msgOmitidos = (omitidos.length
        ? ` Omitidos ${omitidos.length} sin almacén (origen/destino).`
        : '') + (omitidosSinDetalle.length
        ? ` Omitidos ${omitidosSinDetalle.length} sin líneas de detalle.`
        : '');
      this.alertService.showAlert(
        totalErr || omitidos.length || omitidosSinDetalle.length ? 'Sincronización parcial' : 'Éxito',
        (totalErr ? `Sincronizados ${totalOk}, con error ${totalErr}.` : 'Todos los requerimientos se sincronizaron correctamente.') + msgOmitidos,
        totalErr || omitidos.length || omitidosSinDetalle.length ? 'warning' : 'success',
      );
      await this.cargar();
      this.contarContadores();
      await this.cargarPendientes();
      this.requerimientosOmitirValidacion.clear();
    } catch {
      this.alertService.showAlertError('Error', 'No se pudo conectar con el servidor');
    } finally {
      this.maestras.progreso = 100;
      this.maestras.sincronizando = false;
    }
  }

  editarLinea(index: number): void {
    this.editIndex = index;
    this.enModoEdicion = true;
    const det = this.detalles[index];
    let producto: any = null;
    const codigoDet = det.codigo || (typeof det.producto === 'object' ? det.producto?.codigo : '');
    const descripcionDet = typeof det.producto === 'string'
      ? det.producto
      : (typeof det.producto === 'object' ? det.producto?.descripcion : '');
    if (codigoDet) producto = this.maestras.items.find((it: any) => it.codigo === codigoDet);
    if (!producto && descripcionDet) producto = this.maestras.items.find((it: any) => it.descripcion === descripcionDet);
    console.log('🔍 editarLinea det:', det, 'producto encontrado:', producto, 'items count:', this.maestras.items.length);
    this.lineaTemp = {
      ...det,
      codigo: producto ? producto.codigo : (det.codigo || ''),
      producto: producto ? { ...producto } : null,
      proyecto: det.proyecto || '',
      ceco: det.ceco || '',
      labor: det.labor || '',
      turno: det.turno || '',
    };
    this.cecoModal = det.ceco || '';
    this.proyectoModal = det.proyecto || '';
    this.laborModal = det.labor || '';
    this.turnoModal = det.turno || '';
    this.filteredCecosModal = this.maestras.cecos.filter((c: any) => c.turno === this.turnoModal);
    const cecoObj = this.maestras.cecos.find((c: any) => c.localname === this.cecoModal);
    this.filteredLaboresModal = this.maestras.labores.filter((l: any) => l.ceco === (cecoObj?.costcenter || ''));
    this.filteredProyectosModal = this.maestras.proyectos;
    const um = (det as any).unidadMedida || (producto ? this.maestras.obtenerUnidadMedidaProducto(producto) : '');
    (this.lineaTemp as any).unidadMedida = um;
    if (um) this.maestras.unidadesMedidaFiltradas = [{ label: um, value: um }];
    this.modalAbierto = true;
  }

  guardarEdicionLinea(): void {
    if (this.editIndex === -1) return;
    this.detalles[this.editIndex] = { ...this.lineaTemp };
    this.cerrarModal();
    this.alertService.showAlert('Éxito', 'Linea actualizada correctamente', 'success');
  }

  async validarStockRequerimiento(requerimiento: any): Promise<boolean> {
    if (requerimiento.itemtipo !== 'CONSUMO') return true;
    if (this.requerimientosOmitirValidacion.has(requerimiento.idrequerimiento)) return true;
    const idalmacen = requerimiento.idalmacen;
    const detalles = requerimiento.detalle || [];
    if (!idalmacen || detalles.length === 0) return true;
    const itemsParaValidar = detalles.map((d: any) => ({
      codigo: d.codigo, producto: d.producto || d.idproducto, cantidad: d.cantidad,
    }));
    this.validandoStock = true;
    return new Promise((resolve) => {
      this.requerimientosService.validarStockItems(idalmacen, itemsParaValidar).subscribe({
        next: (resp) => {
          this.validandoStock = false;
          const resultado = resp || [];
          const itemsSinStock = resultado.filter(
            (item: any) => item.estadoStock === 'SIN_STOCK' || item.estadoStock === 'PARCIAL',
          );
          if (itemsSinStock.length > 0) {
            this.itemsStockValidacion = resultado;
            this.requerimientoValidandoStock = requerimiento;
            this.modalStockAbierto = true;
            resolve(false);
          } else {
            resolve(true);
          }
        },
        error: (err) => {
          this.validandoStock = false;
          console.error('Error al validar stock:', err);
          resolve(true);
        },
      });
    });
  }

  cerrarModalStock() {
    this.modalStockAbierto = false;
    this.itemsStockValidacion = [];
    this.requerimientoValidandoStock = null;
  }

  async confirmarAjusteStock(sincronizarCb: () => Promise<void>, editarCb: (idx: number) => void, cargarPendientesCb: () => Promise<void>) {
    if (!this.requerimientoValidandoStock) return;
    const todosConStockCero = this.itemsStockValidacion.every(
      (item: any) => item.cantidadAjustada === 0 || item.estadoStock === 'SIN_STOCK',
    );
    if (todosConStockCero) {
      let msg = 'Todos los items del requerimiento no tienen stock disponible:<br><br>';
      msg += '<table style="width:100%; font-size:0.85rem; border-collapse:collapse;">';
      msg += '<tr style="background:#f8f9fa;"><th style="padding:4px; border:1px solid #dee2e6;">Producto</th><th style="padding:4px; border:1px solid #dee2e6; text-align:center;">Solicitado</th><th style="padding:4px; border:1px solid #dee2e6; text-align:center;">Stock</th></tr>';
      for (const item of this.itemsStockValidacion) {
        msg += `<tr><td style="padding:4px; border:1px solid #dee2e6;">${item.producto}</td><td style="padding:4px; border:1px solid #dee2e6; text-align:center;">${item.cantidadSolicitada}</td><td style="padding:4px; border:1px solid #dee2e6; text-align:center; color:red;">${item.stockDisponible}</td></tr>`;
      }
      msg += '</table><br>¿Qué desea hacer?';
      const resultado = await this.alertService.showFourButtons(
        'Sin Stock Disponible', msg, 'warning',
        'Continuar con Cantidad Solicitada', 'Editar Productos', 'Eliminar Requerimiento', 'Cancelar',
      );
      if (resultado === 'button1') {
        this.requerimientosOmitirValidacion.add(this.requerimientoValidandoStock.idrequerimiento);
        this.cerrarModalStock();
        await sincronizarCb();
        return;
      } else if (resultado === 'button2') {
        const idReqEditar = this.requerimientoValidandoStock.idrequerimiento;
        this.cerrarModalStock();
        const idx = this.requerimientos.findIndex((r) => r.idrequerimiento === idReqEditar);
        if (idx >= 0) {
          editarCb(idx);
          setTimeout(() => {
            if (this.detalles?.length > 0) {
              this.editIndex = 0;
              const det = this.detalles[0];
              const prod = this.maestras.items.find((it: any) => it.descripcion === det.producto);
              this.lineaTemp = { ...det, producto: prod ? { ...prod } : null };
              this.modalAbierto = true;
            } else {
              this.modalAbierto = true;
            }
          }, 500);
        }
        return;
      } else if (resultado === 'button3') {
        try {
          const idReq = this.requerimientoValidandoStock.idrequerimiento;
          if (idReq && idReq.length > 10) {
            const bodyEliminar = {
              idrequerimiento: idReq, eliminado: 1,
              dnielimina: this.maestras.usuario?.documentoidentidad || '',
            };
            this.requerimientosService.eliminarRequerimiento(bodyEliminar).subscribe({
              next: async () => {
                await this.dexieService.requerimientos.delete(this.requerimientoValidandoStock.id);
                const idx2 = this.requerimientos.findIndex((r) => r.idrequerimiento === idReq);
                if (idx2 >= 0) this.requerimientos.splice(idx2, 1);
                await cargarPendientesCb();
                this.alertService.mostrarInfo('Requerimiento eliminado por falta de stock.');
                this.cerrarModalStock();
              },
              error: () => {
                this.alertService.showAlert('Error', 'No se pudo eliminar el requerimiento del servidor', 'error');
                this.cerrarModalStock();
              },
            });
            return;
          }
          await this.dexieService.requerimientos.delete(this.requerimientoValidandoStock.id);
          const idx3 = this.requerimientos.findIndex(
            (r) => r.idrequerimiento === this.requerimientoValidandoStock.idrequerimiento,
          );
          if (idx3 >= 0) this.requerimientos.splice(idx3, 1);
          await cargarPendientesCb();
          this.alertService.mostrarInfo('Requerimiento eliminado por falta de stock.');
          this.cerrarModalStock();
          return;
        } catch (error) {
          this.alertService.showAlert('Error', 'No se pudo eliminar el requerimiento', 'error');
          this.cerrarModalStock();
          return;
        }
      } else {
        this.cerrarModalStock();
        return;
      }
    }
    const detallesReq = [...(this.requerimientoValidandoStock.detalle || [])];
    for (const itemStock of this.itemsStockValidacion) {
      const di = detallesReq.findIndex((d: any) => d.codigo === itemStock.codigo);
      if (di >= 0) detallesReq[di].cantidad = itemStock.cantidadAjustada;
    }
    const detallesFiltrados = detallesReq.filter((d: any) => d.cantidad > 0);
    if (detallesFiltrados.length === 0) {
      this.alertService.showAlert('Sin Items', 'No quedan items con stock disponible. El requerimiento no puede continuar.', 'error');
      this.cerrarModalStock();
      return;
    }
    this.requerimientoValidandoStock.detalle = detallesFiltrados;
    const idReq = this.requerimientoValidandoStock.idrequerimiento;
    try {
      await this.dexieService.requerimientos.update(this.requerimientoValidandoStock.id, { detalle: detallesFiltrados, modificado: 1 });
      const detallesExistentes = await this.dexieService.detalles.where('idrequerimiento').equals(idReq).toArray();
      if (detallesExistentes.length > 0) {
        for (const detExistente of detallesExistentes) {
          if (!detExistente.id) continue;
          const detAct = detallesFiltrados.find((df: any) => df.codigo === detExistente.codigo);
          if (detAct) await this.dexieService.detalles.update(detExistente.id, { cantidad: detAct.cantidad });
          else await this.dexieService.detalles.delete(detExistente.id);
        }
      } else {
        for (const det of detallesFiltrados) await this.dexieService.detalles.add({ ...det, idrequerimiento: idReq });
      }
      const idx4 = this.requerimientos.findIndex((r) => r.idrequerimiento === idReq);
      if (idx4 >= 0) this.requerimientos[idx4].detalle = detallesFiltrados;
      const eliminados = detallesReq.length - detallesFiltrados.length;
      this.alertService.mostrarInfo(
        eliminados > 0 ? `Cantidades ajustadas. ${eliminados} item(s) eliminado(s) por falta de stock.` : 'Cantidades ajustadas segun stock disponible.',
      );
    } catch (error) {
      this.alertService.showAlert('Error', 'No se pudieron ajustar las cantidades', 'error');
      this.cerrarModalStock();
      return;
    }
    this.cerrarModalStock();
    await sincronizarCb();
  }

  async eliminarDesdeSeleccion(
    dataSelected: any[],
    lista: any[],
    contarCb: () => void,
    tabla: 'items' | 'commodity' | 'activoFijo' | 'activoFijoMenor' = 'items',
  ): Promise<any[]> {
    // Los requerimientos ya sincronizados no se pueden eliminar
    const eliminables = dataSelected.filter((i) => i?.estado !== 1 && i?.fueEnviado !== 1);
    if (eliminables.length === 0) {
      this.alertService.showAlert('Atención', 'No se puede eliminar: el requerimiento ya fue sincronizado.', 'warning');
      return lista;
    }
    const omitidos = dataSelected.length - eliminables.length;
    const mensaje = omitidos > 0
      ? `${omitidos} requerimiento(s) ya sincronizado(s) no se pueden eliminar. ¿Desea eliminar ${eliminables.length === 1 ? 'el seleccionado restante' : `los ${eliminables.length} seleccionados restantes`}?`
      : '¿Desea eliminar este requerimiento?';
    const confirmacion = await this.alertService.showConfirm('Confirmación', mensaje, 'warning');
    if (!confirmacion) return lista;
    for (const item of eliminables) {
      try {
        await this.eliminarRegistroPorTabla(tabla, item.idrequerimiento);
        const index = lista.findIndex((r) => r.idrequerimiento === item.idrequerimiento);
        if (index !== -1) lista.splice(index, 1);
        this.alertService.showAlert('Éxito', 'Requerimiento eliminado correctamente.', 'success');
        contarCb();
      } catch (error) {
        this.alertService.showAlert('Error', 'Ocurrió un error al eliminar el requerimiento.', 'error');
      }
    }
    return lista;
  }

  // Cada entidad tiene su propia tabla Dexie de cabecera y detalle; antes se
  // borraba siempre en "requerimientos", dejando huérfanos en las demás.
  private async eliminarRegistroPorTabla(
    tabla: 'items' | 'commodity' | 'activoFijo' | 'activoFijoMenor',
    idrequerimiento: string,
  ): Promise<void> {
    switch (tabla) {
      case 'commodity':
        await this.dexieService.detallesCommodity.where('idrequerimiento').equals(idrequerimiento).delete();
        await this.dexieService.deleteRequerimientoCommodity(idrequerimiento);
        break;
      case 'activoFijo':
        await this.dexieService.detallesActivoFijo.where('idrequerimiento').equals(idrequerimiento).delete();
        await this.dexieService.deleteRequerimientoActivoFijo(idrequerimiento);
        break;
      case 'activoFijoMenor':
        await this.dexieService.detallesActivoFijoMenor.where('idrequerimiento').equals(idrequerimiento).delete();
        await this.dexieService.deleteRequerimientoActivoFijoMenor(idrequerimiento);
        break;
      default:
        await this.dexieService.deleteRequerimiento(idrequerimiento);
    }
  }

  // Normaliza el código de ítem: rellena con ceros solo si es numérico;
  // los códigos alfanuméricos se conservan tal cual (acepta texto)
  private padCodigo(valor: any): string {
    const s = String(valor ?? '').trim();
    return /^\d+$/.test(s) ? s.padStart(6, '0') : s;
  }

  validarFila(row: DetalleExcelPreview, lineasPreview: DetalleExcelPreview[], activosFijos: any[]): void {
    row.errores = [];
    if (!row.codigo) {
      row.errores.push({ columna: 'Código', mensaje: 'Requerido' });
    } else {
      const codigoPadded = this.padCodigo(row.codigo);
      row.codigo = codigoPadded;
      const item = this.maestras.items.find((i: any) => i.codigo === codigoPadded);
      if (!item) {
        row.errores.push({ columna: 'Código', mensaje: 'No existe en almacén' });
      } else {
        row.descripcion = item.descripcion;
        row.unidadMedida = item.um || row.unidadMedida;
        row.afectoIGV = item.afectoIGV === 'N' ? 'N' : 'S';
      }
    }
    if (!row.cantidad || row.cantidad <= 0) row.errores.push({ columna: 'Cantidad', mensaje: 'Debe ser mayor a 0' });
    if (
      this.TipoSelecionado === 'CONSUMO' &&
      row.stockDisponible !== undefined &&
      row.stockDisponible !== null &&
      Number(row.cantidad) > row.stockDisponible
    ) {
      row.errores.push({ columna: 'Stock', mensaje: `Disponible: ${row.stockDisponible}` });
    }
    if (this.TipoSelecionado === 'CONSUMO' && !row.turno) {
      row.errores.push({ columna: 'Turno', mensaje: 'Requerido' });
    }
    if (row.activofijo && row.activofijo.toString().trim() !== '') {
      const activoExiste = activosFijos.some((af: any) => af.activo === row.activofijo);
      if (!activoExiste) row.errores.push({ columna: 'ActivoFijo', mensaje: 'No existe el activo fijo' });
    }
    this.validarAlmacenFila(row);
    row.error = row.errores.length > 0;
  }

  alertarAreaNoEncontrada(area: string): void {
    this.alertService.mostrarInfo(`Área "${area}" no encontrada en el catálogo. Verifique el área manualmente.`);
  }

  // Almacén de referencia de la carga masiva en curso: un solo almacén
  // por requerimiento (la cabecera solo guarda uno en logistica_req).
  almacenExcelRef = '';

  private validarAlmacenFila(row: DetalleExcelPreview): void {
    if (row.almacen && !row.idalmacen) {
      row.errores.push({ columna: 'Almacén', mensaje: 'No existe en la empresa' });
    } else if (this.almacenExcelRef && row.idalmacen && row.idalmacen !== this.almacenExcelRef) {
      row.errores.push({ columna: 'Almacén', mensaje: 'Debe ser un solo almacén por requerimiento' });
    }
  }

  // Aplica la columna ALMACEN (opcional) de la plantilla: resuelve cada valor
  // contra la maestra de la empresa, fija un solo almacén para el requerimiento
  // y completa las filas vacías con el almacén efectivo (detectado o el
  // configurado). Devuelve el idalmacen detectado en el archivo ('' si ninguno).
  private procesarAlmacenExcel(
    lineasPreview: DetalleExcelPreview[],
    revalidar: (fila: DetalleExcelPreview) => void,
  ): string {
    const ids = [
      ...new Set(
        lineasPreview
          .filter((l) => String(l.almacen ?? '').trim() !== '' && l.idalmacen)
          .map((l) => l.idalmacen as string),
      ),
    ];
    const idalmacenDetectado = ids[0] ?? '';
    const idalmacenFinal =
      idalmacenDetectado ||
      (this.maestras.almacenSeleccionado || this.maestras.configuracion?.idalmacen || '')
        .toString()
        .trim();
    this.almacenExcelRef = idalmacenFinal;
    if (idalmacenDetectado) {
      this.maestras.almacenSeleccionado = idalmacenDetectado;
    }
    const nombreFinal =
      this.maestras.almacenes.find((a: any) => a.idalmacen == idalmacenFinal)?.almacen ?? '';
    for (const l of lineasPreview) {
      if (String(l.almacen ?? '').trim() === '') {
        l.almacen = nombreFinal;
        l.idalmacen = idalmacenFinal;
      }
    }
    // Revalidar para aplicar la regla de almacén único y de existencia
    lineasPreview.forEach(revalidar);
    return idalmacenDetectado;
  }

  // Propaga el almacén elegido en el modal de vista previa a todas las
  // líneas (un solo almacén por requerimiento) y actualiza la referencia.
  aplicarAlmacenPreview(lineasPreview: DetalleExcelPreview[], idalmacen: string): void {
    const alm = (this.maestras.almacenes || []).find((a: any) => a.idalmacen == idalmacen);
    for (const l of lineasPreview) {
      l.idalmacen = idalmacen;
      l.almacen = alm?.almacen ?? '';
    }
    this.almacenExcelRef = idalmacen;
    if (idalmacen) {
      this.maestras.almacenSeleccionado = idalmacen;
    }
  }

  // Valida el stock de las líneas del preview contra el almacén del
  // requerimiento (CONSUMO). Se usa al cargar el Excel y cuando el usuario
  // cambia el almacén en el modal de vista previa.
  async validarStockLineas(
    lineasPreview: DetalleExcelPreview[],
    activosFijos: any[],
  ): Promise<void> {
    const idalmacen = (
      this.maestras.almacenSeleccionado ||
      this.maestras.configuracion?.idalmacen ||
      ''
    )
      .toString()
      .trim();
    if (!idalmacen || !lineasPreview.length) return;
    try {
      const resp: any[] = await firstValueFrom(
        this.requerimientosService.validarStockItems(
          idalmacen,
          lineasPreview.map((l) => ({ codigo: l.codigo, producto: l.codigo, cantidad: l.cantidad })),
        ),
      );
      const stockMap = new Map<string, any>();
      for (const r of resp || []) {
        const cod = r.codigo ?? r.iditem;
        if (cod !== undefined && cod !== null && cod !== '') {
          stockMap.set(this.padCodigo(cod), r);
        }
      }
      for (const fila of lineasPreview) {
        const res = stockMap.get(fila.codigo);
        if (res) {
          fila.stockDisponible = Number(res.stockDisponible ?? 0);
          fila.estadoStock = res.estadoStock;
        }
        // Revalidar para aplicar la regla de stock sobre la fila
        this.validarFila(fila, lineasPreview, activosFijos);
      }
    } catch (e) {
      console.error('No se pudo validar el stock de la carga masiva:', e);
    }
  }

  validarFilaCompra(row: DetalleExcelPreview): void {
    row.errores = [];
    if (!row.codigo) {
      row.errores.push({ columna: 'Código', mensaje: 'Requerido' });
    } else {
      const codigoPadded = this.padCodigo(row.codigo);
      row.codigo = codigoPadded;
      const item = this.maestras.items.find((i: any) => i.codigo === codigoPadded);
      if (!item) {
        row.errores.push({ columna: 'Código', mensaje: 'No existe en catálogo' });
      } else {
        row.descripcion = item.descripcion;
        row.unidadMedida = item.um || row.unidadMedida;
        row.afectoIGV = item.afectoIGV === 'N' ? 'N' : 'S';
      }
    }
    if (!row.cantidad || row.cantidad <= 0) {
      row.errores.push({ columna: 'Cantidad', mensaje: 'Debe ser mayor a 0' });
    }
    this.validarAlmacenFila(row);
    row.error = row.errores.length > 0;
  }

  async cargarExcelCompra(file: File): Promise<{ lineasPreview: DetalleExcelPreview[]; tieneErrores: boolean; puedeGuardar: boolean; areaDetectada: string; idAreaDetectada: string; responsableDetectado: string; idalmacenDetectado: string }> {
    await this.maestras.asegurarAlmacenes();
    const data = await file.arrayBuffer();
    const workbook = XLSX.read(data);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows: any[] = XLSX.utils.sheet_to_json(sheet, { defval: '' });
    const lineasPreview: DetalleExcelPreview[] = [];
    const lineasAgrupadas = new Map<string, DetalleExcelPreview>();
    let areaDetectada = '';
    let idAreaDetectada = '';
    let responsableDetectado = '';
    for (const r of rows) {
      const rawCodigo = r['COD MATERIAL'];
      const codigoPadded = rawCodigo !== undefined && rawCodigo !== ''
        ? this.padCodigo(rawCodigo)
        : '';
      const itemEncontrado = codigoPadded
        ? this.maestras.items.find((i: any) => i.codigo === codigoPadded)
        : undefined;
      if (!areaDetectada && r['AREA']) {
        areaDetectada = String(r['AREA']).trim();
        idAreaDetectada = this.maestras.resolverAreaDesdeTexto(areaDetectada);
      }
      if (!responsableDetectado && r['RESPONSABLE DE PEDIDO']) {
        responsableDetectado = String(r['RESPONSABLE DE PEDIDO']).trim();
      }
      // Búsqueda flexible de CECO (variantes de nombres de columna)
      const cecoRaw = r['CENTRO DE COSTO'] ?? r['CECO'] ?? r['CENTRO_COSTO'] ?? r['COST CENTER'] ?? '';
      // Búsqueda flexible de PROYECTO (variantes de nombres de columna)
      const proyectoRaw = r['PROYECTO'] ?? r['PROJECT'] ?? r['PROY'] ?? '';
      // Búsqueda flexible de ACTIVIDAD/LABOR
      const laborRaw = r['ACTIVIDAD'] ?? r['LABOR'] ?? r['ACTIVITY'] ?? '';
      // Búsqueda flexible de ALMACEN (columna opcional de la plantilla)
      const almacenRaw = String(
        r['ALMACEN'] ?? r['ALMACÉN'] ?? r['ALMACEN DESTINO'] ?? r['WAREHOUSE'] ?? '',
      ).trim();
      const almacenResuelto = almacenRaw
        ? this.maestras.resolverAlmacenDesdeTexto(almacenRaw)
        : null;

      // Búsqueda mejorada de CECO: localname exacto → localname parcial → costcenter → fallback
      let ceco = cecoRaw;
      if (cecoRaw && this.maestras.cecos) {
        // 1. Coincidencia exacta por localname
        const cecoExacto = this.maestras.cecos.find((c: any) => c.localname === cecoRaw);
        if (cecoExacto) {
          ceco = cecoExacto.localname;
        } else {
          // 2. Coincidencia parcial por localname (case-insensitive)
          const cecoSimilar = this.maestras.cecos.find((c: any) =>
            c.localname.toLowerCase().includes(cecoRaw.toLowerCase()) ||
            cecoRaw.toLowerCase().includes(c.localname.toLowerCase())
          );
          if (cecoSimilar) {
            ceco = cecoSimilar.localname;
          } else {
            // 3. Coincidencia por costcenter (código numérico)
            const cecoPorCodigo = this.maestras.cecos.find((c: any) => c.costcenter === cecoRaw);
            if (cecoPorCodigo) {
              ceco = cecoPorCodigo.localname;
            }
          }
        }
      }

      // Búsqueda aproximada de PROYECTO si no coincide exactamente
      let proyecto = proyectoRaw;
      if (proyectoRaw && this.maestras.proyectos) {
        const proyectoExacto = this.maestras.proyectos.find((p: any) => p.proyectoio === proyectoRaw);
        if (!proyectoExacto) {
          const proyectoSimilar = this.maestras.proyectos.find((p: any) =>
            p.proyectoio.toLowerCase().includes(proyectoRaw.toLowerCase()) ||
            proyectoRaw.toLowerCase().includes(p.proyectoio.toLowerCase())
          );
          proyecto = proyectoSimilar?.proyectoio || proyectoRaw;
        }
      }

      const fila: DetalleExcelPreview = {
        codigo: codigoPadded,
        descripcion: itemEncontrado?.descripcion ?? r['DESCRIPCION'] ?? '',
        cantidad: Number(r['CANT.'] ?? r['CANTIDAD'] ?? 0),
        unidadMedida: itemEncontrado?.um || r['UM'] || 'UND',
        turno: '',
        ceco: ceco || (this.maestras.cecoSeleccionado as any)?.localname || '',
        proyecto:
          String(proyecto ?? '').trim() ||
          (this.maestras.proyectoSeleccionado as any)?.proyectoio ||
          '',
        labor: laborRaw || (this.maestras.laborSeleccionado?.labor ?? ''),
        activofijo: '',
        afectoIGV: itemEncontrado?.afectoIGV === 'N' ? 'N' : 'S',
        almacen: almacenResuelto?.almacen ?? almacenRaw,
        idalmacen: almacenResuelto?.idalmacen ?? '',
        errores: [],
        error: false,
      };

      // Agrupar por código + almacén: si ya existe, sumar cantidad
      const claveFila = `${codigoPadded}|${fila.idalmacen ?? ''}`;
      if (lineasAgrupadas.has(claveFila)) {
        const filaExistente = lineasAgrupadas.get(claveFila)!;
        filaExistente.cantidad += fila.cantidad;
      } else {
        this.validarFilaCompra(fila);
        lineasAgrupadas.set(claveFila, fila);
      }
    }

    // Convertir Map a array
    lineasPreview.push(...lineasAgrupadas.values());
    // Columna ALMACEN (opcional): fija el almacén del requerimiento y
    // marca las filas que difieren del almacén elegido
    const idalmacenDetectado = this.procesarAlmacenExcel(lineasPreview, (f) =>
      this.validarFilaCompra(f),
    );
    if (idAreaDetectada) {
      this.maestras.areaSeleccionada = idAreaDetectada;
    }
    if (responsableDetectado) {
      const areaTexto = areaDetectada ? ` - ÁREA: ${areaDetectada}` : '';
      this.requerimiento.glosa = `REQUERIMIENTO DE COMPRA - SOLICITANTE: ${responsableDetectado}${areaTexto}`;
      this.glosa = this.requerimiento.glosa;
    }
    const tieneErrores = lineasPreview.some((r) => r.errores.length > 0);
    const puedeGuardar = !lineasPreview.some((l) => l.error);
    return { lineasPreview, tieneErrores, puedeGuardar, areaDetectada, idAreaDetectada, responsableDetectado, idalmacenDetectado };
  }

  async cargarExcel(file: File, activosFijos: any[]): Promise<{ lineasPreview: DetalleExcelPreview[]; tieneErrores: boolean; puedeGuardar: boolean; idalmacenDetectado: string }> {
    await this.maestras.asegurarAlmacenes();
    const data = await file.arrayBuffer();
    const workbook = XLSX.read(data);
    // La plantilla nueva trae hojas "Carga" y "Catalogo Items": leer por nombre
    // y caer a la primera hoja para compatibilidad con plantillas antiguas
    const sheetName =
      workbook.SheetNames.find((n) => /carga|plantilla|detalle/i.test(n)) ?? workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows: any[] = XLSX.utils.sheet_to_json(sheet, { defval: '' });
    const lineasPreview: DetalleExcelPreview[] = [];
    const lineasAgrupadas = new Map<string, DetalleExcelPreview>();
    for (const r of rows) {
      const rawCodigo = r['Cod. Item'];
      const codigoPadded = rawCodigo !== undefined && rawCodigo !== ''
        ? this.padCodigo(rawCodigo)
        : '';
      // Ignorar filas completamente vacías (separadores/instrucciones)
      if (codigoPadded === '' && (r['Cantidad'] === undefined || r['Cantidad'] === '')) continue;
      const itemEncontrado = codigoPadded
        ? this.maestras.items.find((i: any) => i.codigo === codigoPadded)
        : undefined;

      // Búsqueda flexible de CECO (variantes de nombres de columna)
      const cecoRaw = r['CECO'] ?? r['CENTRO DE COSTO'] ?? r['CENTRO_COSTO'] ?? r['COST CENTER'] ?? r['Centro Costo'] ?? r['Centro de costos'] ?? '';
      // Búsqueda flexible de PROYECTO
      const proyectoRaw = r['PROYECTO'] ?? r['PROJECT'] ?? r['PROY'] ?? r['Proyecto'] ?? '';
      // Búsqueda flexible de ALMACEN (columna opcional de la plantilla)
      const almacenRaw = String(
        r['ALMACEN'] ?? r['ALMACÉN'] ?? r['Almacén'] ?? r['WAREHOUSE'] ?? '',
      ).trim();
      const almacenResuelto = almacenRaw
        ? this.maestras.resolverAlmacenDesdeTexto(almacenRaw)
        : null;

      // Búsqueda mejorada de CECO: localname exacto → localname parcial → costcenter → fallback
      let ceco = cecoRaw;
      if (cecoRaw && this.maestras.cecos) {
        const cecoExacto = this.maestras.cecos.find((c: any) => c.localname === cecoRaw);
        if (cecoExacto) {
          ceco = cecoExacto.localname;
        } else {
          const cecoSimilar = this.maestras.cecos.find((c: any) =>
            c.localname.toLowerCase().includes(cecoRaw.toLowerCase()) ||
            cecoRaw.toLowerCase().includes(c.localname.toLowerCase())
          );
          if (cecoSimilar) {
            ceco = cecoSimilar.localname;
          } else {
            const cecoPorCodigo = this.maestras.cecos.find((c: any) => c.costcenter === cecoRaw);
            if (cecoPorCodigo) {
              ceco = cecoPorCodigo.localname;
            }
          }
        }
      }

      // Búsqueda mejorada de PROYECTO
      let proyecto = proyectoRaw;
      if (proyectoRaw && this.maestras.proyectos) {
        const proyectoExacto = this.maestras.proyectos.find((p: any) => p.proyectoio === proyectoRaw);
        if (!proyectoExacto) {
          const proyectoSimilar = this.maestras.proyectos.find((p: any) =>
            p.proyectoio.toLowerCase().includes(proyectoRaw.toLowerCase()) ||
            proyectoRaw.toLowerCase().includes(p.proyectoio.toLowerCase())
          );
          proyecto = proyectoSimilar?.proyectoio || proyectoRaw;
        }
      }

      const fila: DetalleExcelPreview = {
        codigo: codigoPadded,
        descripcion: itemEncontrado?.descripcion ?? r['Descripcion Item'] ?? '',
        cantidad: Number(r['Cantidad']),
        unidadMedida: itemEncontrado?.um || r['Unidad Medida'] || 'UND',
        turno: r['Turno'] || this.maestras.turnoSeleccionado || '',
        activofijo: r['ActivoFijo'],
        proyecto:
          String(proyecto ?? '').trim() ||
          (this.maestras.proyectoSeleccionado as any)?.proyectoio ||
          '',
        ceco:
          String(ceco ?? '').trim() ||
          (this.maestras.cecoSeleccionado as any)?.localname ||
          this.maestras.configuracion?.idceco ||
          '',
        labor: this.maestras.laborSeleccionado?.labor ?? '',
        afectoIGV: itemEncontrado?.afectoIGV === 'N' ? 'N' : 'S',
        almacen: almacenResuelto?.almacen ?? almacenRaw,
        idalmacen: almacenResuelto?.idalmacen ?? '',
        errores: [],
        error: false,
      };

      // Agrupar por código + almacén: si ya existe, sumar cantidad
      const claveFila = `${codigoPadded}|${fila.idalmacen ?? ''}`;
      if (lineasAgrupadas.has(claveFila)) {
        const filaExistente = lineasAgrupadas.get(claveFila)!;
        filaExistente.cantidad += fila.cantidad;
      } else {
        this.validarFila(fila, lineasPreview, activosFijos);
        lineasAgrupadas.set(claveFila, fila);
      }
    }

    // Convertir Map a array
    lineasPreview.push(...lineasAgrupadas.values());
    // Columna ALMACEN (opcional): fija el almacén del requerimiento antes de
    // validar el stock, y marca las filas que difieren del almacén elegido
    const idalmacenDetectado = this.procesarAlmacenExcel(lineasPreview, (f) =>
      this.validarFila(f, lineasPreview, activosFijos),
    );

    // Validación de stock en lote (solo CONSUMO, con almacén configurado)
    if (this.TipoSelecionado === 'CONSUMO' && lineasPreview.length) {
      await this.validarStockLineas(lineasPreview, activosFijos);
    }

    const tieneErrores = lineasPreview.some((r) => r.errores.length > 0);
    const puedeGuardar = !lineasPreview.some((l) => l.error);
    return { lineasPreview, tieneErrores, puedeGuardar, idalmacenDetectado };
  }

  guardarDetalleMasivo(lineasPreview: any[], puedeGuardar: boolean): DetalleRequerimiento[] | null {
    if (!puedeGuardar) {
      this.alertService.showAlertError('Error', 'Existen errores, corrijalos antes de guardar');
      return null;
    }
    const idReqActual = this.requerimiento?.idrequerimiento || '';
    const nuevos: DetalleRequerimiento[] = lineasPreview.map((l) => {
      // TODO(PARTIDA): herencia de partida global comentada hasta retomar desarrollo
      // const global = this.maestras.partidaSeleccionada;
      // const afeLinea = this.resolverAfeProyecto(l.proyecto);
      // const aplicaGlobal = !!global && !!afeLinea && String(global.proyecto).trim() === afeLinea;
      return {
        idrequerimiento: idReqActual,
        codigo: l.codigo,
        producto: l.descripcion,
        descripcion: l.descripcion,
        cantidad: l.cantidad,
        unidadMedida: l.unidadMedida || 'UND',
        proyecto: l.proyecto,
        ceco: l.ceco,
        turno: l.turno ?? '',
        labor: l.labor || (this.maestras.laborSeleccionado?.labor ?? ''),
        esActivoFijo: false,
        activoFijo: l.activofijo,
        afectoIGV: l.afectoIGV === 'N' ? 'N' : 'S',
        // TODO(PARTIDA):
        // partidaId: aplicaGlobal ? global!.id : '',
        // subpresupuesto: aplicaGlobal ? global!.subpresupuesto : undefined,
        // partida: aplicaGlobal ? String(global!.partida ?? '').trim() : '',
        // partidaDescripcion: aplicaGlobal ? String(global!.partida_descripcion ?? '').trim() : '',
        estado: 0,
      };
    });
    this.detalles.push(...nuevos);
    this.alertService.mostrarInfo('Carga masiva guardada correctamente');
    return nuevos;
  }

  async guardarLinea() {
    let prod: any = this.lineaTemp.producto;
    const codigoFromTemp = this.lineaTemp.codigo || (typeof prod === 'object' ? prod?.codigo : '');
    const descFromTemp = typeof prod === 'string'
      ? prod
      : (typeof prod === 'object' ? prod?.descripcion : '');
    const productoEncontrado = this.maestras.items.find((it: any) =>
      (codigoFromTemp && it.codigo === codigoFromTemp) ||
      (descFromTemp && it.descripcion === descFromTemp)
    );
    console.log('💾 guardarLinea lineaTemp:', this.lineaTemp, 'prod:', prod, 'encontrado:', productoEncontrado);
    if (!prod || !productoEncontrado) {
      console.warn('❌ guardarLinea rechazado: producto no seleccionado o no encontrado');
      this.alertService.showAlert('Campo requerido', 'Debes seleccionar un producto del listado.', 'warning'); return;
    }
    prod = productoEncontrado;
    if (!this.lineaTemp.cantidad || this.lineaTemp.cantidad <= 0) {
      this.alertService.showAlert('Campo inválido', 'La cantidad debe ser mayor a 0.', 'warning'); return;
    }
    const esCompraConsumo = this.TipoSelecionado === 'COMPRA' || this.TipoSelecionado === 'CONSUMO';
    if (esCompraConsumo && !this.lineaTemp.proyecto?.trim()) {
      this.alertService.showAlert('Campo requerido', 'Debes seleccionar un proyecto.', 'warning'); return;
    }
    if (esCompraConsumo && !this.lineaTemp.ceco?.trim()) {
      this.alertService.showAlert('Campo requerido', 'Debes seleccionar un CECO.', 'warning'); return;
    }
    if (this.TipoSelecionado === 'CONSUMO' && !this.lineaTemp.turno?.trim()) {
      this.alertService.showAlert('Campo requerido', 'Debes seleccionar un turno.', 'warning'); return;
    }
    if (esCompraConsumo && !this.lineaTemp.labor?.trim()) {
      this.alertService.showAlert('Campo requerido', 'Debes seleccionar una labor.', 'warning'); return;
    }
    if (this.lineaTemp.esActivoFijo && !this.lineaTemp.activoFijo) {
      this.alertService.showAlert('Advertencia', 'Debe ingresar el codigo de activo fijo.', 'warning'); return;
    }
    const productoSeleccionado = this.maestras.items.find((it: any) => it.codigo === prod.codigo);
    const idReqActual = this.requerimiento?.idrequerimiento || '';
    const nuevaLinea: DetalleRequerimiento = {
      idrequerimiento: idReqActual,
      codigo: prod.codigo,
      producto: productoSeleccionado?.descripcion ?? prod.descripcion ?? '',
      descripcion: '',
      cantidad: this.lineaTemp.cantidad,
      unidadMedida: this.lineaTemp.unidadMedida,
      proyecto: this.lineaTemp.proyecto,
      ceco: this.lineaTemp.ceco,
      turno: this.TipoSelecionado === 'COMPRA' ? '' : this.lineaTemp.turno,
      labor: this.lineaTemp.labor,
      esActivoFijo: this.lineaTemp.esActivoFijo,
      activoFijo: this.lineaTemp.activoFijo,
      afectoIGV: this.lineaTemp.afectoIGV === 'N' ? 'N' : 'S',
      // TODO(PARTIDA):
      // partidaId: this.lineaTemp.partidaId || '',
      // subpresupuesto: this.lineaTemp.subpresupuesto ?? undefined,
      // partida: this.lineaTemp.partida || '',
      // partidaDescripcion: this.lineaTemp.partidaDescripcion || '',
      estado: 0,
    };
    if (this.editIndex >= 0) {
      const idExistente = this.detalles[this.editIndex].id!;
      await this.dexieService.detalles.put({ id: idExistente, ...nuevaLinea });
      this.detalles[this.editIndex] = { id: idExistente, ...nuevaLinea };
    } else {
      delete (this.lineaTemp as any).id;
      const idNuevo = await this.dexieService.detalles.add({ ...nuevaLinea });
      this.detalles.push({ id: idNuevo, ...nuevaLinea });
    }
    // Sincronizar detalles con la cabecera activa y marcar modificado
    this.requerimiento.detalle = [...this.detalles];
    if (this.requerimiento.id) {
      await this.dexieService.requerimientos.update(this.requerimiento.id, { detalle: this.detalles, modificado: 1 });
    }
    const idxReq = this.requerimientos.findIndex((r) => r.idrequerimiento === this.requerimiento.idrequerimiento);
    if (idxReq >= 0) this.requerimientos[idxReq].detalle = [...this.detalles];
    this.cerrarModal();
    this.alertService.showAlert('Éxito', 'Linea guardada correctamente.', 'success');
    console.log('💾 guardarLinea final - detalles:', this.detalles);
  }

  insertarLineaEnTabla() {
    if (!this.lineaTemp.producto || !this.lineaTemp.cantidad || this.lineaTemp.cantidad <= 0) {
      this.alertService.showAlert('Validación', 'Complete los campos obligatorios: Producto y Cantidad', 'warning');
      return;
    }
    const ceco = this.lineaTemp.ceco || this.maestras.cecoSeleccionado?.localname || '';
    const proyecto = this.lineaTemp.proyecto || (this.maestras.proyectoSeleccionado ? String((this.maestras.proyectoSeleccionado as any).proyectoio) : '');
    const labor = this.lineaTemp.labor || this.maestras.laborSeleccionado?.labor || '';
    const turno = this.TipoSelecionado === 'COMPRA' ? '' : (this.lineaTemp.turno || this.maestras.turnoSeleccionado || '');
    const descripcion = this.obtenerDescripcionProducto(this.lineaTemp.producto) || '';
    const codigoProducto = (typeof this.lineaTemp.producto === 'string' ? this.lineaTemp.producto : this.lineaTemp.producto?.codigo) || this.lineaTemp.codigo || '';
    const nuevaLinea: any = {
      idrequerimiento: this.requerimiento?.idrequerimiento || '',
      codigo: codigoProducto,
      producto: descripcion,
      descripcion,
      cantidad: this.lineaTemp.cantidad,
      unidadMedida: this.lineaTemp.unidadMedida || '',
      proyecto, ceco, turno, labor,
      esActivoFijo: this.lineaTemp.esActivoFijo || false,
      activoFijo: this.lineaTemp.activoFijo || '',
      afectoIGV: this.lineaTemp.afectoIGV === 'N' ? 'N' : 'S',
      // TODO(PARTIDA):
      // partidaId: this.lineaTemp.partidaId || '',
      // subpresupuesto: this.lineaTemp.subpresupuesto ?? undefined,
      // partida: this.lineaTemp.partida || '',
      // partidaDescripcion: this.lineaTemp.partidaDescripcion || '',
      estado: 0,
      stockDisponible: this.stockActualLineaTemp,
    };
    // Misma clave de unicidad que el SP: codigo + turno + activofijo
    const keyNueva = `${nuevaLinea.codigo}-${nuevaLinea.turno || ''}-${nuevaLinea.activoFijo || ''}`;
    const yaExiste = this.lineasTemporales.some((l: any, i: number) =>
      i !== this.editingTempIndex &&
      `${l.codigo}-${l.turno || ''}-${l.activoFijo || l.activofijo || ''}` === keyNueva,
    );
    if (yaExiste) {
      this.alertService.showAlert('Validación', 'Ya existe una línea con el mismo código, turno y activo.', 'warning');
      return;
    }
    if (this.editingTempIndex >= 0) {
      this.lineasTemporales[this.editingTempIndex] = nuevaLinea;
      this.editingTempIndex = -1;
    } else {
      this.lineasTemporales.push(nuevaLinea);
    }
    this.inicializarVariablesModal();
    this.lineaTemp = {
      ...this.lineaTemp,
      codigo: '',
      producto: null,
      descripcion: '',
      cantidad: 0,
      unidadMedida: '',
      esActivoFijo: false,
      activoFijo: '',
      afectoIGV: 'S',
    };
  }

  registrarTodasLasLineas() {
    if (this.lineasTemporales.length === 0) {
      this.alertService.showAlert('Validación', 'Debe agregar al menos una linea', 'warning');
      return;
    }
    // El modal trabaja sobre el listado completo (existentes + nuevas)
    this.detalles = [...this.lineasTemporales];
    this.alertService.showAlert('Éxito', `${this.lineasTemporales.length} linea(s) agregada(s) correctamente`, 'success');
    this.cerrarModal();
  }

  onCheckChange(item: any, checked: boolean) {
    item.checked = checked;
    this.dataSelected = this.requerimientos.filter((r) => r.checked);
    this.verBotones = this.dataSelected.length > 0;
  }

  editarLineaTemporal(index: number): void {
    const linea = this.lineasTemporales[index];
    if (!linea) return;
    this.editingTempIndex = index;
    this.enModoEdicion = true;
    let producto: any = null;
    if ((linea as any).codigo) producto = this.maestras.items.find((it: any) => it.codigo === (linea as any).codigo);
    if (!producto && linea.producto) producto = this.maestras.items.find((it: any) => it.descripcion === linea.producto);
    this.lineaTemp = {
      ...linea,
      producto: producto ? { ...producto } : (linea.producto ?? null),
      proyecto: linea.proyecto || '',
      ceco: linea.ceco || '',
      labor: linea.labor || '',
      turno: linea.turno || '',
    };
    this.turnoModal = linea.turno || '';
    this.cecoModal = linea.ceco || '';
    this.laborModal = linea.labor || '';
    this.proyectoModal = linea.proyecto || '';
    this.filteredCecosModal = this.maestras.cecos.filter((c: any) => c.turno === this.turnoModal);
    const cecoObj = this.maestras.cecos.find((c: any) => c.localname === this.cecoModal);
    this.filteredLaboresModal = this.maestras.labores.filter((l: any) => l.ceco === (cecoObj?.costcenter || ''));
    this.filteredProyectosModal = this.maestras.proyectos;
    this.modalAbierto = true;
  }

  eliminarLineaTemporal(index: number): void {
    if (index < 0 || index >= this.lineasTemporales.length) return;
    this.lineasTemporales.splice(index, 1);
  }

  limpiarFormularioModal(): void {
    this.inicializarVariablesModal();
  }

  async eliminarLinea(index: number): Promise<void> {
    const detalle = this.detalles[index];
    const id = detalle?.id;
    if (id) await this.dexieService.deleteDetalleRequerimiento(id);
    this.detalles.splice(index, 1);
    this.requerimiento.detalle = [...this.detalles];
    if (this.requerimiento.id) {
      await this.dexieService.requerimientos.update(this.requerimiento.id, { detalle: this.detalles, modificado: 1 });
    }
    const idx = this.requerimientos.findIndex((r) => r.idrequerimiento === this.requerimiento.idrequerimiento);
    if (idx >= 0) this.requerimientos[idx].detalle = [...this.detalles];
    this.alertService.mostrarInfo('Línea eliminada.');
  }

  copiarLinea(index: number): void {
    const detalleOriginal = this.detalles[index];
    const producto = this.maestras.items?.find((it: any) => it.descripcion === detalleOriginal.producto);
    this.lineaTemp = { ...detalleOriginal, id: undefined, producto: producto ? { ...producto } : null };
    this.editIndex = -1;
    this.modalAbierto = true;
    this.alertService.mostrarInfo('Línea copiada. Modifica los campos y guarda.');
  }

  validarFilaSimple(row: DetalleExcelPreview, lineasPreview: DetalleExcelPreview[], activosFijos: any[]): void {
    this.validarFila(row, lineasPreview, activosFijos);
  }

  scrollLeft(): void {
    const container = document.querySelector('.tab-buttons-container') as HTMLElement;
    if (container) container.scrollLeft -= 200;
  }

  scrollRight(): void {
    const container = document.querySelector('.tab-buttons-container') as HTMLElement;
    if (container) container.scrollLeft += 200;
  }

  // ── Migración automática TRANSFERENCIA → SPRING ─────────────────────────
  private async migrarTransferenciaASPRING(
    reqTransf: {
      idrequerimiento: string;
      detalle: any[];
      glosa?: string;
      idfundo?: string;
      almacenOrigen?: string;
      almacenDestino?: string;
    },
    prioridad: PrioridadSpring,
    silencioso = false,
  ): Promise<boolean> {
    try {
      const usuario = this.maestras.usuario;
      const detalle = reqTransf.detalle;
      const first = detalle[0];

      const cecos = this.maestras.cecos || [];
      const proyectos = this.maestras.proyectos || [];
      const almacenes = this.maestras.almacenes || [];

      const cecoFirst = cecos.find((c: any) => c.localname === first?.ceco || c.idceco === first?.ceco);
      const proyectoFirst = proyectos.find((p: any) => p.proyectoio === first?.proyecto);

      const centroCostoDefault = cecoFirst?.costcenter ?? '0001';
      const proyectoAfeDefault = proyectoFirst?.afe ?? 'FUNDO HP';

      let almacenCodigo = reqTransf.almacenOrigen || 'H001';
      if (almacenCodigo && almacenCodigo.length <= 3 && !isNaN(Number(almacenCodigo))) {
        const almacenCompleto = almacenes.find((a: any) => a.idalmacen == almacenCodigo || a.almacen == almacenCodigo);
        almacenCodigo = almacenCompleto?.idalmacen ?? ('H' + almacenCodigo.padStart(3, '0'));
      }

      let almacenDestinoCodigo = reqTransf.almacenDestino || '';
      if (almacenDestinoCodigo && almacenDestinoCodigo.length <= 3 && !isNaN(Number(almacenDestinoCodigo))) {
        const almDest = almacenes.find((a: any) => a.idalmacen == almacenDestinoCodigo || a.almacen == almacenDestinoCodigo);
        almacenDestinoCodigo = almDest?.idalmacen ?? ('H' + almacenDestinoCodigo.padStart(3, '0'));
      }

      // Multiempresa: idempresa a 6 digitos + '00' (000008 -> '00000800')
      const companiaSocio = String(usuario.idempresa ?? '000008').padStart(6, '0') + '00';
      const unidadNegocio = companiaSocio === '00000800' ? '0001' : '0002';

      const payloadSpring = [
        {
          CompaniaSocio: companiaSocio,
          RequisicionNumero: '',
          Clasificacion: 'TRA',
          ComprasAlmacenFlag: 'A',
          AlmacenCodigo: almacenCodigo,
          MonedaCodigo: 'LO',
          FechaRequerida: new Date().toISOString(),
          FechaPreparacion: new Date().toISOString(),
          FechaAprobacion: new Date().toISOString(),
          PreparadaPor: usuario.documentoidentidad,
          AprobadaPor: usuario.documentoidentidad,
          PrecioTotal: 0,
          PrioridadCodigo: String(prioridad ?? '1'),
          DefaultPrime: centroCostoDefault,
          DefaultAfe: proyectoAfeDefault,
          CuantiaMonetariaPendienteFlag: 'N',
          UnidadNegocio: unidadNegocio,
          UnidadReplicacion: 'TRUJ',
          LocalForeignFlag: 'L',
          Comentarios: reqTransf.glosa || '',
          Estado: 'AP',
          UltimoUsuario: 'MISESF',
          UltimaFechaModif: new Date().toISOString(),
          UltimoUsuarioNumero: -1,
          TransaccionOperacion: '999',
          DefaultCampoReferencia: this.SeleccionaTipoGasto || '',
          RevisionTecnicaPendienteFlag: 'N',
          ClienteNumeroPedido: '',
          ViaTransporte: 'T',
          OrigenGeneracionFlag: 'L',
          DireccionDestino: almacenDestinoCodigo,
          origen: 'app_logistica',
          detalle: detalle.map((d: any, index: number) => {
            const ceco = cecos.find((c: any) => c.localname === d.ceco || c.idceco === d.ceco);
            const labor = this.maestras.labores?.find((l: any) => l.labor === d.labor);
            const itemCcostodestino = labor?.idlabor ?? (ceco?.costcenter || '');
            const itemMaestra = (this.maestras.items || []).find(
              (i: any) => i.codigo === d.codigo || i.item === d.codigo,
            );
            return {
              Secuencia: index + 1,
              TipoDetalle: 'ITEM',
              Item: d.codigo,
              Commodity: null,
              Condicion: '0',
              UnidadCodigo:
                d.unidadMedida || d.unidadmedida ||
                itemMaestra?.um || itemMaestra?.unidadCodigo || 'UND',
              Descripcion: d.producto || d.descripcion || '',
              ComprasAlmacenFlag: 'A',
              RedefinidoFlag: 'N',
              CantidadPedida: d.cantidad,
              CantidadOrdenCompra: 0,
              CantidadRecibida: 0,
              PrecioUnitario: 0,
              PrecioxCantidad: 0,
              CotizacionCantidad: 0,
              CotizacionPrecioUnitario: 0,
              CotizacionPrecioUnitarioconIGV: 0,
              CotizacionProveedor: 0,
              ControlPresupuestalFlag: 'S',
              Comentario: d.descripcion ?? '',
              CentroCosto: ceco?.costcenter ?? '',
              LoteProduccion: itemCcostodestino,
              Estado: 'PE',
              UltimoUsuario: 'MISESF',
              UltimaFechaModif: new Date().toISOString(),
              IGVExoneradoFlag: d.afectoIGV === 'N' ? 'S' : 'N',
              GenerarContratoFlag: 'N',
              // Partida presupuestal (opcional) → WH_RequisicionDetalle
              // TODO(PARTIDA):
              // PartidaPresupuestal: d.subpresupuesto != null ? String(d.subpresupuesto).padStart(4, '0') : null,
              // Partida: d.partida || null,
              // Activo fijo → WH_RequisicionDetalle.Activo
              Activo: d.activoFijo || d.activofijo || null,
              origen: 'app_logistica',
            };
          }),
          distribucion: detalle.map((d: any, index: number) => {
            const ceco = cecos.find((c: any) => c.localname === d.ceco || c.idceco === d.ceco);
            const labor = this.maestras.labores?.find((l: any) => l.labor === d.labor);
            const proyecto = proyectos.find((p: any) => p.proyectoio === d.proyecto);
            const itemEncontrado = (this.maestras.items || []).find((i: any) => i.item === d.codigo);
            // Cuenta del maestro de items: gasto primero, inventario como
            // respaldo (movimiento de almacén). Nunca una cuenta genérica.
            const cuentaItem = itemEncontrado?.cuentaGasto || itemEncontrado?.cuentaInventario;
            if (!cuentaItem) {
              throw new Error(`El item ${d.codigo} no tiene cuenta contable en la maestra`);
            }
            // Relacionar el turno del requerimiento con la maestra (get-turnos) para obtener codTurno
            const turnoValor = (d.turno || '').toString();
            const turno = this.maestras.turnos?.find((t: any) =>
              t.nombreTurno === turnoValor ||
              t.codTurno === turnoValor ||
              String(t.turno) === turnoValor ||
              String(t.id) === turnoValor
            );

            // Sucursal = idfundo a 4 dígitos (ej. '0801'), fallback: últimos 2 de idempresa + '01'
            let sucursalFormateada = reqTransf.idfundo;
            if (!sucursalFormateada || sucursalFormateada.length < 4) {
              sucursalFormateada = String(usuario.idempresa ?? '').slice(-2) + '01';
            }
            sucursalFormateada = String(sucursalFormateada).substring(0, 4).padStart(4, '0');

            // Monto = porcentaje; las líneas deben sumar 100. La última
            // absorbe el residuo de redondeo.
            const montoBase = (100 / detalle.length).toFixed(2);
            const montoLinea =
              index === detalle.length - 1
                ? (100 - Number(montoBase) * (detalle.length - 1)).toFixed(2)
                : montoBase;

            return {
              Secuencia: index + 1,
              Linea: 1,
              Account: cuentaItem,
              Afe: proyecto?.afe ?? proyectoAfeDefault,
              Monto: montoLinea,
              CentroCostoDestino: labor?.idlabor ?? (ceco?.costcenter || centroCostoDefault),
              Sucursal: sucursalFormateada,
              CampoReferencia: this.SeleccionaTipoGasto || 'GA',
              ReferenciaFiscal01: turno?.codTurno ?? '',
              // ✅ ReferenciaFiscal02: idcultivo (turno → ceco → parámetro)
              ReferenciaFiscal02: turno?.idcultivo ?? ceco?.idcultivo ?? this.maestras.cultivoSeleccionado ?? '',
              origen: 'app_logistica',
            };
          }),
        },
      ];

      const respSpring = await firstValueFrom(this.requerimientosService.getRegristroRequerimientoSPRING(payloadSpring));
      const resultadoSpring = Array.isArray(respSpring) ? respSpring[0] : respSpring;

      if (resultadoSpring?.errorgeneral === 0) {
        const correlativoSPRING = resultadoSpring.RequisicionNumero;
        const payloadActualizar = [{ idrequerimiento: reqTransf.idrequerimiento, RequisicionNumero: correlativoSPRING }];
        this.requerimientosService.getNumeroRequerimientoPRING(payloadActualizar).subscribe({
          next: () => {},
          error: (err: any) => console.error('Error al guardar número WHRQ:', err),
        });
        if (!silencioso) {
          this.alertService.showAlert('Éxito', `Requerimiento de transferencia enviado a SPRING (${correlativoSPRING})`, 'success');
        }
        return true;
      }
      console.error('Error SPRING TRANSFERENCIA:', respSpring);
      if (!silencioso) {
        this.alertService.showAlert('Aviso', 'Requerimiento creado como APROBADA pero no se pudo registrar en SPRING. Contacte a soporte.', 'warning');
      }
      return false;
    } catch (e: any) {
      console.error('Error migrarTransferenciaASPRING:', e);
      if (!silencioso) {
        this.alertService.showAlert('Aviso', 'Requerimiento creado como APROBADA pero falló la migración a SPRING. Contacte a soporte.', 'warning');
      }
      return false;
    }
  }

  // ── Plantillas de carga masiva ─────────────────────────────────────────────
  async descargarPlantillaCompra(): Promise<void> {
    await this.maestras.asegurarAlmacenes();
    if (!this.maestras.proyectos?.length) await this.maestras.ListarProyectos();
    const almacenes: any[] = this.maestras.almacenes || [];
    const proyectos: any[] = this.maestras.proyectos || [];

    const wb = new ExcelJS.Workbook();
    const headers = [
      'COD MATERIAL',
      'DESCRIPCION',
      'CANT.',
      'UM',
      'AREA',
      'RESPONSABLE DE PEDIDO',
      'CENTRO DE COSTO',
      'PROYECTO',
      'ACTIVIDAD',
      'ALMACEN',
    ];
    const ws = wb.addWorksheet('Plantilla Compra');
    ws.addRow(headers);
    ws.columns = headers.map(() => ({ width: 18 }));
    // Columna "COD MATERIAL" en formato texto: acepta letras y conserva ceros a la izquierda
    ws.getColumn('A').numFmt = '@';

    // Hoja "Listas": maestras de la empresa logueada para los desplegables
    const wsListas = wb.addWorksheet('Listas');
    wsListas.addRow(['ALMACEN', 'PROYECTO']);
    wsListas.columns = [{ width: 40 }, { width: 30 }];
    const maxListas = Math.max(almacenes.length, proyectos.length, 1);
    for (let i = 0; i < maxListas; i++) {
      wsListas.addRow([
        almacenes[i]?.almacen ?? almacenes[i]?.idalmacen ?? null,
        proyectos[i]?.proyectoio ?? null,
      ]);
    }
    const listaRef = (col: string, n: number) =>
      `'Listas'!$${col}$2:$${col}$${Math.max(n, 1) + 1}`;
    // Desplegables en la hoja Plantilla Compra (columnas H=PROYECTO, J=ALMACEN)
    const dvConfig: [string, string][] = [
      ['H', listaRef('B', proyectos.length)],
      ['J', listaRef('A', almacenes.length)],
    ];
    for (const [col, ref] of dvConfig) {
      for (let rowNum = 2; rowNum <= 500; rowNum++) {
        ws.getCell(`${col}${rowNum}`).dataValidation = {
          type: 'list', allowBlank: true, formulae: [ref],
        };
      }
    }

    // Hoja "Instrucciones"
    const wsInst = wb.addWorksheet('Instrucciones');
    wsInst.columns = [{ width: 110 }];
    [
      'PLANTILLA DE CARGA MASIVA - REQUERIMIENTO DE COMPRA',
      '',
      '1. Llene la hoja "Plantilla Compra" con los ítems del requerimiento.',
      '2. Las columnas PROYECTO y ALMACEN tienen listas desplegables con los',
      '   valores de las maestras (hoja "Listas").',
      '3. La columna ALMACEN es opcional. Si la deja vacía se usa el almacén',
      '   configurado en parámetros. Todas las filas deben usar el mismo almacén.',
      `Generado: ${new Date().toLocaleString('es-PE')}`,
    ].forEach((t) => wsInst.addRow([t]));

    const buffer = await wb.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], { type: 'application/octet-stream' }),
      'plantilla_carga_masiva_compra.xlsx',
    );
  }

  async descargarPlantillaConsumo(): Promise<void> {
    await this.maestras.asegurarAlmacenes();
    const almacenes: any[] = this.maestras.almacenes || [];
    const idalmacen = (
      this.maestras.almacenSeleccionado ||
      this.maestras.configuracion?.idalmacen ||
      ''
    ).toString().trim();
    const catalogo: any[] = this.maestras.itemsFiltrados || [];

    // Stock del catálogo en una sola llamada batch
    const stockPorItem = new Map<string, number>();
    let stockOk = false;
    if (idalmacen && catalogo.length) {
      try {
        const resp: any[] = await firstValueFrom(
          this.requerimientosService.validarStockItems(
            idalmacen,
            catalogo.map((i: any) => ({ codigo: i.codigo, producto: i.codigo, cantidad: 0 })),
          ),
        );
        for (const r of resp || []) {
          const cod = r.codigo ?? r.iditem;
          if (cod !== undefined && cod !== null && cod !== '') {
            stockPorItem.set(this.padCodigo(cod), Number(r.stockDisponible ?? 0));
          }
        }
        stockOk = true;
      } catch (e) {
        console.error('No se pudo obtener el stock para la plantilla:', e);
      }
    }
    if (!stockOk && catalogo.length) {
      this.alertService.mostrarInfo(
        'No se pudo obtener el stock actualizado. La plantilla se generó sin la columna de stock.',
      );
    }

    const wb = new ExcelJS.Workbook();
    const ahora = new Date();
    const fechaGen = ahora.toLocaleString('es-PE');

    // Hoja "Carga": la que el usuario llena
    const headers = [
      'Cod. Item',
      'Descripcion Item',
      'Cantidad',
      'Unidad Medida',
      'Turno',
      'ActivoFijo',
      'CECO',
      'PROYECTO',
      'ALMACEN',
    ];
    const wsCarga = wb.addWorksheet('Carga');
    wsCarga.addRow(headers);
    wsCarga.columns = headers.map(() => ({ width: 18 }));
    // Columna "Cod. Item" en formato texto: acepta letras y conserva ceros a la izquierda
    wsCarga.getColumn('A').numFmt = '@';

    // Hoja "Listas": maestras para los desplegables de la hoja Carga
    const cecos: any[] = this.maestras.cecos || [];
    const turnos: any[] = this.maestras.turnos || [];
    const proyectos: any[] = this.maestras.proyectos || [];
    const labores: any[] = this.maestras.labores || [];
    const wsListas = wb.addWorksheet('Listas');
    wsListas.addRow(['CECO', 'TURNO', 'PROYECTO', 'LABOR', 'ALMACEN']);
    wsListas.columns = [{ width: 40 }, { width: 20 }, { width: 30 }, { width: 30 }, { width: 40 }];
    const maxListas = Math.max(cecos.length, turnos.length, proyectos.length, labores.length, almacenes.length, 1);
    for (let i = 0; i < maxListas; i++) {
      wsListas.addRow([
        cecos[i]?.localname ?? null,
        turnos[i]?.nombreTurno ?? turnos[i]?.id ?? null,
        proyectos[i]?.proyectoio ?? null,
        labores[i]?.labor ?? null,
        almacenes[i]?.almacen ?? almacenes[i]?.idalmacen ?? null,
      ]);
    }

    // Desplegables en la hoja Carga (columnas E=Turno, G=CECO, H=PROYECTO, I=ALMACEN)
    const listaRef = (col: string, n: number) => `'Listas'!$${col}$2:$${col}$${Math.max(n, 1) + 1}`;
    const dvConfig: [string, string][] = [
      ['E', listaRef('B', turnos.length)],
      ['G', listaRef('A', cecos.length)],
      ['H', listaRef('C', proyectos.length)],
      ['I', listaRef('E', almacenes.length)],
    ];
    for (const [col, ref] of dvConfig) {
      for (let rowNum = 2; rowNum <= 500; rowNum++) {
        wsCarga.getCell(`${col}${rowNum}`).dataValidation = {
          type: 'list', allowBlank: true, formulae: [ref],
        };
      }
    }

    // Hoja "Catalogo Items": referencia con stock del almacén configurado
    const catalogoOrdenado = [...catalogo].sort((a: any, b: any) =>
      String(a.descripcion ?? '').localeCompare(String(b.descripcion ?? '')),
    );
    const wsCatalogo = wb.addWorksheet('Catalogo Items');
    wsCatalogo.columns = [{ width: 12 }, { width: 60 }, { width: 10 }, { width: 18 }];
    wsCatalogo.addRow([
      `Catálogo de ítems del almacén ${idalmacen || '(no configurado)'} — generado ${fechaGen}`,
    ]);
    wsCatalogo.addRow([]);
    wsCatalogo.addRow(['CODIGO', 'DESCRIPCION', 'UM', 'STOCK DISPONIBLE']);
    for (const i of catalogoOrdenado) {
      const cod = this.padCodigo(i.codigo);
      wsCatalogo.addRow([
        cod,
        i.descripcion ?? '',
        i.um ?? i.unidadMedida ?? '',
        stockOk ? (stockPorItem.get(cod) ?? 0) : 'N/D',
      ]);
    }
    if (catalogoOrdenado.length) {
      wsCatalogo.autoFilter = { from: 'A3', to: `D${3 + catalogoOrdenado.length}` };
    }

    // Hoja "Instrucciones"
    const wsInst = wb.addWorksheet('Instrucciones');
    wsInst.columns = [{ width: 110 }];
    [
      'PLANTILLA DE CARGA MASIVA - REQUERIMIENTO DE CONSUMO',
      '',
      '1. Llene la hoja "Carga" con los ítems del requerimiento.',
      '2. La hoja "Catalogo Items" muestra los ítems del almacén configurado y su stock disponible.',
      '3. Copie el CODIGO del catálogo a la columna "Cod. Item"; la descripción y unidad de medida',
      '   se completan automáticamente al cargar el archivo.',
      '4. Las columnas Turno, CECO, PROYECTO y ALMACEN tienen listas desplegables con los',
      '   valores de las maestras (hoja "Listas"). Si las deja vacías se usa lo configurado',
      '   en parámetros. ALMACEN es opcional pero todas las filas deben usar el mismo.',
      '5. La cantidad no puede superar el stock disponible del almacén.',
      '6. El stock se valida nuevamente al cargar el archivo y al aprobar el requerimiento.',
      '',
      `Generado: ${fechaGen}`,
    ].forEach((t) => wsInst.addRow([t]));

    const stamp = `${ahora.getFullYear()}${String(ahora.getMonth() + 1).padStart(2, '0')}${String(
      ahora.getDate(),
    ).padStart(2, '0')}_${String(ahora.getHours()).padStart(2, '0')}${String(
      ahora.getMinutes(),
    ).padStart(2, '0')}`;
    const buffer = await wb.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], { type: 'application/octet-stream' }),
      `plantilla_carga_masiva_consumo_${stamp}.xlsx`,
    );
  }
}
