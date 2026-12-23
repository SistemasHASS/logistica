import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { DexieService } from '@/app/shared/dixiedb/dexie-db.service';
import { AlertService } from '@/app/shared/alertas/alerts.service';
import { UtilsService } from '@/app/shared/utils/utils.service';
import { RequerimientosService } from '@/app/modules/main/services/requerimientos.service';
import { AprobacionesAreaService } from '@/app/modules/main/services/aprobaciones-area.service';
import { AprobacionesAmbitosService } from '@/app/modules/main/services/aprobaciones-ambitos.service';
import { PrioridadRequerimientoService } from '@/app/shared/services/prioridad-requerimiento.service';
import { RequerimientoCommodity, DetalleRequerimientoCommodity } from '@/app/shared/interfaces/Tables';
import { PrioridadSpring } from '@/app/shared/interfaces/PrioridadRequerimiento';
import { RequerimientosMaestrasService } from './requerimientos-maestras.service';
import { RequerimientosSyncService } from './requerimientos-sync.service';

@Injectable({ providedIn: 'root' })
export class RequerimientosCommodityService {

  requerimientosCommodity: RequerimientoCommodity[] = [];
  requerimientoCommodity: RequerimientoCommodity = this.emptyReq();
  detallesCommodity: DetalleRequerimientoCommodity[] = [];
  lineaTempCommodity: DetalleRequerimientoCommodity = this.emptyDetalle();

  mostrarFormularioCommodity = false;
  modoEdicionCommodity = false;
  commodityEditIndex = -1;
  modalAbiertoCommodity = false;

  sinenviarCommodity = 0;
  enviadosCommodity = 0;

  glosaCommodity = '';
  seleccionaProveedor = '';
  SeleccionaServicio = '';
  SeleccionaSubServicio = '';
  SeleccionaPrioridadCOMMODITY: PrioridadSpring | '' = '';
  opcionesPrioridadCOMMODITY: { value: PrioridadSpring; label: string; descripcion: string }[] = [];

  verBotones = false;
  dataSelectedCommodity: any[] = [];
  itemTipoSeleccionado: 'CONSUMO' | 'COMPRA' | 'SERVICIO' = 'COMPRA';

  // === FLUJO COMPRA/SERVICIO ===
  tipoRequerimientoSeleccionado: 'COMPRA' | 'SERVICIO' | null = null;
  mostrarConfiguracion = false;
  configuracionGuardada = false;

  // Configuración COMPRA
  configCompra = {
    fundo: '',
    cultivo: '',
    area: '',
    ceco: '',
    labor: '',
    proyecto: '',
    almacen: ''
  };

  // Configuración SERVICIO
  configServicio = {
    area: '',
    servicio: '',
    ceco: '',
    turno: '',
    labor: '',
    proyecto: ''
  };

  constructor(
    private dexieService: DexieService,
    private alertService: AlertService,
    private utilsService: UtilsService,
    private requerimientosService: RequerimientosService,
    private aprobacionesAreaService: AprobacionesAreaService,
    private aprobacionesAmbitosService: AprobacionesAmbitosService,
    public prioridadService: PrioridadRequerimientoService,
    private maestras: RequerimientosMaestrasService,
    private syncService: RequerimientosSyncService,
  ) {}

  private emptyReq(): RequerimientoCommodity {
    return {
      idrequerimiento: '', fecha: '', proveedor: '', servicio: '', descripcion: '',
      almacen: '', glosa: '', tipo: '', itemtipo: '', ruc: '', estados: 'PENDIENTE', idfundo: '',
      idarea: '', idclasificacion: '', prioridad: '', nrodocumento: '', idalmacen: '',
      idalmacendestino: '', idproyecto: '', estado: 0, disabled: false, checked: false,
      eliminado: 0, detalleCommodity: [],
    };
  }

  private emptyDetalle(): DetalleRequerimientoCommodity {
    return {
      idrequerimiento: '', codigo: '', descripcion: '', glosa: '', proveedor: '', cantidad: 0,
      proyecto: '', ceco: '', turno: '', labor: '', esActivoFijo: false, activoFijo: '', estado: 0,
    };
  }

