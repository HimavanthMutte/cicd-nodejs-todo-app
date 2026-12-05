import { useState } from 'react';

export default function TodoItem({ todo, onToggle, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(todo.title);

  function save(event) {
    event.preventDefault();
    const nextTitle = title.trim();
    if (!nextTitle) return;
    onUpdate(todo._id, { title: nextTitle });
    setEditing(false);
  }

  function cancel() {
    setTitle(todo.title);
    setEditing(false);
  }

  return (
    <li className={`todo-item${todo.completed ? ' is-complete' : ''}`}>
      <button
        aria-label={
          todo.completed ? `Mark ${todo.title} active` : `Complete ${todo.title}`
        }
        className="check-button"
        onClick={() => onToggle(todo)}
        type="button"
      >
        {todo.completed ? '✓' : ''}
      </button>
      {editing ? (
        <form className="edit-form" onSubmit={save}>
          <input
            aria-label="Edit todo title"
            autoFocus
            onChange={(event) => setTitle(event.target.value)}
            value={title}
          />
          <button className="icon-button save-button" type="submit">
            Save
          </button>
          <button className="icon-button" onClick={cancel} type="button">
            Cancel
          </button>
        </form>
      ) : (
        <>
          <span className="todo-title">{todo.title}</span>
          <div className="todo-actions">
            <button
              aria-label={`Edit ${todo.title}`}
              className="icon-button"
              onClick={() => setEditing(true)}
              type="button"
            >
              Edit
            </button>
            <button
              aria-label={`Delete ${todo.title}`}
              className="icon-button delete-button"
              onClick={() => onDelete(todo._id)}
              type="button"
            >
              Delete
            </button>
          </div>
        </>
      )}
    </li>
  );
}
