
'use client';

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword as firebaseSignInWithEmailPassword,
  updateProfile,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { getFirebaseApp } from '@/firebase';
import { doc, setDoc, getFirestore } from 'firebase/firestore';

export async function signUpWithEmailPassword(email: string, password: string, displayName: string) {
  const auth = getAuth(getFirebaseApp());
  const firestore = getFirestore(getFirebaseApp());
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // This updates the user's profile in Firebase Authentication
    if (displayName && displayName.trim()) {
      await updateProfile(user, { displayName });
    }

    // Now, create the user's profile document in Firestore immediately after signup
    const userRef = doc(firestore, 'users', user.uid);
    const userData = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      createdAt: new Date().toISOString(),
      lastSignInTime: new Date().toISOString(),
    };
    // Use setDoc to create the document. This is a critical step.
    await setDoc(userRef, userData);

    return user;
  } catch (error) {
    console.error('Error signing up and creating profile:', error);
    throw error;
  }
}

export async function signInWithEmailPassword(email: string, password: string) {
  const auth = getAuth(getFirebaseApp());
  const firestore = getFirestore(getFirebaseApp());
  try {
    const result = await firebaseSignInWithEmailPassword(auth, email, password);
    const user = result.user;

    // Update last sign-in time on successful sign-in
    const userRef = doc(firestore, 'users', user.uid);
    await setDoc(userRef, { lastSignInTime: new Date().toISOString() }, { merge: true });
    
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
