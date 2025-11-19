
"use client";

import { useState, useEffect, useCallback } from 'react';
import type { WorkoutSet } from '@/lib/types';
import { exercises } from '@/lib/data';
import { setHistoryEmitter } from '@/lib/events';

const getStorageKey = (exerciseId: string) => `fittrack-set-history-${exerciseId}`;

export function useAllSetHistory() {
  const [allSets, setAllSets] = useState<WorkoutSet[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const fetchAllSets = useCallback(() => {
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
    if (!isLoaded) {
        setIsLoaded(true);
    }
  }, [isLoaded]);

  useEffect(() => {
    fetchAllSets();

    const handleUpdate = () => fetchAllSets();

    setHistoryEmitter.on('update', handleUpdate);

    return () => {
        setHistoryEmitter.off('update', handleUpdate);
    };
  }, [fetchAllSets]);

  return { isLoaded, allSets };
}