  // Descripcion que viaja al detalle (y luego a CompromisoDetalle.Descripcion en SPRING):
  // "subservicio - glosa", acotada a 500 chars por descripcionServicio VARCHAR(500)
  private descripcionDetalleSync(d: any): string {
    const glosa = (d.glosa || '').trim();
    const texto = glosa ? `${d.descripcion} - ${glosa}` : d.descripcion;
    return (texto || '').substring(0, 500);
  }

  async cargar() {
    const todos = await this.dexieService.showRequerimientoCommodity();
    this.requerimientosCommodity = todos.filter(
      (r: any) =>
        r.nrodocumento === this.maestras.usuario?.documentoidentidad &&
        !this.syncService.debeOcultar(r.estados),
    );
    this.ordenar();
    this.contarContadores();
  }

  inicializarEstado() {
    // Verificar si hay configuración previa, si no, mostrar selección de tipo
    if (!this.configuracionGuardada && !this.tipoRequerimientoSeleccionado) {
      this.mostrarFormularioCommodity = false;
      this.mostrarConfiguracion = false;
    }
  }

  ordenar() {
    this.requerimientosCommodity.sort((a, b) => {
      if (a.estado !== b.estado) return a.estado - b.estado;
      return new Date(b.fecha).getTime() - new Date(a.fecha).getTime();
    });
  }

  contarContadores() {
    this.sinenviarCommodity = this.requerimientosCommodity.filter((r) => r.estado === 0).length;
    this.enviadosCommodity = this.requerimientosCommodity.filter((r) => r.estado === 1).length;
  }

  async nuevo() {
    this.requerimientoCommodity = this.emptyReq();
    this.detallesCommodity = [];
    this.glosaCommodity = await this.maestras.generarGlosaAutomatica();
    this.mostrarFormularioCommodity = true;
    this.modoEdicionCommodity = false;
    this.opcionesPrioridadCOMMODITY = this.prioridadService.obtenerOpcionesPrioridad('COMPRA');
    this.SeleccionaPrioridadCOMMODITY = '1';
    const tipoConfig = localStorage.getItem('tipoRequerimientoConfig') as 'COMPRA' | 'SERVICIO' | null;
    this.itemTipoSeleccionado = tipoConfig === 'SERVICIO' ? 'SERVICIO' : 'COMPRA';
    this.tipoRequerimientoSeleccionado = tipoConfig || null;
    this.configuracionGuardada = true;
    this.maestras.clasificacionSeleccionado = 'SER';
    if (this.maestras.configuracion?.idalmacen) {
      this.maestras.almacenSeleccionado = this.maestras.configuracion.idalmacen;
    }
  }

  editar(index: number) {
    const req = this.requerimientosCommodity[index];
    if (!req) return;
    this.mostrarFormularioCommodity = true;
    this.modoEdicionCommodity = true;
    this.configuracionGuardada = true;
    this.commodityEditIndex = index;
    this.opcionesPrioridadCOMMODITY = this.prioridadService.obtenerOpcionesPrioridad('COMPRA');
    this.requerimientoCommodity = { ...req };
    this.detallesCommodity = req.detalleCommodity?.length ? req.detalleCommodity : (req as any).detalle || [];
    this.maestras.fundoSeleccionado = req.idfundo;
    this.maestras.areaSeleccionada = req.idarea;
    this.maestras.almacenSeleccionado = req.idalmacen;
    const tipoConfig = localStorage.getItem('tipoRequerimientoConfig') as 'COMPRA' | 'SERVICIO' | null;
    this.itemTipoSeleccionado = (req.itemtipo as 'COMPRA' | 'SERVICIO') || tipoConfig || 'COMPRA';
    this.maestras.clasificacionSeleccionado = req.idclasificacion;
    this.SeleccionaPrioridadCOMMODITY = req.prioridad as PrioridadSpring | '';
    const proyectoObj = this.maestras.proyectos.find((p) => p.idproyecto === req.idproyecto);
    this.maestras.proyectoSeleccionado = proyectoObj || null;
    this.seleccionaProveedor = req.proveedor;
    this.SeleccionaServicio = req.servicio;
    this.glosaCommodity = req.glosa;
    this.modalAbiertoCommodity = false;
  }

