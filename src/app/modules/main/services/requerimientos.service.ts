import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class RequerimientosService {
  private readonly baseUrl: string = environment.baseUrl;

  constructor(private http: HttpClient) {}

  getRequerimientos(body: any): Observable<any> {
    const url = `${this.baseUrl}/api/logistica/listar-requerimientos`;
    try {
      return this.http.post<any>(url, body);
    } catch (error: any) {
      throw new Error(
        error.error?.message || 'Error al obtener requerimientos de consumo'
      );
    }
  }

  getRequerimientosAprobados(body: any): Observable<any> {
    const url = `${this.baseUrl}/api/logistica/listar-requerimientos-aprobados`;
    try {
      return this.http.post<any>(url, body);
    } catch (error: any) {
      throw new Error(
        error.error?.message || 'Error al obtener requerimientos aprobados'
      );
    }
  }

  getRequerimientosConsumo(body: any): Observable<any> {
    const url = `${this.baseUrl}/api/logistica/listar-requerimiento-consumo`;
    try {
      return this.http.post<any>(url, body);
    } catch (error: any) {
      throw new Error(
        error.error?.message || 'Error al obtener requerimientos de consumo'
      );
    }
  }

  cerrarRequerimiento(body: any): Observable<any> {
    const url = `${this.baseUrl}/api/logistica/cerrar-requerimiento`;
    try {
      return this.http.post<any>(url, body);
    } catch (error: any) {
      throw new Error(
        error.error?.message || 'Error al cerrar requerimiento'
      );
    }
  }

  getBuscarRequerimietnos(body: any): Observable<any> {
    const url = `${this.baseUrl}/api/logistica/listar-requerimiento-consumo`;
    try {
      return this.http.post<any>(url, body);
    } catch (error: any) {
      throw new Error(
        error.error?.message || 'Error al obtener requerimientos de consumo'
      );
    }
  }

  registrarRequerimientos(body: any): Observable<any> {
    const url = `${this.baseUrl}/api/logistica/registrar-requerimiento-consumo`;
    try {
      return this.http.post<any>(url, body);
    } catch (error: any) {
      throw new Error(
        error.error?.message || 'Error al registrar requerimientos de consumo'
      );
    }
  }

  obtenerReporteSaldos(body: any): Observable<any> {
    const url = `${this.baseUrl}/api/logistica/listar-saldos`;
    try {
      return this.http.post<any>(url, body);
    } catch (error: any) {
      throw new Error(
        error.error?.message || 'Error al obtener reporte de saldos'
      );
    }
  }

  registrarDespacho(body: any): Observable<any> {
    const url = `${this.baseUrl}/api/logistica/registrar-despacho`;
    try {
      return this.http.post<any>(url, body);
    } catch (error: any) {
      throw new Error(error.error?.message || 'Error al registrar despacho');
    }
  }

  eliminarRequerimiento(body: any) {
    const url = `${this.baseUrl}/api/logistica/eliminar-requerimiento`;
    try {
      return this.http.post<any>(url, body);
    } catch (error: any) {
      throw new Error(
        error.error?.message || 'Error al eliminar requerimiento'
      );
    }
  }

  aprobarRequerimiento(body: any): Observable<any> {
    const url = `${this.baseUrl}/api/logistica/aprobar-requerimientos`;
    try {
      return this.http.post<any>(url, body);
    } catch (error: any) {
      throw new Error(
        error.error?.message || 'Error al aprobar requerimientos'
      );
    }
  }

  getReporteAprobarRequerimiento(body: any): Observable<any> {
    const url = `${this.baseUrl}/api/logistica/reporte-requerimientos-aprobados`;
    try {
      return this.http.post<any>(url, body);
    } catch (error: any) {
      throw new Error(
        error.error?.message ||
          'Error al obtener el reporte de requerimientos aprobados'
      );
    }
  }

  despacharItem(iddetalle: any): Observable<any> {
    const url = `${this.baseUrl}/api/logistica/despachar-item`;
    try {
      return this.http.post<any>(url, { iddetalle });
    } catch (error: any) {
      throw new Error(error.error?.message || 'Error al despachar item');
    }
  }

  getRegristroRequerimientoSPRING(body: any): Observable<any> {
    const url = `${this.baseUrl}/api/logistica/registra-requerimientos-aprobados`;
    try {
      return this.http.post<any>(url, body);
    } catch (error: any) {
      throw new Error(
        error.error?.message ||
          'Error al registrar el requerimientos aprobados en SPRING'
      );
    }
  }

  getNumeroRequerimientoPRING(body: any): Observable<any> {
    const url = `${this.baseUrl}/api/logistica/listar-numero-requision`;
    try {
      return this.http.post<any>(url, body);
    } catch (error: any) {
      throw new Error(
        error.error?.message ||
          'Error al obtener el numero de requisicion de SPRING'
      );
    }
  }

  NuevoRequerimientoCorrelativo(body: any): Observable<any> {
    const url = `${this.baseUrl}/api/logistica/requerimiento-correlativo-nuevo`;
    try {
      return this.http.post<any>(url, body);
    } catch (error: any) {
      throw new Error(
        error.error?.message || 'Error al generar nuevo correlativo de requerimiento'
      );
    }
  }

  getAlmacenes(body: any): Observable<any> {
    const url = `${this.baseUrl}/api/logistica/listar-almacen`;
    try {
      return this.http.post<any>(url, body);
    } catch (error: any) {
      throw new Error(error.error?.message || 'Error en el api: almacenes');
    }
  }

  listarDetalleRequerimiento(idrequerimiento: string): Observable<any> {
    const url = `${this.baseUrl}/api/logistica/listar-detalle-requerimiento`;
    try {
      return this.http.post<any>(url, { idrequerimiento });
    } catch (error: any) {
      throw new Error(error.error?.message || 'Error al listar detalle de requerimiento');
    }
  }

  /**
   * Actualiza campos del requerimiento (estados, idalmacen, idalmacendestino).
   * Solo se modifican los campos enviados (SP tolera parciales).
   */
  actualizarDatosRequerimiento(body: any): Observable<any> {
    const url = `${this.baseUrl}/api/logistica/actualizar-estado-requerimiento`;
    try {
      return this.http.post<any>(url, body);
    } catch (error: any) {
      throw new Error(error.error?.message || 'Error al actualizar requerimiento');
    }
  }

  validarStockItems(idalmacen: string, items: any[]): Observable<any> {
    const url = `${this.baseUrl}/api/logistica/validar-stock-items`;
    try {
      return this.http.post<any>(url, { idalmacen, items });
    } catch (error: any) {
      throw new Error(error.error?.message || 'Error al validar stock de items');
    }
  }

  registrarRequerimientoCommodityAprobado(body: any): Observable<any> {
    const url = `${this.baseUrl}/api/logistica/registrar-requerimiento-commodity-aprobado`;
    try {
      return this.http.post<any>(url, body);
    } catch (error: any) {
      throw new Error(error.error?.message || 'Error al registrar requerimiento commodity aprobado');
    }
  }

  // NUEVO: Dashboard Usuario - Listar todos los requerimientos del usuario (todos los estados)
  getRequerimientosUsuarioDashboard(body: any): Observable<any> {
    const url = `${this.baseUrl}/api/logistica/listar-requerimientos-usuario-dashboard`;
    try {
      return this.http.post<any>(url, body);
    } catch (error: any) {
      throw new Error(error.error?.message || 'Error al obtener requerimientos del usuario');
    }
  }
}
