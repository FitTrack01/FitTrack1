
'use client';

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { getFirebaseApp, firestore } from '@/firebase';
import { doc, setDoc, updateDoc } from 'firebase/firestore';

export async function signUpWithEmailPassword(email: string, password: string, displayName: string) {
  const auth = getAuth(getFirebaseApp());
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Ensure displayName is a non-empty string before updating the profile
    if (displayName && displayName.trim()) {
      await updateProfile(user, { displayName });
    }

    // Create user profile document in Firestore
    const userRef = doc(firestore, 'users', user.uid);
    const userData = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      createdAt: new Date().toISOString(),
    };
    // Use setDoc to create the user profile document.
    // This operation will be allowed by the security rules because the user is now authenticated.
    await setDoc(userRef, userData);

    return user;
  } catch (error) {
    console.error('Error signing up', error);
    throw error;
  }
}

export async function signInWithEmailPassword(email: string, password: string) {
  const auth = getAuth(getFirebaseApp());
  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    const user = result.user;

    // Update the last sign-in time in Firestore
    const userRef = doc(firestore, 'users', user.uid);
    await updateDoc(userRef, {
      lastSignInTime: new Date().toISOString(),
    });

    return user;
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
