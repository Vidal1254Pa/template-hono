import { z } from 'zod';

const serverEnv = z.object({
  HOST: z.string().trim().min(1).default('127.0.0.1'),
  PORT: z.coerce.number().int().min(1).max(65_535).default(3000),
});

export function parseServerEnv(env: NodeJS.ProcessEnv) {
  return serverEnv.parse(env);
}
