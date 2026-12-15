import { randomUUID } from 'node:crypto';

import type { CreateTask, TaskStatus } from '../domain/task.js';
import type { TaskRepository } from '../domain/task-repository.js';

export class TaskService {
  constructor(private readonly repository: TaskRepository) {}

  list(status?: TaskStatus) {
    return this.repository.list(status);
  }

  create(input: CreateTask) {
    return this.repository.save({ id: randomUUID(), title: input.title, status: 'pending' });
  }
}
