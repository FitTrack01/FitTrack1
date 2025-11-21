
'use client';

import Link from 'next/link';
import {
  Dumbbell,
  LineChart,
  BookOpen,
  HeartPulse,
  Loader2,
  LogOut,
} from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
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
        <div className="flex items-center gap-4">
          <div className='p-2 bg-primary rounded-lg flex items-center justify-center'>
            <Dumbbell className='h-6 w-6 text-primary-foreground' />
          </div>
          <div>
            <h1 className="text-2xl font-bold">
              Hello, {user.displayName || 'User'}!
            </h1>
            <p className="text-sm text-muted-foreground">Let's get moving.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={handleSignOut} variant="outline" size="icon">
              <LogOut className="h-5 w-5" />
              <span className="sr-only">Sign Out</span>
          </Button>
          <Avatar className="h-10 w-10 border-2 border-primary">
            <AvatarImage src={user.photoURL || undefined} alt={user.displayName || 'User'} />
            <AvatarFallback>{user.displayName?.charAt(0) || 'U'}</AvatarFallback>
          </Avatar>
        </div>
      </header>
      
      <main className="flex-1 px-4 sm:px-6 py-4">
        <div className="space-y-8">
            <Card className="bg-gradient-to-tr from-primary/10 to-background">
                <CardHeader>
                    <CardTitle>Today's Focus</CardTitle>
                    <div className="text-muted-foreground pt-2">
                        <NotificationButton />
                    </div>
                </CardHeader>
            </Card>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {features.map((feature) => (
                <Link
                  href={feature.href}
                  key={feature.title}
                  className="group"
                  prefetch={true}
                >
                  <Card className="h-full bg-card hover:border-primary transition-all duration-300 ease-in-out transform hover:-translate-y-1 hover:shadow-lg">
                    <CardHeader>
                      <div className="flex items-center gap-4">
                        <div className="p-3 rounded-full bg-primary/10 text-primary">
                          <feature.icon className="h-6 w-6" />
                        </div>
                        <div className='flex flex-col'>
                            <CardTitle className="text-lg">{feature.title}</CardTitle>                            <p className="text-sm text-muted-foreground">{feature.description}</p>
                        </div>
                      </div>
                    </CardHeader>
                  </Card>
                </Link>
              ))}
            </div>
        </div>
      </main>

      <footer className="py-6 px-4 text-center text-sm text-muted-foreground border-t">
        <p>FitTrack - Your daily fitness companion.</p>
      </footer>
    </div>
  );
}
