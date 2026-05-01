# Task Tracker API Documentation

## Overview

The Task Tracker API is a simple REST API for managing tasks. All tasks are stored in-memory and will be reset when the server restarts.

## Base URL

```
http://localhost:3000/tasks
```

## Authentication

Currently, no authentication is required.

## Data Types

### Task Object

```json
{
  "id": "string (UUID)",
  "title": "string (required, 1-200 characters)",
  "description": "string (optional)",
  "status": "string (enum: 'todo' | 'in_progress' | 'done')",
  "createdAt": "string (ISO 8601 timestamp)",
  "updatedAt": "string (ISO 8601 timestamp)"
}
```

---

## Endpoints

### 1. List All Tasks

**Method:** `GET`  
**Path:** `/tasks`

**Description:** Retrieve a list of all tasks.

**Request Body:** None

**Query Parameters:** None

**Response Schema:**

```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Buy groceries",
    "description": "Milk, eggs, bread",
    "status": "todo",
    "createdAt": "2026-04-21T10:30:00.000Z",
    "updatedAt": "2026-04-21T10:30:00.000Z"
  }
]
```

**Status Codes:**

- `200 OK` – Successfully retrieved tasks

**Example:**

```bash
curl http://localhost:3000/tasks
```

---

### 2. Create a Task

**Method:** `POST`  
**Path:** `/tasks`

**Description:** Create a new task. The `title` field is required; all other fields are optional.

**Request Body Schema:**

```json
{
  "title": "string (required, 1-200 characters)",
  "description": "string (optional)",
  "status": "string (optional, default: 'todo', enum: 'todo' | 'in_progress' | 'done')"
}
```

**Response Schema:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "status": "todo",
  "createdAt": "2026-04-21T10:30:00.000Z",
  "updatedAt": "2026-04-21T10:30:00.000Z"
}
```

**Status Codes:**

- `201 Created` – Task successfully created
- `400 Bad Request` – Invalid input (missing title, title too long, invalid status, etc.)

**Example:**

```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Buy groceries",
    "description": "Milk, eggs, bread",
    "status": "todo"
  }'
```

**Minimal Example (title only):**

```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Simple task"}'
```

---

### 3. Get a Single Task

**Method:** `GET`  
**Path:** `/tasks/:id`

**Description:** Retrieve a specific task by its ID.

**Request Body:** None

**Path Parameters:**

- `id` (string, required) – The UUID of the task

**Response Schema:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "status": "todo",
  "createdAt": "2026-04-21T10:30:00.000Z",
  "updatedAt": "2026-04-21T10:30:00.000Z"
}
```

**Status Codes:**

- `200 OK` – Task found
- `404 Not Found` – Task with the given ID does not exist

**Example:**

```bash
curl http://localhost:3000/tasks/550e8400-e29b-41d4-a716-446655440000
```

---

### 4. Update a Task

**Method:** `PUT`  
**Path:** `/tasks/:id`

**Description:** Update an existing task. All fields are optional; only provided fields will be updated.

**Request Body Schema:**

```json
{
  "title": "string (optional, 1-200 characters)",
  "description": "string (optional)",
  "status": "string (optional, enum: 'todo' | 'in_progress' | 'done')"
}
```

**Path Parameters:**

- `id` (string, required) – The UUID of the task

**Response Schema:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Updated title",
  "description": "Updated description",
  "status": "in_progress",
  "createdAt": "2026-04-21T10:30:00.000Z",
  "updatedAt": "2026-04-21T10:35:00.000Z"
}
```

**Status Codes:**

- `200 OK` – Task successfully updated
- `400 Bad Request` – Invalid input (empty title, title too long, invalid status, etc.)
- `404 Not Found` – Task with the given ID does not exist

**Example (update status):**

```bash
curl -X PUT http://localhost:3000/tasks/550e8400-e29b-41d4-a716-446655440000 \
  -H "Content-Type: application/json" \
  -d '{"status": "in_progress"}'
```

**Example (update multiple fields):**

```bash
curl -X PUT http://localhost:3000/tasks/550e8400-e29b-41d4-a716-446655440000 \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated task",
    "description": "New description",
    "status": "done"
  }'
```

---

### 5. Delete a Task

**Method:** `DELETE`  
**Path:** `/tasks/:id`

**Description:** Delete a specific task by its ID.

**Request Body:** None

**Path Parameters:**

- `id` (string, required) – The UUID of the task

**Response Body:** None (empty response body)

**Status Codes:**

- `204 No Content` – Task successfully deleted
- `404 Not Found` – Task with the given ID does not exist

**Example:**

```bash
curl -X DELETE http://localhost:3000/tasks/550e8400-e29b-41d4-a716-446655440000
```

---

## Error Responses

All error responses follow this schema:

```json
{
  "error": "string (error message)",
  "details": "object (optional, validation error details)"
}
```

### Example Error Response (400 Bad Request):

```json
{
  "error": "Validation failed",
  "details": {}
}
```

### Example Error Response (404 Not Found):

```json
{
  "error": "Task not found"
}
```

---

## HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK – Request succeeded |
| 201 | Created – Resource successfully created |
| 204 | No Content – Request succeeded with no response body |
| 400 | Bad Request – Invalid input or validation error |
| 404 | Not Found – Resource does not exist |

---

## Validation Rules

- **Title:** Required, must be 1-200 characters
- **Description:** Optional, any string value
- **Status:** Optional, must be one of `'todo'`, `'in_progress'`, or `'done'`. Defaults to `'todo'` on creation.

---

## Notes

- All timestamps are in ISO 8601 format (UTC)
- Task IDs are UUIDs (RFC 4122)
- `createdAt` timestamp never changes after creation
- `updatedAt` timestamp is automatically updated whenever a task is modified
- The API uses in-memory storage; all data is lost when the server restarts
