import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@/environments/environment';

export interface BackupRegistro {
  idBackup: number;
  fechaInicio: string;
  fechaFin?: string;
  archivo?: string;
  tamanoMB?: number;
  duracionSeg?: number;
  estado: 'OK' | 'ERROR' | 'EN_PROCESO';
  verificado?: boolean;
  tipo: string;
  origen: 'SCHEDULED' | 'MANUAL';
  errorMsg?: string;
}

export interface BackupResumen {
  okUltimoMes: number;
  erroresUltimoMes: number;
  enProceso: number;
  totalHistorico: number;
}

export interface BackupResumenResponse {
  resumen: BackupResumen;
  ultimoBackup?: BackupRegistro & { diasDesdeUltimo?: number };
}

export interface BackupConfig {
  idConfig: number;
  pcNombre: string;
  uncRuta: string;
  shareNombre?: string;
  horaEjecucion: string;
  diaSemana: string;
  retencion: number;
  activo: boolean;
  usuarioModifica?: string;
  fechaModificacion?: string;
}

export interface ProbarResult {
  accesible: boolean;
  uncRuta?: string;
  mensaje: string;
}

@Injectable({ providedIn: 'root' })
export class BackupsService {
  private baseUrl = environment.baseUrl;

  constructor(private http: HttpClient) {}

  listar(top = 50): Observable<BackupRegistro[]> {
    return this.http.get<BackupRegistro[]>(`${this.baseUrl}/api/logistica/admin-logistica/backups`, { params: { top } });
  }

  resumen(): Observable<BackupResumenResponse> {
    return this.http.get<BackupResumenResponse>(`${this.baseUrl}/api/logistica/admin-logistica/backups/resumen`);
  }

  listarConfig(): Observable<BackupConfig[]> {
    return this.http.get<BackupConfig[]>(`${this.baseUrl}/api/logistica/admin-logistica/backups/config`);
  }

  guardarConfig(cfg: Partial<BackupConfig> & { pcNombre: string }): Observable<{ mensaje: string }> {
    return this.http.post<{ mensaje: string }>(`${this.baseUrl}/api/logistica/admin-logistica/backups/config`, cfg);
  }

  activarConfig(idConfig: number): Observable<{ mensaje: string }> {
    return this.http.post<{ mensaje: string }>(`${this.baseUrl}/api/logistica/admin-logistica/backups/config/${idConfig}/activar`, {});
  }

  probarConfig(idConfig: number): Observable<ProbarResult> {
    return this.http.post<ProbarResult>(`${this.baseUrl}/api/logistica/admin-logistica/backups/config/${idConfig}/probar`, {});
  }
}
