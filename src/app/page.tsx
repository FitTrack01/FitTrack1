
'use client';

import Link from 'next/link';
import {
  Dumbbell,
  LineChart,
  BookOpen,
  HeartPulse,
  Loader2,
  LogOut,
  Settings,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useUser } from '@/firebase/auth/use-user';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { signOut } from '@/firebase/auth/auth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { NotificationButton } from '@/components/NotificationButton';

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
      description: 'Get a personalized plan.',
      href: '/workout-plan',
      icon: Dumbbell,
    },
    {
      title: 'Progress',
      description: 'Track your history.',
      href: '/progress',
      icon: LineChart,
    },
    {
      title: 'Manual Workout',
      description: 'Browse all exercises.',
      href: '/manual',
      icon: BookOpen,
    },
    {
      title: 'Daily Wellness',
      description: 'Track daily habits.',
      href: '/wellness',
      icon: HeartPulse,
    },
  ];

  return (
    <div className="flex flex-col min-h-dvh bg-background text-foreground">
      <header className="p-4 sm:p-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10 border-2 border-primary">
            <AvatarImage src={user.photoURL || undefined} alt={user.displayName || 'User'} />
            <AvatarFallback>{user.displayName?.charAt(0) || 'U'}</AvatarFallback>
          </Avatar>
          <div>
            <p className="text-muted-foreground">Welcome back,</p>
            <h1 className="text-xl font-bold text-primary">
              {user.displayName || 'User'}!
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
            <Button onClick={handleSignOut} variant="ghost" size="icon">
                <LogOut className="h-5 w-5" />
                <span className="sr-only">Sign Out</span>
            </Button>
        </div>
      </header>
      
      <main className="flex-1 px-4 sm:px-6 py-8">
        <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature) => (
            <Link
              href={feature.href}
              key={feature.title}
              className="group"
              prefetch={true}
            >
              <Card className="h-full bg-card hover:bg-card-foreground/5 transition-colors duration-300 ease-in-out transform hover:-translate-y-1">
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-full bg-primary/10 text-primary">
                      <feature.icon className="h-6 w-6" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardTitle className="mb-1 text-lg">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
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
        <p>Your daily fitness companion.</p>
      </footer>
    </div>
  );
}
