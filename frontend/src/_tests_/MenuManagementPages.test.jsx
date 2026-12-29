// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup, within } from '@testing-library/react';

vi.mock('../services/menuService', () => ({
  default: {
    getMenuItems: vi.fn(),
    getCategories: vi.fn(),
    createCategory: vi.fn(),
    updateCategory: vi.fn(),
    deleteCategory: vi.fn(),
    createMenuItem: vi.fn(),
    updateMenuItem: vi.fn(),
    deleteMenuItem: vi.fn(),
  },
}));

import menuService from '../services/menuService';
import ManagerMenu from '../pages/manager/MenuManagement';
import AdminMenu from '../pages/admin/MenuManagement';

beforeEach(() => {
  vi.clearAllMocks();
  menuService.getMenuItems.mockResolvedValue([]);
});
afterEach(cleanup);

describe.each([
  ['manager', ManagerMenu, 'Add Dish'],
  ['admin', AdminMenu, 'Add Menu Item'],
])('%s menu page', (_role, Page, addLabel) => {
  it('can create the very first category and then use it for a dish', async () => {
    menuService.getCategories.mockResolvedValueOnce([]);
    menuService.createCategory.mockResolvedValue({ id: 7, name: 'Drinks' });
    menuService.getCategories.mockResolvedValue([{ id: 7, name: 'Drinks', isActive: true }]);

    render(<Page />);
    await waitFor(() => expect(menuService.getCategories).toHaveBeenCalled());

    // 1. Open the category manager from the page header and add a category.
    fireEvent.click(screen.getByRole('button', { name: /^categories$/i }));
    const dialog = await screen.findByRole('dialog');
    fireEvent.change(within(dialog).getByLabelText('New category name'), { target: { value: 'Drinks' } });
    fireEvent.click(within(dialog).getByRole('button', { name: /add/i }));
    await waitFor(() => expect(menuService.createCategory).toHaveBeenCalledWith({ name: 'Drinks' }));
    await waitFor(() => expect(within(dialog).getByText('Drinks')).toBeTruthy());
    fireEvent.click(within(dialog).getByLabelText(/close/i));

    // 2. The item form now offers it, already selected.
    fireEvent.click(screen.getByRole('button', { name: new RegExp(addLabel, 'i') }));
    await screen.findAllByRole('combobox');
    const selects = screen.getAllByRole('combobox');
    const categorySelect = selects.find((el) => within(el).queryByText('Drinks'));
    expect(categorySelect).toBeTruthy();
    expect(String(categorySelect.value)).toBe('7');
  });

  it('offers "+ New category" inside the item form', async () => {
    menuService.getCategories.mockResolvedValue([{ id: 1, name: 'Mains', isActive: true }]);
    render(<Page />);
    await waitFor(() => expect(menuService.getCategories).toHaveBeenCalled());
    fireEvent.click(screen.getByRole('button', { name: new RegExp(addLabel, 'i') }));
    fireEvent.click(await screen.findByRole('button', { name: /\+ new category/i }));
    expect(await screen.findByRole('dialog', { name: /menu categories/i })).toBeTruthy();
  });

  it('does not offer a hidden category for new dishes', async () => {
    menuService.getCategories.mockResolvedValue([
      { id: 1, name: 'Mains', isActive: true },
      { id: 2, name: 'Seasonal', isActive: false },
    ]);
    render(<Page />);
    await waitFor(() => expect(menuService.getCategories).toHaveBeenCalled());
    fireEvent.click(screen.getByRole('button', { name: new RegExp(addLabel, 'i') }));
    await screen.findByRole('button', { name: /\+ new category/i });
    expect(screen.queryByRole('option', { name: /seasonal/i })).toBeNull();
  });
});
