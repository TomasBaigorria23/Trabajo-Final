// src/types.ts

/**
 * Enumeración para los posibles estados de una tarea.
 */
export type TaskState = "to-do" | "in-progress" | "done" | "deleted";

/**
 * Enumeración para los niveles de dificultad.
 */
export type TaskDifficulty = "low" | "medium" | "high";

/**
 * Interfaz base para una Tarea, con todas sus propiedades.
 */
export interface Task {
  id: number;
  title: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
  dueDate: Date | null;
  state: TaskState;
  difficulty: TaskDifficulty;
  priority: number; // 1 (más baja) a 5 (más alta)
}

/**
 * Interfaz para los datos necesarios al crear una nueva tarea.
 */
export interface TaskCreateData {
  title: string;
  description?: string;
  dueDate?: string | null;
  difficulty?: TaskDifficulty;
  priority?: number;
}

/**
 * Interfaz para las estadísticas generadas por el manager.
 */
export interface TaskStats {
  totalTasks: number;
  pending: number; // to-do + in-progress
  completed: number; // done
  deleted: number; // deleted
  difficultyDistribution: Record<TaskDifficulty, number>;
}