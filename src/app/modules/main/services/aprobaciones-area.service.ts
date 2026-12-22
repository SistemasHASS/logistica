import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '@/environments/environment';

export interface StockDetalleAprobacion {
  estado: 'OK' | 'SIN_ALMACEN';
  idalmacen: string;
  items: { codigo: string; stockActual: number }[];
}

@Injectable({
  providedIn: 'root'
})
export class AprobacionesAreaService {
  private baseUrl = environment.baseUrl;

  constructor(private http: HttpClient) {}

  /**
   * Obtiene el flujo completo de aprobación para un requerimiento
   */
  obtenerFlujoCompletoAprobacion(data: {
    ruc: string;
    idarea: number;
    tipoRequerimiento: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/obtener-flujo-completo-aprobacion`, data);
  }

  /**
   * Asigna aprobadores a un requerimiento
   */
  asignarAprobadoresRequerimiento(data: {
    ruc: string;
    idrequerimiento: string;
    idarea: number;
    tipoRequerimiento: string;
    usuarioSolicitud: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/asignar-aprobadores-requerimiento`, data);
  }

  /**
   * Registra un requerimiento en el sistema de aprobaciones
   */
  registrarRequerimiento(data: {
    ruc: string;
    idrequerimiento: string;
    idarea: number;
    tipoRequerimiento: string;
    descripcion: string;
    usuarioSolicitud: string;
    glosa?: string;
    monto?: number;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/registrar-requerimiento`, data);
  }

  /**
   * Obtiene los requerimientos pendientes de aprobación para un usuario
   */
  obtenerRequerimientosPendientesAprobacion(dni: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/obtener-requerimientos-pendientes-aprobacion`, { dni });
  }

  /**
   * Obtiene los requerimientos con su estado de aprobación
   */
  obtenerRequerimientosConAprobacion(data: {
    usuario: string;
    rol: string;
    ruc?: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/obtener-requerimientos-con-aprobacion`, data).pipe(
      catchError((error) => {
        console.log('🔧 Error interceptado en obtenerRequerimientosConAprobacion:', error);
        if (error.status === 500) {
          console.log('🔧 Convirtiendo error 500 a respuesta vacía');
          return of({ resultado: [] });
        }
        throw error;
      })
    );
  }

  /**
   * Procesa una aprobación o rechazo
   */
  procesarAprobacionRequerimiento(data: {
    idrequerimiento: string;
    idarea: number;
    secuencia: number;
    dniAprobador: string;
    accion: 'APROBADO' | 'RECHAZADO';
    observacion?: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/procesar-aprobacion-requerimiento`, data);
  }