  async eliminar(index: number) {
    const req = this.requerimientosCommodity[index];
    if (req?.estado === 1 || (req as any)?.fueEnviado === 1) {
      this.alertService.showAlert('Atención', 'No se puede eliminar: el requerimiento ya fue sincronizado.', 'warning');
      return;
    }
    const confirmacion = await this.alertService.showConfirm('Confirmación', '¿Desea eliminar este requerimiento?', 'warning');
    if (!confirmacion) return;
    try {
      await this.dexieService.detallesCommodity.where('idrequerimiento').equals(req.idrequerimiento).delete();
      await this.dexieService.deleteRequerimientoCommodity(req.idrequerimiento);
      this.requerimientosCommodity.splice(index, 1);
      this.contarContadores();
      this.ordenar();
      this.alertService.showAlert('Éxito', 'Requerimiento eliminado correctamente.', 'success');
    } catch (error) {
      this.alertService.showAlert('Error', 'Ocurrió un error al eliminar el requerimiento.', 'error');
    }
  }

  async guardar() {
    if (!this.maestras.fundoSeleccionado) {
      this.alertService.showAlert('Atención', 'Debes seleccionar un Fundo antes de guardar.', 'warning');
      return;
    }
    if (!this.glosaCommodity) {
      this.alertService.showAlert('Atención', 'Debes ingresar una glosa antes de guardar.', 'warning');
      return;
    }
    if (!this.detallesCommodity || this.detallesCommodity.length === 0) {
      this.alertService.showAlert('Atención', 'Debes agregar al menos una línea de detalle antes de guardar.', 'warning');
      return;
    }
    try {
      this.alertService.mostrarModalCarga();
      const almacenObj = this.maestras.almacenes.find((a) => a.idalmacen == this.maestras.almacenSeleccionado);
      const idAlmacenSync = almacenObj ? almacenObj.idalmacen : '';
      const idreq = this.maestras.usuario.ruc + idAlmacenSync + this.maestras.usuario.documentoidentidad + this.utilsService.formatoAnioMesDiaHoraMinSec();
      const reqCommodity: RequerimientoCommodity = {
        idrequerimiento: this.modoEdicionCommodity ? this.requerimientoCommodity.idrequerimiento : idreq,
        ruc: this.maestras.usuario.ruc,
        idfundo: this.maestras.fundoSeleccionado,
        idarea: this.maestras.areaSeleccionada,
        itemtipo: this.itemTipoSeleccionado,
        idclasificacion: 'SER',
        prioridad: this.SeleccionaPrioridadCOMMODITY ?? '1',
        nrodocumento: this.maestras.usuario.documentoidentidad,
        idalmacen: idAlmacenSync,
        idalmacendestino: '',
        glosa: this.glosaCommodity,
        tipo: 'COMMODITY',
        estados: 'PENDIENTE',
        fecha: new Date().toISOString(),
        proveedor: this.seleccionaProveedor,
        servicio: this.SeleccionaServicio,
        descripcion: this.SeleccionaSubServicio,
        almacen: almacenObj?.almacen || '',
        idproyecto: this.maestras.proyectoSeleccionado?.proyectoio ?? '',
        estado: 0,
        checked: false,
        disabled: false,
        eliminado: 0,
        detalleCommodity: [...this.detallesCommodity],
      };
      if (this.modoEdicionCommodity) {
        // Preservar "fueEnviado": la edición regresa estado a 0, pero si ya se
        // sincronizó alguna vez no debe poder eliminarse.
        const fueEnviado = (this.requerimientoCommodity as any).fueEnviado === 1 || this.requerimientoCommodity.estado === 1 ? 1 : 0;
        await this.dexieService.detallesCommodity.where('idrequerimiento').equals(reqCommodity.idrequerimiento).delete();
        await this.dexieService.requerimientosCommodity.where('idrequerimiento').equals(reqCommodity.idrequerimiento).delete();
        await this.dexieService.requerimientosCommodity.put({ ...reqCommodity, modificado: 1, fueEnviado } as any);
        const idx = this.requerimientosCommodity.findIndex((r) => r.idrequerimiento === reqCommodity.idrequerimiento);
        if (idx !== -1) this.requerimientosCommodity[idx] = { ...reqCommodity, fueEnviado };
        this.modoEdicionCommodity = false;
      } else {
        await this.dexieService.requerimientosCommodity.put(reqCommodity);
        this.requerimientosCommodity.push({ ...reqCommodity });
      }
      for (const d of this.detallesCommodity) {
        await this.dexieService.detallesCommodity.put({ ...d, idrequerimiento: reqCommodity.idrequerimiento });
      }
      try {
        if (reqCommodity.idarea) {
          let errorEnvio: string | null = null;
          const envioAmbito = await this.aprobacionesAmbitosService.enviarSiCorresponde(
            { ruc: reqCommodity.ruc, idrequerimiento: reqCommodity.idrequerimiento, idarea: reqCommodity.idarea, idfundo: reqCommodity.idfundo },
            this.maestras.usuario.documentoidentidad,
          ).catch((e: any) => { errorEnvio = e?.message || 'No se pudo registrar la ruta de aprobación'; return undefined; });
          if (envioAmbito) {
            if (envioAmbito.estadoFinal && envioAmbito.estadoFinal !== reqCommodity.estados) {
              reqCommodity.estados = envioAmbito.estadoFinal;
              await this.dexieService.requerimientosCommodity.where('idrequerimiento').equals(reqCommodity.idrequerimiento)
                .modify((r: any) => { r.estados = envioAmbito.estadoFinal; });
            }
          } else if (errorEnvio) {
            this.alertService.showAlert('Aviso',
              `El requerimiento quedó guardado pero no pudo enviarse a aprobación: ${errorEnvio}`, 'warning');
          } else {
            await this.aprobacionesAreaService.registrarRequerimiento({
              ruc: reqCommodity.ruc, idrequerimiento: reqCommodity.idrequerimiento,
              idarea: Number(reqCommodity.idarea), tipoRequerimiento: 'SERVICIO',
              descripcion: reqCommodity.glosa, usuarioSolicitud: this.maestras.usuario.documentoidentidad,
              glosa: reqCommodity.glosa, monto: 0,
            }).toPromise();
            await this.aprobacionesAreaService.asignarAprobadoresRequerimiento({
              ruc: reqCommodity.ruc, idrequerimiento: reqCommodity.idrequerimiento,
              idarea: Number(reqCommodity.idarea), tipoRequerimiento: 'SERVICIO',
              usuarioSolicitud: this.maestras.usuario.documentoidentidad,
            }).toPromise();
          }
        }
      } catch { }
      this.alertService.cerrarModalCarga();
      this.contarContadores();
      this.ordenar();
      this.alertService.showAlert('Éxito', `Requerimiento de Servicio guardado correctamente.`, 'success');
      this.detallesCommodity = [];
      this.mostrarFormularioCommodity = false;
      this.seleccionaProveedor = '';
      this.SeleccionaServicio = '';
      this.commodityEditIndex = -1;
    } catch (e) {
      this.alertService.cerrarModalCarga();
      this.alertService.showAlert('Error', 'Ocurrió un problema al guardar el Requerimiento de Servicio.', 'error');
    }
  }

