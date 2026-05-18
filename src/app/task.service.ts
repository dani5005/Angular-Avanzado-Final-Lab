import { Injectable } from '@angular/core';
import { Task } from './task.model';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private tasks: Task[] = [
    {
      id: 1,
      title: 'Configurar proyecto',
      description: 'Inicializar base del laboratorio',
      completed: false
    }
  ];

  private nextId = 2;

  getTasks(): Task[] {
    return [...this.tasks];
  }

  addTask(taskData: Omit<Task, 'id'>): void {
    this.tasks = [...this.tasks, { ...taskData, id: this.nextId++ }];
  }

  updateTask(id: number, taskData: Omit<Task, 'id'>): void {
    this.tasks = this.tasks.map((task) =>
      task.id === id ? { ...task, ...taskData } : task
    );
  }

  deleteTask(id: number): void {
    this.tasks = this.tasks.filter((task) => task.id !== id);
  }
}
