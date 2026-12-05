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

const firstTodo = { _id: 'mongo-id-1', title: 'Review pull request', completed: false };

beforeEach(() => {
  todoApi.getAll.mockResolvedValue([firstTodo]);
  todoApi.create.mockImplementation(async (title) => ({
    _id: 'mongo-id-2',
    title,
    completed: false,
  }));
  todoApi.update.mockImplementation(async (id, changes) => ({
    ...firstTodo,
    _id: id,
    ...changes,
  }));
  todoApi.remove.mockResolvedValue({ message: 'Todo deleted successfully' });
});

describe('App integration', () => {
  it('completes the CRUD workflow from the main screen', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByText('Review pull request')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Add a task'), 'Prepare release notes');
    await user.click(screen.getByRole('button', { name: 'Add task' }));
    expect(await screen.findByText('Prepare release notes')).toBeInTheDocument();
    expect(todoApi.create).toHaveBeenCalledWith('Prepare release notes');

    await user.click(
      screen.getByRole('button', { name: 'Complete Prepare release notes' }),
    );
    await waitFor(() => {
      expect(todoApi.update).toHaveBeenCalledWith('mongo-id-2', { completed: true });
    });

    await user.click(screen.getByRole('button', { name: 'Edit Prepare release notes' }));
    const editInput = screen.getByRole('textbox', { name: 'Edit todo title' });
    await user.clear(editInput);
    await user.type(editInput, 'Publish release notes');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => {
      expect(todoApi.update).toHaveBeenCalledWith('mongo-id-2', {
        title: 'Publish release notes',
      });
    });

    await user.click(
      screen.getByRole('button', { name: 'Delete Publish release notes' }),
    );
    await waitFor(() => expect(todoApi.remove).toHaveBeenCalledWith('mongo-id-2'));
    expect(screen.queryByText('Publish release notes')).not.toBeInTheDocument();
  });
});
