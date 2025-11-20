'use client';

import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore, enableIndexedDbPersistence } from 'firebase/firestore';
import { firebaseConfig } from './config';

// Initialize Firebase
let firebaseApp: FirebaseApp;
let auth: Auth;
let firestore: Firestore;
let persistenceEnabled = false;

if (firebaseConfig && Object.keys(firebaseConfig).length > 0) {
  if (!getApps().length) {
    firebaseApp = initializeApp(firebaseConfig);
  } else {
    firebaseApp = getApp();
  }
  auth = getAuth(firebaseApp);
  firestore = getFirestore(firebaseApp);

  if (typeof window !== 'undefined' && !persistenceEnabled) {
    enableIndexedDbPersistence(firestore)
      .then(() => {
        persistenceEnabled = true;
        console.log('Firestore offline persistence enabled');
      })
      .catch((err) => {
        if (err.code == 'failed-precondition') {
          // Multiple tabs open, persistence can only be enabled in one.
          // This is a normal scenario.
          persistenceEnabled = true; // Assume it's enabled in another tab
        } else if (err.code == 'unimplemented') {
          // The current browser does not support all of the
          // features required to enable persistence
          console.warn("Firestore offline persistence is not supported in this browser.");
        } else {
            console.warn("Firestore offline persistence failed to enable:", err);
        }
      });
  }

} else {
    // This is a dummy initialization for environments where firebaseConfig is not yet available.
    // It allows components to load without crashing.
    if (!getApps().length) {
        firebaseApp = initializeApp({
            apiKey: "dummy",
            authDomain: "dummy.firebaseapp.com",
            projectId: "dummy",
            storageBucket: "dummy.appspot.com",
            messagingSenderId: "dummy",
            appId: "dummy"
        });
    } else {
        firebaseApp = getApp();
    }
    auth = getAuth(firebaseApp);
    firestore = getFirestore(firebaseApp);
}

export const getFirebaseApp = () => firebaseApp;
export { auth, firestore, firebaseApp };

export { FirebaseProvider, useFirebase, useFirebaseApp, useAuth, useFirestore } from './provider';
export { FirebaseClientProvider } from './client-provider';
export { useUser } from './auth/use-user';
