import type { Task, TaskStatus } from '../domain/task.js';
import type { TaskRepository } from '../domain/task-repository.js';

export class MemoryTaskRepository implements TaskRepository {
  private readonly tasks = new Map<string, Task>();

  list(status?: TaskStatus) {
    const tasks = [...this.tasks.values()]
      .filter((task) => status === undefined || task.status === status)
      .map((task) => ({ ...task }));

    return Promise.resolve(tasks);
  }

  save(task: Task) {
    this.tasks.set(task.id, { ...task });
    return Promise.resolve({ ...task });
  }
}
