import 'dotenv/config';
import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';

const port = Number(process.env.PORT) || 5000;

try {
  await connectDB();
  const server = app.listen(port, () => {
    console.log(`Todo API listening on port ${port}`);
  });

  async function shutdown(signal) {
    console.log(`${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  }

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
} catch (error) {
  console.error('Unable to start the API:', error.message);
  process.exit(1);
}
