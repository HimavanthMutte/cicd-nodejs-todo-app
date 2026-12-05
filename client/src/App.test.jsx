import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';
import { todoApi } from './lib/api.js';

vi.mock('./lib/api.js', () => ({
  todoApi: {
    getAll: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}));

const initialTodo = { _id: 'todo-1', title: 'Write tests', completed: false };

beforeEach(() => {
  todoApi.getAll.mockResolvedValue([initialTodo]);
  todoApi.create.mockImplementation(async (title) => ({
    _id: 'todo-2',
    title,
    completed: false,
  }));
  todoApi.update.mockImplementation(async (id, changes) => ({
    ...initialTodo,
    _id: id,
    ...changes,
  }));
  todoApi.remove.mockResolvedValue(null);
});

describe('Todo UI', () => {
  it('renders todos returned by the API', async () => {
    render(<App />);

    expect(todoApi.getAll).toHaveBeenCalled();

    const response = await todoApi.getAll.mock.results[0].value;
    console.log('MOCK RESPONSE:', response);

    expect(await screen.findByText('Write tests')).toBeInTheDocument();
  });

  it('creates a todo', async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText('Write tests');
    await user.type(screen.getByLabelText('Add a task'), 'Ship feature');
    await user.click(screen.getByRole('button', { name: 'Add task' }));
    expect(await screen.findByText('Ship feature')).toBeInTheDocument();
    expect(todoApi.create).toHaveBeenCalledWith('Ship feature');
  });

  it('updates a todo title', async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText('Write tests');
    await user.click(screen.getByRole('button', { name: 'Edit Write tests' }));
    const input = screen.getByRole('textbox', { name: 'Edit todo title' });
    await user.clear(input);
    await user.type(input, 'Write better tests');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() =>
      expect(todoApi.update).toHaveBeenCalledWith('todo-1', {
        title: 'Write better tests',
      }),
    );
    expect(await screen.findByText('Write better tests')).toBeInTheDocument();
  });

  it('toggles completion and deletes a todo', async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText('Write tests');
    await user.click(screen.getByRole('button', { name: 'Complete Write tests' }));
    expect(todoApi.update).toHaveBeenCalledWith('todo-1', { completed: true });
    await user.click(screen.getByRole('button', { name: 'Delete Write tests' }));
    await waitFor(() => expect(todoApi.remove).toHaveBeenCalledWith('todo-1'));
    expect(screen.queryByText('Write tests')).not.toBeInTheDocument();
  });

  it('shows API errors accessibly', async () => {
    todoApi.getAll.mockRejectedValueOnce(new Error('API unavailable'));
    render(<App />);
    expect(await screen.findByRole('alert')).toHaveTextContent('API unavailable');
  });
});
