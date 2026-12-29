import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

/**
 * <Modal isOpen={open} onClose={() => setOpen(false)} title="Edit item" footer={<Button>Save</Button>}>
 *   ...content...
 * </Modal>
 *
 * - Rendered in a portal (document.body) so a transformed parent can never clip it.
 * - Esc and backdrop click close it (turn off with closeOnEscape / closeOnBackdrop).
 * - Locks page scroll while open and returns focus to the previous element on close.
 */
export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  footer,
  maxWidth = 'max-w-lg',
  closeOnBackdrop = true,
  closeOnEscape = true,
  showCloseButton = true,
  className = '',
}) {
  const titleId = useId();
  const panelRef = useRef(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  const requestClose = () => {
    if (typeof onCloseRef.current === 'function') onCloseRef.current();
  };

  useEffect(() => {
    if (!isOpen) return undefined;

    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && closeOnEscape) {
        e.stopPropagation();
        if (typeof onCloseRef.current === 'function') onCloseRef.current();
      }
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused && typeof previouslyFocused.focus === 'function') previouslyFocused.focus();
    };
  }, [isOpen, closeOnEscape]);

  if (!isOpen || typeof document === 'undefined') return null;

  const hasHeader = Boolean(title) || showCloseButton;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onMouseDown={(e) => {
        // only a click that STARTS on the backdrop closes it (not a text-selection drag ending there)
        if (closeOnBackdrop && e.target === e.currentTarget) requestClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        tabIndex={-1}
        className={`w-full ${maxWidth} max-h-[90vh] flex flex-col bg-white dark:bg-[#122448] rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden outline-none ${className}`}
      >
        {hasHeader && (
          <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-gray-100 dark:border-gray-800 shrink-0">
            <h3 id={titleId} className="text-sm font-extrabold text-gray-900 dark:text-white">
              {title}
            </h3>
            {showCloseButton && (
              <button
                type="button"
                onClick={requestClose}
                aria-label="Close"
                className="p-1.5 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        <div className="p-6 overflow-y-auto flex-1 text-xs text-gray-800 dark:text-gray-100">{children}</div>

        {footer && (
          <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 dark:bg-[#0b1d3a]/60 border-t border-gray-100 dark:border-gray-800 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
