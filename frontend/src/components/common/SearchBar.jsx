import React from 'react';
import { Search, X } from 'lucide-react';

/**
 * Controlled search box. onChange receives the text (not the event).
 * <SearchBar value={q} onChange={setQ} placeholder="Search menu..." />
 */
export default function SearchBar({
  value = '',
  onChange,
  onClear,
  placeholder = 'Search...',
  className = '',
  inputClassName = '',
  disabled = false,
  ...props
}) {
  const emit = (next) => {
    if (typeof onChange === 'function') onChange(next);
  };

  const clear = () => {
    if (typeof onClear === 'function') onClear();
    else emit('');
  };

  return (
    <div className={`relative w-full ${className}`}>
      <Search aria-hidden="true" className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
      <input
        type="text"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        value={value}
        disabled={disabled}
        onChange={(e) => emit(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && value) {
            e.preventDefault();
            clear();
          }
        }}
        placeholder={placeholder}
        aria-label={placeholder}
        className={`w-full pl-10 pr-9 py-2 bg-gray-50 dark:bg-[#0b1d3a] rounded-xl text-xs font-medium text-gray-800 dark:text-white placeholder-gray-400 border border-gray-200 dark:border-gray-700 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all disabled:opacity-60 ${inputClassName}`}
        {...props}
      />
      {value && !disabled && (
        <button
          type="button"
          onClick={clear}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
