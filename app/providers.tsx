'use client';

import { ReactNode } from 'react';
import { ToastProvider } from '@/components/toast/ToastProvider';

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <ToastProvider>
      {children}
    </ToastProvider>
  );
}

export default Providers;