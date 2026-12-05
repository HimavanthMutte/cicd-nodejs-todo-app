import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import todoRoutes from './routes/todoRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '10kb' }));

app.get('/health', (_req, res) => {
  const connected = mongoose.connection.readyState === 1;
  return res.status(connected ? 200 : 503).json({
    status: connected ? 'ok' : 'error',
    db: connected ? 'connected' : 'disconnected',
  });
});

app.use('/api/todos', todoRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
