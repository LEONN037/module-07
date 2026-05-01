"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskSchema = exports.UpdateTaskSchema = exports.CreateTaskSchema = exports.TaskStatusSchema = void 0;
const zod_1 = require("zod");
/**
 * Zod schema for task status enum
 */
exports.TaskStatusSchema = zod_1.z.enum(['todo', 'in_progress', 'done']);
/**
 * Zod schema for validating task creation input
 */
exports.CreateTaskSchema = zod_1.z.object({
    title: zod_1.z
        .string()
        .min(1, 'Title is required')
        .max(200, 'Title must be at most 200 characters'),
    description: zod_1.z.string().optional(),
    status: exports.TaskStatusSchema.optional().default('todo'),
});
/**
 * Zod schema for validating task update input
 */
exports.UpdateTaskSchema = zod_1.z.object({
    title: zod_1.z
        .string()
        .min(1, 'Title is required')
        .max(200, 'Title must be at most 200 characters')
        .optional(),
    description: zod_1.z.string().optional(),
    status: exports.TaskStatusSchema.optional(),
});
/**
 * Full task schema as returned by the API
 */
exports.TaskSchema = zod_1.z.object({
    id: zod_1.z.string(),
    title: zod_1.z.string(),
    description: zod_1.z.string().optional(),
    status: exports.TaskStatusSchema,
    createdAt: zod_1.z.string().datetime(),
    updatedAt: zod_1.z.string().datetime(),
});
