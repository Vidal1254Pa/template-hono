import { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { requestId } from 'hono/request-id';
import { secureHeaders } from 'hono/secure-headers';

import { createTaskRoutes } from './modules/tasks/http/task-routes.js';
import { MemoryTaskRepository } from './modules/tasks/infrastructure/memory-task-repository.js';
import type { TaskRepository } from './modules/tasks/domain/task-repository.js';

export function createApp(repository: TaskRepository = new MemoryTaskRepository()) {
  const app = new Hono();

  app.use('*', secureHeaders());
  app.use('*', requestId());

  app.get('/health', (context) => context.json({ status: 'ok' }));
  app.route('/api/v1/tasks', createTaskRoutes(repository));

  app.notFound((context) =>
    context.json({ error: { code: 'NOT_FOUND', message: 'Ruta no encontrada.' } }, 404),
  );

  app.onError((error, context) => {
    if (error instanceof HTTPException && error.status === 400) {
      return context.json(
        { error: { code: 'INVALID_REQUEST', message: 'Solicitud inválida.' } },
        400,
      );
    }

    console.error('Error en la API', { requestId: context.get('requestId'), error });
    return context.json({ error: { code: 'INTERNAL_ERROR', message: 'Error interno.' } }, 500);
  });

  return app;
}
