'use client';
import { useEffect } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-red-50">
      <div className="text-center px-6">
        <div className="flex justify-center mb-6">
          <AlertTriangle className="w-16 h-16 text-red-400" />
        </div>
        <h2 className="text-2xl font-bold text-gray-700 mb-2">Something went wrong</h2>
        <p className="text-gray-500 mb-8 max-w-md mx-auto text-sm">
          {error.message || 'An unexpected error occurred. Please try again.'}
        </p>
        <button
          onClick={reset}
          className="inline-flex items-center gap-2 bg-red-600 text-white font-semibold px-6 py-3 rounded-lg hover:bg-red-700 transition"
        >
          <RotateCcw className="w-4 h-4" /> Try Again
        </button>
      </div>
    </main>
  );
}
