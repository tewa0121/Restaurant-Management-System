// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';

vi.mock('../services/menuService', () => ({
  default: {
    createCategory: vi.fn(),
    updateCategory: vi.fn(),
    deleteCategory: vi.fn(),
  },
}));

import menuService from '../services/menuService';
import CategoryManager from '../components/menu/CategoryManager';

const cats = [
  { id: 1, name: 'Mains', isActive: true },
  { id: 2, name: 'Drinks', isActive: false },
];

const setup = (props = {}) => {
  const onChanged = vi.fn().mockResolvedValue(undefined);
  const onClose = vi.fn();
  render(<CategoryManager isOpen onClose={onClose} categories={cats} onChanged={onChanged} {...props} />);
  return { onChanged, onClose };
};

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

describe('CategoryManager', () => {
  it('adds a category with a trimmed name and reports the created one', async () => {
    menuService.createCategory.mockResolvedValue({ id: 9, name: 'Desserts' });
    const { onChanged } = setup();
    fireEvent.change(screen.getByLabelText('New category name'), { target: { value: '  Desserts  ' } });
    fireEvent.click(screen.getByRole('button', { name: /add/i }));
    await waitFor(() => expect(menuService.createCategory).toHaveBeenCalledWith({ name: 'Desserts' }));
    await waitFor(() => expect(onChanged).toHaveBeenCalledWith({ id: 9, name: 'Desserts' }));
  });

  it('rejects a one-letter name locally without calling the server', () => {
    setup();
    fireEvent.change(screen.getByLabelText('New category name'), { target: { value: 'A' } });
    fireEvent.click(screen.getByRole('button', { name: /add/i }));
    expect(screen.getByRole('alert').textContent).toMatch(/at least 2 characters/);
    expect(menuService.createCategory).not.toHaveBeenCalled();
  });

  it('shows the server message when the name already exists', async () => {
    menuService.createCategory.mockRejectedValue(new Error('A category with this name already exists.'));
    const { onChanged } = setup();
    fireEvent.change(screen.getByLabelText('New category name'), { target: { value: 'Mains' } });
    fireEvent.click(screen.getByRole('button', { name: /add/i }));
    await waitFor(() => expect(screen.getByRole('alert').textContent).toMatch(/already exists/));
    expect(onChanged).not.toHaveBeenCalled();
  });

  it('hides a visible category and shows a hidden one', async () => {
    menuService.updateCategory.mockResolvedValue({});
    setup();
    fireEvent.click(screen.getByLabelText('Hide Mains from the menu'));
    await waitFor(() => expect(menuService.updateCategory).toHaveBeenCalledWith(1, { isActive: false }));
    fireEvent.click(screen.getByLabelText('Show Drinks on the menu'));
    await waitFor(() => expect(menuService.updateCategory).toHaveBeenCalledWith(2, { isActive: true }));
  });

  it('renames a category', async () => {
    menuService.updateCategory.mockResolvedValue({});
    setup();
    fireEvent.click(screen.getByLabelText('Rename Mains'));
    fireEvent.change(screen.getByLabelText('Rename Mains', { selector: 'input' }), { target: { value: 'Main courses' } });
    fireEvent.click(screen.getByLabelText('Save name'));
    await waitFor(() => expect(menuService.updateCategory).toHaveBeenCalledWith(1, { name: 'Main courses' }));
  });

  it('asks for confirmation before deleting, and explains a refusal', async () => {
    menuService.deleteCategory.mockRejectedValue(new Error('This category still has menu items. Move or delete them first.'));
    setup();
    fireEvent.click(screen.getByLabelText('Delete Mains'));
    expect(menuService.deleteCategory).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Yes' }));
    await waitFor(() => expect(menuService.deleteCategory).toHaveBeenCalledWith(1));
    await waitFor(() => expect(screen.getByRole('alert').textContent).toMatch(/still has menu items/));
  });

  it('invites the first category when the list is empty', () => {
    setup({ categories: [] });
    expect(screen.getByText(/Add your first one/)).toBeTruthy();
  });
});
