import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Task } from './task.model';
import { TaskService } from './task.service';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  tasks: Task[] = [];
  formTask: Omit<Task, 'id'> = this.createEmptyTask();
  editingTaskId: number | null = null;

  constructor(private readonly taskService: TaskService) {
    this.refreshTasks();
  }

  saveTask(): void {
    if (!this.formTask.title.trim() || !this.formTask.description.trim()) {
      return;
    }

    if (this.editingTaskId === null) {
      this.taskService.addTask({ ...this.formTask });
    } else {
      this.taskService.updateTask(this.editingTaskId, { ...this.formTask });
    }

    this.resetForm();
    this.refreshTasks();
  }

  editTask(task: Task): void {
    this.editingTaskId = task.id;
    this.formTask = {
      title: task.title,
      description: task.description,
      completed: task.completed
    };
  }

  deleteTask(id: number): void {
    this.taskService.deleteTask(id);
    this.refreshTasks();

    if (this.editingTaskId === id) {
      this.resetForm();
    }
  }

  cancelEdit(): void {
    this.resetForm();
  }

  private refreshTasks(): void {
    this.tasks = this.taskService.getTasks();
  }

  private resetForm(): void {
    this.editingTaskId = null;
    this.formTask = this.createEmptyTask();
  }

  private createEmptyTask(): Omit<Task, 'id'> {
    return {
      title: '',
      description: '',
      completed: false
    };
  }
}
