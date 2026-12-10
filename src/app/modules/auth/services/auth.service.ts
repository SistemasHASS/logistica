import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '@/environments/environment';
import { lastValueFrom } from 'rxjs';
import { DexieService } from '@/app/shared/dixiedb/dexie-db.service';
import { AprobacionesAreaService } from '@/app/modules/main/services/aprobaciones-area.service';
import { JefeAreaService } from '@/app/modules/main/services/jefe-area.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly baseUrl: string = environment.baseUrl;
  private readonly aplicaciones: string = 'LOGISTICA';
  private readonly baseUrlMaestra: string = environment.apiMaestra;

  constructor(
    private http: HttpClient, 
    private dexieService: DexieService, 
    private aprobacionesAreaService: AprobacionesAreaService,
    private jefeArea: JefeAreaService,
    private router: Router
  ) { }

  async login(
    usuario: string,
    clave: string,
    aplicacion: string
  ): Promise<any> {
    const url = `${this.baseUrlMaestra}/api/Maestros/get-usuarios`;

    // const body = [{ usuario, clave, aplicacion:'LOGISTICA' }];
    const body = [{ usuario, clave, aplicacion: this.aplicaciones }];

    try {
      const response = await lastValueFrom(this.http.post<any>(url, body));

      // Fallback: usuarios con rol whitelist (GERENTE/FINANZAS) que tienen
      // estado=0 en el maestro y no pueden loguear por la via normal.
      if (this.normalizarUsuarios(response).length === 0) {
        const rolResp = await lastValueFrom(
          this.http.post<any>(`${this.baseUrl}/api/logistica/auth/login-rol`, {
            usuario,
            clave,
            aplicacion: this.aplicaciones,
          })
        );
        return this.aplicarRolesDePerfiles(this.normalizarUsuarios(rolResp));
      }

      await this.aplicarRolesDePerfiles(this.normalizarUsuarios(response));
      return response;
    } catch (error: any) {
      throw new Error(error.error?.message || 'Error de autenticación');
    }
  }

  private normalizarUsuarios(resp: any): any[] {
    if (!resp) return [];
    if (Array.isArray(resp)) {
      // la API logistica puede devolver [[{...}]] -> aplanar un nivel
      return resp.length === 1 && Array.isArray(resp[0]) ? resp[0] : resp;
    }
    if (typeof resp === 'string') {
      try { return JSON.parse(resp); } catch { return []; }
    }
    if (resp.id && typeof resp.id === 'string') {
      try { return JSON.parse(resp.id); } catch { return []; }
    }
    return [];
  }

  /**
   * Suma los roles otorgados por perfiles (LOGISTICA_PerfilesUsuarios)
   * al idrol que viene del ERP. Solo modifica idrol si el perfil agrega
   * roles nuevos -> usuarios sin perfil quedan identicos.
   */
  private async aplicarRolesDePerfiles(usuarios: any[]): Promise<any[]> {
    for (const u of usuarios) {
      try {
        const resp: any = await lastValueFrom(
          this.http.post(`${this.baseUrl}/api/logistica/listar-roles-efectivos`, {
            ruc: u.ruc,
            usuario: u.usuario,
            nrodocumento: u.documentoidentidad,
          })
        );
        const data = Array.isArray(resp) ? resp[0] : resp;
        const efectivos: string[] = (data?.rolesEfectivos ?? []).map((r: any) => r.idrol);
        const directos: string[] = (data?.rolesDirectos ?? []).map((r: any) => r.idrol);
        if (efectivos.length > directos.length) {
          u.idrol = efectivos.join(',');
        }
      } catch {
        // sin perfiles o endpoint no disponible -> idrol intacto
      }
    }
    return usuarios;
  }
  async isLoggedIn() {
    const user = await this.dexieService.showUsuario();
    return !!user;
  }

  async getUser() {
    return await this.dexieService.getUsuarioLogueado();
  }

  //Perfil Administrador
  async isAdministrador() {
    const user = await this.getUser();
    const rol = user?.idrol ?? '';
    return rol.includes('ADLOGIST') || rol.includes('TILOGIST');
  }

  //Perfil Aprobador
  async isAprobador() {
    const user = await this.getUser();
    const rol = user?.idrol ?? '';
    return rol.includes('ADLOGIST') || rol.includes('APLOGIST') || rol.includes('JLOLOGIST') || rol.includes('GERENTE');
  }

  //Perfil Almacen
  async isAlmacen() {
    const user = await this.getUser();
    const rol = user?.idrol ?? '';
    return rol.includes('ALLOGIST') || rol.includes('LOLOGIST');
  }

  //Perfil Usuario
  async isUsuario() {
    const user = await this.getUser();
    return (user?.idrol ?? '').includes('OPLOGIST');
  }

  //Perfil Aprobador Consumo (APLOGIST) — puede crear requerimientos de consumo
  async isAprobadorConsumo() {
    const user = await this.getUser();
    return (user?.idrol ?? '').includes('APLOGIST');
  }

  //Perfil Sistemas
  async isSistemas() {
    const user = await this.getUser();
    return (user?.idrol ?? '').includes('TILOGIST');
  }

  //Perfil Empaque
  async isEmpaque() {
    const user = await this.getUser();
    return (user?.idrol ?? '').includes('EMLOGIST');
  }

  //Perfil Logístico
  async isLogistico() {
    const user = await this.getUser();
    const rol = user?.idrol ?? '';
    return rol.includes('LOLOGIST') || rol.includes('TILOGIST') ||
           rol.includes('ADLOGIST') || rol.includes('JLOLOGIST');
  }

  // ============================
  // 🔐 VALIDACIÓN LOGÍSTICA REAL
  // ============================
  async isAdminSistemaLogistica(): Promise<boolean> {
    const u = await this.getUser();
    if (!u) return false;

    const url = `${this.baseUrl}/api/logistica/es-admin-sistema/${u.usuario}`;
    const resp: any = await lastValueFrom(this.http.get(url));

    return resp?.permitido === true;
  }

  /** true si idrol (posiblemente "A,B") contiene el rol exacto */
  private tieneRol(idrol: string | null | undefined, rol: string): boolean {
    return (idrol ?? '').split(',').map(r => r.trim()).includes(rol);
  }

  /**
   * Carga el área del usuario logueado y la guarda en Dexie
   */
  async cargarAreaUsuario(): Promise<any> {
    let usuario: any = null;
    
    try {
      usuario = await this.getUser();
      if (!usuario) return null;

      // Obtener información del área del usuario
      const response = await lastValueFrom(
        this.aprobacionesAreaService.obtenerAreaUsuario({
          documentoidentidad: usuario.documentoidentidad,
          ruc: usuario.ruc
        })
      );

      console.log('Respuesta de obtenerAreaUsuario:', response);

      // El SP puede devolver un objeto único (FOR JSON sin array wrapper)
      // o un array — normalizar siempre a array de filas.
      const filas = Array.isArray(response)
        ? response
        : (response && typeof response === 'object' ? [response] : []);

      // Verificar si hay filas.
      // Multi-empresa/multi-area: filtrar por el ruc logueado y preferir la
      // fila donde es jefe de area (puede no ser la primera).
      if (filas.length > 0) {
        const rucActual = usuario.ruc;
        const filasRuc = rucActual
          ? filas.filter((f: any) => !f.ruc || f.ruc === rucActual)
          : filas;
        const areaInfo = filasRuc.find((f: any) => !!f.esJefeArea) || filasRuc[0];

        if (!areaInfo) {
          // Solo tiene area en otras empresas -> sin area en la logueada
          if (usuario.idarea || usuario.esJefeArea || usuario.rolArea) {
            usuario = { ...usuario, idarea: null, nombreArea: null, esJefeArea: 0, rolArea: null };
            await this.dexieService.saveUsuario(usuario);
            this.jefeArea.invalidar();
          }
          // ✅ APLOGIST siempre a su bandeja de aprobaciones por área
          if (this.tieneRol(usuario?.idrol, 'APLOGIST')) {
            this.router.navigate(['/main/aprobaciones-area']);
          }
          return usuario;
        }

        // Actualizar el usuario con la información del área
        // esJefeArea: si el SP no devuelve la columna (versión antigua), se
        // preserva el valor ya persistido en vez de pisarlo con undefined.
        const usuarioActualizado = {
          ...usuario,
          idarea: areaInfo.idarea?.toString(),
          nombreArea: areaInfo.nombreArea,
          esJefeArea: areaInfo.esJefeArea ?? usuario.esJefeArea ?? 0,
          rolArea: areaInfo.rolArea
        };

        // Guardar usuario actualizado en Dexie
        await this.dexieService.saveUsuario(usuarioActualizado);
        this.jefeArea.invalidar();
        
        console.log('Usuario actualizado con información de área:', usuarioActualizado);
        
        // ✅ APLOGIST siempre a su bandeja de aprobaciones por área
        if (this.tieneRol(usuarioActualizado.idrol, 'APLOGIST')) {
          console.log('🔄 APLOGIST - Redirigiendo a aprobaciones-area');
          this.router.navigate(['/main/aprobaciones-area']);
        }
        
        return usuarioActualizado;
      } else {
        // El usuario no tiene área asignada, continuar sin área
        console.log('ℹ️ Usuario sin área asignada - Usando flujo de aprobación normal');
        console.log('📝 Para asignar un área, contacte al administrador del sistema');

        // Limpiar datos de área obsoletos para no heredar permisos de jefe
        // de una asignación anterior ya eliminada en LOGISTICA_UsuariosPorArea
        if (usuario && (usuario.idarea || usuario.esJefeArea || usuario.rolArea)) {
          usuario = { ...usuario, idarea: null, nombreArea: null, esJefeArea: 0, rolArea: null };
          await this.dexieService.saveUsuario(usuario);
          this.jefeArea.invalidar();
        }

        // ✅ APLOGIST siempre a su bandeja de aprobaciones por área
        if (this.tieneRol(usuario?.idrol, 'APLOGIST')) {
          console.log('🔄 APLOGIST sin área - Redirigiendo a aprobaciones-area');
          this.router.navigate(['/main/aprobaciones-area']);
        }
        
        // Mostrar mensaje informativo al usuario (opcional)
        // Podrías usar un toast o notificación aquí si quieres
        
        return usuario;
      }
    } catch (error) {
      console.error('Error al cargar área del usuario:', error);
      console.log('ℹ️ Continuando sin área asignada - Usando flujo normal');
      
      // En caso de error, continuar sin área
      return usuario;
    }
  }
}
