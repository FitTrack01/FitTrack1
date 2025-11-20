
"use client";

import { useState, useEffect, useCallback } from 'react';
import { isToday, parseISO } from 'date-fns';
import { setHistoryEmitter } from '@/lib/events';
import type { Exercise } from '@/lib/types';
import { exercises } from '@/lib/data';

const STORAGE_KEY = 'fittrack-exercise-log';
const SET_HISTORY_STORAGE_KEY_PREFIX = 'fittrack-set-history-';

// A map of exercises and a nominal weight to log for graph visibility when marked complete.
const exercisesToLogNominalWeight: Record<string, { weight: number, reps: number }> = {
  // Chest
  'push-up': { weight: 25, reps: 10 },
  'bench-press': { weight: 40, reps: 8 },
  'cable-fly': { weight: 15, reps: 12 },
  'dips': { weight: 25, reps: 10 },
  
  // Back
  'lat-pulldown': { weight: 30, reps: 10 },
  'deadlift': { weight: 60, reps: 5 },
  'pull-up': { weight: 25, reps: 10 },
  'bent-over-row': { weight: 40, reps: 8 },

  // Legs
  'squat': { weight: 50, reps: 8 },
  'leg-press': { weight: 80, reps: 10 },
  'leg-extension': { weight: 20, reps: 15 },
  'lunges': { weight: 15, reps: 12 },

  // Arms
  'bicep-curl': { weight: 10, reps: 12 },
  'triceps-extensions': { weight: 15, reps: 12 },
  'hammer-curls': { weight: 12, reps: 12 },
  'tricep-dips': { weight: 20, reps: 12 },
  
  // Core
  'plank': { weight: 10, reps: 30 },
  'leg-raises': { weight: 5, reps: 15 },
  'russian-twists': { weight: 5, reps: 20 },
  'abdominal-training': { weight: 10, reps: 15},

  // Shoulders
  'shoulder-press': { weight: 30, reps: 8 },
  'traps': { weight: 20, reps: 15 },
  'lateral-raises': { weight: 8, reps: 15 },
  'front-raises': { weight: 8, reps: 15 },
};


// Stores the completion date as an ISO string
export type ExerciseLog = Record<string, string>;

export function useExerciseLog() {
  const [log, setLog] = useState<ExerciseLog>({});
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let logForToday: ExerciseLog = {};
    try {
      const storedLog = localStorage.getItem(STORAGE_KEY);
      if (storedLog) {
        const parsedLog: ExerciseLog = JSON.parse(storedLog);
        // Filter out old entries, keeping only today's
        for (const exerciseId in parsedLog) {
          if (Object.prototype.hasOwnProperty.call(parsedLog, exerciseId)) {
            if (isToday(parseISO(parsedLog[exerciseId]))) {
              logForToday[exerciseId] = parsedLog[exerciseId];
            }
          }
        }
      }
       // Save the cleaned log back to storage to ensure old entries are purged at the start of a new day.
      localStorage.setItem(STORAGE_KEY, JSON.stringify(logForToday));
    } catch (error) {
      console.error("Failed to parse exercise log from localStorage", error);
      // If parsing fails, start with an empty log and clear storage
      localStorage.setItem(STORAGE_KEY, JSON.stringify({}));
    }
    // Set the state with only today's log
    setLog(logForToday);
    setIsLoaded(true);
  }, []);
  
  const updateLog = (newLog: ExerciseLog) => {
     try {
        const currentStoredLog = localStorage.getItem(STORAGE_KEY);
        const currentLog = currentStoredLog ? JSON.parse(currentStoredLog) : {};
        const updatedLog = { ...currentLog, ...newLog };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedLog));
        setLog(updatedLog);
      } catch (error) {
        console.error("Failed to save exercise log to localStorage", error);
        setLog(newLog); // Fallback to setting state directly
      }
  }

  const toggleComplete = useCallback((exerciseId: string) => {
    setLog(currentLog => {
      const newLog = { ...currentLog };
      const isNowCompleted = !newLog[exerciseId];

      if (isNowCompleted) {
        // Add it with today's date to mark as complete.
        newLog[exerciseId] = new Date().toISOString();
        
        // If it's a designated exercise, log a nominal set for graph visibility.
        if (exercisesToLogNominalWeight[exerciseId]) {
          const exerciseDetails = exercises.find(e => e.id === exerciseId);
          if (exerciseDetails) {
              const { weight, reps } = exercisesToLogNominalWeight[exerciseId];
              const set = {
                  exerciseId: exerciseId,
                  reps: reps,
                  weight: weight,
                  id: new Date().toISOString() + Math.random(),
                  date: new Date().toISOString(),
              };
              const storageKey = `${SET_HISTORY_STORAGE_KEY_PREFIX}${exerciseId}`;
              try {
                  const existingSets = JSON.parse(localStorage.getItem(storageKey) || '[]');
                  const updatedSets = [...existingSets, set];
                  localStorage.setItem(storageKey, JSON.stringify(updatedSets));
                  setHistoryEmitter.emit('setLogged');
              } catch (e) {
                  console.error("Failed to log nominal set for bodyweight exercise", e);
              }
          }
        }

      } else {
        // If it exists (and is from today), remove it to unmark.
        delete newLog[exerciseId];
      }
      
      // Save the updated log to storage
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newLog));
      } catch (error) {
        console.error("Failed to save exercise log to localStorage", error);
      }
      
      return newLog;
    });
  }, []);
  
  const isCompleted = useCallback((exerciseId: string) => {
    return !!log[exerciseId];
  }, [log]);

  return { isLoaded, isCompleted, toggleComplete, log };
}
