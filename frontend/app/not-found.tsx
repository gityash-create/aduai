import Link from 'next/link';
import { BookOpen, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50">
      <div className="text-center px-6">
        <div className="flex justify-center mb-6">
          <BookOpen className="w-16 h-16 text-indigo-300" />
        </div>
        <h1 className="text-8xl font-bold text-indigo-200 mb-4">404</h1>
        <h2 className="text-2xl font-bold text-gray-700 mb-2">Page not found</h2>
        <p className="text-gray-500 mb-8 max-w-md mx-auto">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 bg-indigo-600 text-white font-semibold px-6 py-3 rounded-lg hover:bg-indigo-700 transition"
        >
          <Home className="w-4 h-4" /> Back to Dashboard
        </Link>
      </div>
    </main>
  );
}
