
"use client";

import { useState, useEffect, useCallback } from 'react';
import type { WorkoutSet } from '@/lib/types';
import { useExerciseLog } from './use-exercise-log';
import { setHistoryEmitter } from '@/lib/events';

// This hook will manage workout set history in local storage for now.
// Later, it can be updated to use Firebase for persistent storage.

const getStorageKey = (exerciseId: string) => `fittrack-set-history-${exerciseId}`;

export function useSetHistory(exerciseId: string) {
  const [sets, setSets] = useState<WorkoutSet[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [bestSet, setBestSet] = useState<WorkoutSet | null>(null);
  const { toggleComplete, isCompleted } = useExerciseLog();

  useEffect(() => {
    try {
      const storedSets = localStorage.getItem(getStorageKey(exerciseId));
      if (storedSets) {
        const parsedSets: WorkoutSet[] = JSON.parse(storedSets);
        setSets(parsedSets);
        
        // Determine the best set (e.g., highest weight, then most reps)
        const sortedSets = [...parsedSets].sort((a, b) => {
            if (a.weight !== b.weight) {
                return b.weight - a.weight;
            }
            return b.reps - a.reps;
        });

        if (sortedSets.length > 0) {
            setBestSet(sortedSets[0]);
        }
      }
    } catch (error) {
      console.error("Failed to parse set history from localStorage", error);
    }
    setIsLoaded(true);
  }, [exerciseId]);

  const addSet = useCallback((newSet: Omit<WorkoutSet, 'id' | 'date'>) => {
    setSets(prevSets => {
      const workoutSet: WorkoutSet = {
        ...newSet,
        id: new Date().toISOString() + Math.random(), // Simple unique ID
        date: new Date().toISOString(),
      };
      
      const newSets = [...prevSets, workoutSet];
      
      try {
        localStorage.setItem(getStorageKey(exerciseId), JSON.stringify(newSets));
        // Automatically mark the exercise as completed for today if it's not already
        if (!isCompleted(exerciseId)) {
          toggleComplete(exerciseId);
        }
        // Emit an event to notify other components
        setHistoryEmitter.emit('setLogged');
      } catch (error) {
        console.error("Failed to save set history to localStorage", error);
      }
      
      // Update best set if necessary
      if (!bestSet || workoutSet.weight > bestSet.weight || (workoutSet.weight === bestSet.weight && workoutSet.reps > bestSet.reps)) {
          setBestSet(workoutSet);
      }

      return newSets;
    });
  }, [exerciseId, bestSet, toggleComplete, isCompleted]);

  return { isLoaded, sets, addSet, bestSet };
}
