import { zValidator } from '@hono/zod-validator';
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { z } from 'zod';

import { TaskService } from '../application/task-service.js';
import { createTaskSchema, taskStatusSchema } from '../domain/task.js';
import type { TaskRepository } from '../domain/task-repository.js';

const listTasksQuery = z.object({ status: taskStatusSchema.optional() });

export function createTaskRoutes(repository: TaskRepository) {
  const service = new TaskService(repository);

  return new Hono()
    .get(
      '/',
      zValidator('query', listTasksQuery, (result, context) => {
        if (!result.success) {
          return context.json(
            { error: { code: 'INVALID_QUERY', message: 'El estado debe ser pending o done.' } },
            400,
          );
        }
      }),
      async (context) => {
        const { status } = context.req.valid('query');
        return context.json(await service.list(status));
      },
    )
    .post(
      '/',
      bodyLimit({
        maxSize: 16 * 1024,
        onError: (context) =>
          context.json(
            { error: { code: 'BODY_TOO_LARGE', message: 'El cuerpo supera 16 KiB.' } },
            413,
          ),
      }),
      zValidator('json', createTaskSchema, (result, context) => {
        if (!result.success) {
          return context.json(
            {
              error: { code: 'INVALID_TASK', message: 'Envía un título entre 1 y 120 caracteres.' },
            },
            400,
          );
        }
      }),
      async (context) => context.json(await service.create(context.req.valid('json')), 201),
    );
}
