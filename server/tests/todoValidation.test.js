import { describe, expect, it } from 'vitest';
import { validateCreateTodo, validateUpdateTodo } from '../src/utils/todoValidation.js';

describe('todo request validation', () => {
  it('accepts a non-empty title', () => {
    expect(validateCreateTodo({ title: '  Plan sprint  ' })).toEqual({ valid: true });
  });

  it('rejects missing, blank, and oversized titles', () => {
    expect(validateCreateTodo({})).toMatchObject({ valid: false });
    expect(validateCreateTodo({ title: '   ' })).toMatchObject({ valid: false });
    expect(validateCreateTodo({ title: 'x'.repeat(201) })).toMatchObject({
      valid: false,
    });
  });

  it('accepts valid partial updates', () => {
    expect(validateUpdateTodo({ completed: true })).toEqual({ valid: true });
    expect(validateUpdateTodo({ title: 'Updated title' })).toEqual({ valid: true });
  });

  it('rejects empty updates, unknown keys, and invalid field types', () => {
    expect(validateUpdateTodo({})).toMatchObject({ valid: false });
    expect(validateUpdateTodo({ admin: true })).toMatchObject({ valid: false });
    expect(validateUpdateTodo({ completed: 'yes' })).toMatchObject({ valid: false });
    expect(validateUpdateTodo({ title: ' ' })).toMatchObject({ valid: false });
  });
});
