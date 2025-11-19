
'use client';

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { getFirebaseApp } from '@/firebase';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export async function signUpWithEmailPassword(email: string, password: string, displayName: string) {
  const auth = getAuth(getFirebaseApp());
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    // Ensure displayName is a non-empty string before updating the profile
    if (displayName && displayName.trim()) {
      await updateProfile(userCredential.user, { displayName });
    }
    return userCredential.user;
  } catch (error) {
    console.error('Error signing up', error);
    throw error;
  }
}

export async function signInWithEmailPassword(email: string, password: string) {
  const auth = getAuth(getFirebaseApp());
  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    return result.user;
  } catch (error)
  {
    console.error('Error signing in', error);
    throw error;
  }
}

export async function signOut() {
  const auth = getAuth(getFirebaseApp());
  try {
    await firebaseSignOut(auth);
  } catch (error) {
    console.error('Error signing out', error);
  }
}
