
'use client';

import {useEffect, useState} from 'react';
import {onAuthStateChanged, type User} from 'firebase/auth';
import {useAuth, useFirestore} from '@/firebase';
import {doc, getDoc} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';


export function useUser() {
  const auth = useAuth();
  const firestore = useFirestore();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFirestoreLoading, setFirestoreLoading] = useState(true);

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setIsLoading(true);
      setFirestoreLoading(true);
      if (user) {
        setUser(user);
        // The user profile is now created at sign-up. We just need to check for existence here if needed,
        // but for app logic, the auth object is often sufficient.
        // We can still try to get the doc to ensure everything is in sync.
        if (firestore) {
          const userRef = doc(firestore, 'users', user.uid);
          getDoc(userRef).catch((error: any) => {
             // If the client is offline, we can't get the document.
             // This is okay, we can just continue. The user object from auth is sufficient.
            if (error.code === 'permission-denied') {
                const permissionError = new FirestorePermissionError({
                  path: userRef.path,
                  operation: 'get',
                });
                errorEmitter.emit('permission-error', permissionError);
            } else if (error.code !== 'unavailable') {
               // We re-throw errors that are not "offline" or "permission-denied"
               // This shouldn't happen for a simple getDoc, but it's good practice.
               console.error("An unexpected error occurred while fetching user profile:", error);
            }
          });
        }
      } else {
        setUser(null);
      }
      setIsLoading(false);
      setFirestoreLoading(false);
    });

    return () => unsubscribe();
  }, [auth, firestore]);

  return {
    user,
    isLoading: isLoading || (user && isFirestoreLoading),
  };
}
