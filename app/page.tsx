'use client';

import { Dashboard } from '@/components/nex/dashboard';
import { AuthGuard } from '@/components/nex/auth-guard';

export default function Home() {
  return (
    <AuthGuard>
      <Dashboard />
    </AuthGuard>
  );
}
