import express, { Application } from 'express';
import healthRouter from './routes/health';
import tasksRouter from './routes/tasks';

const app: Application = express();

app.use(express.json());

// Routes
app.use('/health', healthRouter);
app.use('/tasks', tasksRouter);

export default app;
