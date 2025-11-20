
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
            const userSnap = await getDoc(userRef);
            if (!userSnap.exists()) {
              // Create user profile if it doesn't exist
              const userData = {
                uid: user.uid,
                email: user.email,
                displayName: user.displayName,
                photoURL: user.photoURL,
                createdAt: new Date().toISOString(),
              };
              setDoc(userRef, userData, { merge: true }).catch(error => {
                const permissionError = new FirestorePermissionError({
                  path: userRef.path,
                  operation: 'create',
                  requestResourceData: userData,
                });
                errorEmitter.emit('permission-error', permissionError);
              });
            }
          } catch (error: any) {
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
               throw error;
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
