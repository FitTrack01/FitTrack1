import { getExerciseById } from '@/lib/data';
import { notFound } from 'next/navigation';
import { ActiveWorkoutClient } from './ActiveWorkoutClient';
import type { Metadata } from 'next';

type Props = {
  params: { exerciseId: string };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const exercise = await getExerciseById(params.exerciseId);
  const title = exercise ? `Workout: ${exercise.name} | FitTrack` : 'FitTrack';

  return {
    title,
    description: `Log your workout for ${exercise?.name}.`,
  };
}

// We don't need generateStaticParams here because this is a dynamic page for any exercise.

export default async function ActiveWorkoutPage({ params }: Props) {
  const exercise = await getExerciseById(params.exerciseId);

  if (!exercise) {
    notFound();
  }
  
  return <ActiveWorkoutClient exercise={exercise} />;
}

    