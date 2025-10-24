'use client';

// This condition ensures that the client-side Firebase services are only imported
// and initialized in a browser environment. This prevents server-side code from
// attempting to access browser-only APIs or environment variables.
if (typeof window === 'undefined') {
  // On the server, we export a set of dummy functions and objects that will
  // prevent the application from crashing during server-side rendering.
  // These will be replaced by the actual client-side implementations once the
  // app hydrates in the browser.
  module.exports = {
    initializeFirebase: () => ({
      firebaseApp: null,
      auth: null,
      firestore: null,
    }),
    getSdks: () => ({
      firebaseApp: null,
      auth: null,
      firestore: null,
    }),
    FirebaseProvider: ({ children }: { children: React.ReactNode }) => children,
    FirebaseClientProvider: ({ children }: { children: React.ReactNode }) => children,
    useCollection: () => ({ data: null, isLoading: true, error: null }),
    useDoc: () => ({ data: null, isLoading: true, error: null }),
    useUser: () => ({ user: null, isUserLoading: true, userError: null }),
    useFirebase: () => { throw new Error('useFirebase can only be used on the client.'); },
    useFirebaseApp: () => { throw new Error('useFirebaseApp can only be used on the client.'); },
    useFirestore: () => { throw new Error('useFirestore can only be used on the client.'); },
    useAuth: () => { throw new Error('useAuth can only be used on the client.'); },
    useMemoFirebase: (factory: () => any) => factory(),
    setDocumentNonBlocking: () => {},
    addDocumentNonBlocking: () => Promise.resolve(),
    updateDocumentNonBlocking: () => {},
    deleteDocumentNonBlocking: () => {},
  };
} else {
  // On the client, we import and export the actual Firebase services.
  const { firebaseApp, auth, firestore } = require('./client');
  const { FirebaseApp } = require('firebase/app');
  const { getAuth } = require('firebase/auth');
  const { getFirestore } = require('firebase/firestore');
  
  // This is the actual client-side initialization logic.
  const initializeFirebase = () => {
    return {
      firebaseApp,
      auth,
      firestore,
    };
  }

  const getSdks = (app: typeof FirebaseApp) => {
    return {
      firebaseApp: app,
      auth: getAuth(app),
      firestore: getFirestore(app),
    };
  }

  // Export all the necessary providers and hooks for the client.
  module.exports = {
    initializeFirebase,
    getSdks,
    ...require('./provider'),
    ...require('./client-provider'),
    ...require('./firestore/use-collection'),
    ...require('./firestore/use-doc'),
    ...require('./non-blocking-updates'),
    ...require('./non-blocking-login'),
    ...require('./errors'),
    ...require('./error-emitter'),
  };
}
