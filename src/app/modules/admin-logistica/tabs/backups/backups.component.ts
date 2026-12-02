import { Component, inject, signal, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { BackupsService, BackupRegistro, BackupResumenResponse, BackupConfig } from './services/backups.service';

@Component({
  selector: 'app-backups',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule, TableModule, ButtonModule, TagModule, TooltipModule],
  templateUrl: './backups.component.html',
  styleUrl: './backups.component.scss',
})
export class BackupsComponent implements OnInit {
  private backupsService = inject(BackupsService);

  loading = signal(true);
  error = signal('');
  backups = signal<BackupRegistro[]>([]);
  resumen = signal<BackupResumenResponse | null>(null);

  // Config destinos
  configs = signal<BackupConfig[]>([]);
  loadingConfig = signal(false);
  probando = signal<number | null>(null);
  activando = signal<number | null>(null);
  resultadoPrueba = signal<{ idConfig: number; accesible: boolean; mensaje: string } | null>(null);

  // Formulario nueva PC
  nuevaPc = { pcNombre: '', shareNombre: 'BackupsQAS' };
  guardandoPc = signal(false);
  mostrarFormPc = signal(false);

  ngOnInit() {
    this.cargar();
    this.cargarConfig();
  }

  cargar() {
    this.loading.set(true);
    this.error.set('');
    this.backupsService.resumen().subscribe({
      next: (r) => this.resumen.set(r),
      error: () => {},
    });
    this.backupsService.listar(50).subscribe({
      next: (data) => {
        this.backups.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Error al cargar el historial de backups');
        this.loading.set(false);
      },
    });
  }

  cargarConfig() {
    this.loadingConfig.set(true);
    this.backupsService.listarConfig().subscribe({
      next: (data) => {
        this.configs.set(data);
        this.loadingConfig.set(false);
      },
      error: () => this.loadingConfig.set(false),
    });
  }

  guardarPc() {
    if (!this.nuevaPc.pcNombre.trim()) return;
    this.guardandoPc.set(true);
    this.backupsService.guardarConfig({
      pcNombre: this.nuevaPc.pcNombre.trim().toUpperCase(),
      shareNombre: this.nuevaPc.shareNombre.trim() || 'BackupsQAS',
    }).subscribe({
      next: () => {
        this.guardandoPc.set(false);
        this.mostrarFormPc.set(false);
        this.nuevaPc = { pcNombre: '', shareNombre: 'BackupsQAS' };
        this.cargarConfig();
      },
      error: () => this.guardandoPc.set(false),
    });
  }

  activar(cfg: BackupConfig) {
    this.activando.set(cfg.idConfig);
    this.backupsService.activarConfig(cfg.idConfig).subscribe({
      next: () => {
        this.activando.set(null);
        this.cargarConfig();
      },
      error: () => this.activando.set(null),
    });
  }

  probar(cfg: BackupConfig) {
    this.probando.set(cfg.idConfig);
    this.resultadoPrueba.set(null);
    this.backupsService.probarConfig(cfg.idConfig).subscribe({
      next: (r) => {
        this.probando.set(null);
        this.resultadoPrueba.set({ idConfig: cfg.idConfig, accesible: r.accesible, mensaje: r.mensaje });
      },
      error: () => {
        this.probando.set(null);
        this.resultadoPrueba.set({ idConfig: cfg.idConfig, accesible: false, mensaje: 'Error al probar la conexion' });
      },
    });
  }

  getEstadoSeverity(estado: string): 'success' | 'danger' | 'warn' | 'info' {
    switch (estado) {
      case 'OK': return 'success';
      case 'ERROR': return 'danger';
      case 'EN_PROCESO': return 'warn';
      default: return 'info';
    }
  }

  nombreArchivo(ruta?: string): string {
    if (!ruta) return '—';
    const partes = ruta.split('\\');
    return partes[partes.length - 1];
  }

  formatDuracion(seg?: number): string {
    if (seg == null) return '—';
    if (seg < 60) return `${seg}s`;
    return `${Math.floor(seg / 60)}m ${seg % 60}s`;
  }
}
