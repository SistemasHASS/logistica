import { Component, OnInit, inject, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { TagModule } from 'primeng/tag';
import Swal from 'sweetalert2';
import { ConfigFlujoAprobacionService, ConfigFlujo, AprobadorNivel2, AprobadorNivel3 } from '../../services/config-flujo-aprobacion.service';
import { ParametrosService } from '../../tabs/parametros/services/parametros.service';
import { AdminLogisticaAuthService } from '../../auth/services/admin-logistica-auth.service';
import { EmpresasMaestrasService } from '../../services/empresas-maestras.service';
import { ConfigAmbitosComponent } from './config-ambitos.component';
import { ConfigAutoaprobacionComponent } from './config-autoaprobacion.component';

@Component({
  selector: 'app-config-flujo-aprobacion',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    TableModule,
    DialogModule,
    TagModule,
    ConfigAmbitosComponent,
    ConfigAutoaprobacionComponent
  ],
  templateUrl: './config-flujo-aprobacion.component.html',
  styleUrls: ['./config-flujo-aprobacion.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ConfigFlujoAprobacionComponent implements OnInit {
  private configSvc = inject(ConfigFlujoAprobacionService);
  private parametrosSvc = inject(ParametrosService);
  private authSvc = inject(AdminLogisticaAuthService);
  private empresasSvc = inject(EmpresasMaestrasService);
  private fb = inject(FormBuilder);

  empresas = this.empresasSvc.empresas;
  cargandoEmpresas = this.empresasSvc.cargando;

  mostrarAmbitos = signal(false);
  mostrarAutoaprobacion = signal(false);
  rucSeleccionado = signal<string>('');
  configs = signal<ConfigFlujo[]>([]);
  aprobadores = signal<AprobadorNivel2[]>([]);
  aprobadoresN3 = signal<AprobadorNivel3[]>([]);
  nivel2Global = signal<boolean>(false);
  nivel3Global = signal<boolean>(false);
  loading = signal(false);
  loadingAprobadores = signal(false);
  loadingAprobadoresN3 = signal(false);
  guardando = signal(false);
  guardandoGlobal = signal(false);
  guardandoGlobalN3 = signal(false);

  modalAprobador = signal(false);
  isEditingAprobador = signal(false);
  modalAprobadorN3 = signal(false);
  isEditingAprobadorN3 = signal(false);

  tiposConfigurables = ['CONSUMO', 'COMPRA', 'SERVICIO'];

  rolesNivel2 = [
    { label: 'GERENTE', value: 'GERENTE' },
    { label: 'SUBGERENTE', value: 'SUBGERENTE' },
    { label: 'CONTABILIDAD', value: 'CONTABILIDAD' }
  ];

  rolesNivel3 = [
    { label: 'GERENCIA GENERAL', value: 'GERENTE_GENERAL' },
    { label: 'GERENCIA DE FINANZAS', value: 'GERENCIA_FINANZAS' },
    { label: 'DIRECTORIO', value: 'DIRECTORIO' },
    { label: 'CORPORATIVO', value: 'CORPORATIVO' }
  ];

  formAprobador: FormGroup = this.fb.group({
    idAprobadorN2: [0],
    ruc: ['', Validators.required],
    documentoidentidad: ['', Validators.required],
    nombreCompleto: ['', Validators.required],
    rol: ['GERENTE', Validators.required],
    orden: [1, [Validators.required, Validators.min(1)]],
    disponible: [true]
  });

  formAprobadorN3: FormGroup = this.fb.group({
    idAprobadorN3: [0],
    ruc: ['', Validators.required],
    documentoidentidad: ['', Validators.required],
    nombreCompleto: ['', Validators.required],
    rol: ['GERENTE_GENERAL', Validators.required],
    orden: [1, [Validators.required, Validators.min(1)]],
    disponible: [true]
  });

  private userSignal = this.authSvc.currentUser;

  aprobadorVigente = computed(() => this.aprobadores().find(a => a.esVigente));
  aprobadorVigenteN3 = computed(() => this.aprobadoresN3().find(a => a.esVigente));

  get user() {
    return this.userSignal();
  }

  async ngOnInit() {
    await this.empresasSvc.cargarEmpresas();
    const userRuc = this.userSignal()?.ruc;
    if (userRuc) {
      this.rucSeleccionado.set(userRuc);
    } else if (this.empresas().length > 0) {
      this.rucSeleccionado.set(this.empresas()[0].ruc);
    }
    this.cargarConfig();
    this.cargarAprobadores();
    this.cargarAprobadoresN3();
  }

  onEmpresaChange(ruc: string) {
    this.rucSeleccionado.set(ruc);
    this.cargarConfig();
    this.cargarAprobadores();
    this.cargarAprobadoresN3();
  }

  cargarConfig() {
    this.loading.set(true);
    this.configSvc.listarConfigFlujo(this.rucSeleccionado()).subscribe({
      next: (res) => {
        const data: ConfigFlujo[] = Array.isArray(res) ? res : res?.resultado || [];
        this.configs.set(data);
        if (data.length > 0) {
          this.nivel2Global.set(data[0].nivel2Habilitado === 'S');
          this.nivel3Global.set(data[0].nivel3Habilitado === 'S');
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        Swal.fire('Error', 'Error al cargar configuración de flujo', 'error');
      }
    });
  }

  cargarAprobadores() {
    this.loadingAprobadores.set(true);
    this.configSvc.listarAprobadoresNivel2(this.rucSeleccionado()).subscribe({
      next: (res) => {
        const data: AprobadorNivel2[] = Array.isArray(res) ? res : res?.resultado || [];
        this.aprobadores.set(data);
        this.loadingAprobadores.set(false);
      },
      error: () => {
        this.loadingAprobadores.set(false);
        Swal.fire('Error', 'Error al cargar aprobadores nivel 2', 'error');
      }
    });
  }

  cargarAprobadoresN3() {
    this.loadingAprobadoresN3.set(true);
    this.configSvc.listarAprobadoresNivel3(this.rucSeleccionado()).subscribe({
      next: (res) => {
        const data: AprobadorNivel3[] = Array.isArray(res) ? res : res?.resultado || [];
        this.aprobadoresN3.set(data);
        this.loadingAprobadoresN3.set(false);
      },
      error: () => {
        this.loadingAprobadoresN3.set(false);
        Swal.fire('Error', 'Error al cargar aprobadores nivel 3', 'error');
      }
    });
  }

  configDe(tipo: string): ConfigFlujo {
    return this.configs().find(c => c.tipoRequerimiento === tipo)
      || { tipoRequerimiento: tipo, modo: 'UN_NIVEL', activo: true, nivel2Habilitado: 'N' };
  }

  setModo(tipo: string, modo: 'UN_NIVEL' | 'DOS_NIVELES' | 'TRES_NIVELES') {
    this.configs.update(list =>
      list.map(c => c.tipoRequerimiento === tipo ? { ...c, modo } : c)
    );
    if (!this.configs().some(c => c.tipoRequerimiento === tipo)) {
      this.configs.update(list => [...list, { tipoRequerimiento: tipo, modo, activo: true, nivel2Habilitado: 'N' }]);
    }
  }

  toggleGlobal() {
    const nuevo = !this.nivel2Global();
    this.guardandoGlobal.set(true);
    this.parametrosSvc.saveParametro('REQ_NIVEL2_HABILITADO', nuevo ? 'S' : 'N').subscribe({
      next: () => {
        this.nivel2Global.set(nuevo);
        this.guardandoGlobal.set(false);
      },
      error: () => {
        this.guardandoGlobal.set(false);
        Swal.fire('Error', 'Error al actualizar el parámetro global', 'error');
      }
    });
  }

  toggleGlobalN3() {
    const nuevo = !this.nivel3Global();
    this.guardandoGlobalN3.set(true);
    this.parametrosSvc.saveParametro('REQ_NIVEL3_HABILITADO', nuevo ? 'S' : 'N').subscribe({
      next: () => {
        this.nivel3Global.set(nuevo);
        this.guardandoGlobalN3.set(false);
      },
      error: () => {
        this.guardandoGlobalN3.set(false);
        Swal.fire('Error', 'Error al actualizar el parámetro global', 'error');
      }
    });
  }

  guardarConfiguracion() {
    const ruc = this.rucSeleccionado();
    const usuario = this.user?.usuario || '';

    const pendientes = this.tiposConfigurables.map(tipo => ({
      ruc,
      tipoRequerimiento: tipo,
      modo: this.configDe(tipo).modo,
      activo: true,
      usuario
    }));

    this.guardando.set(true);
    let errores: string[] = [];
    let completados = 0;

    for (const cfg of pendientes) {
      this.configSvc.guardarConfigFlujo(cfg).subscribe({
        next: (res) => {
          const item = Array.isArray(res) ? res[0] : res;
          if (item && item.success === 0) {
            errores.push(`${cfg.tipoRequerimiento}: ${item.mensaje}`);
          }
          completados++;
          if (completados === pendientes.length) {
            this.guardando.set(false);
            this.mostrarResultadoGuardado(errores);
            this.cargarConfig();
          }
        },
        error: (err) => {
          errores.push(`${cfg.tipoRequerimiento}: ${err.error?.message || 'Error al guardar'}`);
          completados++;
          if (completados === pendientes.length) {
            this.guardando.set(false);
            this.mostrarResultadoGuardado(errores);
            this.cargarConfig();
          }
        }
      });
    }
  }

  private mostrarResultadoGuardado(errores: string[]) {
    if (errores.length) {
      Swal.fire({
        icon: 'error',
        title: 'Error al guardar configuración',
        html: errores.join('<br>')
      });
    } else {
      Swal.fire({
        icon: 'success',
        title: 'Configuración guardada correctamente',
        timer: 2000,
        showConfirmButton: false
      });
    }
  }

  // =============================================
  // MANTENEDOR DE CADENA NIVEL 2
  // =============================================

  abrirCrearAprobador() {
    this.isEditingAprobador.set(false);
    const siguienteOrden = this.aprobadores().length + 1;
    this.formAprobador.reset({
      idAprobadorN2: 0,
      ruc: this.rucSeleccionado(),
      rol: siguienteOrden === 1 ? 'GERENTE' : 'SUBGERENTE',
      orden: siguienteOrden,
      disponible: true
    });
    this.modalAprobador.set(true);
  }

  abrirEditarAprobador(a: AprobadorNivel2) {
    this.isEditingAprobador.set(true);
    this.formAprobador.patchValue({
      idAprobadorN2: a.idAprobadorN2,
      ruc: a.ruc,
      documentoidentidad: a.documentoidentidad,
      nombreCompleto: a.nombreCompleto,
      rol: a.rol,
      orden: a.orden,
      disponible: a.disponible
    });
    this.modalAprobador.set(true);
  }

  guardarAprobador() {
    if (this.formAprobador.invalid) {
      this.formAprobador.markAllAsTouched();
      return;
    }
    const data = {
      ...this.formAprobador.value,
      usuario: this.user?.usuario || ''
    };
    this.configSvc.guardarAprobadorNivel2(data).subscribe({
      next: (res) => {
        const item = Array.isArray(res) ? res[0] : res;
        if (item && item.success === 0) {
          Swal.fire('Error', item.mensaje, 'error');
          return;
        }
        this.cerrarModalAprobador();
        this.cargarAprobadores();
        Swal.fire({ icon: 'success', title: 'Aprobador guardado correctamente', timer: 2000, showConfirmButton: false });
      },
      error: (err) => Swal.fire('Error', err.error?.message || 'Error al guardar aprobador', 'error')
    });
  }

  eliminarAprobador(a: AprobadorNivel2) {
    Swal.fire({
      title: '¿Retirar aprobador?',
      text: `Se retirará a ${a.nombreCompleto} de la cadena de aprobación`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, retirar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (!result.isConfirmed) return;
      this.configSvc.eliminarAprobadorNivel2(a.idAprobadorN2).subscribe({
        next: () => this.cargarAprobadores(),
        error: (err) => Swal.fire('Error', err.error?.message || 'Error al eliminar aprobador', 'error')
      });
    });
  }

  moverAprobador(a: AprobadorNivel2, direccion: -1 | 1) {
    this.configSvc.reordenarAprobadorNivel2(this.rucSeleccionado(), a.idAprobadorN2, direccion).subscribe({
      next: () => this.cargarAprobadores(),
      error: (err) => Swal.fire('Error', err.error?.message || 'Error al reordenar', 'error')
    });
  }

  toggleDisponible(a: AprobadorNivel2) {
    this.configSvc.toggleDisponibleAprobadorN2(a.idAprobadorN2, !a.disponible).subscribe({
      next: (res) => {
        const item = Array.isArray(res) ? res[0] : res;
        if (item?.aprobadorVigente && item.aprobadorVigente !== 'SIN VIGENTE') {
          console.log('Aprobador vigente:', item.aprobadorVigente);
        }
        this.cargarAprobadores();
      },
      error: (err) => Swal.fire('Error', err.error?.message || 'Error al cambiar disponibilidad', 'error')
    });
  }

  cerrarModalAprobador() {
    this.modalAprobador.set(false);
    this.formAprobador.reset();
  }

  esPrimero(a: AprobadorNivel2): boolean {
    return this.aprobadores()[0]?.idAprobadorN2 === a.idAprobadorN2;
  }

  esUltimo(a: AprobadorNivel2): boolean {
    const list = this.aprobadores();
    return list[list.length - 1]?.idAprobadorN2 === a.idAprobadorN2;
  }

  // =============================================
  // MANTENEDOR DE CADENA NIVEL 3
  // =============================================

  abrirCrearAprobadorN3() {
    this.isEditingAprobadorN3.set(false);
    const siguienteOrden = this.aprobadoresN3().length + 1;
    this.formAprobadorN3.reset({
      idAprobadorN3: 0,
      ruc: this.rucSeleccionado(),
      rol: 'GERENTE_GENERAL',
      orden: siguienteOrden,
      disponible: true
    });
    this.modalAprobadorN3.set(true);
  }

  abrirEditarAprobadorN3(a: AprobadorNivel3) {
    this.isEditingAprobadorN3.set(true);
    this.formAprobadorN3.patchValue({
      idAprobadorN3: a.idAprobadorN3,
      ruc: a.ruc,
      documentoidentidad: a.documentoidentidad,
      nombreCompleto: a.nombreCompleto,
      rol: a.rol,
      orden: a.orden,
      disponible: a.disponible
    });
    this.modalAprobadorN3.set(true);
  }

  guardarAprobadorN3() {
    if (this.formAprobadorN3.invalid) {
      this.formAprobadorN3.markAllAsTouched();
      return;
    }
    const data = {
      ...this.formAprobadorN3.value,
      usuario: this.user?.usuario || ''
    };
    this.configSvc.guardarAprobadorNivel3(data).subscribe({
      next: (res) => {
        const item = Array.isArray(res) ? res[0] : res;
        if (item && item.success === 0) {
          Swal.fire('Error', item.mensaje, 'error');
          return;
        }
        this.cerrarModalAprobadorN3();
        this.cargarAprobadoresN3();
        Swal.fire({ icon: 'success', title: 'Aprobador guardado correctamente', timer: 2000, showConfirmButton: false });
      },
      error: (err) => Swal.fire('Error', err.error?.message || 'Error al guardar aprobador nivel 3', 'error')
    });
  }

  eliminarAprobadorN3(a: AprobadorNivel3) {
    Swal.fire({
      title: '¿Retirar aprobador?',
      text: `Se retirará a ${a.nombreCompleto} de la cadena de aprobación nivel 3`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, retirar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (!result.isConfirmed) return;
      this.configSvc.eliminarAprobadorNivel3(a.idAprobadorN3).subscribe({
        next: () => this.cargarAprobadoresN3(),
        error: (err) => Swal.fire('Error', err.error?.message || 'Error al eliminar aprobador nivel 3', 'error')
      });
    });
  }

  moverAprobadorN3(a: AprobadorNivel3, direccion: -1 | 1) {
    this.configSvc.reordenarAprobadorNivel3(this.rucSeleccionado(), a.idAprobadorN3, direccion).subscribe({
      next: () => this.cargarAprobadoresN3(),
      error: (err) => Swal.fire('Error', err.error?.message || 'Error al reordenar', 'error')
    });
  }

  toggleDisponibleN3(a: AprobadorNivel3) {
    this.configSvc.toggleDisponibleAprobadorN3(a.idAprobadorN3, !a.disponible).subscribe({
      next: (res) => {
        const item = Array.isArray(res) ? res[0] : res;
        if (item?.aprobadorVigente && item.aprobadorVigente !== 'SIN VIGENTE') {
          console.log('Aprobador vigente:', item.aprobadorVigente);
        }
        this.cargarAprobadoresN3();
      },
      error: (err) => Swal.fire('Error', err.error?.message || 'Error al cambiar disponibilidad', 'error')
    });
  }

  cerrarModalAprobadorN3() {
    this.modalAprobadorN3.set(false);
    this.formAprobadorN3.reset();
  }

  esPrimeroN3(a: AprobadorNivel3): boolean {
    return this.aprobadoresN3()[0]?.idAprobadorN3 === a.idAprobadorN3;
  }

  esUltimoN3(a: AprobadorNivel3): boolean {
    const list = this.aprobadoresN3();
    return list[list.length - 1]?.idAprobadorN3 === a.idAprobadorN3;
  }

  refresh() {
    this.cargarConfig();
    this.cargarAprobadores();
    this.cargarAprobadoresN3();
  }
}
