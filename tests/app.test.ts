import { describe, expect, it } from 'vitest';

import { createApp } from '../src/app.js';
import { parseServerEnv } from '../src/config/env.js';

describe('API de tareas', () => {
  it('responde al health check e incluye un identificador de solicitud', async () => {
    const response = await createApp().request('/health');
    expect(response.status).toBe(200);
    expect(response.headers.get('x-request-id')).toBeTruthy();
    await expect(response.json()).resolves.toEqual({ status: 'ok' });
  });

  it('crea una tarea, normaliza su título y conserva el filtro por estado', async () => {
    const app = createApp();
    const created = await app.request('/api/v1/tasks', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ title: '  Revisar PR  ' }),
    });
    const task: unknown = await created.json();
    expect(created.status).toBe(201);
    expect(task).toMatchObject({ title: 'Revisar PR', status: 'pending' });
    expect(task).toHaveProperty('id');

    const pending = await app.request('/api/v1/tasks?status=pending');
    await expect(pending.json()).resolves.toEqual([task]);

    const done = await app.request('/api/v1/tasks?status=done');
    await expect(done.json()).resolves.toEqual([]);
  });

  it.each([
    ['{"title":"   "}', 'INVALID_TASK'],
    ['{"title":', 'INVALID_REQUEST'],
  ])('devuelve un error consistente para el cuerpo inválido %s', async (body, code) => {
    const invalid = await createApp().request('/api/v1/tasks', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
    });
    expect(invalid.status).toBe(400);
    await expect(invalid.json()).resolves.toMatchObject({ error: { code } });
  });

  it('rechaza filtros desconocidos, cuerpos demasiado grandes y rutas inexistentes', async () => {
    const app = createApp();
    expect((await app.request('/api/v1/tasks?status=deleted')).status).toBe(400);
    const tooLarge = await app.request('/api/v1/tasks', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ title: 'a'.repeat(17 * 1024) }),
    });
    expect(tooLarge.status).toBe(413);
    expect((await app.request('/missing')).status).toBe(404);
  });
});

describe('configuración', () => {
  it('acepta valores por defecto y rechaza puertos fuera de rango', () => {
    expect(parseServerEnv({})).toEqual({ HOST: '127.0.0.1', PORT: 3000 });
    expect(() => parseServerEnv({ PORT: '70000' })).toThrow();
  });
});
