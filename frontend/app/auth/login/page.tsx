'use client';
import { signIn, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { BookOpen } from 'lucide-react';

export default function LoginPage() {
  const { data: session } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session) router.push('/dashboard');
  }, [session, router]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50">
      <div className="bg-white rounded-2xl shadow-lg p-10 w-full max-w-md text-center">
        <div className="flex justify-center mb-4">
          <BookOpen className="w-12 h-12 text-indigo-600" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Welcome, Educator</h1>
        <p className="text-gray-500 mb-8 text-sm">
          Sign in to start generating AI-powered content for your classroom.
        </p>
        <button
          onClick={() => signIn('google', { callbackUrl: '/dashboard' })}
          className="w-full flex items-center justify-center gap-3 border border-gray-200 rounded-lg py-3 px-6 hover:bg-gray-50 transition font-medium"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
          Continue with Google
        </button>
        <p className="text-xs text-gray-400 mt-6">
          Only teacher accounts. No student PII is collected.
        </p>
      </div>
    </main>
  );
}
