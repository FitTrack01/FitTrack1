"use client";

import { useState, useEffect } from 'react';
import type { WorkoutSet } from '@/lib/types';
import { exercises } from '@/lib/data';

const getStorageKey = (exerciseId: string) => `fittrack-set-history-${exerciseId}`;

export function useAllSetHistory() {
  const [history, setHistory] = useState<WorkoutSet[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const allSets: WorkoutSet[] = [];
      exercises.forEach(exercise => {
        const storedSets = localStorage.getItem(getStorageKey(exercise.id));
        if (storedSets) {
          const parsedSets: WorkoutSet[] = JSON.parse(storedSets);
          allSets.push(...parsedSets);
        }
      });
      // Sort all sets by date chronologically
      allSets.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      setHistory(allSets);
    } catch (error) {
      console.error("Failed to parse all set history from localStorage", error);
    }
    setIsLoaded(true);
  }, []);

  return { history, isLoaded };
}
