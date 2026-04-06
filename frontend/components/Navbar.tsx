'use client';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { BookOpen, FolderOpen } from 'lucide-react';

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="bg-white border-b sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2 font-bold text-indigo-700 text-lg">
          <BookOpen className="w-6 h-6" />
          EduAI
        </Link>

        <div className="flex items-center gap-6 text-sm font-medium text-gray-600">
          <Link href="/generate/diagram" className="hover:text-indigo-600 transition">Diagram</Link>
          <Link href="/generate/infographic" className="hover:text-indigo-600 transition">Infographic</Link>
          <Link href="/generate/video" className="hover:text-indigo-600 transition">Video</Link>
          <Link href="/library" className="hover:text-indigo-600 transition">Library</Link>
          <Link href="/analytics" className="hover:text-indigo-600 transition">Analytics</Link>
          <Link href="/my-content" className="hover:text-indigo-600 transition flex items-center gap-1">
            <FolderOpen className="w-4 h-4" /> My Content
          </Link>
        </div>

        <div className="flex items-center gap-3">
          {session?.user?.image && (
            <img src={session.user.image} alt="avatar" className="w-8 h-8 rounded-full" />
          )}
          <button
            onClick={() => signOut({ callbackUrl: '/' })}
            className="text-sm text-gray-500 hover:text-red-500 transition"
          >
            Sign out
          </button>
        </div>
      </div>
    </nav>
  );
}
