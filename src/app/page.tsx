
'use client';

import Link from 'next/link';
import {
  Dumbbell,
  LineChart,
  BookOpen,
  ArrowRight,
  HeartPulse,
  Loader2,
  LogOut,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { useUser } from '@/firebase/auth/use-user';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { signOut } from '@/firebase/auth/auth';
import { NotificationButton } from '@/components/NotificationButton';
import { ThemeToggleButton } from '@/components/ThemeToggleButton';

export default function Home() {
  const { user, isLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  if (isLoading || !user) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  const features = [
    {
      title: 'Workout Plan',
      description: 'Get a personalized workout plan based on your goals.',
      href: '/workout-plan',
      icon: Dumbbell,
    },
    {
      title: 'Progress Tracking',
      description: 'See your workout history and track your progress.',
      href: '/progress',
      icon: LineChart,
    },
    {
      title: 'Manual Workout',
      description: 'Browse exercises by muscle group.',
      href: '/manual',
      icon: BookOpen,
    },
    {
      title: 'Daily Wellness',
      description: 'Track daily habits like water and mindfulness.',
      href: '/wellness',
      icon: HeartPulse,
    },
  ];

  return (
    <div className="flex flex-col min-h-dvh bg-background text-foreground">
      <header className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-foreground">FitTrack</h1>
            <p className="text-muted-foreground mt-2">Welcome back, {user.displayName || 'User'}!</p>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={handleSignOut} variant="outline" size="icon">
              <LogOut className="h-4 w-4" />
              <span className="sr-only">Sign Out</span>
            </Button>
          </div>
        </div>
      </header>
      
      <main className="flex-1 px-6 py-4">
        <div className="space-y-4">
            {features.map((feature) => (
              <Link
                href={feature.href}
                key={feature.title}
                className="group block"
              >
                <Card className="bg-card hover:border-primary/50 transition-all duration-300 ease-in-out hover:shadow-md border-2 border-transparent">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg font-semibold">{feature.title}</CardTitle>
                      <CardDescription className="text-sm">{feature.description}</CardDescription>
                    </div>
                    <div className="flex items-center gap-4">
                      <feature.icon className="h-6 w-6 text-primary" />
                      <ArrowRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
        </div>
      </main>

      <footer className="p-6 space-y-4">
        <div className="flex justify-center items-center gap-4">
            <NotificationButton />
            <ThemeToggleButton />
        </div>
        <p className="text-center text-sm text-muted-foreground">Built for your fitness journey.</p>
      </footer>
    </div>
  );
}
