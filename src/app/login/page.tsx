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
  password: z.string().min(8, { message: 'Password must be at least 8 characters.' }),
});

const signupSchema = z.object({
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z.string().min(8, { message: 'Password must be at least 8 characters.' }),
  displayName: z.string().min(2, { message: 'Name is too short.' }),
});


type LoginValues = z.infer<typeof loginSchema>;
type SignupValues = z.infer<typeof signupSchema>;

function AuthForm() {
    const [isLoginView, setIsLoginView] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { toast } = useToast();

    const form = useForm({
        resolver: zodResolver(isLoginView ? loginSchema : signupSchema),
        defaultValues: {
            email: '',
            password: '',
            displayName: '',
        },
    });

    const onSubmit = async (values: LoginValues | SignupValues) => {
        setIsLoading(true);
        setError(null);
        try {
            if (isLoginView) {
                await signInWithEmailPassword(values.email, values.password);
            } else {
                const signupValues = values as SignupValues;
                await signUpWithEmailPassword(signupValues.email, signupValues.password, signupValues.displayName);
            }
            // The useUser hook will handle redirecting on success
        } catch (error: any) {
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
            setIsLoading(false);
        }
    };

    const toggleView = () => {
        setIsLoginView(!isLoginView);
        setError(null);
        form.reset();
    };

    return (
        <Card className="w-full max-w-md">
            <CardHeader className="text-center">
                <CardTitle className="text-3xl font-bold">{isLoginView ? 'Welcome Back!' : 'Create an Account'}</CardTitle>
                <CardDescription>{isLoginView ? 'Sign in to continue your fitness journey.' : 'Fill in the details to get started.'}</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    {!isLoginView && (
                        <div className="space-y-2">
                            <Label htmlFor="displayName">Name</Label>
                            <Input id="displayName" placeholder="e.g., Jane Doe" {...form.register('displayName')} />
                            {form.formState.errors.displayName && (
                                <p className="text-sm text-destructive">{form.formState.errors.displayName.message}</p>
                            )}
                        </div>
                    )}
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" placeholder="e.g., you@example.com" {...form.register('email')} />
                        {form.formState.errors.email && (
                            <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>
                        )}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <Input id="password" type="password" placeholder="••••••••" {...form.register('password')} />
                         {form.formState.errors.password && (
                            <p className="text-sm text-destructive">{form.formState.errors.password.message}</p>
                        )}
                    </div>
                    
                    {error && <p className="text-sm text-destructive text-center">{error}</p>}

                    <Button type="submit" disabled={isLoading} className="w-full text-lg py-6">
                        {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : (isLoginView ? 'Sign In' : 'Sign Up')}
                    </Button>
                </form>
                
                <div className="mt-6 text-center text-sm">
                    <p>
                        {isLoginView ? "Don't have an account?" : 'Already have an account?'}
                        <Button variant="link" onClick={toggleView} className="pl-2">
                            {isLoginView ? 'Sign Up' : 'Sign In'}
                        </Button>
                    </p>
                </div>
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
      <AuthForm />
    </div>
  );
}
