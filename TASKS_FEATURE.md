# Feature: Gestión de Tareas

Documentación técnica completa del módulo de tareas.

## Estructura de archivos

```
src/app/
├── constants/
│   └── app.constants.ts           ← ESTADOS_TAREA, PRIORIDADES_TAREA, constantes
├── models/
│   └── tarea.model.ts             ← Tarea, NuevaTarea, EstadoTarea, PrioridadTarea, AppError
├── services/
│   ├── tarea.service.ts           ← CRUD + Signals
│   ├── tarea-utilities.service.ts ← Funciones puras
│   └── tarea-validation.service.ts ← Validadores de formulario
└── features/
    └── tareas/
        ├── tareas.routes.ts       ← Rutas lazy
        ├── lista/
        │   ├── lista-tareas.component.ts/html/scss
        │   └── tarea-card/
        │       └── tarea-card.component.ts/html/scss
        ├── formulario/
        │   └── formulario-tarea.component.ts/html/scss
        ├── detalle/
        │   └── detalle-tarea.component.ts/html/scss
        └── tareas-usuario-list/
            └── tareas-usuario-list.component.ts/html/scss
```

## Modelos

### EstadoTarea

| Valor | Label | Color | Icon |
|-------|-------|-------|------|
| `pendiente` | Pendiente | #f59e0b | ⏳ |
| `en-progreso` | En Progreso | #3b82f6 | 🔄 |
| `completada` | Completada | #10b981 | ✅ |
| `cancelada` | Cancelada | #ef4444 | ❌ |

### PrioridadTarea

| Valor | Label | Color | Icon |
|-------|-------|-------|------|
| `baja` | Baja | #6b7280 | 🔽 |
| `media` | Media | #f59e0b | ➡️ |
| `alta` | Alta | #f97316 | 🔼 |
| `urgente` | Urgente | #ef4444 | 🚨 |

## TareaService — API

```typescript
obtenerTareas(): Observable<Tarea[]>
obtenerTarea(id: number): Observable<Tarea>
agregarTarea(nueva: NuevaTarea): Observable<Tarea>
actualizarTarea(id: number, cambios: Partial<Tarea>): Observable<Tarea>
eliminarTarea(id: number): Observable<void>
obtenerTareasPorUsuario(usuarioId: number): Observable<Tarea[]>

// Signals
tareas: Signal<Tarea[]>
tareasProcesadas: Signal<Tarea[]>  // computed, ordenado por prioridad
```

## TareaUtilitiesService — API

```typescript
esTareaVencida(tarea: Tarea): boolean
esTareaUrgente(tarea: Tarea): boolean
calcularDiasRestantes(tarea: Tarea): number | null
obtenerClaseEstado(estado: EstadoTarea): string
obtenerIconoPrioridad(prioridad: PrioridadTarea): string
obtenerColorPrioridad(prioridad: PrioridadTarea): string
ordenarTareas(tareas: Tarea[]): Tarea[]  // sin fecha al final
calcularEstadisticas(tareas: Tarea[]): EstadisticasTareas
```

## TareaValidationService — Validadores

```typescript
validarFechaFutura(control: AbstractControl): ValidationErrors | null
validarAsignacionEstadoCompletada(group: AbstractControl): ValidationErrors | null
```

## Componentes

### ListaTareasComponent

**Signals internos:**
```typescript
filtroBusqueda = signal('')
filtroEstado   = signal<EstadoTarea | ''>('')
filtroPrioridad = signal<PrioridadTarea | ''>('')
filtroUsuario  = signal<number | ''>('')
paginaActual   = signal(1)
```

**Computed:**
```typescript
tareasFiltradas  = computed(...)  // aplica todos los filtros
totalPaginas     = computed(...)
tareasPaginadas  = computed(...)  // slice de la página actual
```

**RxJS:**
```typescript
busquedaSubject.pipe(
  debounceTime(300),
  distinctUntilChanged(),
  takeUntilDestroyed()
).subscribe(...)
```

### FormularioTareaComponent

**Reactive Form:**
```typescript
form = fb.group({
  titulo:           ['', [required, minLength(3), maxLength(100)]],
  descripcion:      [''],
  estado:           [EstadoTarea.PENDIENTE, required],
  prioridad:        [PrioridadTarea.MEDIA, required],
  fechaVencimiento: ['', validarFechaFutura],  // validador personalizado
  fechaCompletada:  [''],
  usuarioAsignadoId: [''],
  etiquetas:        ['']  // separadas por comas
}, {
  validators: validarAsignacionEstadoCompletada  // validador de grupo
})
```

### TareasUsuarioListComponent

Se usa como componente incrustado en el perfil de usuario:

```html
<app-tareas-usuario-list [usuarioId]="usuario.id" />
```

## Bugs corregidos

| Bug | Descripción | Solución |
|-----|------------|---------|
| BUG 1 | Fecha vencimiento pasada no bloqueaba submit | Validador `validarFechaFutura` + error visual |
| BUG 2 | Filtro "Todos" no restauraba datos | Signals con `set('')` en `limpiarFiltros()` |
| BUG 3 | Filtros prioridad/usuario no actualizaban | `computed()` reactivo a todos los signals |
| BUG 4 | Footer no responsive | CSS Grid con `flex-wrap: wrap` en todos los footers |
| BUG 5 | Tareas sin fecha causaban errores de ordenación | `ordenarTareas()` pone null al final de forma explícita |

## Datos mock iniciales

El servicio incluye 5 tareas de ejemplo:

1. **Revisar documentación** — Completada / Media
2. **Implementar autenticación** — En progreso / Alta (vence en 7 días)
3. **Diseñar interfaz** — Pendiente / Media (vence en 14 días)
4. **Configurar CI/CD** — Pendiente / Urgente (vence en 3 días)
5. **Optimizar queries** — Cancelada / Baja

## Integración con módulo de usuarios

El componente `DetalleUsuarioComponent` importa `TareasUsuarioListComponent` para mostrar las tareas del usuario junto con sus estadísticas de completitud.

## Rutas

```typescript
export const TAREAS_ROUTES: Routes = [
  { path: '',              component: ListaTareasComponent },
  { path: 'nuevo',         component: FormularioTareaComponent },
  { path: 'formulario/:id', component: FormularioTareaComponent },
  { path: 'detalle/:id',   component: DetalleTareaComponent }
];
```

Accesibles bajo `/tareas` mediante lazy loading desde `app.routes.ts`.
