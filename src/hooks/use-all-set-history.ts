
"use client";

import { useState, useEffect, useCallback } from 'react';
import type { WorkoutSet } from '@/lib/types';
import { staticExercises as exercises } from '@/lib/data';
import { setHistoryEmitter } from '@/lib/events';

export function useAllSetHistory() {
  const [allSets, setAllSets] = useState<WorkoutSet[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const fetchAllSets = useCallback(() => {
    const sets: WorkoutSet[] = [];
    try {
      exercises.forEach(exercise => {
        const storageKey = `fittrack-set-history-${exercise.id}`;
        const storedSets = localStorage.getItem(storageKey);
        if (storedSets) {
          sets.push(...JSON.parse(storedSets));
        }
      });
    } catch (error) {
      console.error("Failed to parse set history from localStorage", error);
    }
    setAllSets(sets.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
  }, []);

  useEffect(() => {
    fetchAllSets();
    setIsLoaded(true);

    const handleSetLogged = () => {
      fetchAllSets();
    };

    setHistoryEmitter.on('setLogged', handleSetLogged);

    return () => {
      setHistoryEmitter.off('setLogged', handleSetLogged);
    };
  }, [fetchAllSets]);


  return allSets;
}

    