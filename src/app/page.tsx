
'use client';

import Link from 'next/link';
import {
  Dumbbell,
  LineChart,
  BookOpen,
  HeartPulse,
  Loader2,
  LogOut,
  ChevronRight,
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
        <div>
            <p className="text-sm text-muted-foreground">June 25, 2025</p>
            <h1 className="text-2xl font-bold">
              Hello, {user.displayName || 'User'}!
            </h1>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={handleSignOut} variant="ghost" size="icon">
              <LogOut className="h-5 w-5" />
              <span className="sr-only">Sign Out</span>
          </Button>
          <Avatar className="h-10 w-10 border-2 border-primary">
            <AvatarImage src={user.photoURL || undefined} alt={user.displayName || 'User'} />
            <AvatarFallback>{user.displayName?.charAt(0) || 'U'}</AvatarFallback>
          </Avatar>
        </div>
      </header>
      
      <main className="flex-1 px-4 sm:px-6 py-4 space-y-6">
        <Card className="bg-gradient-to-br from-card to-card/60">
            <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="p-2 bg-green-500/20 rounded-full">
                        <div className="p-1.5 bg-green-500 rounded-full" />
                    </div>
                    <div>
                        <p className="font-bold text-lg">88% Healthy</p>
                        <p className="text-sm text-muted-foreground">Pro</p>
                    </div>
                </div>
                <ChevronRight className="h-6 w-6 text-muted-foreground" />
            </CardContent>
        </Card>


        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card>
                <CardHeader>
                    <CardTitle className="text-base font-medium text-muted-foreground">Score</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-3xl font-bold">88%</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle className="text-base font-medium text-muted-foreground">Hydration</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-3xl font-bold">781ml</p>
                </CardContent>
            </Card>
        </div>

        <div>
            <div className="flex justify-between items-center mb-2">
                <h2 className="text-xl font-semibold">Workouts</h2>
                <Link href="/manual" className="text-sm font-medium text-primary">See All</Link>
            </div>
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {features.map((feature) => (
                <Link
                  href={feature.href}
                  key={feature.title}
                  className="group"
                  prefetch={true}
                >
                  <Card className="h-full bg-card hover:bg-card-foreground/5 transition-colors duration-300 ease-in-out">
                    <CardHeader>
                      <div className="flex items-center gap-4">
                        <div className="p-3 rounded-full bg-primary/10 text-primary">
                          <feature.icon className="h-6 w-6" />
                        </div>
                         <CardTitle className="text-lg">{feature.title}</CardTitle>
                      </div>
                    </CardHeader>
                  </Card>
                </Link>
              ))}
            </div>
        </div>
      </main>

      <footer className="py-6 px-4 text-center text-sm text-muted-foreground border-t">
        <p>Your daily fitness companion.</p>
      </footer>
    </div>
  );
}