  cancelar() {
    const confirmar = confirm('¿Seguro que deseas cancelar los cambios? Se perderán los datos no guardados.');
    if (!confirmar) return;
    this.mostrarFormularioCommodity = false;
  }

  async sincronizarPendientes() {
    const todosPendientes = await this.dexieService.requerimientosCommodity
      .filter((r) => (r.estado === 0 || (r as any).modificado === 1) && r.estado !== 1).toArray();
    // Requerimientos sin líneas de detalle no se envían:
    // el SP solo registraría la cabecera en logistica_req
    const omitidos = todosPendientes.filter((r: any) => !(r.detalleCommodity || []).length);
    const pendientes = todosPendientes.filter((r: any) => !omitidos.includes(r));
    if (pendientes.length === 0) {
      this.alertService.showAlert('Información', omitidos.length
        ? 'No hay requerimientos válidos por sincronizar (omitidos por no tener líneas de detalle)'
        : 'No hay requerimientos pendientes por sincronizar', 'info');
      return;
    }
    const confirmar = await this.alertService.showConfirm('Confirmación', `¿Desea enviar ${pendientes.length} requerimiento(s) pendiente(s)?`, 'warning');
    if (!confirmar) return;
    this.maestras.sincronizando = true;
    this.maestras.progreso = 0;
    const payload = pendientes.map((req) => ({
      idrequerimiento: req.idrequerimiento, ruc: req.ruc, idfundo: req.idfundo,
      idarea: req.idarea, idclasificacion: 'SER', servicio: req.servicio,
      nrodocumento: req.nrodocumento, idalmacen: req.idalmacen, idalmacendestino: req.idalmacendestino || '',
      glosa: req.glosa || '', eliminado: 0, tipo: req.tipo, itemtipo: req.itemtipo || 'COMPRA', estados: 'PENDIENTE',
      prioridad: req.prioridad || '1',
      detalle: req.detalleCommodity?.map((d: any) => ({
        codigo: d.codigo, tipoclasificacion: 'C', cantidad: d.cantidad,
        iddescripcion: this.descripcionDetalleSync(d), idproyecto: d.proyecto || '',
        idcentrocosto: d.ceco || '', idturno: d.turno || '', idlabor: d.labor || '', eliminado: 0,
      })) || [],
    }));
    try {
      const resp: any = await firstValueFrom(this.requerimientosService.registrarRequerimientos(payload));
      if (Array.isArray(resp) && resp[0]?.errorgeneral === 0) {
        this.alertService.showAlert(omitidos.length ? 'Sincronización parcial' : 'Éxito',
          `${pendientes.length} requerimiento(s) sincronizado(s) correctamente` +
          (omitidos.length ? `. Omitidos ${omitidos.length} sin líneas de detalle.` : ''),
          omitidos.length ? 'warning' : 'success');
        const idsParaActualizar = pendientes.map((p) => p.id!);
        await Promise.all(idsParaActualizar.map((id) => this.dexieService.requerimientosCommodity.update(id, { estado: 1, modificado: 0, fueEnviado: 1 })));
        await this.cargar();
      } else {
        this.alertService.showAlertError('Error', 'Hubo un problema al sincronizar');
      }
    } catch {
      this.alertService.showAlertError('Error', 'No se pudo conectar con el servidor');
    } finally {
      this.maestras.sincronizando = false;
      this.maestras.progreso = 100;
    }
  }

