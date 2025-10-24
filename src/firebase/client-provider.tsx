'use client';

import { useMemo } from 'react';
import { FirebaseProvider } from './provider';
import { initializeFirebase } from './client';

export function FirebaseClientProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const firebaseServices = useMemo(() => initializeFirebase(), []);
  return <FirebaseProvider {...firebaseServices}>{children}</FirebaseProvider>;
}
