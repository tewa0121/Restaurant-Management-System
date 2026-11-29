import React from 'react';
import { Loader2 } from 'lucide-react';

/** Fallback shown while a lazily loaded page is downloading. */
export default function PageLoader({ fullScreen = false }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center justify-center ${fullScreen ? 'min-h-screen' : 'min-h-[40vh]'} text-emerald-600`}
    >
      <Loader2 className="w-7 h-7 animate-spin" aria-hidden="true" />
      <span className="sr-only">Loading...</span>
    </div>
  );
}
