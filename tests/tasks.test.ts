import request from 'supertest';
import app from '../src/app';

describe('Tasks Routes', () => {
  let taskId: string;

  describe('POST /tasks - Create a task', () => {
    it('should create a task with valid input', async () => {
      const res = await request(app)
        .post('/tasks')
        .send({
          title: 'Buy groceries',
          description: 'Milk, eggs, bread',
          status: 'todo',
        });

      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body).toHaveProperty('createdAt');
      expect(res.body).toHaveProperty('updatedAt');
      expect(res.body.title).toBe('Buy groceries');
      expect(res.body.description).toBe('Milk, eggs, bread');
      expect(res.body.status).toBe('todo');

      // Save ID for subsequent tests
      taskId = res.body.id;
    });

    it('should create a task with minimal input (title only)', async () => {
      const res = await request(app)
        .post('/tasks')
        .send({ title: 'Simple task' });

      expect(res.statusCode).toBe(201);
      expect(res.body.title).toBe('Simple task');
      expect(res.body.status).toBe('todo');
      expect(res.body.description).toBeUndefined();
    });

    it('should reject task with missing title', async () => {
      const res = await request(app)
        .post('/tasks')
        .send({ description: 'No title' });

      expect(res.statusCode).toBe(400);
      expect(res.body).toHaveProperty('error');
    });

    it('should reject task with empty title', async () => {
      const res = await request(app)
        .post('/tasks')
        .send({ title: '' });

      expect(res.statusCode).toBe(400);
      expect(res.body).toHaveProperty('error');
    });

    it('should reject task with title exceeding 200 characters', async () => {
      const longTitle = 'a'.repeat(201);
      const res = await request(app)
        .post('/tasks')
        .send({ title: longTitle });

      expect(res.statusCode).toBe(400);
      expect(res.body).toHaveProperty('error');
    });

    it('should reject task with invalid status', async () => {
      const res = await request(app)
        .post('/tasks')
        .send({
          title: 'Test task',
          status: 'invalid_status',
        });

      expect(res.statusCode).toBe(400);
      expect(res.body).toHaveProperty('error');
    });

    it('should accept task with valid status values', async () => {
      const statuses = ['todo', 'in_progress', 'done'];

      for (const status of statuses) {
        const res = await request(app)
          .post('/tasks')
          .send({
            title: `Task with status ${status}`,
            status,
          });

        expect(res.statusCode).toBe(201);
        expect(res.body.status).toBe(status);
      }
    });
  });

  describe('GET /tasks - List all tasks', () => {
    it('should return an array of tasks', async () => {
      const res = await request(app).get('/tasks');

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
    });

    it('should return tasks with all required properties', async () => {
      const res = await request(app).get('/tasks');

      expect(res.statusCode).toBe(200);
      res.body.forEach((task: any) => {
        expect(task).toHaveProperty('id');
        expect(task).toHaveProperty('title');
        expect(task).toHaveProperty('status');
        expect(task).toHaveProperty('createdAt');
        expect(task).toHaveProperty('updatedAt');
      });
    });
  });

  describe('GET /tasks/:id - Get a single task', () => {
    it('should return a task by ID', async () => {
      // First create a task
      const createRes = await request(app)
        .post('/tasks')
        .send({ title: 'Test task for retrieval' });

      const id = createRes.body.id;

      // Then fetch it
      const res = await request(app).get(`/tasks/${id}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.id).toBe(id);
      expect(res.body.title).toBe('Test task for retrieval');
    });

    it('should return 404 for non-existent task ID', async () => {
      const res = await request(app).get('/tasks/non-existent-id-12345');

      expect(res.statusCode).toBe(404);
      expect(res.body).toHaveProperty('error');
      expect(res.body.error).toBe('Task not found');
    });
  });

  describe('PUT /tasks/:id - Update a task', () => {
    let updateTaskId: string;

    beforeAll(async () => {
      // Create a task to update
      const createRes = await request(app)
        .post('/tasks')
        .send({
          title: 'Task to update',
          description: 'Original description',
          status: 'todo',
        });

      updateTaskId = createRes.body.id;
    });

    it('should update task title', async () => {
      const res = await request(app)
        .put(`/tasks/${updateTaskId}`)
        .send({ title: 'Updated title' });

      expect(res.statusCode).toBe(200);
      expect(res.body.title).toBe('Updated title');
      expect(res.body.description).toBe('Original description');
      expect(res.body.status).toBe('todo');
    });

    it('should update task status', async () => {
      const res = await request(app)
        .put(`/tasks/${updateTaskId}`)
        .send({ status: 'in_progress' });

      expect(res.statusCode).toBe(200);
      expect(res.body.status).toBe('in_progress');
    });

    it('should update task description', async () => {
      const res = await request(app)
        .put(`/tasks/${updateTaskId}`)
        .send({ description: 'New description' });

      expect(res.statusCode).toBe(200);
      expect(res.body.description).toBe('New description');
    });

    it('should update multiple fields', async () => {
      const res = await request(app)
        .put(`/tasks/${updateTaskId}`)
        .send({
          title: 'Fully updated task',
          description: 'Updated description',
          status: 'done',
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.title).toBe('Fully updated task');
      expect(res.body.description).toBe('Updated description');
      expect(res.body.status).toBe('done');
    });

    it('should update updatedAt timestamp', async () => {
      // Get initial updatedAt
      const getRes = await request(app).get(`/tasks/${updateTaskId}`);
      const initialUpdatedAt = getRes.body.updatedAt;

      // Wait a moment to ensure time difference
      await new Promise((resolve) => setTimeout(resolve, 10));

      // Update task
      const updateRes = await request(app)
        .put(`/tasks/${updateTaskId}`)
        .send({ title: 'Another update' });

      expect(updateRes.body.updatedAt).not.toBe(initialUpdatedAt);
    });

    it('should not update createdAt', async () => {
      const getRes = await request(app).get(`/tasks/${updateTaskId}`);
      const createdAtBefore = getRes.body.createdAt;

      await request(app)
        .put(`/tasks/${updateTaskId}`)
        .send({ title: 'Update without changing createdAt' });

      const getResAfter = await request(app).get(`/tasks/${updateTaskId}`);
      expect(getResAfter.body.createdAt).toBe(createdAtBefore);
    });

    it('should return 404 when updating non-existent task', async () => {
      const res = await request(app)
        .put('/tasks/non-existent-id')
        .send({ title: 'Updated title' });

      expect(res.statusCode).toBe(404);
      expect(res.body.error).toBe('Task not found');
    });

    it('should reject update with empty title', async () => {
      const res = await request(app)
        .put(`/tasks/${updateTaskId}`)
        .send({ title: '' });

      expect(res.statusCode).toBe(400);
      expect(res.body).toHaveProperty('error');
    });

    it('should reject update with title exceeding 200 characters', async () => {
      const longTitle = 'a'.repeat(201);
      const res = await request(app)
        .put(`/tasks/${updateTaskId}`)
        .send({ title: longTitle });

      expect(res.statusCode).toBe(400);
      expect(res.body).toHaveProperty('error');
    });

    it('should reject update with invalid status', async () => {
      const res = await request(app)
        .put(`/tasks/${updateTaskId}`)
        .send({ status: 'invalid_status' });

      expect(res.statusCode).toBe(400);
      expect(res.body).toHaveProperty('error');
    });

    it('should allow partial updates without other fields', async () => {
      const res = await request(app)
        .put(`/tasks/${updateTaskId}`)
        .send({ title: 'Only title updated' });

      expect(res.statusCode).toBe(200);
      expect(res.body.title).toBe('Only title updated');
      expect(res.body).toHaveProperty('description');
      expect(res.body).toHaveProperty('status');
    });
  });

  describe('DELETE /tasks/:id - Delete a task', () => {
    it('should delete a task', async () => {
      // Create a task to delete
      const createRes = await request(app)
        .post('/tasks')
        .send({ title: 'Task to delete' });

      const id = createRes.body.id;

      // Delete the task
      const deleteRes = await request(app).delete(`/tasks/${id}`);

      expect(deleteRes.statusCode).toBe(204);

      // Verify it's gone
      const getRes = await request(app).get(`/tasks/${id}`);
      expect(getRes.statusCode).toBe(404);
    });

    it('should return 404 when deleting non-existent task', async () => {
      const res = await request(app).delete('/tasks/non-existent-id');

      expect(res.statusCode).toBe(404);
      expect(res.body.error).toBe('Task not found');
    });

    it('should allow deletion of multiple tasks', async () => {
      // Create two tasks
      const task1 = await request(app)
        .post('/tasks')
        .send({ title: 'Task 1' });

      const task2 = await request(app)
        .post('/tasks')
        .send({ title: 'Task 2' });

      // Delete both
      await request(app).delete(`/tasks/${task1.body.id}`);
      await request(app).delete(`/tasks/${task2.body.id}`);

      // Verify both are gone
      expect((await request(app).get(`/tasks/${task1.body.id}`)).statusCode).toBe(
        404
      );
      expect((await request(app).get(`/tasks/${task2.body.id}`)).statusCode).toBe(
        404
      );
    });
  });

  describe('End-to-end workflow', () => {
    it('should support a complete CRUD workflow', async () => {
      // Create
      const createRes = await request(app)
        .post('/tasks')
        .send({
          title: 'E2E workflow task',
          description: 'Testing full workflow',
          status: 'todo',
        });

      expect(createRes.statusCode).toBe(201);
      const id = createRes.body.id;

      // Read
      const readRes = await request(app).get(`/tasks/${id}`);
      expect(readRes.statusCode).toBe(200);
      expect(readRes.body.title).toBe('E2E workflow task');

      // Update
      const updateRes = await request(app)
        .put(`/tasks/${id}`)
        .send({ status: 'in_progress' });

      expect(updateRes.statusCode).toBe(200);
      expect(updateRes.body.status).toBe('in_progress');

      // Delete
      const deleteRes = await request(app).delete(`/tasks/${id}`);
      expect(deleteRes.statusCode).toBe(204);

      // Verify deletion
      const finalGetRes = await request(app).get(`/tasks/${id}`);
      expect(finalGetRes.statusCode).toBe(404);
    });
  });
});
