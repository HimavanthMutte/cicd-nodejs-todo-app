import { useEffect, useMemo, useState } from 'react';
import TodoItem from './components/TodoItem.jsx';
import { todoApi } from './lib/api.js';

export default function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState('');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    todoApi
      .getAll()
      .then((data) => {
        if (active) setTodos(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visibleTodos = useMemo(
    () =>
      todos.filter(
        (todo) =>
          filter === 'all' || (filter === 'active' ? !todo.completed : todo.completed),
      ),
    [todos, filter],
  );
  const remaining = todos.filter((todo) => !todo.completed).length;

  async function createTodo(event) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle || saving) return;
    setSaving(true);
    setError('');
    try {
      const created = await todoApi.create(cleanTitle);
      setTodos((current) => [created, ...current]);
      setTitle('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function updateTodo(id, changes) {
    setError('');
    try {
      const updated = await todoApi.update(id, changes);
      setTodos((current) => current.map((todo) => (todo._id === id ? updated : todo)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleTodo(todo) {
    await updateTodo(todo._id, { completed: !todo.completed });
  }

  async function deleteTodo(id) {
    setError('');
    try {
      await todoApi.remove(id);
      setTodos((current) => current.filter((todo) => todo._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="page-shell">
      <section aria-labelledby="page-title" className="todo-card">
        <header className="app-header">
          <div className="brand-mark" aria-hidden="true">
            ✓
          </div>
          <p className="eyebrow">A LITTLE MORE CLARITY</p>
          <h1 id="page-title">
            Your day, <span>in focus.</span>
          </h1>
          <p className="subtitle">Keep track of what matters. One task at a time.</p>
        </header>

        <form className="create-form" onSubmit={createTodo}>
          <label className="sr-only" htmlFor="new-todo">
            Add a task
          </label>
          <input
            id="new-todo"
            maxLength={200}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="What needs to get done?"
            value={title}
          />
          <button disabled={!title.trim() || saving} type="submit">
            {saving ? 'Adding…' : 'Add task'}
          </button>
        </form>

        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}

        <div className="list-toolbar">
          <div>
            <h2>Your tasks</h2>
            <p>
              {remaining} {remaining === 1 ? 'task' : 'tasks'} left to focus on
            </p>
          </div>
          <div aria-label="Filter todos" className="filters" role="group">
            {['all', 'active', 'completed'].map((option) => (
              <button
                aria-pressed={filter === option}
                className={filter === option ? 'filter active-filter' : 'filter'}
                key={option}
                onClick={() => setFilter(option)}
                type="button"
              >
                {option[0].toUpperCase() + option.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="empty-state">Loading your tasks…</p>
        ) : visibleTodos.length ? (
          <ul className="todo-list">
            {visibleTodos.map((todo) => (
              <TodoItem
                key={todo._id}
                onDelete={deleteTodo}
                onToggle={toggleTodo}
                onUpdate={updateTodo}
                todo={todo}
              />
            ))}
          </ul>
        ) : (
          <div className="empty-state">
            <span aria-hidden="true" className="empty-icon">
              ✳
            </span>
            <p>{todos.length ? 'Nothing in this view.' : 'A clear space to start.'}</p>
            <span>
              {todos.length ? 'Try another filter.' : 'Add your first task above.'}
            </span>
          </div>
        )}
        <footer className="app-footer">Small steps make meaningful progress.</footer>
      </section>
    </main>
  );
}
