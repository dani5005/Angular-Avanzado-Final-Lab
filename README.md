# Gestión de Usuarios & Tareas

Aplicación Angular 21 de gestión empresarial con módulo completo de usuarios y tareas.

## Tecnologías

- **Angular 21** — Standalone components, Signals, Reactive Forms
- **TypeScript** — Modo estricto habilitado
- **RxJS** — Gestión reactiva de datos  
- **SCSS** — CSS moderno con custom properties
- **Lazy Loading** — Carga diferida por feature

## Inicio rápido

```bash
npm install
npm start        # → http://localhost:4200
npm run build    # Build producción
```

## Estructura del proyecto

```
src/app/
├── constants/      # Configuración visual (estados, prioridades)
├── models/         # Interfaces tipadas (Tarea, Usuario, enums)
├── services/       # Logger, Notificacion, Usuario, Tarea, Utilities, Validation
├── shared/
│   └── components/ # Navbar, Notificaciones
└── features/
    ├── usuarios/   # Lista + Detalle usuario
    └── tareas/     # Lista, Formulario, Detalle, TareasUsuarioList
```

## Rutas

| Ruta | Componente | Descripción |
|------|-----------|-------------|
| `/usuarios` | ListaUsuariosComponent | Listado con filtros |
| `/usuarios/:id` | DetalleUsuarioComponent | Perfil + tareas del usuario |
| `/tareas` | ListaTareasComponent | CRUD completo con paginación |
| `/tareas/nuevo` | FormularioTareaComponent | Crear nueva tarea |
| `/tareas/formulario/:id` | FormularioTareaComponent | Editar tarea |
| `/tareas/detalle/:id` | DetalleTareaComponent | Vista detalle readonly |

## Funcionalidades

- Búsqueda con debounce (300ms) + filtros combinados
- Paginación (6 items/página)
- Validación de fecha futura en formulario
- Eliminación con confirmación modal
- Estadísticas de completitud por usuario
- Lazy loading en todos los módulos
- Toast notifications reactivas (Signals)
- Responsive mobile-first

## Decisión de diseño — Tareas sin fecha

Las tareas sin `fechaVencimiento` se ordenan al final del listado. Esto garantiza visibilidad inmediata de las tareas más urgentes.

## Requisitos

- Node.js ≥ 20
- Angular CLI ≥ 21
