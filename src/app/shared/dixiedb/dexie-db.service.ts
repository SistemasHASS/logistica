import { Injectable } from '@angular/core';
import {
  Usuario,
  Configuracion,
  Empresa,
  Fundo,
  Almacen,
  AlmacenDestino,
  Area,
  Proyecto,
  ItemComodity,
  Clasificacion,
  Cultivo,
  Acopio,
  Ceco,
  Labor,
  Turno,
  DetalleRequerimiento,
  Requerimiento,
  Item,
  Comodity,
  SubClasificacion,
  Proveedor,
  TipoGasto,
  ActivoFijo,
  DetalleRequerimientoActivoFijo,
  DetalleRequerimientoCommodity,
  RequerimientoCommodity,
  RequerimientoActivoFijo,
  RequerimientoActivoFijoMenor,
  ConfiguracionCorreo,
  ConfiguracionServidorCorreo,
  DestinatarioCorreo,
  PlantillaCorreo,
  DetalleRequerimientoActivoFijoMenor,
  MaestroItem,
  MaestroCommodity,
  MaestroSubCommodity,
  DetalleListaStock,
  ListaStock,
  MovimientoStock,
  SolicitudCompra,
  DetalleSolicitudCompra,
  SolicitudCompraAdjunto,
  SolicitudServicio,
  SolicitudServicioAdjunto,
  OrdenCompra,
  DetalleCotizacion,
  Cotizacion,
  Stock,
  StockDetalleCache,
  SyncMeta,
  KardexCache,
  TransaccionesCache,
  DetalleOrdenCompra,
  Despacho,
  DetalleDespacho,
  RecepcionOrdenCompra,
  DetalleRecepcion,
  DevolucionProveedor,
  DetalleDevolucion,
  EvaluacionProveedor,
  CriterioEvaluacionProveedor,
  ItemTemporalConsolidacion,
  SolicitudCotizacion,
  DetalleSolicitudCotizacion,
  DetalleSolicitudCotizacionLegacy,
  UnidadMedida,
  Partida,
  PartidaLocal,
} from '../interfaces/Tables';
import Dexie from 'dexie';

@Injectable({
  providedIn: 'root',
})
export class DexieService extends Dexie {
  public usuario!: Dexie.Table<Usuario, number>;
  public configuracion!: Dexie.Table<Configuracion, number>;
  public empresas!: Dexie.Table<Empresa, number>;
  public fundos!: Dexie.Table<Fundo, number>;
  public almacenes!: Dexie.Table<Almacen, number>;
  public almacenesDestino!: Dexie.Table<AlmacenDestino, number>;
  public areas!: Dexie.Table<Area, number>;
  public cultivos!: Dexie.Table<Cultivo, number>;
  public proyectos!: Dexie.Table<Proyecto, number>;
  public turnos!: Dexie.Table<Turno, number>;
  public acopios!: Dexie.Table<Acopio, string>;
  public cecos!: Dexie.Table<Ceco, number>;
  public labores!: Dexie.Table<Labor, number>;
  public clasificaciones!: Dexie.Table<Clasificacion, number>;
  public itemComoditys!: Dexie.Table<ItemComodity, string>;
  public detalles!: Dexie.Table<DetalleRequerimiento, number>;
  public detallesActivoFijo!: Dexie.Table<
    DetalleRequerimientoActivoFijo,
    number
  >;
  public detallesCommodity!: Dexie.Table<DetalleRequerimientoCommodity, number>;
  public requerimientos!: Dexie.Table<Requerimiento, number>;
  public items!: Dexie.Table<Item, string>;
  public comodities!: Dexie.Table<Comodity, string>;
  public subClasificaciones!: Dexie.Table<SubClasificacion, string>;
  public proveedores!: Dexie.Table<Proveedor, number>;
  public configuracionesCorreo!: Dexie.Table<ConfiguracionCorreo, string>;
  public configuracionServidorCorreo!: Dexie.Table<ConfiguracionServidorCorreo, string>;
  public destinatariosCorreo!: Dexie.Table<DestinatarioCorreo, string>;
  public plantillasCorreo!: Dexie.Table<PlantillaCorreo, string>;
  public tipoGastos!: Dexie.Table<TipoGasto, string>;
  public commoditys!: Dexie.Table<Comodity, string>;
  public activosFijos!: Dexie.Table<ActivoFijo, string>;
  public requerimientosCommodity!: Dexie.Table<RequerimientoCommodity, number>;
  public requerimientosActivoFijo!: Dexie.Table<
    RequerimientoActivoFijo,
    number
  >;
  public requerimientosActivoFijoMenor!: Dexie.Table<
    RequerimientoActivoFijoMenor,
    number
  >;
  public detallesActivoFijoMenor!: Dexie.Table<
    DetalleRequerimientoActivoFijoMenor,
    number
  >;
  public maestroItems!: Dexie.Table<MaestroItem, number>;
  public maestroCommoditys!: Dexie.Table<MaestroCommodity, number>;
  public maestroSubCommoditys!: Dexie.Table<MaestroSubCommodity, number>;
  public solicitudesCompra!: Dexie.Table<SolicitudCompra, number>;
  public detalleSolicitudCompra!: Dexie.Table<DetalleSolicitudCompra, number>;
  public solicitudCompraAdjuntos!: Dexie.Table<SolicitudCompraAdjunto, number>;
  public solicitudesServicio!: Dexie.Table<SolicitudServicio, number>;
  public solicitudServicioAdjuntos!: Dexie.Table<SolicitudServicioAdjunto, number>;
  public cotizaciones!: Dexie.Table<Cotizacion, number>;
  public detalleCotizacion!: Dexie.Table<DetalleCotizacion, number>;
  public ordenesCompra!: Dexie.Table<OrdenCompra, number>;
  public detalleOrdenCompra!: Dexie.Table<DetalleOrdenCompra, number>;
  public stock!: Dexie.Table<Stock, number>;
  public stockDetalleCache!: Dexie.Table<StockDetalleCache, number>;
  public movimientosStock!: Dexie.Table<MovimientoStock, number>;
  public listasStock!: Dexie.Table<ListaStock, number>;
  public syncMeta!: Dexie.Table<SyncMeta, number>;
  public kardexCache!: Dexie.Table<KardexCache, number>;
  public transaccionesCache!: Dexie.Table<TransaccionesCache, number>;
  public detalleListaStock!: Dexie.Table<DetalleListaStock, number>;
  public despachos!: Dexie.Table<Despacho, number>;
  public detalleDespachos!: Dexie.Table<DetalleDespacho, number>;
  public recepcionesOrdenCompra!: Dexie.Table<RecepcionOrdenCompra, number>;
  public detalleRecepciones!: Dexie.Table<DetalleRecepcion, number>;
  public devolucionesProveedor!: Dexie.Table<DevolucionProveedor, number>;
  public detalleDevoluciones!: Dexie.Table<DetalleDevolucion, number>;
  public evaluacionesProveedor!: Dexie.Table<EvaluacionProveedor, number>;
  public criteriosEvaluacion!: Dexie.Table<CriterioEvaluacionProveedor, number>;
  public itemsTemporales!: Dexie.Table<ItemTemporalConsolidacion, number>;
  public solicitudesCotizacion!: Dexie.Table<SolicitudCotizacion, number>;
  public detalleSolicitudCotizacion!: Dexie.Table<DetalleSolicitudCotizacionLegacy, number>;
  public unidadesMedida!: Dexie.Table<UnidadMedida, number>;
  public partidas!: Dexie.Table<PartidaLocal, string>;

  private static readonly DB_NAME = 'Logistica';
  private static readonly DB_VERSION = 46; // Added stockDetalleCache table (cache de stock en detalle de aprobaciones)

