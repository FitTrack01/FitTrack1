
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

  useEffect(() => {
    if (!auth || !firestore) {
      setIsLoading(false);
      return;
    };

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setIsLoading(true);
      if (user) {
        const userRef = doc(firestore, 'users', user.uid);
        try {
          // Check if the user document exists.
          const userDoc = await getDoc(userRef);
          
          if (!userDoc.exists()) {
            // This case handles users who were created in Auth but their Firestore doc creation failed.
            // It's a safety net. The primary creation logic is now in `signUpWithEmailPassword`.
            const userData = {
              uid: user.uid,
              email: user.email,
              displayName: user.displayName,
              photoURL: user.photoURL,
              createdAt: user.metadata.creationTime || new Date().toISOString(),
              lastSignInTime: user.metadata.lastSignInTime || new Date().toISOString(),
            };
            await setDoc(userRef, userData, { merge: true });
          }
          // The user exists in Auth, now set the local state.
          setUser(user);
        } catch (error: any) {
          console.error("Error verifying user profile in Firestore:", error);
          if (error.code === 'permission-denied') {
            const permissionError = new FirestorePermissionError({
              path: userRef.path,
              operation: 'get',
            });
            errorEmitter.emit('permission-error', permissionError);
          }
           // Log out the user if their profile is inaccessible
           setUser(null);
        }
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [auth, firestore]);

  return {
    user,
    isLoading,
  };
}
