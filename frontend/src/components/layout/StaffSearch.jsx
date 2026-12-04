import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { PORTALS } from './portalConfig';

export default function StaffSearch({ role, placeholder = 'Search anything...' }) {
  const navigate = useNavigate();
  const wrapRef = useRef(null);
  const inputRef = useRef(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  // Every page the person can open, with its section name.
  const pages = useMemo(() => {
    const portal = PORTALS[role];
    if (!portal) return [];
    return portal.sections.flatMap((section) =>
      section.items.map((item) => ({ ...item, section: section.title || 'Main' }))
    );
  }, [role]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return pages
      .filter((p) => p.label.toLowerCase().includes(q) || p.section.toLowerCase().includes(q))
      .slice(0, 8);
  }, [pages, query]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  // Press "/" anywhere to start searching.
  useEffect(() => {
    const onKey = (e) => {
      const tag = (e.target?.tagName || '').toLowerCase();
      if (e.key === '/' && !['input', 'textarea', 'select'].includes(tag) && !e.target?.isContentEditable) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer, true);
    return () => document.removeEventListener('pointerdown', onPointer, true);
  }, [open]);

  const go = (page) => {
    if (!page) return;
    navigate(page.path);
    setQuery('');
    setOpen(false);
    inputRef.current?.blur();
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (results.length ? (i + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      go(results[active]);
    } else if (e.key === 'Escape') {
      setQuery('');
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  const showList = open && query.trim().length > 0;

  return (
    <div ref={wrapRef} className="relative w-full max-w-xl">
      <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        aria-label="Search pages"
        role="combobox"
        aria-expanded={showList}
        aria-controls="staff-search-list"
        aria-autocomplete="list"
        className="w-full pl-10 pr-10 py-2.5 bg-gray-50 dark:bg-[#070D19] border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:border-emerald-500"
      />
      <kbd className="hidden md:block absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 border border-gray-200 dark:border-gray-700 rounded px-1.5 py-0.5">
        /
      </kbd>

      {showList && (
        <ul
          id="staff-search-list"
          role="listbox"
          className="absolute left-0 right-0 mt-2 bg-white dark:bg-[#0B1426] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl overflow-hidden z-50 py-1"
        >
          {results.length === 0 ? (
            <li className="px-4 py-3 text-sm text-gray-500 dark:text-slate-400">No page matches &ldquo;{query.trim()}&rdquo;.</li>
          ) : (
            results.map((page, index) => {
              const Icon = page.icon;
              return (
                <li
                  key={page.path}
                  role="option"
                  aria-selected={index === active}
                  onMouseEnter={() => setActive(index)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    go(page);
                  }}
                  className={`flex items-center gap-3 px-4 py-2.5 cursor-pointer ${
                    index === active ? 'bg-emerald-50 dark:bg-emerald-950/30' : ''
                  }`}
                >
                  <Icon size={16} className="text-gray-400 shrink-0" />
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">{page.label}</span>
                  <span className="ml-auto text-xs text-gray-400">{page.section}</span>
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}