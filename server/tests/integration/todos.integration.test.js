import 'dotenv/config';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import { connectDB, disconnectDB } from '../../src/config/db.js';
import Todo from '../../src/models/Todo.js';

const testUri = process.env.MONGO_URI || 'mongodb://localhost:27017/todo_test_db';

describe('Todo API CRUD workflow', () => {
  beforeAll(async () => {
    const uri = new URL(testUri);
    uri.pathname = '/todo_test_db';
    await connectDB(uri.toString());
  });

  beforeEach(async () => {
    await Todo.deleteMany({});
  });

  afterAll(async () => {
    await disconnectDB();
  });

  it('persists, lists, updates, and deletes a todo in MongoDB', async () => {
    const createdResponse = await request(app)
      .post('/api/todos')
      .send({ title: 'Persist this task' })
      .expect(201);

    expect(createdResponse.body.title).toBe('Persist this task');
    expect(createdResponse.body.completed).toBe(false);
    expect(await Todo.countDocuments({ _id: createdResponse.body._id })).toBe(1);

    const listResponse = await request(app).get('/api/todos').expect(200);
    expect(listResponse.body).toHaveLength(1);
    expect(listResponse.body[0]._id).toBe(createdResponse.body._id);

    const updatedResponse = await request(app)
      .put(`/api/todos/${createdResponse.body._id}`)
      .send({ title: 'Updated task', completed: true })
      .expect(200);
    expect(updatedResponse.body.title).toBe('Updated task');
    expect(updatedResponse.body.completed).toBe(true);
    expect(await Todo.findById(createdResponse.body._id).then((todo) => todo.title)).toBe(
      'Updated task',
    );

    await request(app).delete(`/api/todos/${createdResponse.body._id}`).expect(200);
    expect(await Todo.countDocuments({ _id: createdResponse.body._id })).toBe(0);
  });

  it('returns 400 for invalid MongoDB ObjectIds', async () => {
    await request(app)
      .put('/api/todos/not-an-object-id')
      .send({ completed: true })
      .expect(400);
    await request(app).delete('/api/todos/not-an-object-id').expect(400);
  });

  it('returns 400 for invalid create payloads and 404 for missing todos', async () => {
    await request(app).post('/api/todos').send({ title: '  ' }).expect(400);
    await request(app)
      .put(`/api/todos/${new mongoose.Types.ObjectId()}`)
      .send({ completed: true })
      .expect(404);
    await request(app).delete(`/api/todos/${new mongoose.Types.ObjectId()}`).expect(404);
  });
});
