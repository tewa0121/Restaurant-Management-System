import React from 'react';

/**
 * Catches render errors, most importantly a failed page download after a new deployment
 * (the old chunk file no longer exists), and offers a reload instead of a blank screen.
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error('UI error:', error, info?.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;

    const isChunkError = /Failed to fetch dynamically imported module|Importing a module script failed|Loading chunk/i.test(
      String(this.state.error?.message || '')
    );

    return (
      <div role="alert" className="min-h-[50vh] flex flex-col items-center justify-center gap-3 p-6 text-center">
        <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">
          {isChunkError ? 'A new version is available' : 'Something went wrong'}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
          {isChunkError
            ? 'Please reload the page to continue.'
            : 'The page could not be displayed. Reloading usually fixes this.'}
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold cursor-pointer"
        >
          Reload page
        </button>
      </div>
    );
  }
}
