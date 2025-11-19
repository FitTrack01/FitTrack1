
'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useUser } from '@/firebase/auth/use-user';
import { signInWithEmailPassword, signUpWithEmailPassword } from '@/firebase/auth/auth';
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z.string().min(1, { message: 'Password is required.' }),
});

const signupSchema = z.object({
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z.string().min(8, { message: 'Password must be at least 8 characters.' }),
  displayName: z.string().min(2, { message: 'Name is too short.' }),
});

type LoginValues = z.infer<typeof loginSchema>;
type SignupValues = z.infer<typeof signupSchema>;

function LoginForm({ onToggle, onError }: { onToggle: () => void; onError: (error: any) => void }) {
  const [isLoading, setIsLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginValues) => {
    setIsLoading(true);
    try {
      await signInWithEmailPassword(values.email, values.password);
    } catch (error) {
      onError(error);
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="login-email">Email</Label>
        <Input id="login-email" type="email" placeholder="e.g., you@example.com" {...register('email')} />
        {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="login-password">Password</Label>
        <Input id="login-password" type="password" placeholder="••••••••" {...register('password')} />
        {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
      </div>
      <Button type="submit" disabled={isLoading} className="w-full text-lg py-6">
        {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : 'Sign In'}
      </Button>
       <div className="mt-6 text-center text-sm">
        <p>
          Don't have an account?
          <Button variant="link" onClick={onToggle} className="pl-2">
            Sign Up
          </Button>
        </p>
      </div>
    </form>
  );
}

function SignupForm({ onToggle, onError }: { onToggle: () => void; onError: (error: any) => void }) {
  const [isLoading, setIsLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (values: SignupValues) => {
    setIsLoading(true);
    try {
      await signUpWithEmailPassword(values.email, values.password, values.displayName);
    } catch (error) {
      onError(error);
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="signup-displayName">Name</Label>
        <Input id="signup-displayName" placeholder="e.g., Jane Doe" {...register('displayName')} />
        {errors.displayName && <p className="text-sm text-destructive">{errors.displayName.message}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="signup-email">Email</Label>
        <Input id="signup-email" type="email" placeholder="e.g., you@example.com" {...register('email')} />
        {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="signup-password">Password</Label>
        <Input id="signup-password" type="password" placeholder="••••••••" {...register('password')} />
        {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
      </div>
      <Button type="submit" disabled={isLoading} className="w-full text-lg py-6">
        {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : 'Sign Up'}
      </Button>
      <div className="mt-6 text-center text-sm">
        <p>
          Already have an account?
          <Button variant="link" onClick={onToggle} className="pl-2">
            Sign In
          </Button>
        </p>
      </div>
    </form>
  );
}


function AuthPageContent() {
    const [isLoginView, setIsLoginView] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { toast } = useToast();

    const handleAuthError = (error: any) => {
        let errorMessage = 'An unexpected error occurred. Please try again.';
        if (error.code) {
            switch (error.code) {
                case 'auth/user-not-found':
                    errorMessage = 'No account found with this email. Please sign up first.';
                    break;
                case 'auth/wrong-password':
                    errorMessage = 'Incorrect password. Please try again.';
                    break;
                case 'auth/email-already-in-use':
                    errorMessage = 'This email is already registered. Please sign in.';
                    break;
                case 'auth/invalid-email':
                    errorMessage = 'Please enter a valid email address.';
                    break;
                case 'auth/weak-password':
                    errorMessage = 'The password is too weak. Please choose a stronger password.';
                    break;
                default:
                    errorMessage = error.message;
                    break;
            }
        }
        setError(errorMessage);
        toast({
            variant: 'destructive',
            title: 'Authentication Failed',
            description: errorMessage,
        });
    };

    const toggleView = () => {
        setIsLoginView(!isLoginView);
        setError(null);
    };

    return (
        <Card className="w-full max-w-md">
            <CardHeader className="text-center">
                <CardTitle className="text-3xl font-bold">{isLoginView ? 'Welcome Back!' : 'Create an Account'}</CardTitle>
                <CardDescription>{isLoginView ? 'Sign in to continue your fitness journey.' : 'Fill in the details to get started.'}</CardDescription>
            </CardHeader>
            <CardContent>
                {isLoginView ? (
                    <LoginForm onToggle={toggleView} onError={handleAuthError} />
                ) : (
                    <SignupForm onToggle={toggleView} onError={handleAuthError} />
                )}
                 {error && <p className="text-sm text-destructive text-center mt-4">{error}</p>}
            </CardContent>
        </Card>
    );
}

export default function LoginPage() {
  const { user, isLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.push('/');
    }
  }, [user, router]);

  if (isLoading || user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background p-4">
      <AuthPageContent />
    </div>
  );
}
