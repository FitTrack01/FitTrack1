'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useUser } from '@/firebase/auth/use-user';
import { signInWithGoogle } from '@/firebase/auth/auth';
import { Loader2 } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function LoginPage() {
  const { user, isLoading } = useUser();
  const router = useRouter();
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    if (user) {
      router.push('/');
    }
  }, [user, router]);

  const handleSignIn = async () => {
    setIsSigningIn(true);
    try {
      await signInWithGoogle();
      // The useUser hook will handle the redirect on user state change
    } catch (error) {
      console.error(error);
      setIsSigningIn(false);
    }
  };

  if (isLoading || user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold">Welcome to FitTrack</CardTitle>
          <CardDescription>Sign in to continue your fitness journey.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={handleSignIn}
            disabled={isSigningIn}
            className="w-full text-lg py-6"
            variant="outline"
          >
            {isSigningIn ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <FcGoogle className="mr-3 h-6 w-6" />
            )}
            Sign In with Google
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
