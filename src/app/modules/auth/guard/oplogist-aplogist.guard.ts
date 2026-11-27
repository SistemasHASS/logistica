import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class OplogistAplogistGuard implements CanActivate {
  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  async canActivate(): Promise<boolean> {
    const user = await this.auth.getUser();

    // Reporte "Mis requerimientos" de compra: exclusivo OPLOGIST y APLOGIST
    const rolesPermitidos = ['OPLOGIST', 'APLOGIST'];
    const rol = user?.idrol ?? '';

    if (user && rolesPermitidos.some(r => rol.includes(r))) {
      return true;
    }

    // Redirigir al dashboard principal si no tiene permiso
    this.router.navigate(['/main/dashboard-logistica']);
    return false;
  }
}
