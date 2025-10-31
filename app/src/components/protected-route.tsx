'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  // Evitar mismatch: aguardar montagem no cliente antes de decidir render.
  const [mounted, setMounted] = useState(false);
  const [hasPersistedSession, setHasPersistedSession] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const persisted = !!(
      localStorage.getItem('token') || localStorage.getItem('user')
    );
    setHasPersistedSession(persisted);

    if (!isLoading && !user && !persisted) {
      router.replace('/login');
    }
  }, [mounted, isLoading, user, router]);

  // Durante SSR e primeira renderização no cliente, não renderizar para evitar mismatch
  if (!mounted) {
    return null;
  }

  if (isLoading || (!user && hasPersistedSession)) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return <>{children}</>;
}