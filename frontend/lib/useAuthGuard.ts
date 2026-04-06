import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export function useAuthGuard(adminOnly = false) {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
    }
    if (adminOnly && status === 'authenticated' && (session as any)?.role !== 'admin') {
      router.push('/dashboard');
    }
  }, [status, session, router, adminOnly]);

  return { session, status, loading: status === 'loading' };
}
