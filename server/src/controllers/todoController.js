import mongoose from 'mongoose';
import Todo from '../models/Todo.js';
import { validateCreateTodo, validateUpdateTodo } from '../utils/todoValidation.js';

export async function getTodos(_req, res, next) {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 });
    return res.status(200).json(todos);
  } catch (error) {
    return next(error);
  }
}

export async function createTodo(req, res, next) {
  const validation = validateCreateTodo(req.body);
  if (!validation.valid) return res.status(400).json({ message: validation.message });
  try {
    const todo = await Todo.create({ title: req.body.title });
    return res.status(201).json(todo);
  } catch (error) {
    if (error.name === 'ValidationError')
      return res.status(400).json({ message: error.message });
    return next(error);
  }
}

export async function updateTodo(req, res, next) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ message: 'Invalid todo id' });
  }
  const validation = validateUpdateTodo(req.body);
  if (!validation.valid) return res.status(400).json({ message: validation.message });
  try {
    const todo = await Todo.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
      context: 'query',
    });
    if (!todo) return res.status(404).json({ message: 'Todo not found' });
    return res.status(200).json(todo);
  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ message: error.message });
    }
    return next(error);
  }
}

export async function deleteTodo(req, res, next) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ message: 'Invalid todo id' });
  }
  try {
    const todo = await Todo.findByIdAndDelete(req.params.id);
    if (!todo) return res.status(404).json({ message: 'Todo not found' });
    return res.status(200).json({ message: 'Todo deleted successfully' });
  } catch (error) {
    return next(error);
  }
}
