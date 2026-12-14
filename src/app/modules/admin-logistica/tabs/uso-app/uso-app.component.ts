import { Component, inject, signal, computed, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { DatePickerModule } from 'primeng/datepicker';
import { environment } from '@/environments/environment';
import { EmpresasMaestrasService } from '../../services/empresas-maestras.service';

export interface UsoAppRow {
  dni: string;
  nombre: string;
  rol: string | null;
  area: string | null;
  rucUsuario: string | null;
  empresas: string | null;
  consumo: number;
  compra: number;
  servicio: number;
  otros: number;
  total: number;
  tieneActividad: number;
  ultimaActividad: string | null;
  primerRegistro: string | null;
}

@Component({
  selector: 'app-uso-app',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule, TableModule, TagModule, DatePickerModule],
  templateUrl: './uso-app.component.html',
  styleUrl: './uso-app.component.scss',
})
export class UsoAppComponent implements OnInit {
  private http = inject(HttpClient);
  private empresasSvc = inject(EmpresasMaestrasService);
  private baseUrl = environment.baseUrl;

  empresas = this.empresasSvc.empresas;
  cargandoEmpresas = this.empresasSvc.cargando;

  rows = signal<UsoAppRow[]>([]);
  loading = signal(true);
  error = signal('');

  filtroRuc = '';
  soloActividad = true;
  filtroTxt = '';
  fechaInicio: Date;
  fechaFin: Date = new Date();

  constructor() {
    const hoy = new Date();
    this.fechaInicio = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  }

  ngOnInit() {
    this.empresasSvc.cargarEmpresas();
    this.cargar();
  }

  get filtrados(): UsoAppRow[] {
    const q = this.filtroTxt.trim().toLowerCase();
    if (!q) return this.rows();
    return this.rows().filter(r =>
      r.dni.includes(q) ||
      (r.nombre ?? '').toLowerCase().includes(q) ||
      (r.area ?? '').toLowerCase().includes(q) ||
      (r.rol ?? '').toLowerCase().includes(q));
  }

  get resumen() {
    const list = this.filtrados;
    return {
      usuariosActivos: list.filter(r => r.total > 0).length,
      usuariosTotal: list.length,
      consumo: list.reduce((s, r) => s + (r.consumo || 0), 0),
      compra: list.reduce((s, r) => s + (r.compra || 0), 0),
      servicio: list.reduce((s, r) => s + (r.servicio || 0), 0),
      total: list.reduce((s, r) => s + (r.total || 0), 0),
    };
  }

  async cargar() {
    this.loading.set(true);
    this.error.set('');
    try {
      const res: any = await lastValueFrom(
        this.http.post(`${this.baseUrl}/api/logistica/reporte-uso-app`, [{
          ruc: this.filtroRuc || '',
          fechaInicio: this.fmt(this.fechaInicio),
          fechaFin: this.fmt(this.fechaFin),
          soloConActividad: this.soloActividad ? 1 : 0,
        }])
      );
      this.rows.set(Array.isArray(res) ? res : []);
    } catch {
      this.rows.set([]);
      this.error.set('Error al cargar el reporte de uso del app');
    } finally {
      this.loading.set(false);
    }
  }

  buscar() {
    this.cargar();
  }

  nombreEmpresa(ruc: string | null): string {
    return ruc ? this.empresasSvc.getNombreEmpresa(ruc) : '';
  }

  private fmt(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${dd}`;
  }
}