  nuevaLineaCommodity(): DetalleRequerimientoCommodity {
    return this.emptyDetalle();
  }

  editarDetalle(index: number) {
    this.commodityEditIndex = index;
    const detalle = this.detallesCommodity[index];
    this.lineaTempCommodity = { ...detalle, subservicio: detalle.codigo } as any;
    this.SeleccionaSubServicio = detalle.codigo;
    this.modoEdicionCommodity = true;
    this.modalAbiertoCommodity = true;
  }

  async eliminarDetalle(index: number) {
    const detalle = this.detallesCommodity[index];
    const id = detalle.id;
    if (id) {
      await this.dexieService.deleteDetalleCommodity(id);
    }
    this.detallesCommodity.splice(index, 1);
    if (this.requerimientoCommodity) {
      this.requerimientoCommodity.detalleCommodity = [...this.detallesCommodity];
      if (this.requerimientoCommodity.id) {
        await this.dexieService.requerimientosCommodity.update(
          this.requerimientoCommodity.id,
          { detalleCommodity: this.detallesCommodity },
        );
      }
    }
    this.alertService.mostrarInfo('Línea eliminada.');
  }

  async abrirModal() {
    if (this.commodityEditIndex === -1) {
      await this.maestras.cargarConfiguracion();
      const cfg = this.maestras.configuracion;
      if (cfg?.idceco) {
        this.maestras.cecoSeleccionado = (await this.dexieService.getCecoById(cfg.idceco)) as any;
        if (!this.maestras.cecoSeleccionado) {
          const byName = this.maestras.cecos.find((c: any) => c.localname === cfg.idceco || c.costcenter === cfg.idceco);
          if (byName) this.maestras.cecoSeleccionado = byName;
        }
      }
      if (cfg?.idproyecto) {
        this.maestras.proyectoSeleccionado = (await this.dexieService.getProyectoByAfe(cfg.idproyecto)) as any;
      }
      if (cfg?.idlabor) {
        this.maestras.laborSeleccionado = (await this.dexieService.getLaborById(cfg.idlabor)) as any;
      }
      if (cfg?.idturno) {
        this.maestras.turnoSeleccionado = cfg.idturno;
      }
      this.lineaTempCommodity = {
        ...this.emptyDetalle(),
        proyecto: this.maestras.proyectoSeleccionado ? String((this.maestras.proyectoSeleccionado as any).proyectoio) : '',
        ceco: (this.maestras.cecoSeleccionado as any)?.localname ?? '',
        turno: this.maestras.turnoSeleccionado ?? '',
        labor: (this.maestras.laborSeleccionado as any)?.labor ?? '',
      };
    }
    this.modalAbiertoCommodity = true;
  }

