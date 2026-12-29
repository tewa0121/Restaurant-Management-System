import { useState } from 'react';
import { Plus, Pencil, Trash2, Check, X, Eye, EyeOff } from 'lucide-react';
import Modal from '../common/Modal';
import menuService from '../../services/menuService';

// Lets an admin or manager add, rename, hide/show and delete menu categories.
// `onChanged(created)` must reload the category list; `created` is the new category when one was added.
export default function CategoryManager({ isOpen, onClose, categories = [], onChanged }) {
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [confirmId, setConfirmId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = async (action) => {
    setBusy(true);
    setError('');
    try {
      const created = await action();
      await onChanged(created);
      return true;
    } catch (err) {
      setError(err?.message || 'Something went wrong. Please try again.');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleAdd = async (event) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('Category name must be at least 2 characters.');
      return;
    }
    const ok = await run(() => menuService.createCategory({ name: trimmed }));
    if (ok) setName('');
  };

  const handleRename = async (category) => {
    const trimmed = editName.trim();
    if (trimmed.length < 2) {
      setError('Category name must be at least 2 characters.');
      return;
    }
    if (trimmed === category.name) {
      setEditingId(null);
      return;
    }
    const ok = await run(() => menuService.updateCategory(category.id, { name: trimmed }));
    if (ok) setEditingId(null);
  };

  const handleToggle = (category) =>
    run(() => menuService.updateCategory(category.id, { isActive: category.isActive === false }));

  const handleDelete = async (category) => {
    const ok = await run(() => menuService.deleteCategory(category.id));
    if (ok) setConfirmId(null);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Menu categories" maxWidth="max-w-md">
      <form onSubmit={handleAdd} className="flex gap-2" aria-label="Add category">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New category, e.g. Drinks"
          maxLength={50}
          aria-label="New category name"
          className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-emerald-500"
        />
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold disabled:opacity-50 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" /> Add
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-3 px-3 py-2 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold">
          {error}
        </p>
      )}

      {categories.length === 0 ? (
        <p className="mt-4 text-sm text-gray-500 text-center py-6">No categories yet. Add your first one above.</p>
      ) : (
        <ul className="mt-4 divide-y divide-gray-100 border border-gray-100 rounded-xl max-h-72 overflow-y-auto">
          {categories.map((category) => {
            const hidden = category.isActive === false;
            return (
              <li key={category.id} className="flex items-center gap-2 px-3 py-2.5">
                {editingId === category.id ? (
                  <>
                    <input
                      autoFocus
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleRename(category);
                        if (e.key === 'Escape') setEditingId(null);
                      }}
                      maxLength={50}
                      aria-label={`Rename ${category.name}`}
                      className="flex-1 px-2 py-1 border border-gray-200 rounded-lg text-sm outline-none focus:border-emerald-500"
                    />
                    <button type="button" onClick={() => handleRename(category)} disabled={busy} aria-label="Save name" className="p-1.5 text-emerald-600 cursor-pointer">
                      <Check className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={() => setEditingId(null)} aria-label="Cancel rename" className="p-1.5 text-gray-400 cursor-pointer">
                      <X className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <>
                    <span className={`flex-1 text-sm font-semibold ${hidden ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                      {category.name}
                      {hidden && <span className="ml-2 text-[10px] uppercase font-bold text-gray-400 no-underline">Hidden</span>}
                    </span>
                    {confirmId === category.id ? (
                      <>
                        <span className="text-xs font-semibold text-rose-600">Delete?</span>
                        <button type="button" onClick={() => handleDelete(category)} disabled={busy} className="px-2 py-1 bg-rose-600 text-white rounded-lg text-xs font-bold cursor-pointer">
                          Yes
                        </button>
                        <button type="button" onClick={() => setConfirmId(null)} className="px-2 py-1 border border-gray-200 rounded-lg text-xs font-bold cursor-pointer">
                          No
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => handleToggle(category)}
                          disabled={busy}
                          aria-label={hidden ? `Show ${category.name} on the menu` : `Hide ${category.name} from the menu`}
                          title={hidden ? 'Show on menu' : 'Hide from menu'}
                          className="p-1.5 text-gray-500 hover:text-gray-800 cursor-pointer"
                        >
                          {hidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(category.id);
                            setEditName(category.name);
                            setError('');
                          }}
                          aria-label={`Rename ${category.name}`}
                          className="p-1.5 text-gray-500 hover:text-gray-800 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmId(category.id);
                            setError('');
                          }}
                          aria-label={`Delete ${category.name}`}
                          className="p-1.5 text-gray-500 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-3 text-[11px] text-gray-400">A category that still has menu items cannot be deleted. Hide it instead, or move its items first.</p>
    </Modal>
  );
}
