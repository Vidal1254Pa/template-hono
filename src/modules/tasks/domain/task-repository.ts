import type { Task, TaskStatus } from './task.js';

export interface TaskRepository {
  list(status?: TaskStatus): Promise<Task[]>;
  save(task: Task): Promise<Task>;
}
