
'use client';

import {useEffect, useState} from 'react';
import {onAuthStateChanged, type User} from 'firebase/auth';
import {useAuth, useFirestore} from '@/firebase';
import {doc, getDoc, setDoc, serverTimestamp} from 'firebase/firestore';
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
        
        if (firestore) {
          const userRef = doc(firestore, 'users', user.uid);
          
          try {
            const userDoc = await getDoc(userRef);
            const userData = {
                uid: user.uid,
                email: user.email,
                displayName: user.displayName,
                photoURL: user.photoURL,
                lastSignInTime: new Date().toISOString(),
            };

            if (!userDoc.exists()) {
                // If user document doesn't exist, create it.
                await setDoc(userRef, {
                    ...userData,
                    createdAt: new Date().toISOString(),
                });
            } else {
                // If it exists, update it (e.g., lastSignInTime)
                await setDoc(userRef, userData, { merge: true });
            }

          } catch (error: any) {
             if (error.code === 'permission-denied') {
                const permissionError = new FirestorePermissionError({
                  path: userRef.path,
                  operation: 'get',
                });
                errorEmitter.emit('permission-error', permissionError);
            } else if (error.code !== 'unavailable') {
               console.error("An unexpected error occurred while managing user profile:", error);
            }
          }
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