  cerrarModal() {
    this.modalAbiertoCommodity = false;
    this.commodityEditIndex = -1;
  }

  async guardarLinea() {
    const linea = this.lineaTempCommodity;
    if (!linea.cantidad || linea.cantidad <= 0) {
      this.alertService.showAlert('Campo inválido', 'La cantidad debe ser mayor a 0.', 'warning'); return;
    }
    if (!linea.proyecto?.trim()) {
      this.alertService.showAlert('Campo requerido', 'Debes seleccionar un proyecto.', 'warning'); return;
    }
    if (!linea.ceco?.trim()) {
      this.alertService.showAlert('Campo requerido', 'Debes seleccionar un CECO.', 'warning'); return;
    }
    if (!linea.labor?.trim()) {
      this.alertService.showAlert('Campo requerido', 'Debes seleccionar una labor.', 'warning'); return;
    }
    const codigoSub = (linea as any).subservicio || this.SeleccionaSubServicio;
    const sub = this.maestras.subservicioFiltrados.find((s) => s.commodity === codigoSub);
    if (!sub) {
      this.alertService.showAlert('Campo requerido', 'Debes seleccionar un subservicio válido.', 'warning'); return;
    }
    // La glosa por línea solo es obligatoria para requerimientos de SERVICIO
    if (this.itemTipoSeleccionado === 'SERVICIO' && !linea.glosa?.trim()) {
      this.alertService.showAlert('Campo requerido', 'Debes ingresar una glosa para el detalle.', 'warning'); return;
    }
    const nuevaLinea = {
      idrequerimiento: '', codigo: sub.commodity, descripcion: sub.descripcionLocal,
      glosa: (linea.glosa || '').trim(),
      proveedor: linea.proveedor, cantidad: linea.cantidad,
      proyecto: linea.proyecto, ceco: linea.ceco, turno: linea.turno, labor: linea.labor,
      esActivoFijo: linea.esActivoFijo, activoFijo: linea.activoFijo, estado: 0,
    };
    if (this.commodityEditIndex >= 0) {
      this.detallesCommodity[this.commodityEditIndex] = { ...nuevaLinea };
    } else {
      this.detallesCommodity.push({ ...nuevaLinea });
    }
    this.cerrarModal();
    this.alertService.showAlert('Éxito', 'Línea guardada correctamente.', 'success');
  }

  onCheckChange(item: any, checked: boolean) {
    item.checked = checked;
    this.dataSelectedCommodity = this.requerimientosCommodity.filter((r) => r.checked);
    this.verBotones = this.dataSelectedCommodity.length > 0;
  }

  editarLinea(i: number) { this.editarDetalle(i); }
  eliminarLinea(i: number) { this.eliminarDetalle(i); }

  copiarLinea(index: number): void {
    const detalleOriginal = this.detallesCommodity[index];
    this.lineaTempCommodity = { ...detalleOriginal, id: undefined };
    this.commodityEditIndex = -1;
    this.modalAbiertoCommodity = true;
    this.alertService.mostrarInfo('Línea copiada. Modifica los campos y guarda.');
  }

  async onServicioChange(): Promise<void> {
    await this.maestras.onServicioChange(this.SeleccionaServicio);
    this.SeleccionaSubServicio = '';
  }

  onTurnoChangeModal(): void {
    this.maestras.turnoSeleccionado = this.lineaTempCommodity.turno;
  }

  onCecoChangeModal(): void {
    this.maestras.cecoSeleccionado = this.maestras.cecos.find((c: any) => c.localname === this.lineaTempCommodity.ceco) || null;
  }

  onLaborChangeModal(): void {
    this.maestras.laborSeleccionado = this.maestras.labores.find((l: any) => l.labor === this.lineaTempCommodity.labor) || null;
  }

  scrollLeft(): void {
    const container = document.querySelector('.tab-buttons-container') as HTMLElement;
    if (container) container.scrollLeft -= 200;
  }

  scrollRight(): void {
    const container = document.querySelector('.tab-buttons-container') as HTMLElement;
    if (container) container.scrollLeft += 200;
  }

