import { serve } from '@hono/node-server';

import { createApp } from './app.js';
import { parseServerEnv } from './config/env.js';

const { HOST: hostname, PORT: port } = parseServerEnv(process.env);
const server = serve({ fetch: createApp().fetch, hostname, port }, ({ port: listeningPort }) => {
  console.log(`API escuchando en http://${hostname}:${listeningPort}`);
});

function shutdown() {
  const deadline = setTimeout(() => {
    if ('closeAllConnections' in server) server.closeAllConnections();
    process.exitCode = 1;
  }, 10_000);
  deadline.unref();

  server.close((error) => {
    clearTimeout(deadline);
    if (error) {
      console.error('Error al cerrar el servidor', error);
      process.exitCode = 1;
    }
  });
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
