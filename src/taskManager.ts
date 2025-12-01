// src/taskManager.ts

import {
  Task,
  TaskCreateData,
  TaskStats,
  TaskDifficulty,
} from "./types"; // Importamos las interfaces

export class TaskManager {
  private tasks: Task[] = [];
  private nextId: number = 1;

  /**
   * Genera el ID y la estructura inicial para una nueva tarea.
   * @param data Datos de la tarea a crear.
   * @returns La tarea creada.
   */
  public create(data: TaskCreateData): Task {
    const now = new Date();

    // Convertir el string de fecha a objeto Date o dejarlo como null
    const dueDate = data.dueDate ? new Date(data.dueDate) : null;

    const newTask: Task = {
      id: this.nextId++,
      title: data.title.trim(),
      description: data.description || "",
      createdAt: now,
      updatedAt: now,
      dueDate: dueDate,
      state: "to-do", // Estado inicial
      difficulty: data.difficulty || "medium",
      priority: data.priority || 3,
    };

    this.tasks.push(newTask);
    return newTask;
  }

  /**
   * Retorna todas las tareas que NO están en estado 'deleted'.
   * @returns Array de tareas activas.
   */
  public all(): Task[] {
    // Excluye las tareas marcadas como 'deleted'
    return this.tasks.filter((t) => t.state !== "deleted");
  }

  /**
   * Marca una tarea como 'deleted' (soft delete).
   * @param id El ID de la tarea a eliminar.
   */
  public softDelete(id: number): void {
    const task = this.tasks.find(t => t.id === id);
    
    // **CORRECCIÓN:** Se verifica que la tarea exista
    if (task) { 
      task.state = "deleted";
      task.updatedAt = new Date();
    }
  }

  /**
   * Marca una tarea como 'done'.
   * @param id El ID de la tarea a marcar como hecha.
   */
  public markDone(id: number): void {
    const task = this.tasks.find(t => t.id === id);
    
    // Se verifica que la tarea exista y que no esté eliminada
    if (task && task.state !== "deleted") {
      task.state = "done";
      task.updatedAt = new Date();
    }
  }

  /**
   * Calcula y retorna las estadísticas del sistema de tareas.
   * @returns Objeto TaskStats.
   */
  public stats(): TaskStats {
    const totalTasks = this.tasks.length;
    let pending = 0;
    let completed = 0;
    let deleted = 0;
    const difficultyDistribution: Record<TaskDifficulty, number> = {
      low: 0,
      medium: 0,
      high: 0,
    };

    for (const task of this.tasks) {
      // Distribución por estado
      switch (task.state) {
        case "to-do":
        case "in-progress":
          pending++;
          break;
        case "done":
          completed++;
          break;
        case "deleted":
          deleted++;
          break;
      }

      // Distribución por dificultad (solo para tareas no eliminadas)
      if (task.state !== "deleted") {
        difficultyDistribution[task.difficulty] =
          (difficultyDistribution[task.difficulty] || 0) + 1;
      }
    }

    return {
      totalTasks,
      pending,
      completed,
      deleted,
      difficultyDistribution,
    };
  }
}