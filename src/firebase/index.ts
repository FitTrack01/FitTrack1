
// This file acts as a barrel file for Firebase modules, ensuring that
// the correct modules are loaded for either the client or server environment.
// This is crucial for Next.js App Router to prevent server-side execution
// of client-only code.

// Export all the necessary providers and hooks.
// These will be dynamically resolved to either client or server implementations.
export * from './provider';
export * from './client-provider';
export * from './client';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './auth/use-user';
