
"use client";

import { useExerciseLog } from "@/hooks/use-exercise-log";
import { fetchExercises } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { format, parseISO, compareDesc } from "date-fns";
import { useEffect, useState } from "react";
import type { Exercise } from "@/lib/types";

export function TrackingHistory() {
  const { isLoaded, log } = useExerciseLog();
  const [exercises, setExercises] = useState<Exercise[]>([]);

  useEffect(() => {
    async function loadExercises() {
      const fetchedExercises = await fetchExercises();
      setExercises(fetchedExercises);
    }
    loadExercises();
  }, []);

  const completedExercises = Object.entries(log)
    .map(([exerciseId, isoDate]) => {
      const exercise = exercises.find(ex => ex.id === exerciseId);
      return exercise ? { ...exercise, completedAt: parseISO(isoDate) } : null;
    })
    .filter(Boolean)
    .sort((a, b) => compareDesc(a!.completedAt, b!.completedAt));
    
  if (!isLoaded || exercises.length === 0) {
    return (
      <Card>
        <CardHeader>
            <CardTitle>Your Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Loading history...</p>
        </CardContent>
      </Card>
    );
  }

  if (completedExercises.length === 0) {
    return (
      <Card>
        <CardHeader>
            <CardTitle>Your Activity</CardTitle>
            <CardDescription>Your completed exercises will appear here.</CardDescription>
        </CardHeader>
        <CardContent className="text-center py-10">
          <p className="text-muted-foreground">No completed exercises yet.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Activity</CardTitle>
        <CardDescription>A complete history of your completed workouts.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {completedExercises.map((exercise) => (
            exercise && (
                 <div key={`${exercise.id}-${exercise.completedAt.toISOString()}`} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div>
                        <p className="font-semibold">{exercise.name}</p>
                        <p className="text-sm text-muted-foreground">{exercise.bodyPart}</p>
                    </div>
                    <p className="text-sm text-muted-foreground">
                        {format(exercise.completedAt, "MMM d, yyyy")}
                    </p>
                </div>
            )
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

    