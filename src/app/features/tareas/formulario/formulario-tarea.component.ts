import {
  Component,
  computed,
  inject,
  OnInit,
  signal
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { TareaService } from '../../../services/tarea.service';
import { UsuarioService } from '../../../services/usuario.service';
import { NotificacionService } from '../../../services/notificacion.service';
import { TareaValidationService } from '../../../services/tarea-validation.service';
import { Tarea, NuevaTarea, EstadoTarea, PrioridadTarea } from '../../../models/tarea.model';
import { ESTADOS_TAREA, PRIORIDADES_TAREA, MAX_TITULO_TAREA, MIN_TITULO_TAREA } from '../../../constants/app.constants';

/**
 * Componente formulario para crear y editar tareas.
 * Detecta el modo (crear/editar) según el parámetro de ruta `id`.
 */
@Component({
  selector: 'app-formulario-tarea',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './formulario-tarea.component.html',
  styleUrl: './formulario-tarea.component.scss'
})
export class FormularioTareaComponent implements OnInit {

  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly tareaService = inject(TareaService);
  private readonly usuarioService = inject(UsuarioService);
  private readonly notificacionService = inject(NotificacionService);
  private readonly validationService = inject(TareaValidationService);

  protected readonly modoEdicion = signal(false);
  protected readonly tareaId = signal<number | null>(null);
  protected readonly cargando = signal(false);
  protected readonly enviando = signal(false);

  protected readonly estados = Object.values(EstadoTarea);
  protected readonly prioridades = Object.values(PrioridadTarea);
  protected readonly EstadoTarea = EstadoTarea;
  protected readonly ESTADOS_TAREA = ESTADOS_TAREA;
  protected readonly PRIORIDADES_TAREA = PRIORIDADES_TAREA;
  protected readonly MAX_TITULO = MAX_TITULO_TAREA;
  protected readonly MIN_TITULO = MIN_TITULO_TAREA;

  protected readonly usuarios = this.usuarioService.usuarios;

  protected readonly form: FormGroup = this.fb.group({
    titulo: ['', [
      Validators.required,
      Validators.minLength(MIN_TITULO_TAREA),
      Validators.maxLength(MAX_TITULO_TAREA)
    ]],
    descripcion: [''],
    estado: [EstadoTarea.PENDIENTE, Validators.required],
    prioridad: [PrioridadTarea.MEDIA, Validators.required],
    fechaVencimiento: ['', this.validationService.validarFechaFutura.bind(this.validationService)],
    fechaCompletada: [''],
    usuarioAsignadoId: [''],
    etiquetas: ['']
  }, {
    validators: this.validationService.validarAsignacionEstadoCompletada.bind(this.validationService)
  });

  /** Computed: valor actual del campo estado para mostrar preview. */
  protected readonly estadoActual = computed(() => {
    const val = this.form.get('estado')?.value as EstadoTarea;
    return val ? ESTADOS_TAREA[val] : null;
  });

  /** Computed: valor actual de prioridad para preview. */
  protected readonly prioridadActual = computed(() => {
    const val = this.form.get('prioridad')?.value as PrioridadTarea;
    return val ? PRIORIDADES_TAREA[val] : null;
  });

  /** Computed: título actual para el preview en tiempo real. */
  protected readonly tituloPreview = signal('');

  constructor() {
    this.form.get('titulo')?.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(val => this.tituloPreview.set(val ?? ''));

    // Limpiar validación de fechaCompletada cuando cambia estado
    this.form.get('estado')?.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.form.get('fechaCompletada')?.updateValueAndValidity();
      });
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = parseInt(idParam, 10);
      if (Number.isInteger(id) && id > 0) {
        this.modoEdicion.set(true);
        this.tareaId.set(id);
        this.cargarTarea(id);
      } else {
        this.notificacionService.mostrarError('ID de tarea inválido.');
        this.router.navigate(['/tareas']);
      }
    }
  }

  private cargarTarea(id: number): void {
    this.cargando.set(true);
    this.tareaService.obtenerTarea(id).subscribe({
      next: (tarea) => {
        this.patchForm(tarea);
        this.cargando.set(false);
      },
      error: () => {
        this.notificacionService.mostrarError('No se encontró la tarea a editar.');
        this.cargando.set(false);
        this.router.navigate(['/tareas']);
      }
    });
  }

  private patchForm(tarea: Tarea): void {
    this.form.patchValue({
      titulo: tarea.titulo,
      descripcion: tarea.descripcion ?? '',
      estado: tarea.estado,
      prioridad: tarea.prioridad,
      fechaVencimiento: tarea.fechaVencimiento
        ? this.formatearFecha(tarea.fechaVencimiento)
        : '',
      fechaCompletada: tarea.fechaCompletada
        ? this.formatearFecha(tarea.fechaCompletada)
        : '',
      usuarioAsignadoId: tarea.usuarioAsignadoId ?? '',
      etiquetas: tarea.etiquetas?.join(', ') ?? ''
    });
    this.tituloPreview.set(tarea.titulo);
  }

  private formatearFecha(fecha: Date): string {
    const d = new Date(fecha);
    return d.toISOString().split('T')[0];
  }

  /**
   * Envía el formulario. Crea o actualiza la tarea según el modo.
   */
  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.enviando.set(true);
    const datos = this.construirDatos();

    if (this.modoEdicion() && this.tareaId() !== null) {
      this.tareaService.actualizarTarea(this.tareaId()!, datos).subscribe({
        next: () => {
          this.notificacionService.mostrarExito('Tarea actualizada correctamente.');
          this.enviando.set(false);
          this.router.navigate(['/tareas']);
        },
        error: () => {
          this.notificacionService.mostrarError('Error al actualizar la tarea.');
          this.enviando.set(false);
        }
      });
    } else {
      const nuevaTarea: NuevaTarea = {
        titulo: datos.titulo ?? '',
        descripcion: datos.descripcion,
        estado: datos.estado ?? EstadoTarea.PENDIENTE,
        prioridad: datos.prioridad ?? PrioridadTarea.MEDIA,
        fechaVencimiento: datos.fechaVencimiento,
        usuarioAsignadoId: datos.usuarioAsignadoId,
        etiquetas: datos.etiquetas
      };
      this.tareaService.agregarTarea(nuevaTarea).subscribe({
        next: () => {
          this.notificacionService.mostrarExito('Tarea creada correctamente.');
          this.enviando.set(false);
          this.router.navigate(['/tareas']);
        },
        error: () => {
          this.notificacionService.mostrarError('Error al crear la tarea.');
          this.enviando.set(false);
        }
      });
    }
  }

  private construirDatos(): Partial<Tarea> {
    const v = this.form.value;
    const etiquetas = v.etiquetas
      ? (v.etiquetas as string).split(',').map((e: string) => e.trim()).filter((e: string) => e.length > 0)
      : undefined;

    return {
      titulo: v.titulo?.trim(),
      descripcion: v.descripcion?.trim() || undefined,
      estado: v.estado,
      prioridad: v.prioridad,
      fechaVencimiento: v.fechaVencimiento ? new Date(v.fechaVencimiento) : undefined,
      fechaCompletada: v.fechaCompletada ? new Date(v.fechaCompletada) : undefined,
      usuarioAsignadoId: v.usuarioAsignadoId ? Number(v.usuarioAsignadoId) : undefined,
      etiquetas: etiquetas && etiquetas.length > 0 ? etiquetas : undefined
    };
  }

  /**
   * Verifica si un campo tiene errores y ha sido tocado.
   * @param campo - Nombre del campo del formulario.
   * @returns `true` si el campo tiene errores visibles.
   */
  tieneError(campo: string): boolean {
    const control = this.form.get(campo);
    return !!(control?.invalid && (control.touched || control.dirty));
  }

  /**
   * Verifica si existe un error específico en un campo.
   * @param campo - Nombre del campo.
   * @param tipo - Tipo de error a comprobar.
   * @returns `true` si el error existe.
   */
  tieneErrorTipo(campo: string, tipo: string): boolean {
    return !!(this.form.get(campo)?.hasError(tipo));
  }

  /**
   * Verifica si el formulario tiene el error de grupo `fechaCompletadaRequerida`.
   * @returns `true` si aplica.
   */
  get errorFechaCompletada(): boolean {
    return this.form.hasError('fechaCompletadaRequerida') &&
      (this.form.touched || this.form.dirty);
  }

  /**
   * Verifica si el campo fechaVencimiento tiene el error de fecha pasada.
   * @returns `true` si la fecha es pasada.
   */
  get errorFechaPasada(): boolean {
    return this.tieneError('fechaVencimiento') &&
      this.tieneErrorTipo('fechaVencimiento', 'fechaPasada');
  }

  /**
   * Longitud actual del título.
   * @returns Número de caracteres del título.
   */
  get longitudTitulo(): number {
    return this.form.get('titulo')?.value?.length ?? 0;
  }
}
