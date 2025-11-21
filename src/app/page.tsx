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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ThemeToggleButton } from '@/components/ThemeToggleButton';
import { useUser } from '@/firebase/auth/use-user';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { signOut } from '@/firebase/auth/auth';
import { NotificationButton } from '@/components/NotificationButton';
import { FitTrackLogo } from '@/components/Logo';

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
      color: 'bg-blue-500/10 text-blue-500',
      hoverColor: 'hover:border-blue-500/50'
    },
    {
      title: 'Progress Tracking',
      description: 'See your workout history and track your progress.',
      href: '/progress',
      icon: LineChart,
      color: 'bg-orange-500/10 text-orange-500',
      hoverColor: 'hover:border-orange-500/50'
    },
    {
      title: 'Manual Workout',
      description: 'Browse exercises by muscle group.',
      href: '/manual',
      icon: BookOpen,
      color: 'bg-green-500/10 text-green-500',
      hoverColor: 'hover:border-green-500/50'
    },
    {
      title: 'Daily Wellness',
      description: 'Track daily habits like hydration and mindfulness.',
      href: '/wellness',
      icon: HeartPulse,
      color: 'bg-purple-500/10 text-purple-500',
      hoverColor: 'hover:border-purple-500/50'
    },
  ];

  return (
    <div className="flex flex-col min-h-dvh bg-background text-foreground">
      <header className="p-4 sm:p-6 flex justify-between items-center border-b">
        <div>
          <div className="flex items-center gap-2">
            <FitTrackLogo className="h-9 w-9" />
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-headline text-primary">
              FitTrack
            </h1>
          </div>
          <p className="text-muted-foreground mt-1 text-lg">
            Welcome back, {user.displayName?.split(' ')[0] || 'User'}!
          </p>
        </div>
        <div className="flex items-center gap-2">
            <ThemeToggleButton />
            <Button onClick={handleSignOut} variant="ghost" size="icon">
                <LogOut className="h-5 w-5" />
                <span className="sr-only">Sign Out</span>
            </Button>
        </div>
      </header>
      <main className="flex-1 px-4 sm:px-6 py-8">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feature) => (
            <Link
              href={feature.href}
              key={feature.title}
              className="group"
              prefetch={true}
            >
              <Card className={`h-full transition-all duration-300 ease-in-out transform hover:-translate-y-1 hover:shadow-xl border-2 border-transparent ${feature.hoverColor}`}>
                <CardHeader>
                    <div className={`p-3 rounded-full w-fit ${feature.color}`}>
                        <feature.icon className="h-7 w-7" />
                    </div>
                </CardHeader>
                <CardContent>
                  <CardTitle className="text-xl font-bold mb-1">
                    {feature.title}
                  </CardTitle>
                  <CardDescription className="max-w-[80%]">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </main>
      <footer className="py-6 px-4 text-center text-sm text-muted-foreground border-t">
        <div className="flex justify-center items-center gap-4 mb-4">
          <NotificationButton />
        </div>
        <p>Built for your fitness journey.</p>
      </footer>
    </div>
  );
}
