const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(
      payload.message || payload.error || 'Something went wrong. Please try again.',
    );
  }

  if (response.status === 204) return null;
  return response.json();
}

export const todoApi = {
  getAll: () => request('/api/todos'),
  create: (title) =>
    request('/api/todos', { method: 'POST', body: JSON.stringify({ title }) }),
  update: (id, changes) =>
    request(`/api/todos/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(changes),
    }),
  remove: (id) => request(`/api/todos/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};