  constructor() {
    super(DexieService.DB_NAME);
    console.log(' Inicializando DexieService (IndexedDB)');
    // super('Logistica');
    // console.log('DexieService Constructor - Base de datos inicializada');
    try {
      this.version(DexieService.DB_VERSION).stores({
        // this.version(1).stores({
        usuario: `id,sociedad,idempresa,ruc,razonSocial,idProyecto,proyecto,documentoidentidad,usuario,
        clave,nombre,idrol,rol`,
        configuracion: `id,idempresa,idfundo,idcultivo,idarea,idacopio,idceco,idlabor,idalmacen,idactivoFijo`,
        empresas: `id,ruc,razonsocial`,
        fundos: `id,codigoFundo,empresa,fundo,nombreFundo`,
        almacenes: `id,idalmacen,almacen`,
        almacenesDestino: `id,idalmacen,almacen`,
        areas: `id,ruc,descripcion,estado`,
        proyectos: `[afe+ceco+idlabor],ruc,afe,ceco,idlabor,proyecto,esinverison,estado`,
        cultivos: `id,cultivo,codigo,descripcion,empresa`,
        turnos: `id,turno,codTurno,nombreTurno,idcultivo,idproyecto,conturno,estado`,
        acopios: `id,nave,codigoAcopio,acopio`,
        cecos: `id,costcenter,localname,cultivo,conturno,esinversion,estado,ccontable,div`,
        labores: `id,idlabor,idgrupolabor,ceco,labor,estado`,
        itemComoditys: `id,tipoclasificacion,codigo,descripcion,almacen,um,afectoIGV`,
        clasificaciones: `id,idclasificacion,descripcion_clasificacion,tipoClasificacion`,
        detalles: `++id,idOriginal,idrequerimiento,codigo,descripcion,producto,cantidad,proyecto,ceco,turno,labor,esActivoFijo,activoFijo,afectoIGV,estado,atendida`,
        requerimientos: `++id,idrequerimiento,fecha,idfundo,idarea,idalmacen,estados,estado,tipo,idproyecto,glosa,detalle,despachado,prioridad`,
        items: `id,tipoclasificacion,codigo,descripcion`,
        comodities: `id,tipoclasificacion,codigo,descripcion`,
        subClasificaciones: `id,comodityId,subClase,descripcion,unidad,cuentaGasto,elementoGasto,clasificacionActivo,legacyNumber`,
        proveedores: `id,TipoPersona,documento,ruc,Estado,TipoPago,MonedaPago,detraccion,TipoServicio`,
        tipoGastos: `codigo,descripcion`,
        commoditys: `id,tipoclasificacion,codigo,descripcion`,
        activosFijos: `id,codigo,descripcion,codigoInterno,ubicacion,ceco,localName,tipoActivo,Estado`,
        detallesActivoFijo: `++id,idrequerimiento,codigo,cantidad,proyecto,ceco,turno,labor`,
        detallesCommodity: `++id,idrequerimiento,codigo,cantidad,proyecto,ceco,turno,labor`,
        requerimientosCommodity: `++id,idrequerimiento,fecha,idfundo,idarea,idalmacen,estados,estado,tipo,idproyecto,glosa,detalleCommodity`,
        requerimientosActivoFijo: `++id,idrequerimiento,fecha,idfundo,idarea,idalmacen,estados,estado,tipo,idproyecto,glosa,detalleActivoFijo`,
        requerimientosActivoFijoMenor: `++id,idrequerimiento,fecha,idfundo,idarea,idalmacen,estados,estado,tipo,idproyecto,glosa,detalleActivoFijoMenor`,
        detallesActivoFijoMenor: `++id,idrequerimiento,codigo,cantidad,proyecto,ceco,turno,labor`,
        maestroCommoditys: `id,commodity01,commodity02,commodity,clasificacion,descripcionLocal,descripcionIngles,
        unidadporDefecto,cuentaContableGasto,elementoGasto,clasificacionActivo,estado,ultimoUsuario,
        montoReferencial,montoReferencialMoneda,descripcionEditableFlag,igvExoneradoFlag`,
        maestroItems: `id,item,descripcionLocal,familia,subFamilia,estado,unidadCodigo`,
        maestroSubCommoditys: `id,commodity01,commodity02,commodity,descripcionLocal,descripcionIngles,
        unidadporDefecto,cuentaContableGasto,elementoGasto,clasificacionActivo,estado,ultimoUsuario,
        montoReferencial,montoReferencialMoneda,descripcionEditableFlag,igvExoneradoFlag`,
        // ✅ NUEVAS TABLAS PARA EL FLUJO DE COMPRAS
        solicitudesCompra: `++id,numeroSolicitud,fecha,estado,usuarioSolicita,nombreSolicita,almacen,tipo,prioridad,fechaEnvio,fechaAprobacion,observaciones,motivoRechazo,requerimientosOrigen,montoEstimado,moneda,fechaRequerida`,
        detalleSolicitudCompra: `++id,solicitudCompraId,codigo,descripcion,cantidad,estado`,
        solicitudCompraAdjuntos: `++idAdjunto,idSolicitud,nombreArchivo,rutaArchivo,tipoArchivo,usuarioCreacion,fechaCreacion,activo`,
        solicitudesServicio: `++id,numeroSolicitud,fecha,estado,usuarioSolicita,nombreSolicita,area,tipo,prioridad,fechaEnvio,fechaAprobacion,descripcionServicio,observaciones,motivoRechazo,montoEstimado,moneda,proveedor,empresa,fechaRequerida`,
        solicitudServicioAdjuntos: `++idAdjunto,idSolicitudServicio,nombreArchivo,rutaArchivo,tipoArchivo,usuarioCreacion,fechaCreacion,activo`,
        cotizaciones: `++id,numeroCotizacion,solicitudCompraId,proveedor,fecha,estado,seleccionada`,
        detalleCotizacion: `++id,cotizacionId,codigo,descripcion,cantidad,precioUnitario,total`,
        ordenesCompra: `++id,numeroOrden,solicitudCompraId,proveedor,fecha,estado,montoTotal`,
        detalleOrdenCompra: `++id,ordenCompraId,codigo,descripcion,cantidad,cantidadRecibida,estado`,
        stock: `++id,[companiaSocio+codigo+almacen],companiaSocio,[codigo+almacen],codigo,almacen,cantidad`,
        movimientosStock: `++id,fecha,tipo,codigo,almacenOrigen,almacenDestino,cantidad,usuario`,
        listasStock: `++id,nombre,almacen,fecha,estado,usuarioCreador`,
        syncMeta: `++id,clave,fechaSync,hash,cantidadRegistros`,
        kardexCache: `++id,clave,companiaSocio,fechaSync,cantidadRegistros`,
        transaccionesCache: `++id,clave,companiaSocio,fechaSync,cantidadRegistros`,
        detalleListaStock: `++id,listaStockId,codigo,descripcion,stockActual,estado`,
        despachos: `++id,numeroDespacho,fecha,estado,usuarioSolicita,almacen,tipo`,
        detalleDespachos: `++id,despachoId,codigo,descripcion,cantidad,estado`,
        // ✅ TABLAS PARA RECEPCIÓN, DEVOLUCIONES Y EVALUACIÓN
        recepcionesOrdenCompra: `++id,numeroRecepcion,ordenCompraId,numeroOrden,fecha,almacen,estado,conformidad`,
        detalleRecepciones: `++id,recepcionId,detalleOrdenCompraId,codigo,descripcion,estadoItem`,
        devolucionesProveedor: `++id,numeroDevolucion,recepcionId,ordenCompraId,proveedor,fecha,estado,tipoDevolucion`,
        detalleDevoluciones: `++id,devolucionId,codigo,descripcion,cantidadDevuelta,estado`,
        evaluacionesProveedor: `++id,proveedor,periodo,fechaEvaluacion,calificacionTotal,nivel,estado`,
        criteriosEvaluacion: `++id,evaluacionId,criterio,calificacion,peso`,
        itemsTemporales: `++id,idDetalle,item,familia,categoria,tipoRequerimiento,fechaSeleccion,estado`,
        solicitudesCotizacion: `++id`,
        detalleSolicitudCotizacion: `++id,idSolicitudCotizacion`,
        // ✅ TABLAS PARA CONFIGURACIÓN DE CORREOS
        configuracionesCorreo: `id,tipo,asunto,activo`,
        configuracionServidorCorreo: `id,servidor,puerto,usuario,activo`,
        destinatariosCorreo: `id,email,tipo,activo`,
        plantillasCorreo: `id,tipo,activo`,
        unidadesMedida: `++id,codigo,descripcion,abreviatura,tipo,estado`,
        partidas: `id,ruc,proyecto,subpresupuesto,categoria,partida`,
        stockDetalleCache: `++id,&clave,idalmacen,ruc,fechaSync`,
      }).upgrade(async (tx) => {
        // Migración versión 38: Convertir estado a estadoItem en detalleRecepciones
        const detalleRecepciones = tx.table('detalleRecepciones');
        const detallesRecepcion = await detalleRecepciones.toArray();

        for (const det of detallesRecepcion) {
          if (det.estado && !det.estadoItem) {
            await detalleRecepciones.update(det.id, { estadoItem: det.estado });
          }
        }

        console.log(`✅ Migración v38: ${detallesRecepcion.length} detalles de recepción migrados de estado a estadoItem`);

        // Migración versión 43: Asignar afectoIGV default 'S' a detalles existentes
        const detalles = tx.table('detalles');
        const detallesReq = await detalles.toArray();

        for (const det of detallesReq) {
          if (!det.afectoIGV) {
            await detalles.update(det.id, { afectoIGV: 'S' });
          }
        }

        console.log(`✅ Migración v43: ${detallesReq.length} detalles de requerimiento migrados con afectoIGV default S`);

        // Migración versión 43: Asignar afectoIGV default 'S' a items del catálogo existentes
        const itemComoditys = tx.table('itemComoditys');
        const itemsCat = await itemComoditys.toArray();

        for (const it of itemsCat) {
          if (!it.afectoIGV) {
            await itemComoditys.update(it.id, { afectoIGV: 'S' });
          }
        }

        console.log(`✅ Migración v43: ${itemsCat.length} items del catálogo migrados con afectoIGV default S`);
      });

      this.usuario = this.table('usuario');
      this.configuracion = this.table('configuracion');
      this.empresas = this.table('empresas');
      this.fundos = this.table('fundos');
      this.almacenes = this.table('almacenes');
      this.almacenesDestino = this.table('almacenesDestino');
      this.cultivos = this.table('cultivos');
      this.turnos = this.table('turnos');
      this.proyectos = this.table('proyectos');
      this.areas = this.table('areas');
      this.acopios = this.table('acopios');
      this.cecos = this.table('cecos');
      this.labores = this.table('labores');
      this.itemComoditys = this.table('itemComoditys');
      this.clasificaciones = this.table('clasificaciones');
      this.detalles = this.table('detalles');
      this.requerimientos = this.table('requerimientos');
      this.items = this.table('items');
      this.comodities = this.table('comodities');
      this.subClasificaciones = this.table('subClasificaciones');
      this.proveedores = this.table('proveedores');
      this.configuracionesCorreo = this.table('configuracionesCorreo');
      this.configuracionServidorCorreo = this.table('configuracionServidorCorreo');
      this.destinatariosCorreo = this.table('destinatariosCorreo');
      this.plantillasCorreo = this.table('plantillasCorreo');
      this.tipoGastos = this.table('tipoGastos');
      this.commoditys = this.table('commoditys');
      this.activosFijos = this.table('activosFijos');
      this.detallesActivoFijo = this.table('detallesActivoFijo');
      this.detallesCommodity = this.table('detallesCommodity');
      this.requerimientosCommodity = this.table('requerimientosCommodity');
      this.requerimientosActivoFijo = this.table('requerimientosActivoFijo');
      this.requerimientosActivoFijoMenor = this.table(
        'requerimientosActivoFijoMenor',
      );
      this.detallesActivoFijoMenor = this.table('detallesActivoFijoMenor');
      this.maestroItems = this.table('maestroItems');
      this.maestroCommoditys = this.table('maestroCommoditys');
      this.maestroSubCommoditys = this.table('maestroSubCommoditys');
      this.solicitudesCompra = this.table('solicitudesCompra');
      this.detalleSolicitudCompra = this.table('detalleSolicitudCompra');
      this.solicitudCompraAdjuntos = this.table('solicitudCompraAdjuntos');
      this.solicitudesServicio = this.table('solicitudesServicio');
      this.solicitudServicioAdjuntos = this.table('solicitudServicioAdjuntos');
      this.cotizaciones = this.table('cotizaciones');
      this.detalleCotizacion = this.table('detalleCotizacion');
      this.ordenesCompra = this.table('ordenesCompra');
      this.detalleOrdenCompra = this.table('detalleOrdenCompra');
      this.stock = this.table('stock');
      this.movimientosStock = this.table('movimientosStock');
      this.listasStock = this.table('listasStock');
      this.syncMeta = this.table('syncMeta');
      this.kardexCache = this.table('kardexCache');
      this.transaccionesCache = this.table('transaccionesCache');
      this.detalleListaStock = this.table('detalleListaStock');
      this.despachos = this.table('despachos');
      this.detalleDespachos = this.table('detalleDespachos');
      this.recepcionesOrdenCompra = this.table('recepcionesOrdenCompra');
      this.detalleRecepciones = this.table('detalleRecepciones');
      this.devolucionesProveedor = this.table('devolucionesProveedor');
      this.detalleDevoluciones = this.table('detalleDevoluciones');
      this.evaluacionesProveedor = this.table('evaluacionesProveedor');
      this.criteriosEvaluacion = this.table('criteriosEvaluacion');
      this.itemsTemporales = this.table('itemsTemporales');
      this.solicitudesCotizacion = this.table('solicitudesCotizacion');
      this.detalleSolicitudCotizacion = this.table('detalleSolicitudCotizacion');
      this.unidadesMedida = this.table('unidadesMedida');
      this.partidas = this.table('partidas');
      this.stockDetalleCache = this.table('stockDetalleCache');

      // 🔧 Manejo automático de errores por versión o corrupción
      this.open().catch(async (err) => {
        console.error(
          '⚠️ Error al abrir IndexedDB, limpiando base antigua:',
          err,
        );
        await this.delete();
        await this.open();
        console.info('✅ IndexedDB regenerada correctamente.');
      });
    } catch (error) {
      console.error('❌ Error inicializando Dexie:', error);
    }
  }

