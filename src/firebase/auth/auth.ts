
'use client';

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword as firebaseSignInWithEmailPassword,
  updateProfile,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { getFirebaseApp, firestore } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';

export async function signUpWithEmailPassword(email: string, password: string, displayName: string) {
  const auth = getAuth(getFirebaseApp());
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // This updates the user's profile in Firebase Authentication
    if (displayName && displayName.trim()) {
      await updateProfile(user, { displayName });
    }

    // Now, create the user's profile document in Firestore immediately after signup
    if (firestore) {
      const userRef = doc(firestore, 'users', user.uid);
      const userData = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        createdAt: new Date().toISOString(),
        lastSignInTime: new Date().toISOString(),
      };
      await setDoc(userRef, userData);
    }

    return user;
  } catch (error) {
    console.error('Error signing up', error);
    throw error;
  }
}

export async function signInWithEmailPassword(email: string, password: string) {
  const auth = getAuth(getFirebaseApp());
  try {
    const result = await firebaseSignInWithEmailPassword(auth, email, password);
    // The onAuthStateChanged listener in useUser will handle updating
    // the lastSignInTime in Firestore.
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
