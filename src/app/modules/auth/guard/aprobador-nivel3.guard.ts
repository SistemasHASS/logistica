import { Injectable } from '@angular/core';
import { CanActivate } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { AprobadorNivel3Service } from '@/app/modules/main/services/aprobador-nivel3.service';
import { AprobacionesAmbitosService } from '@/app/modules/main/services/aprobaciones-ambitos.service';

/**
 * Guard de la bandeja Aprobación Nivel 3 (estados APROBACION2).
 * Permite acceso a roles aprobadores existentes, a cualquier usuario
 * cuyo DNI esté en la cadena nivel 3 legada, y a aprobadores N3 del
 * flujo por ámbitos.
 */
@Injectable({ providedIn: 'root' })
export class AprobadorNivel3Guard implements CanActivate {
  constructor(
    private auth: AuthService,
    private nivel3: AprobadorNivel3Service,
    private ambitos: AprobacionesAmbitosService,
  ) {}

  async canActivate(): Promise<boolean> {
    if (await this.auth.isAprobador()) return true;
    await this.nivel3.esAprobadorNivel3(); // asegura estado verificado
    if (this.nivel3.estado().esVigente) return true;
    return this.tienePermisoAmbitoN3();
  }

  private async tienePermisoAmbitoN3(): Promise<boolean> {
    try {
      const user = await this.auth.getUser();
      if (!user?.ruc || !user?.documentoidentidad) return false;
      const contexto = await this.ambitos
        .contexto(user.ruc, user.documentoidentidad)
        .toPromise();
      return !!contexto?.habilitado
        && (contexto.permisosAprobacion ?? []).some(p => p.puedeAprobarN3 === true || p.puedeAprobarN3 as any === 1);
    } catch {
      return false;
    }
  }
}
