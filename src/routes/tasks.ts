import { Router, Request, Response } from 'express';
import { randomUUID } from 'crypto';
import { ZodError } from 'zod';
import {
  Task,
  CreateTaskInput,
  UpdateTaskInput,
  CreateTaskSchema,
  UpdateTaskSchema,
} from '../schemas/task';

const router = Router();

/**
 * In-memory task storage using a Map.
 * Key: task ID, Value: Task object
 */
const tasksStore = new Map<string, Task>();

/**
 * Helper function to create a new task object.
 * @param input - Validated create task input
 * @returns A new Task object with generated ID and timestamps
 */
function createNewTask(input: CreateTaskInput): Task {
  const now = new Date().toISOString();
  return {
    id: randomUUID(),
    title: input.title,
    description: input.description,
    status: input.status || 'todo',
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Helper function to merge and update an existing task.
 * @param task - Existing task object
 * @param input - Validated update task input
 * @returns Updated task object with new timestamp, preserving ID and createdAt
 */
function mergeTaskUpdate(task: Task, input: UpdateTaskInput): Task {
  return {
    ...task,
    ...input,
    id: task.id,
    createdAt: task.createdAt,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Helper function to handle Zod validation errors.
 * @param res - Express response object
 * @param error - The caught error
 */
function handleValidationError(res: Response, error: unknown): void {
  if (error instanceof ZodError) {
    res.status(400).json({
      error: 'Validation failed',
      details: error.flatten().fieldErrors,
    });
  } else {
    res.status(400).json({ error: 'Invalid input' });
  }
}

/**
 * GET / - List all tasks
 * @returns Array of all tasks
 */
router.get('/', (_req: Request, res: Response): void => {
  const tasks = Array.from(tasksStore.values());
  res.json(tasks);
});

/**
 * POST / - Create a new task
 * @param req.body - CreateTaskInput object
 * @returns Newly created Task object with 201 status
 */
router.post('/', (req: Request, res: Response): void => {
  try {
    const input: CreateTaskInput = CreateTaskSchema.parse(req.body);
    const newTask = createNewTask(input);
    tasksStore.set(newTask.id, newTask);
    res.status(201).json(newTask);
  } catch (error: unknown) {
    handleValidationError(res, error);
  }
});

/**
 * GET /:id - Get a single task by ID
 * @param req.params.id - Task ID (UUID)
 * @returns Task object or 404 error
 */
router.get('/:id', (req: Request, res: Response): void => {
  const { id } = req.params;
  const task = tasksStore.get(id);

  if (!task) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  res.json(task);
});

/**
 * PUT /:id - Update a task
 * @param req.params.id - Task ID (UUID)
 * @param req.body - UpdateTaskInput object (partial)
 * @returns Updated Task object or error
 */
router.put('/:id', (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const task = tasksStore.get(id);

    if (!task) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }

    const input: UpdateTaskInput = UpdateTaskSchema.parse(req.body);
    const updatedTask = mergeTaskUpdate(task, input);
    tasksStore.set(id, updatedTask);
    res.json(updatedTask);
  } catch (error: unknown) {
    handleValidationError(res, error);
  }
});

/**
 * DELETE /:id - Delete a task
 * @param req.params.id - Task ID (UUID)
 * @returns 204 No Content or 404 error
 */
router.delete('/:id', (req: Request, res: Response): void => {
  const { id } = req.params;
  const task = tasksStore.get(id);

  if (!task) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  tasksStore.delete(id);
  res.status(204).send();
});

export default router;
