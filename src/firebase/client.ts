// IMPORTANT: DO NOT MODIFY

'use client';

import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { firebaseConfig } from '@/firebase/config';

// This module is guaranteed to be run on the client only.

type FirebaseClientServices = {
  app: FirebaseApp;
  auth: Auth;
  firestore: Firestore;
};

// Initialize Firebase on the client side and export the services.
// This is a singleton pattern to ensure we only initialize once.
let firebaseClientServices: FirebaseClientServices | null = null;

function getFirebaseClientServices(): FirebaseClientServices {
  if (firebaseClientServices) {
    return firebaseClientServices;
  }

  if (getApps().length) {
    const app = getApp();
    firebaseClientServices = {
      app,
      auth: getAuth(app),
      firestore: getFirestore(app),
    };
    return firebaseClientServices;
  }

  const app = initializeApp(firebaseConfig);
  firebaseClientServices = {
    app,
    auth: getAuth(app),
    firestore: getFirestore(app),
  };
  return firebaseClientServices;
}

// Export the initialized services
export const {
  app: firebaseApp,
  auth,
  firestore,
} = getFirebaseClientServices();