  async clearAll() {
    for (const table of this.tables) {
      await table.clear();
    }
    console.log('🧹 Todas las tablas de Dexie han sido limpiadas.');
  }

  async deleteAndRecreate() {
    await this.delete();
    console.log('🗑️ IndexedDB eliminada. Recargando para recrear...');
    location.reload();
  }

  //Empresas
  async saveEmpresa(empresa: Empresa) {
    await this.empresas.put(empresa);
  }
  async saveEmpresas(empresas: Empresa[]) {
    await this.empresas.bulkPut(empresas);
  }
  async showEmpresas() {
    return await this.empresas.orderBy('razonsocial').toArray();
  }
  async showEmpresaById(id: number) {
    return await this.empresas.where('id').equals(id).first();
  }
  async clearEmpresas() {
    await this.empresas.clear();
  }
  //Usuarios
  async saveUsuario(usuario: Usuario) {
    await this.usuario.put(usuario);
  }
  async showUsuario() {
    return await this.usuario.toCollection().first();
  }
  async obtenerPrimerUsuario() {
    return await this.usuario.toCollection().first();
  }
  async clearUsuario() {
    await this.usuario.clear();
  }
  async getUsuarioLogueado() {
    return await this.usuario.toArray().then((res) => res[0]);
  }
  //Fundos
  async saveFundo(fundo: Fundo) {
    await this.fundos.put(fundo);
  }
  async saveFundos(fundos: Fundo[]) {
    await this.fundos.bulkPut(fundos);
  }
  async showFundos() {
    return await this.fundos.toArray();
  }
  async showFundoById(id: number) {
    return await this.fundos.where('id').equals(id).first();
  }
  async clearFundos() {
    await this.fundos.clear();
  }
  //Almacenes
  async saveAlmacen(almacen: Almacen) {
    await this.almacenes.put(almacen);
  }
  async saveAlmacenes(almacenes: Almacen[]) {
    await this.almacenes.bulkPut(almacenes);
  }
  async showAlmacenes() {
    return await this.almacenes.toArray();
  }
  async showAlmaceneById(id: number) {
    return await this.almacenes.where('id').equals(id).first();
  }
  async clearAlmacenes() {
    await this.almacenes.clear();
  }
  //Almacenes Destino
  async saveAlmacenDestino(almacenDestino: AlmacenDestino) {
    await this.almacenesDestino.put(almacenDestino);
  }
  async saveAlmacenesDestino(almacenesDestino: AlmacenDestino[]) {
    await this.almacenesDestino.bulkPut(almacenesDestino);
  }
  async showAlmacenesDestino() {
    return await this.almacenesDestino.toArray();
  }
  async showAlmaceneDestinoById(id: number) {
    return await this.almacenesDestino.where('id').equals(id).first();
  }
  async clearAlmacenesDestino() {
    await this.almacenesDestino.clear();
  }
  //Proyectos
  async saveProyecto(proyecto: Proyecto) {
    await this.proyectos.put(proyecto);
  }
  async saveProyectos(proyectos: Proyecto[]) {
    await this.proyectos.bulkPut(proyectos);
  }
  async showProyectos() {
    return await this.proyectos.toArray();
  }
  async showProyectoById(id: number) {
    return await this.proyectos.where('id').equals(id).first();
  }
  async clearProyectos() {
    await this.proyectos.clear();
  }
  //Item Comodity
  async saveItemComodity(ItemComodity: ItemComodity) {
    await this.itemComoditys.put(ItemComodity);
  }
  async saveItemComoditys(itemComoditys: ItemComodity[]) {
    await this.itemComoditys.bulkPut(itemComoditys);
  }
  async showItemComoditys() {
    return await this.itemComoditys.toArray();
  }
  async showItemComodityById(id: number) {
    return await this.itemComoditys.where('id').equals(id).first();
  }
  async clearItemComoditys() {
    await this.itemComoditys.clear();
  }
  //Areas
  async saveArea(area: Area) {
    await this.areas.put(area);
  }
  async saveAreas(areas: Area[]) {
    await this.areas.bulkPut(areas);
  }
  async showAreas() {
    return await this.areas.toArray();
  }
  async showAreaById(id: number) {
    return await this.areas.where('id').equals(id).first();
  }
  async clearAreas() {
    await this.areas.clear();
  }
  //Clasificaciones
  async saveClasificacion(clasificacion: Clasificacion) {
    await this.clasificaciones.put(clasificacion);
  }
  async saveClasificaciones(clasificaciones: Clasificacion[]) {
    await this.clasificaciones.bulkPut(clasificaciones);
  }
  async showClasificaciones() {
    return await this.clasificaciones.toArray();
  }
  async showClasificacionById(id: number) {
    return await this.clasificaciones.where('id').equals(id).first();
  }
  async clearClasificaciones() {
    await this.clasificaciones.clear();
  }
  //Cultivos
  async saveCultivo(cultivo: Cultivo) {
    await this.cultivos.put(cultivo);
  }
  async saveCultivos(cultivos: Cultivo[]) {
    await this.cultivos.bulkPut(cultivos);
  }
  async showCultivos() {
    return await this.cultivos.toArray();
  }
  async showCultivoById(id: number) {
    return await this.cultivos.where('id').equals(id).first();
  }
  async clearCultivos() {
    await this.cultivos.clear();
  }
  //Acopios
  async saveAcopios(params: Acopio[]) {
    await this.acopios.bulkPut(params);
  }
  async showAcopios() {
    return await this.acopios.toArray();
  }
  async clearAcopios() {
    await this.acopios.clear();
  }
  //Cecos
  async saveCeco(ceco: Ceco) {
    await this.cecos.put(ceco);
  }
  async saveCecos(cecos: Ceco[]) {
    await this.cecos.bulkPut(cecos);
  }
  async showCecosById(id: any) {
    return await this.cecos.where('id').equals(id).first();
  }
  async showCecos() {
    return await this.cecos.toArray();
  }
  async clearCecos() {
    await this.cecos.clear();
  }
  //Labores
  async saveLabor(labor: Labor) {
    await this.labores.put(labor);
  }
  async saveLabores(labores: Labor[]) {
    await this.labores.bulkPut(labores);
  }
  async showLaboresById(id: any) {
    return await this.labores.where('id').equals(id).first();
  }
  async showLabores() {
    return await this.labores.toArray();
  }
  async clearLabores() {
    await this.labores.clear();
  }
  //Turnos
  async saveTurno(turno: Turno) {
    await this.turnos.put(turno);
  }
  async saveTurnos(turnos: Turno[]) {
    await this.turnos.bulkPut(turnos);
  }
  async showTurnos() {
    return await this.turnos.toArray();
  }
  async showTurnoById(id: number) {
    return await this.turnos.where('id').equals(id).first();
  }
  async ShowTurnosByIdTurno(idturno: number) {
    return await this.turnos.filter((turno) => turno.id == idturno).toArray();
  }
  async clearTurnos() {
    await this.turnos.clear();
  }
  //Proveedores
  async saveProveedor(proveedor: Proveedor) {
    await this.proveedores.put(proveedor);
  }
  async saveProveedores(proveedores: Proveedor[]) {
    await this.proveedores.bulkPut(proveedores);
  }
  async showProveedores() {
    return await this.proveedores.toArray();
  }
  async showProveedorById(id: number) {
    return await this.proveedores.where('id').equals(id).first();
  }
  async clearProveedores() {
    await this.proveedores.clear();
  }
  //Configuraciones de Correo
  async saveConfiguracionCorreo(configuracion: ConfiguracionCorreo) {
    if (!configuracion.id) {
      configuracion.id = Date.now().toString();
    }
    await this.configuracionesCorreo.put(configuracion);
  }
  async saveConfiguracionesCorreo(configuraciones: ConfiguracionCorreo[]) {
    const configuracionesConId = configuraciones.map(config => {
      if (!config.id) {
        config.id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
      }
      return config;
    });
    await this.configuracionesCorreo.bulkPut(configuracionesConId);
  }
  async showConfiguracionesCorreo() {
    return await this.configuracionesCorreo.toArray();
  }
  async getConfiguracionCorreoActiva() {
    return await this.configuracionesCorreo.filter(c => c.activo).first();
  }
  async clearConfiguracionesCorreo() {
    await this.configuracionesCorreo.clear();
  }
  //Configuración Servidor Correo
  async saveConfiguracionServidorCorreo(configuraciones: ConfiguracionServidorCorreo[]) {
    const configuracionesConId = configuraciones.map(config => {
      if (!config.id) {
        config.id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
      }
      return config;
    });
    await this.configuracionServidorCorreo.bulkPut(configuracionesConId);
  }
  async getConfiguracionServidorCorreo() {
    return await this.configuracionServidorCorreo.toArray();
  }
  async getConfiguracionServidorCorreoActiva() {
    return await this.configuracionServidorCorreo.filter(c => c.activo).first();
  }
  //Destinatarios Correo
  async saveDestinatariosCorreo(destinatarios: DestinatarioCorreo[]) {
    const destinatariosConId = destinatarios.map(dest => {
      if (!dest.id) {
        dest.id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
      }
      return dest;
    });
    await this.destinatariosCorreo.bulkPut(destinatariosConId);
  }
  async getDestinatariosCorreo() {
    return await this.destinatariosCorreo.toArray();
  }
  async getDestinatariosCorreoPorTipo(tipo: string) {
    return await this.destinatariosCorreo.where('tipo').equals(tipo).toArray();
  }
  async getDestinatariosCorreoActivos() {
    return await this.destinatariosCorreo.filter(d => d.activo).toArray();
  }
  //Plantillas Correo
  async savePlantillasCorreo(plantillas: PlantillaCorreo[]) {
    const plantillasConId = plantillas.map(plantilla => {
      if (!plantilla.id) {
        plantilla.id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
      }
      return plantilla;
    });
    await this.plantillasCorreo.bulkPut(plantillasConId);
  }
  async getPlantillasCorreo() {
    return await this.plantillasCorreo.toArray();
  }
  async getPlantillaCorreoPorTipo(tipo: string) {
    return await this.plantillasCorreo.filter(p => p.tipo === tipo && p.activo).first();
  }
  //Tipo Gastos
  async saveTipoGasto(tipoGasto: TipoGasto) {
    await this.tipoGastos.put(tipoGasto);
  }
  async saveTipoGastos(tipoGastos: TipoGasto[]) {
    await this.tipoGastos.bulkPut(tipoGastos);
  }
  async showTipoGastos() {
    return await this.tipoGastos.toArray();
  }
  async showTipoGastoById(id: number) {
    return await this.tipoGastos.where('id').equals(id).first();
  }
  async clearTipoGastos() {
    await this.tipoGastos.clear();
  }
  //Activos Fijos
  async saveActivosFijo(activosFijo: ActivoFijo) {
    await this.activosFijos.put(activosFijo);
  }
  async saveActivosFijos(activosFijos: ActivoFijo[]) {
    await this.activosFijos.bulkPut(activosFijos);
  }
  async showActivosFijos() {
    return await this.activosFijos.toArray();
  }
  async showActivosFijoById(id: number) {
    return await this.activosFijos.where('id').equals(id).first();
  }
  async clearActivosFijos() {
    await this.activosFijos.clear();
  }
  // ---------------- Detalle Activo Fijo ----------------
  async saveDetalleActivoFijo(
    detalleActivoFijo: DetalleRequerimientoActivoFijo,
  ) {
    await this.detallesActivoFijo.put(detalleActivoFijo);
  }
  async saveDetallesActivoFijo(
    detallesActivoFijo: DetalleRequerimientoActivoFijo[],
  ) {
    await this.detallesActivoFijo.bulkPut(detallesActivoFijo);
  }
  async showDetallesActivoFijo() {
    return await this.detallesActivoFijo.toArray();
  }
  async deleteDetalleActivoFijo(id: number) {
    return await this.detallesActivoFijo.where('id').equals(id).delete();
  }
  async clearDetallesActivoFijo() {
    await this.detallesActivoFijo.clear();
  }
  // ---------------- Detalle Commodity ----------------
  async saveDetalleCommodity(detalleCommodity: DetalleRequerimientoCommodity) {
    await this.detallesCommodity.put(detalleCommodity);
  }
  async saveDetallesCommodity(
    detallesCommodity: DetalleRequerimientoCommodity[],
  ) {
    await this.detallesCommodity.bulkPut(detallesCommodity);
  }
  async showDetallesCommodity() {
    return await this.detallesCommodity.toArray();
  }
  async deleteDetalleCommodity(id: number) {
    return await this.detallesCommodity.where('id').equals(id).delete();
  }
  async clearDetallesCommodity() {
    await this.detallesCommodity.clear();
  }
  // ---------------- Detalle Activo Fijo Menor ----------------
  async saveDetalleActivoFijoMenor(
    detalleActivoFijoMenor: DetalleRequerimientoActivoFijoMenor,
  ) {
    await this.detallesActivoFijoMenor.put(detalleActivoFijoMenor);
  }
  async saveDetallesActivoFijoMenor(
    detallesActivoFijoMenor: DetalleRequerimientoActivoFijoMenor[],
  ) {
    await this.detallesActivoFijoMenor.bulkPut(detallesActivoFijoMenor);
  }
  async showDetallesActivoFijoMenor() {
    return await this.detallesActivoFijoMenor.toArray();
  }
  async deleteDetalleActivoFijoMenor(id: number) {
    return await this.detallesActivoFijoMenor.where('id').equals(id).delete();
  }
  async clearDetallesActivoFijoMenor() {
    await this.detallesActivoFijoMenor.clear();
  }
  // ---------------- Detalle Requerimiento ----------------
  async saveDetalleRequerimiento(detalle: DetalleRequerimiento) {
    await this.detalles.put(detalle);
  }
  async saveDetallesRequerimientos(detalles: DetalleRequerimiento[]) {
    await this.detalles.bulkPut(detalles);
  }
  async showDetallesRequerimiento() {
    return await this.detalles.toArray();
  }
  async showDetallesByRequerimiento(idrequerimiento: string) {
    return await this.detalles
      .where('idrequerimiento')
      .equals(idrequerimiento)
      .toArray();
  }
  async deleteDetalleRequerimiento(id: number) {
    return await this.detalles.where('id').equals(id).delete();
  }
  async clearDetallesRequerimiento() {
    await this.detalles.clear();
  }
  // ---------------- Requerimiento ----------------
  async saveRequerimiento(requerimiento: Requerimiento) {
    await this.requerimientos.put(requerimiento);
  }
  async saveRequerimientos(requerimientos: Requerimiento[]) {
    await this.requerimientos.bulkPut(requerimientos);
  }
  // async showRequerimiento() { return await this.requerimientos.toArray(); }
  // async showRequerimiento() { return this.joinDetalle(this.requerimientos, this.detalles); }
  async showRequerimiento() {
    const reqs = await this.requerimientos.toArray();
    const dets = await this.detalles.toArray();

    return this.joinDetalle(reqs, dets);
  }
  // async deleteRequerimiento(id: number) { return await this.requerimientos.where('id').equals(id).delete(); }
  async deleteRequerimiento(idrequerimiento: string) {
    return await this.requerimientos
      .where('idrequerimiento')
      .equals(idrequerimiento)
      .delete();
  }
  async clearRequerimiento() {
    await this.requerimientos.clear();
  }
  // ---------------- Requerimiento Commodity ----------------
  async saveRequerimientoCommodity(
    requerimientosCommodity: RequerimientoCommodity,
  ) {
    await this.requerimientosCommodity.put(requerimientosCommodity);
  }
  async saveRequerimientosCommodity(
    requerimientosCommodity: RequerimientoCommodity[],
  ) {
    await this.requerimientosCommodity.bulkPut(requerimientosCommodity);
  }
  // async showRequerimientoCommodity() { return await this.requerimientosCommodity.toArray(); }
  // async showRequerimientoCommodity() { return this.joinDetalle(this.requerimientosCommodity, this.detallesCommodity); }
  async showRequerimientoCommodity() {
    const reqs = await this.requerimientosCommodity.toArray();
    const dets = await this.detallesCommodity.toArray();
    return this.joinDetalle(reqs, dets);
  }
  async deleteRequerimientoCommodity(idrequerimiento: string) {
    return await this.requerimientosCommodity
      .where('idrequerimiento')
      .equals(idrequerimiento)
      .delete();
  }
  async clearRequerimientoCommodity() {
    await this.requerimientosCommodity.clear();
  }
  // ---------------- Requerimiento Activo Fijo ----------------
  async saveRequerimientoActivoFijo(
    requerimientoActivoFijo: RequerimientoActivoFijo,
  ) {
    await this.requerimientosActivoFijo.put(requerimientoActivoFijo);
  }
  async saveRequerimientosActivoFijo(
    requerimientosActivoFijo: RequerimientoActivoFijo[],
  ) {
    await this.requerimientosActivoFijo.bulkPut(requerimientosActivoFijo);
  }
  // async showRequerimientoActivoFijo() { return await this.requerimientosActivoFijo.toArray(); }
  // async showRequerimientoActivoFijo() { return this.joinDetalle(this.requerimientosActivoFijo, this.detallesActivoFijo); }
  async showRequerimientoActivoFijo() {
    const reqs = await this.requerimientosActivoFijo.toArray();
    const dets = await this.detallesActivoFijo.toArray();
    return this.joinDetalle(reqs, dets);
  }
  async deleteRequerimientoActivoFijo(idrequerimiento: string) {
    return await this.requerimientosActivoFijo
      .where('idrequerimiento')
      .equals(idrequerimiento)
      .delete();
  }
  async clearRequerimientoActivoFijo() {
    await this.requerimientosActivoFijo.clear();
  }
  // ---------------- Requerimiento Activo Fijo Menor ----------------
  async saveRequerimientoActivoFijoMenor(
    requerimientoActivoFijoMenor: RequerimientoActivoFijoMenor,
  ) {
    await this.requerimientosActivoFijoMenor.put(requerimientoActivoFijoMenor);
  }
  async saveRequerimientosActivoFijoMenor(
    requerimientosActivoFijoMenor: RequerimientoActivoFijoMenor[],
  ) {
    await this.requerimientosActivoFijoMenor.bulkPut(
      requerimientosActivoFijoMenor,
    );
  }
  // async showRequerimientoActivoFijoMenor() { return await this.requerimientosActivoFijoMenor.toArray(); }
  // async showRequerimientoActivoFijoMenor() { return this.joinDetalle(this.requerimientosActivoFijoMenor, this.detallesActivoFijoMenor); }
  async showRequerimientoActivoFijoMenor() {
    const reqs = await this.requerimientosActivoFijoMenor.toArray();
    const dets = await this.detallesActivoFijoMenor.toArray();
    return this.joinDetalle(reqs, dets);
  }
  async deleteRequerimientoActivoFijoMenor(idrequerimiento: string) {
    return await this.requerimientosActivoFijoMenor
      .where('idrequerimiento')
      .equals(idrequerimiento)
      .delete();
  }
  async clearRequerimientoActivoFijoMenor() {
    await this.requerimientosActivoFijoMenor.clear();
  }
  // ---------------- Maestro Item ----------------
  async saveMaestroItem(maestroItem: MaestroItem) {
    await this.maestroItems.put(maestroItem);
  }
  async saveMaestroItems(maestroItems: MaestroItem[]) {
    const chunkSize = 500;
    for (let i = 0; i < maestroItems.length; i += chunkSize) {
      await this.maestroItems.bulkPut(maestroItems.slice(i, i + chunkSize));
    }
  }
  async showMaestroItem() {
    return await this.maestroItems.toArray();
  }
  async countMaestroItems() {
    return await this.maestroItems.count();
  }
  async clearMaestroItem() {
    await this.maestroItems.clear();
  }
  // ---------------- Maestro Commodity ----------------
  async saveMaestroCommodity(maestroCommodity: MaestroCommodity) {
    await this.maestroCommoditys.put(maestroCommodity);
  }
  async saveMaestroCommodities(maestroCommodities: MaestroCommodity[]) {
    const chunkSize = 500;
    for (let i = 0; i < maestroCommodities.length; i += chunkSize) {
      await this.maestroCommoditys.bulkPut(maestroCommodities.slice(i, i + chunkSize));
    }
  }
  async showMaestroCommodity() {
    return await this.maestroCommoditys.toArray();
  }
  async countMaestroCommodity() {
    return await this.maestroCommoditys.count();
  }
  async clearMaestroCommodity() {
    await this.maestroCommoditys.clear();
  }
  // ---------------- Maestro SubCommodity ----------------
  async saveMaestroSubCommodity(maestroSubCommodity: MaestroSubCommodity) {
    await this.maestroSubCommoditys.put(maestroSubCommodity);
  }
  async saveMaestroSubCommodities(maestroSubCommoditys: MaestroSubCommodity[]) {
    const chunkSize = 500;
    for (let i = 0; i < maestroSubCommoditys.length; i += chunkSize) {
      await this.maestroSubCommoditys.bulkPut(maestroSubCommoditys.slice(i, i + chunkSize));
    }
  }
  async showMaestroSubCommodity() {
    return await this.maestroSubCommoditys.toArray();
  }
  async countMaestroSubCommodity() {
    return await this.maestroSubCommoditys.count();
  }
  async clearMaestroSubCommodity() {
    await this.maestroSubCommoditys.clear();
  }
  // ---------------- Despacho ----------------
  async saveDespacho(despacho: Despacho) {
    await this.despachos.put(despacho);
  }
  async saveDespachos(despachos: Despacho[]) {
    await this.despachos.bulkPut(despachos);
  }
  async showDespacho() {
    return await this.despachos.toArray();
  }
  async showDespachoById(id: number) {
    return await this.despachos.where('id').equals(id).first();
  }
  async clearDespacho() {
    await this.despachos.clear();
  }
  // ---------------- Detalle Despacho ----------------
  async saveDetalleDespacho(detalleDespacho: DetalleDespacho) {
    await this.detalleDespachos.put(detalleDespacho);
  }
  async saveDetalleDespachos(detalleDespachos: DetalleDespacho[]) {
    await this.detalleDespachos.bulkPut(detalleDespachos);
  }
  async showDetalleDespacho() {
    return await this.detalleDespachos.toArray();
  }
  async showDetalleDespachoById(id: number) {
    return await this.detalleDespachos.where('id').equals(id).first();
  }
  async clearDetalleDespacho() {
    await this.detalleDespachos.clear();
  }
  // ---------------- Partidas (partida presupuestal) ----------------
  async savePartidas(partidas: Partida[]) {
    await this.partidas.bulkPut(partidas.map((p) => ({
      ...p,
      id: JSON.stringify([String(p.ruc ?? '').trim(), String(p.proyecto ?? '').trim(), p.subpresupuesto, String(p.categoria ?? '').trim(), String(p.partida ?? '').trim()])
    })));
  }
  async showPartidas() {
    return (await this.partidas.toArray())
      .filter((p: PartidaLocal) => !!p.proyecto && !!p.partida_descripcion);
  }
  async clearPartidas() {
    await this.partidas.clear();
  }
  async generarCodigo(): Promise<string> {
    const total = await this.requerimientos.count();
    const siguiente = total + 1;
    return siguiente.toString().padStart(6, '0');
  }
  //--------------------- Items ---------------------
  async saveItem(item: Item) {
    await this.items.put(item);
  }
  async saveItems(items: Item[]) {
    await this.items.bulkPut(items);
  }
  async showItems() {
    return await this.items.toArray();
  }
  async showItemById(id: number) {
    return await this.items.where('id').equals(id).first();
  }
  async clearItems() {
    await this.items.clear();
  }
  //--------------------- Comodities ---------------------
  async saveComodity(comodity: Comodity) {
    await this.comodities.put(comodity);
  }
  async saveComodities(comodities: Comodity[]) {
    await this.comodities.bulkPut(comodities);
  }
  async showComodities() {
    return await this.comodities.toArray();
  }
  async showComodityById(id: number) {
    return await this.comodities.where('id').equals(id).first();
  }
  async clearComodities() {
    await this.comodities.clear();
  }
  //--------------------- SubClasificaciones ---------------------
  async saveSubClasificacion(subClasificacion: SubClasificacion) {
    await this.subClasificaciones.put(subClasificacion);
  }
  async saveSubClasificaciones(subClasificaciones: SubClasificacion[]) {
    await this.subClasificaciones.bulkPut(subClasificaciones);
  }
  async showSubClasificaciones() {
    return await this.subClasificaciones.toArray();
  }
  async showSubClasificacionById(id: number) {
    return await this.subClasificaciones.where('id').equals(id).first();
  }
  async clearSubClasificaciones() {
    await this.subClasificaciones.clear();
  }
  //--------------------- Solicitudes de Compra ---------------------
  async saveSolicitudCompra(solicitud: SolicitudCompra) {
    return await this.solicitudesCompra.put(solicitud);
  }
  async showSolicitudesCompra() {
    return await this.solicitudesCompra.toArray();
  }
  async showSolicitudCompraById(id: number) {
    return await this.solicitudesCompra.where('id').equals(id).first();
  }
  async clearSolicitudesCompra() {
    await this.solicitudesCompra.clear();
  }
  //--------------------- Cotizaciones ---------------------
  async saveCotizacion(cotizacion: Cotizacion) {
    return await this.cotizaciones.put(cotizacion);
  }
  async showCotizaciones() {
    return await this.cotizaciones.toArray();
  }
  async showCotizacionesBySolicitud(solicitudId: number) {
    return await this.cotizaciones
      .where('solicitudCompraId')
      .equals(solicitudId)
      .toArray();
  }
  async clearCotizaciones() {
    await this.cotizaciones.clear();
  }
  //--------------------- Órdenes de Compra ---------------------
  async saveOrdenCompra(orden: OrdenCompra) {
    return await this.ordenesCompra.put(orden);
  }
  async showOrdenesCompra() {
    return await this.ordenesCompra.toArray();
  }
  async showOrdenCompraById(id: number) {
    return await this.ordenesCompra.where('id').equals(id).first();
  }
  async clearOrdenesCompra() {
    await this.ordenesCompra.clear();
  }
  //--------------------- Stock ---------------------
  async saveStock(stock: Stock) {
    return await this.stock.put(stock);
  }
  async saveStocks(stocks: Stock[]) {
    return await this.stock.bulkPut(stocks);
  }
  async showStock() {
    return await this.stock.toArray();
  }
  async showStockPorCompanias(companiasSocios: string[]) {
    if (!companiasSocios.length) return [];
    return await this.stock.where('companiaSocio').anyOf(companiasSocios).toArray();
  }
  async replaceStocksPorCompanias(companiasSocios: string[], stocks: Stock[]) {
    await this.transaction('rw', this.stock, async () => {
      if (companiasSocios.length) {
        await this.stock.where('companiaSocio').anyOf(companiasSocios).delete();
      }
      if (stocks.length) {
        await this.stock.bulkPut(stocks);
      }
    });
  }
  async showStockByAlmacen(almacen: string) {
    return await this.stock.where('almacen').equals(almacen).toArray();
  }
  async updateStock(codigo: string, almacen: string, cantidad: number) {
    const stockItem = await this.stock
      .where(['codigo', 'almacen'])
      .equals([codigo, almacen])
      .first();
    if (stockItem) {
      stockItem.cantidad += cantidad;
      return await this.stock.put(stockItem);
    }
    return null;
  }
  async clearStock() {
    await this.stock.clear();
  }
  //--------------------- Stock detalle aprobación (cache por almacén) ---------------------
  async saveStockDetalleCache(cache: StockDetalleCache) {
    const existente = await this.stockDetalleCache
      .where('clave')
      .equals(cache.clave)
      .first();
    if (existente?.id) {
      cache.id = existente.id;
    }
    return await this.stockDetalleCache.put(cache);
  }
  async getStockDetalleCache(clave: string) {
    return await this.stockDetalleCache.where('clave').equals(clave).first();
  }
  async deleteStockDetalleCache(clave: string) {
    await this.stockDetalleCache.where('clave').equals(clave).delete();
  }
  //--------------------- Sincronización de cache ---------------------
  async saveSyncMeta(meta: SyncMeta) {
    const existente = await this.syncMeta.where('clave').equals(meta.clave).first();
    if (existente?.id) {
      meta.id = existente.id;
    }
    return await this.syncMeta.put(meta);
  }
  async getSyncMeta(clave: string) {
    return await this.syncMeta.where('clave').equals(clave).first();
  }
  async deleteSyncMeta(clave: string) {
    await this.syncMeta.where('clave').equals(clave).delete();
  }
  //--------------------- Movimientos de Stock ---------------------
  async saveMovimientoStock(movimiento: MovimientoStock) {
    return await this.movimientosStock.put(movimiento);
  }
  async showMovimientosStock() {
    return await this.movimientosStock.toArray();
  }
  async clearMovimientosStock() {
    await this.movimientosStock.clear();
  }
  //--------------------- Cache de Kardex ---------------------
  async saveKardexCache(cache: KardexCache) {
    const existente = await this.kardexCache.where('clave').equals(cache.clave).first();
    if (existente?.id) {
      cache.id = existente.id;
    }
    return await this.kardexCache.put(cache);
  }
  async getKardexCache(clave: string) {
    return await this.kardexCache.where('clave').equals(clave).first();
  }
  async deleteKardexCache(clave: string) {
    await this.kardexCache.where('clave').equals(clave).delete();
  }
  async clearKardexCache() {
    await this.kardexCache.clear();
  }
  //--------------------- Cache de Transacciones ---------------------
  async saveTransaccionesCache(cache: TransaccionesCache) {
    const existente = await this.transaccionesCache.where('clave').equals(cache.clave).first();
    if (existente?.id) {
      cache.id = existente.id;
    }
    return await this.transaccionesCache.put(cache);
  }
  async getTransaccionesCache(clave: string) {
    return await this.transaccionesCache.where('clave').equals(clave).first();
  }
  async deleteTransaccionesCache(clave: string) {
    await this.transaccionesCache.where('clave').equals(clave).delete();
  }
  async clearTransaccionesCache() {
    await this.transaccionesCache.clear();
  }
  //--------------------- Listas de Stock ---------------------
  async saveListaStock(lista: ListaStock) {
    return await this.listasStock.put(lista);
  }
  async showListasStock() {
    return await this.listasStock.toArray();
  }
  async showListaStockById(id: number) {
    return await this.listasStock.where('id').equals(id).first();
  }
  async showListasStockByAlmacen(almacen: string) {
    return await this.listasStock.where('almacen').equals(almacen).toArray();
  }
  async clearListasStock() {
    await this.listasStock.clear();
  }
  // 🔥 Une cabecera + detalles según idrequerimiento
  // async joinDetalle(cabeceraTable: any, detalleTable: any) {
  //   const cabeceras = await cabeceraTable.toArray();

