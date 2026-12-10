import { Injectable, inject, signal } from '@angular/core';
import { DexieService } from '@/app/shared/dixiedb/dexie-db.service';

export interface EstadoJefeArea {
  verificado: boolean;
  /** Es jefe de área en al menos una empresa (flag esJefeArea de LOGISTICA_UsuariosPorArea, cargado al login) */
  esJefeArea: boolean;
}

/**
 * Resuelve si el usuario logueado es jefe de área por identidad (flag
 * esJefeArea persistido en Dexie por cargarAreaUsuario al login),
 * independiente de su idrol. Cubre casos como un ALLOGIST que además
 * es jefe de área y auto-aprueba sus requerimientos de CONSUMO.
 */
@Injectable({ providedIn: 'root' })
export class JefeAreaService {
  private dexieService = inject(DexieService);

  private _estado = signal<EstadoJefeArea>({
    verificado: false,
    esJefeArea: false,
  });
  readonly estado = this._estado.asReadonly();

  async verificar(): Promise<boolean> {
    const usuario = await this.dexieService.showUsuario();
    const esJefeArea = !!usuario?.esJefeArea;
    this._estado.set({ verificado: true, esJefeArea });
    return esJefeArea;
  }

  invalidar(): void {
    this._estado.set({ verificado: false, esJefeArea: false });
  }
}
