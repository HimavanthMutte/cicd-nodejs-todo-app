export function validateCreateTodo(body) {
  if (!body || typeof body.title !== 'string' || !body.title.trim()) {
    return { valid: false, message: 'Title is required' };
  }
  if (body.title.trim().length > 200) {
    return { valid: false, message: 'Title cannot exceed 200 characters' };
  }
  return { valid: true };
}

export function validateUpdateTodo(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, message: 'Request body must be an object' };
  }
  const allowedKeys = ['title', 'completed'];
  const keys = Object.keys(body);
  if (!keys.length || keys.some((key) => !allowedKeys.includes(key))) {
    return { valid: false, message: 'Provide title or completed to update' };
  }
  if ('title' in body && (typeof body.title !== 'string' || !body.title.trim())) {
    return { valid: false, message: 'Title must be a non-empty string' };
  }
  if ('title' in body && body.title.trim().length > 200) {
    return { valid: false, message: 'Title cannot exceed 200 characters' };
  }
  if ('completed' in body && typeof body.completed !== 'boolean') {
    return { valid: false, message: 'Completed must be a boolean' };
  }
  return { valid: true };
}