  //   for (const r of cabeceras) {
  //     r.detalle = await detalleTable
  //       .where("idrequerimiento")
  //       .equals(r.idrequerimiento)
  async joinDetalle(requerimientos: any[], detalles: any[]) {
    return requerimientos.map((req) => {
      const det = detalles.filter(
        (d) => d.idrequerimiento === req.idrequerimiento,
      );

      // Deduplicar detalles: preferir id/idOriginal, sino por contenido completo
      const vistos = new Set<string>();
      const detUnicos = det.filter((d) => {
        const clave =
          d.id ?? d.idOriginal ??
          JSON.stringify({
            idrequerimiento: d.idrequerimiento,
            codigo: d.codigo,
            producto: d.producto ?? d.idproducto ?? '',
            descripcion: d.descripcion ?? d.iddescripcion ?? '',
            cantidad: d.cantidad,
            proyecto: d.proyecto ?? d.idproyecto ?? '',
            ceco: d.ceco ?? d.idcentrocosto ?? '',
            turno: d.turno ?? d.idturno ?? '',
            labor: d.labor ?? d.idlabor ?? '',
          });
        if (vistos.has(clave)) return false;
        vistos.add(clave);
        return true;
      });

      // Usar detalles de tabla separada si existen, si no usar el detalle embebido
      const detallesFinal = detUnicos.length > 0 ? detUnicos : req.detalle || [];

      return {
        ...req,
        detalle: detallesFinal,
        detalles: detUnicos,
      };
    });
  }

