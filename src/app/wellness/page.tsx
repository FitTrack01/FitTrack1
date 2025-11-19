
"use client";

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HydrationTracker } from '@/components/wellness/HydrationTracker';
import { DailyHabitCard } from '@/components/wellness/DailyHabitCard';
import { BreathingExercise } from '@/components/wellness/BreathingExercise';
import { WellnessIcons } from '@/components/icons';
import { useDailyHabit } from '@/hooks/use-daily-habit';

export default function WellnessPage() {
  const mindfulnessHabit = useDailyHabit("mindfulness_moment");
  const movementHabit = useDailyHabit("movement_break");

  return (
    <div className="flex flex-col min-h-dvh bg-background">
      <header className="p-4 sm:p-6 flex items-center gap-4 sticky top-0 bg-background/80 backdrop-blur-sm z-10 border-b">
        <Button asChild variant="outline" size="icon">
          <Link href="/" aria-label="Back to homepage">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground font-headline">
          Daily Wellness
        </h1>
      </header>
      <main className="flex-1 px-4 py-8">
        <div className="max-w-2xl mx-auto space-y-8">
          <HydrationTracker />
          <DailyHabitCard
            habitId="movement_break"
            title="5-Minute Movement Break"
            description="Take a short walk or stretch."
            icon={WellnessIcons.Movement}
            isCompleted={movementHabit.isCompleted}
            toggle={movementHabit.toggle}
            isLoaded={movementHabit.isLoaded}
          />
          <DailyHabitCard
            habitId="mindfulness_moment"
            title="2-Minute Mindfulness"
            description="Focus on your breath and wind down."
            icon={WellnessIcons.Mindfulness}
            isCompleted={mindfulnessHabit.isCompleted}
            toggle={mindfulnessHabit.toggle}
            isLoaded={mindfulnessHabit.isLoaded}
            showCheckbox={false}
          />
          {mindfulnessHabit.isCompleted && <BreathingExercise />}
        </div>
      </main>
    </div>
  );
}
