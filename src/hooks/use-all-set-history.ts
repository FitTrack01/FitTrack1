
"use client";

import { useState, useEffect } from 'react';
import type { WorkoutSet } from '@/lib/types';
import { exercises } from '@/lib/data';

const getStorageKey = (exerciseId: string) => `fittrack-set-history-${exerciseId}`;

export function useAllSetHistory() {
  const [allSets, setAllSets] = useState<WorkoutSet[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const setsFromStorage: WorkoutSet[] = [];
      exercises.forEach(exercise => {
        const storedSets = localStorage.getItem(getStorageKey(exercise.id));
        if (storedSets) {
          setsFromStorage.push(...JSON.parse(storedSets));
        }
      });
      setAllSets(setsFromStorage);
    } catch (error) {
      console.error("Failed to parse set history from localStorage", error);
    }
    setIsLoaded(true);
  }, []);

  return { isLoaded, allSets };
}
