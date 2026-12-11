import { Injectable } from '@angular/core';
import { DexieService } from '../dixiedb/dexie-db.service';
import { NotificationService } from './notification.service';
import { NotificacionApiService } from './notificacion-api.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class StockNotificationService {
  private readonly API_URL = `${environment.baseUrl}/api/logistica`;
  private readonly CHECK_INTERVAL_DEFAULT = 60000; // Fallback si no hay config
  private readonly TICK_MINIMO_MS = 10000;
  private usuarioActual: any = null;
  private corteNotificaciones = Date.now();
  private ultimaConsultaPorTipo = new Map<string, number>();
  private ultimaNotificacionPorTipo = new Map<string, number>();
  private timerVerificacion: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private dexieService: DexieService,
    private notificationService: NotificationService,
    private notificacionApi: NotificacionApiService,
    private http: HttpClient
  ) {
    // Iniciar monitoreo periódico
    this.iniciarMonitoreo();
  }

  /**
   * Inicia el monitoreo periódico de notificaciones de stock
   */
  private async iniciarMonitoreo() {
    // Cargar usuario actual
    await this.cargarUsuario();

    if (!this.usuarioActual) {
      console.warn('No hay usuario logueado, no se puede monitorear notificaciones');
      return;
    }

    // Primera verificación inmediata; luego se auto-reprograma
    await this.verificarNotificacionesStock();
    this.programarVerificacion();
  }

  /**
   * Programa la siguiente verificación con un loop auto-reprogramable.
   * Relee la config en cada ciclo (cache 60s) para aplicar cambios del
   * parámetro NOTIF_POLL_SEGUNDOS y de los overrides por tipo sin recargar.
   */
  private programarVerificacion() {
    if (this.timerVerificacion) {
      clearTimeout(this.timerVerificacion);
    }
    this.timerVerificacion = setTimeout(async () => {
      await this.verificarNotificacionesStock();
      this.programarVerificacion();
    }, this.calcularProximoTickMs());
  }

  /**
   * Intervalo del próximo tick: el menor entre el global y los overrides
   * por tipo, para que ningún tipo espere más de lo configurado.
   */
  private calcularProximoTickMs(): number {
    const cfg = this.notificacionApi.configActual;
    const global = (cfg?.pollSegundos ?? 60) * 1000 || this.CHECK_INTERVAL_DEFAULT;
    const overrides = cfg?.pollPorTipo ? [...cfg.pollPorTipo.values()].map(s => s * 1000) : [];
    return Math.max(this.TICK_MINIMO_MS, Math.min(global, ...overrides));
  }

  /**
   * Carga el usuario actual desde Dexie
   */
  private async cargarUsuario() {
    try {
      this.usuarioActual = await this.dexieService.showUsuario();
    } catch (error) {
      console.error('Error cargando usuario:', error);
    }
  }

  /**
   * Verifica si hay nuevas notificaciones de stock disponibles
   */
  private async verificarNotificacionesStock() {
    // Recargar usuario actual por si ha cambiado
    await this.cargarUsuario();
    
    if (!this.usuarioActual) {
      console.warn('No hay usuario logueado, no se pueden verificar notificaciones');
      return;
    }

    try {
      // Llamar al API para obtener notificaciones no leídas
      const response = await this.http.post<any>(
        `${this.API_URL}/listar-mis-notificaciones`,
        { dni: this.usuarioActual.documentoidentidad }
      ).toPromise();

      console.log('🔔 Verificando notificaciones para usuario:', this.usuarioActual.documentoidentidad);

      if (response?.resultado) {
        const notificaciones = JSON.parse(response.resultado);
        console.log('🔔 Notificaciones recibidas:', notificaciones);

        const cfg = await this.notificacionApi.obtenerConfigNotificaciones();
        const pollGlobal = cfg?.pollSegundos ?? 60;
        const overrides = cfg?.pollPorTipo ?? new Map<string, number>();
        const ahora = Date.now();

        // Tipos cuyo intervalo de consulta ya venció
        const tipoDe = (n: any) => n.tipo_notificacion || 'STOCK_DISPONIBLE';
        const intervaloMs = (tipo: string) => (overrides.get(tipo) ?? pollGlobal) * 1000;
        const tiposVencidos = new Set<string>(
          notificaciones
            .map(tipoDe)
            .filter((tipo: string) => ahora - (this.ultimaConsultaPorTipo.get(tipo) ?? 0) >= intervaloMs(tipo))
        );
        for (const tipo of tiposVencidos) {
          this.ultimaConsultaPorTipo.set(tipo, ahora);
        }

        // Filtrar notificaciones nuevas de tipos vencidos
        let notificacionesNuevas = notificaciones.filter((n: any) => {
          const tipo = tipoDe(n);
          const desde = this.ultimaNotificacionPorTipo.get(tipo) ?? this.corteNotificaciones;
          return tiposVencidos.has(tipo) &&
            n.notificado &&
            new Date(n.fecha_notificacion).getTime() > desde;
        });

        // Filtrar por config del rol: solo tipos habilitados con canal TOAST/AMBOS
        if (cfg && cfg.tipos.size > 0) {
          notificacionesNuevas = notificacionesNuevas.filter((n: any) => {
            const tipo = tipoDe(n);
            const canal = cfg.canalPorTipo.get(tipo);
            return cfg.tipos.has(tipo) && (canal === 'TOAST' || canal === 'AMBOS' || !canal);
          });
        }

        console.log('🔔 Notificaciones nuevas:', notificacionesNuevas);

        // Mostrar notificaciones flotantes
        for (const notif of notificacionesNuevas) {
          this.mostrarToastNotificacion(notif);
        }

        // Actualizar última notificación mostrada por tipo
        for (const notif of notificacionesNuevas) {
          this.ultimaNotificacionPorTipo.set(tipoDe(notif), ahora);
        }
      }
    } catch (error) {
      console.error('Error verificando notificaciones de stock:', error);
    }
  }

  /**
   * Muestra un toast según el tipo de notificación.
   * STOCK_DISPONIBLE conserva su toast con acción; el resto muestra el mensaje real.
   */
  private mostrarToastNotificacion(notif: any) {
    const tipo = notif.tipo_notificacion || 'STOCK_DISPONIBLE';
    const mensaje = notif.mensaje || `Notificación ${tipo}`;

    if (tipo === 'STOCK_DISPONIBLE') {
      this.notificationService.stockDisponible(notif.iditem, notif.itemDescripcion);
      return;
    }

    const config: Record<string, { titulo: string; nivel: 'success' | 'info' | 'warning' | 'error' }> = {
      REQ_APROBADO: { titulo: 'Requerimiento aprobado', nivel: 'success' },
      REQ_EN_APROBACION: { titulo: 'Requerimiento en aprobación', nivel: 'info' },
      REQ_RECHAZADO: { titulo: 'Requerimiento rechazado', nivel: 'error' },
      PENDIENTE_DESPACHO: { titulo: 'Pendiente de despacho', nivel: 'info' },
      DESPACHO_PARCIAL: { titulo: 'Despacho parcial', nivel: 'warning' },
      DESPACHO_REALIZADO: { titulo: 'Despacho realizado', nivel: 'success' },
      SIN_STOCK: { titulo: 'Sin stock', nivel: 'warning' },
      SALDO_PENDIENTE: { titulo: 'Saldo pendiente', nivel: 'warning' },
      OC_EMITIDA: { titulo: 'Orden de compra emitida', nivel: 'success' },
      OS_EMITIDA: { titulo: 'Orden de servicio emitida', nivel: 'success' },
      SOLICITUD_ITEM: { titulo: 'Solicitud de item', nivel: 'info' },
      SOLICITUD_ITEM_NUEVO: { titulo: 'Solicitud de item nuevo', nivel: 'info' },
    };

    const { titulo, nivel } = config[tipo] ?? { titulo: 'Notificación', nivel: 'info' as const };
    this.notificationService[nivel](titulo, mensaje, 10000);
  }

  /**
   * Notifica manualmente que hay stock disponible para ciertos items
   * Este método se llama cuando se actualiza el stock en el sistema
   */
  async notificarStockDisponible(itemsActualizados: { codigo: string; descripcion: string }[]) {
    if (!this.usuarioActual || itemsActualizados.length === 0) return;

    try {
      // Llamar al API para notificar stock disponible
      await this.http.post(`${this.API_URL}/notificar-stock-disponible`, {
        items: itemsActualizados.map(item => item.codigo)
      }).toPromise();

      // Mostrar notificaciones flotantes para cada item
      itemsActualizados.forEach(item => {
        this.notificationService.stockDisponible(
          item.codigo,
          item.descripcion
        );
      });
    } catch (error) {
      console.error('Error notificando stock disponible:', error);
    }
  }

  /**
   * Fuerza una verificación inmediata de notificaciones
   * (marca todos los tipos como vencidos)
   */
  async verificarAhora() {
    this.ultimaConsultaPorTipo.clear();
    await this.verificarNotificacionesStock();
  }

  /**
   * Recarga el usuario actual (llamar cuando se cambia de usuario)
   */
  async recargarUsuario() {
    const usuarioAnterior = this.usuarioActual?.documentoidentidad;
    await this.cargarUsuario();
    const usuarioNuevo = this.usuarioActual?.documentoidentidad;

    if (usuarioAnterior !== usuarioNuevo) {
      console.log(`🔄 Cambio de usuario detectado: ${usuarioAnterior} → ${usuarioNuevo}`);
      this.corteNotificaciones = Date.now(); // Resetear marca de notificaciones ya vistas
      this.ultimaNotificacionPorTipo.clear();
      await this.verificarAhora(); // Verificar notificaciones del nuevo usuario
    }
  }
}