  /**
   * Limpia filas duplicadas de las tablas de detalles de requerimientos.
   * Agrupa por idrequerimiento + contenido y deja solo un registro por grupo.
   */
  async limpiarDetallesDuplicados() {
    const limpiarTabla = async (tabla: Dexie.Table<any, any>, campos: string[]) => {
      const todos = await tabla.toArray();
      if (!todos.length) return 0;

      const vistos = new Set<string>();
      const unicos: any[] = [];
      const idsEliminar: any[] = [];

      for (const d of todos) {
        const parteContenido = campos.reduce((acc, campo) => {
          acc[campo] = d[campo] ?? '';
          return acc;
        }, {} as any);
        const clave = `${d.idrequerimiento ?? ''}|${JSON.stringify(parteContenido)}`;
        if (vistos.has(clave)) {
          if (d.id != null) idsEliminar.push(d.id);
        } else {
          vistos.add(clave);
          unicos.push(d);
        }
      }

      if (idsEliminar.length) {
        await tabla.bulkDelete(idsEliminar);
      }
      return idsEliminar.length;
    };

    const eliminados = await Promise.all([
      limpiarTabla(this.detalles, ['codigo', 'producto', 'descripcion', 'cantidad', 'proyecto', 'ceco', 'turno', 'labor']),
      limpiarTabla(this.detallesCommodity, ['codigo', 'descripcion', 'cantidad', 'proyecto', 'ceco', 'turno', 'labor']),
      limpiarTabla(this.detallesActivoFijo, ['codigo', 'descripcion', 'cantidad', 'proyecto', 'ceco', 'turno', 'labor']),
      limpiarTabla(this.detallesActivoFijoMenor, ['codigo', 'descripcion', 'cantidad', 'proyecto', 'ceco', 'turno', 'labor']),
    ]);

    const total = eliminados.reduce((a, b) => a + b, 0);
    if (total > 0) {
      console.log(`🧹 Dexie: ${total} detalles duplicados eliminados.`);
    }
    return total;
  }