  async sincronizarRequerimiento() {
    const todosPendientes = await this.dexieService.requerimientosCommodity
      .filter((r) => (r.estado === 0 || (r as any).modificado === 1) && r.estado !== 1).toArray();
    // Requerimientos sin líneas de detalle no se envían:
    // el SP solo registraría la cabecera en logistica_req
    const omitidos = todosPendientes.filter((r: any) => !(r.detalleCommodity || []).length);
    const pendientes = todosPendientes.filter((r: any) => !omitidos.includes(r));
    if (pendientes.length === 0) {
      this.alertService.showAlert('Información', omitidos.length
        ? 'No hay requerimientos válidos por sincronizar (omitidos por no tener líneas de detalle)'
        : 'No hay requerimientos pendientes por sincronizar', 'info');
      return;
    }
    const confirmacion = await this.alertService.showConfirm('Confirmación', `¿Desea enviar ${pendientes.length} requerimiento(s) pendiente(s)?`, 'warning');
    if (!confirmacion) return;
    const payload = pendientes.map((req) => ({
      idrequerimiento: req.idrequerimiento, ruc: req.ruc, idfundo: req.idfundo,
      idarea: req.idarea, idclasificacion: 'SER', servicio: req.servicio,
      nrodocumento: req.nrodocumento, idalmacen: req.idalmacen,
      idalmacendestino: req.idalmacendestino || '', glosa: req.glosa || '',
      eliminado: 0, tipo: req.tipo, itemtipo: req.itemtipo || 'COMPRA', estados: 'PENDIENTE', prioridad: req.prioridad || '1',
      detalle: req.detalleCommodity?.map((d: any) => ({
        codigo: d.codigo, tipoclasificacion: 'C', cantidad: d.cantidad,
        iddescripcion: this.descripcionDetalleSync(d), idproyecto: d.proyecto || '',
        idcentrocosto: d.ceco || '', idturno: d.turno || '', idlabor: d.labor || '', eliminado: 0,
      })) || [],
    }));
    this.requerimientosService.registrarRequerimientos(payload).subscribe({
      next: async (resp) => {
        if (Array.isArray(resp) && resp[0]?.errorgeneral === 0) {
          this.alertService.showAlert(omitidos.length ? 'Sincronización parcial' : 'Éxito',
            `${pendientes.length} requerimiento(s) sincronizado(s) correctamente` +
            (omitidos.length ? `. Omitidos ${omitidos.length} sin líneas de detalle.` : ''),
            omitidos.length ? 'warning' : 'success');
          const ids = pendientes.map((p) => p.id!);
          await Promise.all(ids.map((id) => this.dexieService.requerimientosCommodity.update(id, { estado: 1, modificado: 0, fueEnviado: 1 })));
          await this.cargar();
          this.contarContadores();
        } else {
          this.alertService.showAlert('Error', 'Hubo un problema al sincronizar los requerimientos', 'error');
        }
      },
      error: () => this.alertService.showAlert('Error', 'No se pudo conectar con el servidor', 'error'),
    });
  }

  // === MÉTODOS FLUJO COMPRA/SERVICIO ===

  seleccionarTipo(tipo: 'COMPRA' | 'SERVICIO') {
    this.tipoRequerimientoSeleccionado = tipo;
    this.mostrarConfiguracion = true;
  }

  guardarConfiguracion(tipo: 'COMPRA' | 'SERVICIO') {
    if (tipo === 'COMPRA') {
      if (!this.configCompra.fundo) {
        this.alertService.showAlert('Atención', 'Debe seleccionar Fundo como mínimo', 'warning');
        return false;
      }
    } else {
      if (!this.configServicio.area) {
        this.alertService.showAlert('Atención', 'Debe seleccionar Área como mínimo', 'warning');
        return false;
      }
    }
    this.configuracionGuardada = true;
    this.mostrarConfiguracion = false;
    this.alertService.showAlert('Éxito', `Configuración para ${tipo} guardada correctamente`, 'success');
    return true;
  }

  volverASeleccion() {
    this.mostrarConfiguracion = false;
    this.tipoRequerimientoSeleccionado = null;
  }

  reiniciarConfiguracion() {
    this.tipoRequerimientoSeleccionado = null;
    this.mostrarConfiguracion = false;
    this.configuracionGuardada = false;
    this.configCompra = { fundo: '', cultivo: '', area: '', ceco: '', labor: '', proyecto: '', almacen: '' };
    this.configServicio = { area: '', servicio: '', ceco: '', turno: '', labor: '', proyecto: '' };
  }
}
