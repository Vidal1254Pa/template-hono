import { z } from 'zod';

export const taskStatusSchema = z.enum(['pending', 'done']);
export const createTaskSchema = z.strictObject({
  title: z.string().trim().min(1).max(120),
});

export type TaskStatus = z.infer<typeof taskStatusSchema>;
export type CreateTask = z.infer<typeof createTaskSchema>;
export type Task = CreateTask & { id: string; status: TaskStatus };