  //--------------------- Maestras ---------------------
  async clearMaestras() {
    await this.clearUsuario();
    await this.clearFundos();
    await this.clearCultivos();
    await this.clearAcopios();
    await this.clearEmpresas();
    await this.clearProveedores();
    await this.clearTipoGastos();
    await this.clearCecos();
    await this.clearLabores();
    await this.clearTurnos();
    await this.clearAlmacenes();
    await this.clearAreas();
    await this.clearProyectos();
    await this.clearItemComoditys();
    await this.clearClasificaciones();
    await this.clearDetallesRequerimiento();
    await this.clearDetallesActivoFijo();
    await this.clearDetallesCommodity();
    await this.clearRequerimiento();
    await this.clearRequerimientoCommodity();
    await this.clearRequerimientoActivoFijo();
    await this.clearRequerimientoActivoFijoMenor();
    // maestroItems (listar-item) se conserva entre sesiones: solo se
    // re-descarga cuando la versión del servidor cambia (ver ItemService).
    await this.clearMaestroCommodity();
    console.log(
      'Todas las tablas de configuracion han sido limpiadas en indexedDB.',
    );
  }
  //Configuracion
  async saveConfiguracion(configuracion: Configuracion) {
    await this.configuracion.put(configuracion);
  }
  async obtenerConfiguracion() {
    return await this.configuracion.toArray();
  }
  async obtenerPrimeraConfiguracion() {
    return await this.configuracion.toCollection().first();
  }
  async clearConfiguracion() {
    await this.configuracion.clear();
  }
  // CECO
  async getCecoById(id: string) {
    return await this.cecos.where('id').equals(id).first();
  }
  // PROYECTO (busca por AFE)
  async getProyectoByAfe(afe: string) {
    return await this.proyectos.where('afe').equals(afe).first();
  }
  // LABOR
  async getLaborById(idlabor: string) {
    return await this.labores.where('idlabor').equals(idlabor).first();
  }
  // DESPACHO COMPLETO CON TRANSACCION
  async confirmarDespachoCompleto(
    despacho: Despacho,
    detalles: DetalleDespacho[],
    usuario: string,
    requerimiento: any,
  ): Promise<number> {
    return await this.transaction(
      'rw',
      [
        this.despachos,
        this.detalleDespachos,
        this.stock,
        this.movimientosStock,
        this.requerimientos,
      ],
      async () => {
        // 1️⃣ Guardar despacho
        const despachoId = await this.despachos.add(despacho);

        // 2️⃣ Detalle + stock + movimiento
        for (const d of detalles) {
          await this.detalleDespachos.add({
            ...d,
            despachoId,
          });

          const stockItem = await this.stock
            .where('[codigo+almacen]')
            .equals([d.codigo, despacho.almacen])
            .first();

          if (!stockItem || stockItem.cantidad < d.cantidad) {
            throw new Error(`Stock insuficiente para ${d.codigo}`);
          }

          stockItem.cantidad -= d.cantidad;
          await this.stock.put(stockItem);

          await this.movimientosStock.add({
            fecha: new Date().toISOString(),
            tipo: 'SALIDA',
            codigo: d.codigo,
            almacenOrigen: despacho.almacen,
            cantidad: d.cantidad,
            usuario,
          });
        }

        // 3️⃣ Actualizar requerimiento
        requerimiento.estado = 'DESPACHADO_COMPLETO';
        requerimiento.despachado = true;

        await this.requerimientos.put(requerimiento);

        return despachoId;
      },
    );
  }
  //--------------------- Recepciones de Orden de Compra ---------------------
  async saveRecepcionOrdenCompra(recepcion: RecepcionOrdenCompra) {
    return await this.recepcionesOrdenCompra.put(recepcion);
  }
  async showRecepcionesOrdenCompra() {
    return await this.recepcionesOrdenCompra.toArray();
  }
  async showRecepcionOrdenCompraById(id: number) {
    return await this.recepcionesOrdenCompra.where('id').equals(id).first();
  }
  async showRecepcionesByOrdenCompra(ordenCompraId: number) {
    return await this.recepcionesOrdenCompra
      .where('ordenCompraId')
      .equals(ordenCompraId)
      .toArray();
  }
  async clearRecepcionesOrdenCompra() {
    await this.recepcionesOrdenCompra.clear();
  }
  //--------------------- Detalle de Recepciones ---------------------
  async saveDetalleRecepcion(detalle: DetalleRecepcion) {
    return await this.detalleRecepciones.put(detalle);
  }
  async showDetalleRecepciones() {
    return await this.detalleRecepciones.toArray();
  }
  async showDetalleRecepcionById(id: number) {
    return await this.detalleRecepciones.where('id').equals(id).first();
  }
  async showDetalleRecepcionesByRecepcion(recepcionId: number) {
    return await this.detalleRecepciones
      .where('recepcionId')
      .equals(recepcionId)
      .toArray();
  }
  async clearDetalleRecepciones() {
    await this.detalleRecepciones.clear();
  }
  //--------------------- Devoluciones a Proveedores ---------------------
  async saveDevolucionProveedor(devolucion: DevolucionProveedor) {
    return await this.devolucionesProveedor.put(devolucion);
  }
  async showDevolucionesProveedor() {
    return await this.devolucionesProveedor.toArray();
  }
  async showDevolucionProveedorById(id: number) {
    return await this.devolucionesProveedor.where('id').equals(id).first();
  }
  async showDevolucionesByProveedor(proveedor: string) {
    return await this.devolucionesProveedor
      .where('proveedor')
      .equals(proveedor)
      .toArray();
  }
  async clearDevolucionesProveedor() {
    await this.devolucionesProveedor.clear();
  }
  //--------------------- Detalle de Devoluciones ---------------------
  async saveDetalleDevolucion(detalle: DetalleDevolucion) {
    return await this.detalleDevoluciones.put(detalle);
  }
  async showDetalleDevoluciones() {
    return await this.detalleDevoluciones.toArray();
  }
  async showDetalleDevolucionById(id: number) {
    return await this.detalleDevoluciones.where('id').equals(id).first();
  }
  async showDetalleDevolucionesByDevolucion(devolucionId: number) {
    return await this.detalleDevoluciones
      .where('devolucionId')
      .equals(devolucionId)
      .toArray();
  }
  async clearDetalleDevoluciones() {
    await this.detalleDevoluciones.clear();
  }
  //--------------------- Evaluaciones de Proveedores ---------------------
  async saveEvaluacionProveedor(evaluacion: EvaluacionProveedor) {
    return await this.evaluacionesProveedor.put(evaluacion);
  }
  async showEvaluacionesProveedor() {
    return await this.evaluacionesProveedor.toArray();
  }
  async showEvaluacionProveedorById(id: number) {
    return await this.evaluacionesProveedor.where('id').equals(id).first();
  }
  async showEvaluacionesByProveedor(proveedor: string) {
    return await this.evaluacionesProveedor
      .where('proveedor')
      .equals(proveedor)
      .toArray();
  }
  async clearEvaluacionesProveedor() {
    await this.evaluacionesProveedor.clear();
  }
  //--------------------- Criterios de Evaluación ---------------------
  async saveCriterioEvaluacion(criterio: CriterioEvaluacionProveedor) {
    return await this.criteriosEvaluacion.put(criterio);
  }
  async showCriteriosEvaluacion() {
    return await this.criteriosEvaluacion.toArray();
  }
  async showCriterioEvaluacionById(id: number) {
    return await this.criteriosEvaluacion.where('id').equals(id).first();
  }
  async showCriteriosByEvaluacion(evaluacionId: number) {
    return await this.criteriosEvaluacion
      .where('evaluacionId')
      .equals(evaluacionId)
      .toArray();
  }
  async clearCriteriosEvaluacion() {
    await this.criteriosEvaluacion.clear();
  }
  //--------------------- Lista Temporal de Consolidación ---------------------
  async agregarItemTemporalConsolidacion(item: any): Promise<number> {
    const itemExistente = await this.itemsTemporales
      .where('idDetalle')
      .equals(item.idDetalle)
      .first();

    if (itemExistente) {
      return itemExistente.id!;
    }

    const itemTemporal: ItemTemporalConsolidacion = {
      ...item,
      fechaSeleccion: new Date().toISOString(),
    };

    return await this.itemsTemporales.add(itemTemporal);
  }

