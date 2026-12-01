import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Search, Plus, Trash2, Save, Loader2, AlertCircle, Info, ArrowLeft } from 'lucide-react';
import menuService from '../../services/menuService';
import inventoryService from '../../services/inventoryService';
import useCurrency from '../../hooks/useCurrency';
import { useNotification } from '../../hooks/useNotification';
import { categoryOf } from '../../utils/menuImages';

const inputClass =
  'w-full px-3 py-2.5 bg-gray-50 dark:bg-[#070D19] border border-gray-200 dark:border-gray-700 rounded-xl text-sm outline-none focus:border-emerald-500';

// A short text used to find out whether the recipe was changed since it was loaded.
const snapshotOf = (lines) =>
  JSON.stringify(lines.map((line) => [Number(line.ingredientId) || 0, Number(line.quantity) || 0]));

const linesFromRecipe = (recipe) =>
  (Array.isArray(recipe) ? recipe : []).map((row) => ({
    ingredientId: row.ingredientId ?? row.ingredient_id,
    quantity: String(row.quantityRequired ?? row.quantity_required ?? ''),
  }));

export default function Recipes() {
  const { formatMoney } = useCurrency();
  const { showNotification } = useNotification();

  const mounted = useRef(true);
  const latestId = useRef(null);

  const [dishes, setDishes] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const [selected, setSelected] = useState(null);
  const [lines, setLines] = useState([]);
  const [savedSnapshot, setSavedSnapshot] = useState('[]');
  const [recipeLoading, setRecipeLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [pendingDish, setPendingDish] = useState(null); // asked to switch while there are unsaved changes
  const [recipeCounts, setRecipeCounts] = useState({}); // dishId -> number of ingredients (known after opening)

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function loadData() {
      setLoading(true);
      setError('');
      try {
        const [menuList, ingredientList] = await Promise.all([
          menuService.getMenuItems({ limit: 200 }),
          inventoryService.getInventory({ limit: 200 }),
        ]);
        if (!active) return;
        setDishes(Array.isArray(menuList) ? menuList : []);
        setIngredients(Array.isArray(ingredientList) ? ingredientList : []);
      } catch (err) {
        if (active) setError(err.message || 'Could not load the menu and ingredients.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadData();
    return () => {
      active = false;
    };
  }, []);

  const ingredientById = useMemo(() => {
    const map = new Map();
    ingredients.forEach((ing) => map.set(Number(ing.id), ing));
    return map;
  }, [ingredients]);

  const visibleDishes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return dishes.filter(
      (dish) =>
        !q ||
        String(dish.name || '').toLowerCase().includes(q) ||
        categoryOf(dish).toLowerCase().includes(q)
    );
  }, [dishes, search]);

  const dirty = selected ? snapshotOf(lines) !== savedSnapshot : false;

  // ---------- opening a dish ----------
  const loadRecipe = useCallback(async (dish) => {
    latestId.current = dish.id;
    setRecipeLoading(true);
    setFormError('');
    try {
      const recipe = await inventoryService.getItemRecipe(dish.id);
      if (!mounted.current || latestId.current !== dish.id) return;
      const next = linesFromRecipe(recipe);
      setLines(next);
      setSavedSnapshot(snapshotOf(next));
      setRecipeCounts((prev) => ({ ...prev, [dish.id]: next.length }));
    } catch (err) {
      if (mounted.current && latestId.current === dish.id) {
        setLines([]);
        setSavedSnapshot('[]');
        setFormError(err.message || 'Could not load the recipe.');
      }
    } finally {
      if (mounted.current && latestId.current === dish.id) setRecipeLoading(false);
    }
  }, []);

  const openDish = (dish) => {
    setPendingDish(null);
    setSelected(dish);
    loadRecipe(dish);
  };

  const requestOpen = (dish) => {
    if (selected && selected.id === dish.id) return;
    if (dirty) {
      setPendingDish(dish);
      return;
    }
    openDish(dish);
  };

  // ---------- editing lines ----------
  const usedIds = new Set(lines.map((line) => Number(line.ingredientId)).filter(Boolean));

  const addLine = () => {
    setLines((prev) => [...prev, { ingredientId: '', quantity: '' }]);
    setFormError('');
  };

  const updateLine = (index, field, value) => {
    setLines((prev) => prev.map((line, i) => (i === index ? { ...line, [field]: value } : line)));
  };

  const removeLine = (index) => {
    setLines((prev) => prev.filter((_, i) => i !== index));
  };

  const validate = () => {
    const seen = new Set();
    for (const line of lines) {
      if (!line.ingredientId) return 'Choose an ingredient for every row (or remove the empty row).';
      const qty = Number(line.quantity);
      if (!Number.isFinite(qty) || qty < 0.01) return 'Each quantity must be at least 0.01.';
      if (seen.has(Number(line.ingredientId))) return 'An ingredient can only appear once in a recipe.';
      seen.add(Number(line.ingredientId));
    }
    return '';
  };

  const handleSave = async () => {
    if (!selected || saving) return;
    const problem = validate();
    if (problem) {
      setFormError(problem);
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      const saved = await inventoryService.setItemRecipe(selected.id, {
        ingredients: lines.map((line) => ({
          ingredientId: Number(line.ingredientId),
          quantityRequired: Number(line.quantity),
        })),
      });
      const next = linesFromRecipe(saved);
      setLines(next);
      setSavedSnapshot(snapshotOf(next));
      setRecipeCounts((prev) => ({ ...prev, [selected.id]: next.length }));
      showNotification(
        next.length > 0
          ? `Recipe saved for ${selected.name}. Stock now decreases when this dish is ordered.`
          : `Recipe cleared for ${selected.name}.`,
        'success'
      );
    } catch (err) {
      setFormError(err.message || 'Could not save the recipe.');
    } finally {
      if (mounted.current) setSaving(false);
    }
  };

  // ---------- cost of one portion ----------
  const foodCost = lines.reduce((sum, line) => {
    const ing = ingredientById.get(Number(line.ingredientId));
    const qty = Number(line.quantity);
    if (!ing || !Number.isFinite(qty)) return sum;
    return sum + qty * (Number(ing.costPerUnit ?? ing.cost_per_unit) || 0);
  }, 0);
  const price = Number(selected?.price) || 0;
  const foodCostPct = price > 0 ? (foodCost / price) * 100 : null;

  return (
    <div className="max-w-6xl mx-auto space-y-5 pb-8 text-gray-900 dark:text-slate-100">
      <div>
        <h1 className="text-xl font-black flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-emerald-600" /> Recipes
        </h1>
        <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
          List the ingredients each dish uses, so your stock goes down automatically when it is ordered.
        </p>
      </div>

      <div className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 text-blue-800 dark:text-blue-200 rounded-xl text-sm">
        <Info size={16} className="shrink-0 mt-0.5" />
        <span>Dishes without a recipe do not reduce your ingredient stock, and you will not get low-stock alerts for them.</span>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-semibold">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <span className="break-words">{error}</span>
        </div>
      )}

      {loading ? (
        <div className="bg-white dark:bg-[#0B1426] rounded-2xl p-10 text-center border border-gray-100 dark:border-gray-800 text-sm text-gray-400">
          Loading dishes and ingredients...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          {/* ---------- dish list ---------- */}
          <div className={`lg:col-span-2 space-y-3 ${selected ? 'hidden lg:block' : ''}`}>
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search dishes..."
                aria-label="Search dishes"
                className={`${inputClass} pl-9`}
              />
            </div>

            <div className="bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-2xl divide-y divide-gray-100 dark:divide-gray-800 max-h-[65vh] overflow-y-auto">
              {visibleDishes.length === 0 ? (
                <p className="p-6 text-sm text-center text-gray-400">No dishes found.</p>
              ) : (
                visibleDishes.map((dish) => {
                  const count = recipeCounts[dish.id];
                  const isSelected = selected?.id === dish.id;
                  return (
                    <button
                      key={dish.id}
                      type="button"
                      onClick={() => requestOpen(dish)}
                      aria-current={isSelected ? 'true' : undefined}
                      className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-50 dark:bg-emerald-950/30'
                          : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-sm break-words">{dish.name}</p>
                        <p className="text-xs text-gray-500 dark:text-slate-400">
                          {categoryOf(dish) || 'Menu'} · {formatMoney(dish.price)}
                        </p>
                      </div>
                      {count !== undefined && (
                        <span
                          className={`shrink-0 text-xs font-bold px-2.5 py-1 rounded-full border ${
                            count > 0
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          {count > 0 ? `${count} ingredient${count > 1 ? 's' : ''}` : 'No recipe'}
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* ---------- editor ---------- */}
          <div className={`lg:col-span-3 ${selected ? '' : 'hidden lg:block'}`}>
            {!selected ? (
              <div className="bg-white dark:bg-[#0B1426] border border-dashed border-gray-200 dark:border-gray-700 rounded-2xl p-10 text-center text-sm text-gray-500 dark:text-slate-400">
                Choose a dish on the left to see and edit its recipe.
              </div>
            ) : (
              <div className="bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-2xl p-5 space-y-4">
                <button
                  type="button"
                  onClick={() => (dirty ? setPendingDish({ id: null }) : setSelected(null))}
                  className="lg:hidden inline-flex items-center gap-1 text-sm font-bold text-gray-500 cursor-pointer"
                >
                  <ArrowLeft size={14} /> All dishes
                </button>

                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="min-w-0">
                    <h2 className="text-lg font-black break-words">{selected.name}</h2>
                    <p className="text-sm text-gray-500 dark:text-slate-400">
                      Price {formatMoney(selected.price)} · ingredients for ONE portion
                    </p>
                  </div>
                  {lines.length > 0 && foodCost > 0 && (
                    <div className="text-right text-sm">
                      <p className="font-bold">Food cost {formatMoney(foodCost)}</p>
                      {foodCostPct !== null && (
                        <p className={foodCostPct > 40 ? 'text-amber-600 font-semibold' : 'text-gray-500 dark:text-slate-400'}>
                          {foodCostPct.toFixed(0)}% of the price
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {pendingDish && (
                  <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl text-sm space-y-2">
                    <p className="font-semibold">You have unsaved changes. Leave without saving?</p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => (pendingDish.id === null ? (setPendingDish(null), setSelected(null)) : openDish(pendingDish))}
                        className="px-3.5 py-2 rounded-xl text-sm font-bold bg-amber-600 hover:bg-amber-700 text-white cursor-pointer"
                      >
                        Discard changes
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDish(null)}
                        className="px-3.5 py-2 rounded-xl text-sm font-bold border border-amber-300 hover:bg-amber-100 cursor-pointer"
                      >
                        Keep editing
                      </button>
                    </div>
                  </div>
                )}

                {formError && (
                  <div role="alert" className="flex items-start gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-semibold">
                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                    <span className="break-words">{formError}</span>
                  </div>
                )}

                {recipeLoading ? (
                  <p className="text-sm text-gray-400 py-6 text-center">Loading the recipe...</p>
                ) : ingredients.length === 0 ? (
                  <p className="text-sm text-gray-500 dark:text-slate-400 py-6 text-center">
                    There are no ingredients yet. Add them in Inventory Management first.
                  </p>
                ) : (
                  <>
                    {lines.length === 0 ? (
                      <p className="text-sm text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4">
                        This dish has no recipe yet. Its ingredients are not taken from your stock.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {lines.map((line, index) => {
                          const ing = ingredientById.get(Number(line.ingredientId));
                          return (
                            <div key={index} className="grid grid-cols-12 gap-2 items-end">
                              <div className="col-span-7 sm:col-span-7">
                                <label htmlFor={`recipe-ing-${index}`} className="block text-xs font-bold mb-1 text-gray-500 dark:text-slate-400">
                                  Ingredient
                                </label>
                                <select
                                  id={`recipe-ing-${index}`}
                                  value={line.ingredientId}
                                  onChange={(e) => updateLine(index, 'ingredientId', e.target.value)}
                                  className={inputClass}
                                >
                                  <option value="">Select ingredient</option>
                                  {ingredients
                                    .filter((i) => !usedIds.has(Number(i.id)) || Number(i.id) === Number(line.ingredientId))
                                    .map((i) => (
                                      <option key={i.id} value={i.id}>
                                        {i.name} ({i.unit})
                                      </option>
                                    ))}
                                </select>
                              </div>
                              <div className="col-span-4 sm:col-span-4">
                                <label htmlFor={`recipe-qty-${index}`} className="block text-xs font-bold mb-1 text-gray-500 dark:text-slate-400">
                                  Quantity{ing ? ` (${ing.unit})` : ''}
                                </label>
                                <input
                                  id={`recipe-qty-${index}`}
                                  type="number"
                                  inputMode="decimal"
                                  min="0.01"
                                  step="0.01"
                                  value={line.quantity}
                                  onChange={(e) => updateLine(index, 'quantity', e.target.value)}
                                  className={inputClass}
                                />
                              </div>
                              <div className="col-span-1">
                                <button
                                  type="button"
                                  onClick={() => removeLine(index)}
                                  aria-label="Remove this ingredient"
                                  className="w-full p-2.5 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                                >
                                  <Trash2 size={16} className="mx-auto" />
                                </button>
                              </div>
                              {ing && (
                                <p className="col-span-12 -mt-1 text-xs text-gray-400">
                                  In stock: {Number(ing.currentStock ?? ing.current_stock)} {ing.unit}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <button
                        type="button"
                        onClick={addLine}
                        disabled={lines.length >= 100 || usedIds.size >= ingredients.length}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <Plus size={14} /> Add ingredient
                      </button>

                      <div className="flex items-center gap-3">
                        {dirty && <span className="text-xs font-semibold text-amber-600">Unsaved changes</span>}
                        <button
                          type="button"
                          onClick={handleSave}
                          disabled={saving || !dirty}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                        >
                          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                          {saving ? 'Saving...' : 'Save recipe'}
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}