  /**
   * Obtiene el dashboard de aprobaciones para un usuario
   */
  obtenerDashboardAprobaciones(dni: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/api/logistica/obtener-dashboard-aprobaciones/${dni}`);
  }

  /**
   * Obtiene el aprobador de un área
   */
  obtenerAprobadorPorArea(data: {
    ruc: string;
    idarea: number;
    secuencia: number;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/obtener-aprobador-por-area`, data);
  }

  // =============================================
  // NUEVO FLUJO DE APROBACIÓN POR ÁREA
  // =============================================

  /**
   * Obtiene requerimientos pendientes para el jefe de área
   */
  obtenerRequerimientosPendientesArea(data: {
    documentoidentidad: string;
    ruc?: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/requerimientos-pendientes-area`, data).pipe(
      catchError((error) => {
        console.log('🔧 Error interceptado en servicio:', error);
        // Si el error es 500 con Data is Null, devolver array vacío
        if (error.status === 500) {
          console.log('🔧 Convirtiendo error 500 a respuesta vacía');
          return of({ resultado: [] });
        }
        // Para otros errores, propagarlos
        throw error;
      })
    );
  }

  /**
   * Obtiene requerimientos pendientes con todos los ítems
   */
  obtenerRequerimientosPendientesAreaDetalle(data: {
    documentoidentidad: string;
    ruc?: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/requerimientos-pendientes-area-detalle`, data);
  }

  consultarStockDetalle(data: {
    idrequerimiento: string;
    documentoidentidad: string;
    ruc: string;
    modoGerencia: boolean;
    modoNivel3?: boolean;
  }): Observable<StockDetalleAprobacion> {
    return this.http.post<StockDetalleAprobacion>(`${this.baseUrl}/api/logistica/consultar-stock-detalle-aprobacion`, data);
  }

  /**
   * Actualiza la cantidad de un item del detalle de un requerimiento
   * pendiente (solo usuarios con rol APLOGIST).
   */
  actualizarCantidadDetalleRequerimiento(data: {
    idrequerimiento: string;
    iddetalle?: number | string | null;
    codigo?: string;
    cantidad: number;
    documentoidentidad: string;
    ruc?: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/actualizar-cantidad-detalle-requerimiento`, data);
  }

  /**
   * Rectifica la cantidad de un ítem de un requerimiento ya APROBADO
   * y migrado a SPRING (actualiza logistica_dreq y
   * WH_RequisicionDetalle.CantidadPedida con auditoría).
   * accion CONSULTAR: estado de cada línea + historial de ajustes.
   * accion RECTIFICAR: aplica el cambio (motivo obligatorio).
   */
  rectificarCantidadDetalleRequerimiento(data: {
    accion: 'CONSULTAR' | 'RECTIFICAR';
    idrequerimiento: string;
    documentoidentidad: string;
    ruc: string;
    iddetalle?: number | string | null;
    codigo?: string;
    cantidad?: number;
    motivo?: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/rectificar-cantidad-detalle-requerimiento`, data);
  }

  /**
   * Aprueba o rechaza un requerimiento en el flujo por área
   */
  aprobarRequerimientoArea(data: {
    idrequerimiento: string;
    documentoidentidad: string;
    accion: 'APROBADO' | 'RECHAZADO';
    comentarios?: string;
    ruc?: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/aprobar-requerimiento-area`, data);
  }

  /**
   * Obtiene el reporte de aprobaciones realizadas por el jefe de área
   */
  obtenerReporteAprobacionesArea(data: {
    documentoidentidad: string;
    ruc?: string;
    fechaInicio?: string;
    fechaFin?: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/reporte-aprobaciones-area`, data).pipe(
      catchError((error) => {
        console.log('🔧 Error interceptado en reporte aprobaciones:', error);
        if (error.status === 500) {
          console.log('🔧 Convirtiendo error 500 a respuesta vacía');
          return of({ resultado: [] });
        }
        throw error;
      })
    );
  }

  /**
   * Obtiene el historial de aprobaciones por área
   */
  obtenerHistorialAprobacionesArea(data: {
    idrequerimiento: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/historial-aprobaciones-area`, data);
  }

  /**
   * Obtiene el área asignada a un usuario
   */
  obtenerAreaUsuario(data: {
    documentoidentidad: string;
    ruc?: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/obtener-area-usuario`, data);
  }

  // =============================================
  // APROBACIÓN NIVEL 2 - GERENCIA
  // =============================================

  /**
   * Bandeja de gerencia: solo el aprobador vigente de la empresa
   * recibe los requerimientos en APROBACION1 de todas las áreas
   */
  obtenerRequerimientosPendientesGerencia(data: {
    documentoidentidad: string;
    ruc?: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/obtener-requerimientos-pendientes-gerencia`, data).pipe(
      catchError((error) => {
        if (error.status === 500) {
          return of({ resultado: [] });
        }
        throw error;
      })
    );
  }

  /**
   * Lista los requerimientos que este aprobador N2 ya proceso
   * (aprobados o rechazados en gerencia).
   */
  obtenerRequerimientosAprobadosGerencia(data: {
    documentoidentidad: string;
    ruc?: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/obtener-requerimientos-aprobados-gerencia`, data).pipe(
      catchError((error) => {
        if (error.status === 500) {
          return of({ resultado: [] });
        }
        throw error;
      })
    );
  }

  /**
   * KPIs del dashboard de gerencia (nivel 2).
   */
  dashboardGerencia(data: {
    documentoidentidad: string;
    ruc?: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/dashboard-gerencia`, data).pipe(
      catchError((error) => {
        if (error.status === 500) {
          return of({ resultado: [] });
        }
        throw error;
      })
    );
  }

  /**
   * Aprueba o rechaza un requerimiento en nivel 2 (gerencia).
   * Solo el aprobador vigente de la empresa puede procesarlo.
   */
  aprobarRequerimientoGerencia(data: {
    idrequerimiento: string;
    documentoidentidad: string;
    accion: 'APROBADO' | 'RECHAZADO';
    comentarios?: string;
    ruc?: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/aprobar-requerimiento-gerencia`, data);
  }

  // =============================================
  // APROBACIÓN NIVEL 3
  // =============================================

  /**
   * Bandeja de nivel 3: solo el aprobador vigente N3 de la empresa
   * recibe los requerimientos en APROBACION2 de todas las áreas
   */
  obtenerRequerimientosPendientesNivel3(data: {
    documentoidentidad: string;
    ruc?: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/obtener-requerimientos-pendientes-nivel3`, data).pipe(
      catchError((error) => {
        if (error.status === 500) {
          return of({ resultado: [] });
        }
        throw error;
      })
    );
  }

  /**
   * Lista los requerimientos que este aprobador N3 ya procesó
   * (aprobados o devueltos a gerencia).
   */
  obtenerRequerimientosAprobadosNivel3(data: {
    documentoidentidad: string;
    ruc?: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/obtener-requerimientos-aprobados-nivel3`, data).pipe(
      catchError((error) => {
        if (error.status === 500) {
          return of({ resultado: [] });
        }
        throw error;
      })
    );
  }

  /**
   * KPIs del dashboard de nivel 3.
   */
  dashboardNivel3(data: {
    documentoidentidad: string;
    ruc?: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/dashboard-nivel3`, data).pipe(
      catchError((error) => {
        if (error.status === 500) {
          return of({ resultado: [] });
        }
        throw error;
      })
    );
  }

  /**
   * Aprueba o devuelve un requerimiento en nivel 3.
   * DEVOLVER regresa el requerimiento a la bandeja de gerencia (nivel 2).
   */
  aprobarRequerimientoNivel3(data: {
    idrequerimiento: string;
    documentoidentidad: string;
    accion: 'APROBADO' | 'DEVOLVER' | 'RECHAZADO';
    comentarios?: string;
    ruc?: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/aprobar-requerimiento-nivel3`, data);
  }

  // =============================================
  // ANULACIONES DE REQUERIMIENTOS
  // =============================================

  /**
   * Valida si se puede anular un requerimiento
   */
  validarAnulacionRequerimiento(data: {
    idRequerimiento: string;
    usuario: string;
    ruc: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/validar-anulacion-requerimiento`, data);
  }

  /**
   * Anula un requerimiento
   */
  anularRequerimiento(data: {
    idRequerimiento: string;
    usuario: string;
    ruc: string;
    motivo: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/anular-requerimiento`, data);
  }

  /**
   * Anula un requerimiento v2 con soporte de tipoAnulacion:
   *   RETORNABLE -> vuelve a PENDIENTE para que el solicitante corrija y reenvie
   *   DEFINITIVA  -> estado ANULADO permanente (solo ADLOGIST/TILOGIST)
   * NUNCA migra a SPRING — solo migra al APROBAR
   */
  anularRequerimientoV2(data: {
    idRequerimiento: string;
    usuario: string;
    ruc: string;
    motivo: string;
    tipoAnulacion: 'RETORNABLE' | 'DEFINITIVA';
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/anular-requerimiento-v2`, data);
  }

  /**
   * Obtiene el historial de anulaciones de un requerimiento
   */
  listarHistorialAnulaciones(data: {
    idRequerimiento: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/listar-historial-anulaciones`, data);
  }

  /**
   * Obtiene los requerimientos que se pueden anular
   */
  obtenerRequerimientosAnulables(data: {
    documentoidentidad: string;
    ruc: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/logistica/obtener-requerimientos-anulables`, data);
  }
}