  async agregarItemsTemporalesConsolidacion(items: any[]): Promise<void> {
    const promises = items.map((item) =>
      this.agregarItemTemporalConsolidacion(item),
    );
    await Promise.all(promises);
  }

  async obtenerItemsTemporalesConsolidacion(): Promise<
    ItemTemporalConsolidacion[]
  > {
    return await this.itemsTemporales.toArray();
  }

  async itemEstaEnListaTemporalConsolidacion(
    idDetalle: number,
  ): Promise<boolean> {
    const count = await this.itemsTemporales
      .where('idDetalle')
      .equals(idDetalle)
      .count();
    return count > 0;
  }

  async eliminarItemTemporalConsolidacion(idDetalle: number): Promise<void> {
    await this.itemsTemporales.where('idDetalle').equals(idDetalle).delete();
  }

  async eliminarItemsTemporalesConsolidacion(
    idsDetalle: number[],
  ): Promise<void> {
    await this.itemsTemporales.where('idDetalle').anyOf(idsDetalle).delete();
  }

  async limpiarListaTemporalConsolidacion(): Promise<void> {
    await this.itemsTemporales.clear();
  }

  async contarItemsTemporalesConsolidacion(): Promise<number> {
    return await this.itemsTemporales.count();
  }

  async obtenerItemsAgrupadosPorFamilia(): Promise<
    Map<string, ItemTemporalConsolidacion[]>
  > {
    const items = await this.obtenerItemsTemporalesConsolidacion();
    const mapa = new Map<string, ItemTemporalConsolidacion[]>();

    items.forEach((item) => {
      const familia = item.familia || 'Sin familia';
      if (!mapa.has(familia)) {
        mapa.set(familia, []);
      }
      mapa.get(familia)!.push(item);
    });

    return mapa;
  }

