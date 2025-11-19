"use client";

import { FirebaseProvider } from "./provider";

export const FirebaseClientProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  return <FirebaseProvider>{children}</FirebaseProvider>;
};
