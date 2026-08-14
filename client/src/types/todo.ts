export type Priority = "low" | "medium" | "high";

export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  priority: Priority;
  order: number;
}

export interface Subtask {
  id: string;
  text: string;
  completed: boolean;
  todoId: string;
}