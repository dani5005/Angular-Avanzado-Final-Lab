import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  const createComponent = () => {
    const fixture = TestBed.createComponent(AppComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    return { fixture, component };
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent]
    }).compileComponents();
  });

  it('should create the app', () => {
    const { component } = createComponent();
    expect(component).toBeTruthy();
  });

  it('should create a new task', () => {
    const { component } = createComponent();
    const initialCount = component.tasks.length;

    component.formTask = {
      title: 'Nueva tarea',
      description: 'Descripción de prueba',
      completed: false
    };
    component.saveTask();

    expect(component.tasks.length).toBe(initialCount + 1);
    expect(component.tasks.some((task) => task.title === 'Nueva tarea')).toBeTrue();
  });

  it('should update an existing task', () => {
    const { component } = createComponent();
    const task = component.tasks[0];

    component.editTask(task);
    component.formTask.title = 'Título actualizado';
    component.saveTask();

    const updatedTask = component.tasks.find((item) => item.id === task.id);
    expect(updatedTask?.title).toBe('Título actualizado');
  });

  it('should delete a task', () => {
    const { component } = createComponent();
    const taskToDelete = component.tasks[0];

    component.deleteTask(taskToDelete.id);

    expect(component.tasks.some((task) => task.id === taskToDelete.id)).toBeFalse();
  });

  it('should render CRUD title', () => {
    const { fixture } = createComponent();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('CRUD de Tareas');
  });
});