  async obtenerResumenListaTemporalConsolidacion(): Promise<{
    total: number;
    porFamilia: { familia: string; cantidad: number; items: number }[];
    porTipo: { tipo: string; cantidad: number; items: number }[];
  }> {
    const items = await this.obtenerItemsTemporalesConsolidacion();

    const familias = new Map<string, ItemTemporalConsolidacion[]>();
    const tipos = new Map<string, ItemTemporalConsolidacion[]>();

    items.forEach((item) => {
      const familia = item.familia || 'Sin familia';
      const tipo = item.tipoRequerimiento || 'Sin tipo';

      if (!familias.has(familia)) {
        familias.set(familia, []);
      }
      familias.get(familia)!.push(item);

      if (!tipos.has(tipo)) {
        tipos.set(tipo, []);
      }
      tipos.get(tipo)!.push(item);
    });

    const porFamilia = Array.from(familias.entries()).map(
      ([familia, items]) => ({
        familia,
        cantidad: items.reduce((sum, item) => sum + (item.cantidad || 0), 0),
        items: items.length,
      }),
    );

    const porTipo = Array.from(tipos.entries()).map(([tipo, items]) => ({
      tipo,
      cantidad: items.reduce((sum, item) => sum + (item.cantidad || 0), 0),
      items: items.length,
    }));

    return {
      total: items.length,
      porFamilia,
      porTipo,
    };
  }

  async obtenerItemsAgrupadosPorCategoria(): Promise<
    Map<string, ItemTemporalConsolidacion[]>
  > {
    const items = await this.obtenerItemsTemporalesConsolidacion();
    const mapa = new Map<string, ItemTemporalConsolidacion[]>();

    items.forEach((item) => {
      const categoria = item.categoria || 'Sin categoría';
      if (!mapa.has(categoria)) {
        mapa.set(categoria, []);
      }
      mapa.get(categoria)!.push(item);
    });

    return mapa;
  }

  async hayItemsEnListaTemporal(): Promise<boolean> {
    const count = await this.contarItemsTemporalesConsolidacion();
    return count > 0;
  }

  // Obtener todos los items temporales
  async obtenerItemsTemporales(): Promise<ItemTemporalConsolidacion[]> {
    return await this.itemsTemporales.toArray();
  }

  // Limpiar toda la lista temporal
  async limpiarListaTemporal(): Promise<void> {
    await this.itemsTemporales.clear();
  }

  // Obtener cantidad de items en lista temporal
  async contarItemsTemporales(): Promise<number> {
    return await this.itemsTemporales.count();
  }

  // =====================================================================
  // MÉTODOS PARA SOLICITUDES DE COTIZACIÓN
  // =====================================================================

  async saveSolicitudCotizacion(solicitud: SolicitudCotizacion): Promise<number> {
    const solicitudId = await this.solicitudesCotizacion.put(solicitud);
    
    // Eliminar detalles antiguos de esta solicitud
    await this.detalleSolicitudCotizacion
      .where('idSolicitudCotizacion')
      .equals(solicitudId as number)
      .delete();
    
    // Guardar detalles nuevos si existen usando bulkPut para mejor rendimiento y sincronización
    if (solicitud.detalle && solicitud.detalle.length > 0) {
      const detallesParaGuardar = solicitud.detalle.map(detalle => {
        const { id, ...detallesSinId } = detalle; // Eliminar id para que Dexie genere uno automático
        return {
          ...detallesSinId,
          idSolicitudCotizacion: solicitudId as number,
        };
      });
      await this.detalleSolicitudCotizacion.bulkPut(detallesParaGuardar);
    }
    
    return solicitudId as number;
  }

  async showSolicitudesCotizacion(): Promise<SolicitudCotizacion[]> {
    const solicitudes = await this.solicitudesCotizacion.toArray();
    
    // Cargar detalles para cada solicitud
    for (const solicitud of solicitudes) {
      const detalles = await this.detalleSolicitudCotizacion
        .where('idSolicitudCotizacion')
        .equals(solicitud.id!)
        .toArray();
      solicitud.detalle = detalles;
    }
    
    return solicitudes;
  }

  async getSolicitudCotizacionById(id: number): Promise<SolicitudCotizacion | undefined> {
    const solicitud = await this.solicitudesCotizacion.get(id);
    
    if (solicitud) {
      const detalles = await this.detalleSolicitudCotizacion
        .where('idSolicitudCotizacion')
        .equals(id)
        .toArray();
      solicitud.detalle = detalles;
    }
    
    return solicitud;
  }

  async updateSolicitudCotizacion(solicitud: SolicitudCotizacion): Promise<void> {
    await this.solicitudesCotizacion.put(solicitud);
  }

  async deleteSolicitudCotizacion(id: number): Promise<void> {
    await this.detalleSolicitudCotizacion
      .where('idSolicitudCotizacion')
      .equals(id)
      .delete();
    await this.solicitudesCotizacion.delete(id);
  }

  // ─── UNIDADES DE MEDIDA ───────────────────────────────────────────────────
  async getUnidadesMedida(): Promise<UnidadMedida[]> {
    return this.unidadesMedida.orderBy('codigo').toArray();
  }

  async getUnidadesMedidaActivas(): Promise<UnidadMedida[]> {
    return this.unidadesMedida.where('estado').equals('A').sortBy('codigo');
  }

  async saveUnidadMedida(u: UnidadMedida): Promise<number> {
    return this.unidadesMedida.put(u);
  }

  async deleteUnidadMedida(id: number): Promise<void> {
    return this.unidadesMedida.delete(id);
  }

  async seedUnidadesMedidaDefault(): Promise<void> {
    const count = await this.unidadesMedida.count();
    if (count > 0) return;
    const defaults: UnidadMedida[] = [
      { codigo: 'UND', descripcion: 'Unidad', abreviatura: 'UND', tipo: 'UNIDAD', estado: 'A' },
      { codigo: 'KG', descripcion: 'Kilogramo', abreviatura: 'KG', tipo: 'PESO', estado: 'A' },
      { codigo: 'GR', descripcion: 'Gramo', abreviatura: 'GR', tipo: 'PESO', estado: 'A' },
      { codigo: 'TN', descripcion: 'Tonelada', abreviatura: 'TN', tipo: 'PESO', estado: 'A' },
      { codigo: 'LT', descripcion: 'Litro', abreviatura: 'LT', tipo: 'VOLUMEN', estado: 'A' },
      { codigo: 'ML', descripcion: 'Mililitro', abreviatura: 'ML', tipo: 'VOLUMEN', estado: 'A' },
      { codigo: 'M3', descripcion: 'Metro Cúbico', abreviatura: 'M3', tipo: 'VOLUMEN', estado: 'A' },
      { codigo: 'MT', descripcion: 'Metro', abreviatura: 'MT', tipo: 'LONGITUD', estado: 'A' },
      { codigo: 'CM', descripcion: 'Centímetro', abreviatura: 'CM', tipo: 'LONGITUD', estado: 'A' },
      { codigo: 'M2', descripcion: 'Metro Cuadrado', abreviatura: 'M2', tipo: 'AREA', estado: 'A' },
      { codigo: 'HA', descripcion: 'Hectárea', abreviatura: 'HA', tipo: 'AREA', estado: 'A' },
      { codigo: 'CJA', descripcion: 'Caja', abreviatura: 'CJA', tipo: 'UNIDAD', estado: 'A' },
      { codigo: 'BLS', descripcion: 'Bolsa', abreviatura: 'BLS', tipo: 'UNIDAD', estado: 'A' },
      { codigo: 'PAR', descripcion: 'Par', abreviatura: 'PAR', tipo: 'UNIDAD', estado: 'A' },
      { codigo: 'JGO', descripcion: 'Juego', abreviatura: 'JGO', tipo: 'UNIDAD', estado: 'A' },
      { codigo: 'ROL', descripcion: 'Rollo', abreviatura: 'ROL', tipo: 'UNIDAD', estado: 'A' },
      { codigo: 'GL', descripcion: 'Galón', abreviatura: 'GL', tipo: 'VOLUMEN', estado: 'A' },
      { codigo: 'HRS', descripcion: 'Horas', abreviatura: 'HRS', tipo: 'TIEMPO', estado: 'A' },
      { codigo: 'DIA', descripcion: 'Día', abreviatura: 'DIA', tipo: 'TIEMPO', estado: 'A' },
    ];
    await this.unidadesMedida.bulkPut(defaults);
  }
}
