# Arquitectura del Sistema

## Visión general

La aplicación sigue una **arquitectura de features** con módulos lazy-loaded, servicios inyectables a nivel root y comunicación unidireccional de datos mediante Angular Signals.

```
┌─────────────────────────────────────────────────────┐
│                    App Shell                         │
│  ┌─────────────────────────────────────────────┐    │
│  │  NavbarComponent (shared)                    │    │
│  │  NotificacionesComponent (shared)            │    │
│  │  <router-outlet>                             │    │
│  └─────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────┘
           │
    ┌──────┴──────────────────┐
    ▼                         ▼
┌──────────┐           ┌──────────┐
│ /usuarios │           │ /tareas  │  ← Lazy loaded
│  (feature)│           │ (feature)│
└──────────┘           └──────────┘
```

## Capas de la arquitectura

### 1. Models (`src/app/models/`)

Tipos e interfaces TypeScript. Sin lógica. Solo definición de datos.

```
usuario.model.ts  → Usuario, NuevoUsuario, RolUsuario
tarea.model.ts    → Tarea, NuevaTarea, EstadoTarea, PrioridadTarea, AppError, EstadisticasTareas
```

### 2. Constants (`src/app/constants/`)

Configuración visual inmutable: labels, colores, CSS classes, iconos.

```
app.constants.ts  → ESTADOS_TAREA, PRIORIDADES_TAREA, DEBOUNCE_TIME_MS, etc.
```

### 3. Services (`src/app/services/`)

Servicios `providedIn: 'root'`. Cada uno con responsabilidad única (SRP).

| Servicio | Responsabilidad |
|---------|----------------|
| `LoggerService` | Logging centralizado con prefijo |
| `NotificacionService` | Toast notifications con Signal |
| `UsuarioService` | Estado de usuarios (Signal + CRUD Observable) |
| `TareaService` | Estado de tareas (Signal + CRUD Observable) |
| `TareaUtilitiesService` | Funciones puras: vencida, urgente, días, ordenar, stats |
| `TareaValidationService` | Validadores reutilizables para Reactive Forms |

### 4. Features (`src/app/features/`)

Componentes standalone organizados por dominio. Lazy-loaded.

### 5. Shared (`src/app/shared/`)

Componentes reutilizables sin dependencias de dominio.

## Flujo de datos

```
User Interaction
      │
      ▼
Component (Signal reads / Event handlers)
      │
      ▼
Service.method() → Observable
      │
      ▼
Service.signal.update() ← inmutable
      │
      ▼
Computed Signals (derivados automáticos)
      │
      ▼
Template re-render (solo lo que cambió)
```

## Patrón de Signals

```typescript
// Estado privado en memoria
private tareasMemoria: Tarea[] = [...mockData];

// Signal público (lectura)
public readonly tareas = signal<Tarea[]>([...this.tareasMemoria]);

// Computed derivado
public readonly tareasProcesadas = computed(() =>
  [...this.tareas()].sort(...)
);

// Mutación inmutable
this.tareasMemoria = [...this.tareasMemoria, nueva];
this.tareas.set([...this.tareasMemoria]);
```

## Lazy Loading

Todos los features se cargan de forma diferida:

```typescript
// app.routes.ts
{
  path: 'tareas',
  loadChildren: () =>
    import('./features/tareas/tareas.routes')
      .then(m => m.TAREAS_ROUTES)
}
```

Dentro de cada feature, cada componente también es lazy:

```typescript
// tareas.routes.ts
{
  path: '',
  loadComponent: () =>
    import('./lista/lista-tareas.component')
      .then(m => m.ListaTareasComponent)
}
```

## Manejo de errores

```typescript
// AppError tipado
const err: AppError = {
  codigo: 'TAREA_NO_ENCONTRADA',
  mensaje: `No se encontró la tarea con ID ${id}`
};
return throwError(() => err);

// En componentes
this.service.metodo(id).subscribe({
  next: (data) => { ... },
  error: (err: AppError) => {
    this.notificacionService.mostrarError(err.mensaje);
  }
});
```

## Responsive Design (Mobile First)

| Breakpoint | Resolución | Columnas grid |
|-----------|-----------|---------------|
| Mobile | < 768px | 1 columna |
| Tablet | 768–1023px | 2 columnas |
| Desktop | ≥ 1024px | 3–4 columnas |

## Decisiones de diseño notables

1. **Sin `@NgModule`**: 100% standalone components (Angular 21).
2. **IDs autoincrementales en memoria**: Simula backend real. En producción se sustituiría por IDs del servidor.
3. **`withComponentInputBinding()`**: Los parámetros de ruta se pasan automáticamente como `@Input()` / `input()`.
4. **Tareas sin fecha al final**: Decisión documentada en `tarea-utilities.service.ts`.
5. **Computed signals en componentes**: Evitan suscripciones manuales y se limpian solos.
