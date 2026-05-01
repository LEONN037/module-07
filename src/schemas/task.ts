import { z } from 'zod';

/**
 * Zod schema for task status enum
 */
export const TaskStatusSchema = z.enum(['todo', 'in_progress', 'done']);

/**
 * Zod schema for validating task creation input
 */
export const CreateTaskSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title must be at most 200 characters'),
  description: z.string().optional(),
  status: TaskStatusSchema.optional().default('todo'),
});

/**
 * Zod schema for validating task update input
 */
export const UpdateTaskSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title must be at most 200 characters')
    .optional(),
  description: z.string().optional(),
  status: TaskStatusSchema.optional(),
});

/**
 * Full task schema as returned by the API
 */
export const TaskSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  status: TaskStatusSchema,
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

/**
 * TypeScript types inferred from schemas
 */
export type Task = z.infer<typeof TaskSchema>;
export type CreateTaskInput = z.infer<typeof CreateTaskSchema>;
export type UpdateTaskInput = z.infer<typeof UpdateTaskSchema>;
