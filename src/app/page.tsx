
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
      description: 'Personalized workout plan.',
      href: '/workout-plan',
      icon: Dumbbell,
      color: 'text-orange-400',
    },
    {
      title: 'Progress',
      description: 'Track your history.',
      href: '/progress',
      icon: LineChart,
      color: 'text-green-400',
    },
    {
      title: 'Exercises',
      description: 'Browse all exercises.',
      href: '/manual',
      icon: BookOpen,
      color: 'text-blue-400',
    },
    {
      title: 'Wellness',
      description: 'Track daily habits.',
      href: '/wellness',
      icon: HeartPulse,
      color: 'text-purple-400',
    },
  ];

  return (
    <div className="flex flex-col min-h-dvh bg-background text-foreground">
      <header className="p-4 sm:p-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Avatar className="h-12 w-12 border-2 border-primary">
            <AvatarImage src={user.photoURL || undefined} alt={user.displayName || 'User'} />
            <AvatarFallback>{user.displayName?.charAt(0) || 'U'}</AvatarFallback>
          </Avatar>
          <div>
            <p className="text-muted-foreground text-sm">Welcome back,</p>
            <h1 className="text-xl font-bold text-foreground">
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
      
      <main className="flex-1 px-4 sm:px-6 py-4">
        <div className="max-w-4xl mx-auto space-y-6">

          <section>
             <h2 className="text-lg font-semibold mb-4">Fitness Metrics</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {features.map((feature) => (
                <Link
                  href={feature.href}
                  key={feature.title}
                  className="group"
                  prefetch={true}
                >
                  <Card className="h-full bg-card hover:bg-border/60 transition-colors duration-300 ease-in-out transform hover:-translate-y-1">
                    <CardContent className="p-4 flex flex-col items-center justify-center text-center gap-2">
                      <div className={`p-3 rounded-full bg-border`}>
                        <feature.icon className={`h-6 w-6 ${feature.color}`} />
                      </div>
                      <p className="text-sm font-semibold">{feature.title}</p>
                      <p className="text-xs text-muted-foreground">{feature.description}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>

          <section>
            <div className="grid grid-cols-1 gap-4">
                <Link href="/progress">
                    <Card className="bg-card hover:bg-border/60">
                        <CardHeader>
                            <CardTitle className="text-lg">Your Progress</CardTitle>
                            <CardDescription>View your workout history and performance.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {/* Placeholder for a mini-chart */}
                            <div className="h-24 w-full bg-border rounded-md flex items-center justify-center">
                                <p className="text-muted-foreground text-sm">Chart coming soon</p>
                            </div>
                        </CardContent>
                    </Card>
                </Link>
            </div>
          </section>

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
