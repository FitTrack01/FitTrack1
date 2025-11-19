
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
      // Correctly iterate through ALL exercises to gather their sets
      exercises.forEach(exercise => {
        const storedSets = localStorage.getItem(getStorageKey(exercise.id));
        if (storedSets) {
          try {
            const parsed = JSON.parse(storedSets);
            if (Array.isArray(parsed)) {
                setsFromStorage.push(...parsed);
            }
          } catch (e) {
            console.error(`Failed to parse sets for ${exercise.id}:`, e);
          }
        }
      });
      setAllSets(setsFromStorage);
    } catch (error) {
      console.error("Failed to read set history from localStorage", error);
    } finally {
        if (!isLoaded) {
            setIsLoaded(true);
        }
    }
  }, [isLoaded]);

  useEffect(() => {
    // Initial fetch
    fetchAllSets();

    // Set up listener for subsequent updates
    const handleUpdate = () => fetchAllSets();
    setHistoryEmitter.on('update', handleUpdate);

    // Cleanup listener
    return () => {
        setHistoryEmitter.off('update', handleUpdate);
    };
  }, [fetchAllSets]);

  return { isLoaded, allSets };
}
