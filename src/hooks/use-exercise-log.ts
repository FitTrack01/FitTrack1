
"use client";

import { useState, useEffect, useCallback } from 'react';
import { isToday, parseISO } from 'date-fns';
import { setHistoryEmitter } from '@/lib/events';
import type { Exercise } from '@/lib/types';
import { exercises } from '@/lib/data';

const STORAGE_KEY = 'fittrack-exercise-log';
const SET_HISTORY_STORAGE_KEY_PREFIX = 'fittrack-set-history-';

// Stores the completion date as an ISO string
export type ExerciseLog = Record<string, string>;

// Exercises where we log a nominal weight when "marking as complete"
const exercisesToLogNominalWeight: Record<string, { weight: number, reps: number, sets: number }> = {
    'push-up': { weight: 1, reps: 15, sets: 3 }, // Using 1kg to represent bodyweight
    'pull-up': { weight: 1, reps: 8, sets: 3 },
    'dips': { weight: 1, reps: 10, sets: 3 },
    'plank': { weight: 1, reps: 45, sets: 3 }, // Representing seconds as reps
    'lunges': { weight: 1, reps: 12, sets: 3 },
    'leg-raises': { weight: 1, reps: 15, sets: 3 },
    'russian-twists': { weight: 1, reps: 20, sets: 3 },
    'bench-press': { weight: 60, reps: 10, sets: 3 },
    'cable-fly': { weight: 20, reps: 12, sets: 3 },
    'lat-pulldown': { weight: 50, reps: 12, sets: 3 },
    'deadlift': { weight: 100, reps: 5, sets: 3 },
    'bent-over-row': { weight: 40, reps: 10, sets: 3 },
};

const getSetHistoryStorageKey = (exerciseId: string) => `${SET_HISTORY_STORAGE_KEY_PREFIX}${exerciseId}`;

export function useExerciseLog() {
  const [log, setLog] = useState<ExerciseLog>({});
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let logForToday: ExerciseLog = {};
    try {
      const storedLog = localStorage.getItem(STORAGE_KEY);
      if (storedLog) {
        const parsedLog: ExerciseLog = JSON.parse(storedLog);
        
        for (const exerciseId in parsedLog) {
          if (Object.prototype.hasOwnProperty.call(parsedLog, exerciseId)) {
            const completionDate = parsedLog[exerciseId];
            if (completionDate && isToday(parseISO(completionDate))) {
              logForToday[exerciseId] = completionDate;
            }
          }
        }
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(logForToday));
    } catch (error) {
      console.error("Failed to parse exercise log from localStorage", error);
      localStorage.setItem(STORAGE_KEY, JSON.stringify({}));
    }
    
    setLog(logForToday);
    setIsLoaded(true);
  }, []);
  
  const updateLog = (newLog: ExerciseLog) => {
     try {
        const currentStoredLog = localStorage.getItem(STORAGE_KEY);
        let currentLog = {};
        if (currentStoredLog) {
          const parsedLog = JSON.parse(currentStoredLog);
          // Filter for today's entries before merging
          for (const key in parsedLog) {
            if (isToday(parseISO(parsedLog[key]))) {
              currentLog[key] = parsedLog[key];
            }
          }
        }

        const updatedLog = { ...currentLog, ...newLog };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedLog));
        setLog(updatedLog);
      } catch (error) {
        console.error("Failed to save exercise log to localStorage", error);
        setLog(newLog); // Fallback to setting state directly
      }
  }

  const toggleComplete = useCallback((exerciseId: string) => {
    const newLog = { ...log };
    const isNowCompleted = !newLog[exerciseId];

    if (isNowCompleted) {
        newLog[exerciseId] = new Date().toISOString();
        
        // If it's a bodyweight exercise, log a nominal set for graph visibility
        if (exercisesToLogNominalWeight[exerciseId]) {
            const nominalData = exercisesToLogNominalWeight[exerciseId];
            const storageKey = getSetHistoryStorageKey(exerciseId);
            const newSet = {
                id: new Date().toISOString(),
                exerciseId,
                weight: nominalData.weight,
                reps: nominalData.reps,
                date: new Date().toISOString(),
            };
            try {
                const existingSetsRaw = localStorage.getItem(storageKey);
                const existingSets = existingSetsRaw ? JSON.parse(existingSetsRaw) : [];
                const todaysSets = existingSets.filter(s => isToday(parseISO(s.date)));
                
                // Only add if no sets exist for today to avoid duplicates
                if (todaysSets.length === 0) {
                   localStorage.setItem(storageKey, JSON.stringify([newSet]));
                   setHistoryEmitter.emit('setLogged');
                }
            } catch(e) {
                console.error("Could not log nominal set", e);
            }
        }
    } else {
        delete newLog[exerciseId];
        // Also remove the nominal sets if they exist for today
        if (exercisesToLogNominalWeight[exerciseId]) {
            const storageKey = getSetHistoryStorageKey(exerciseId);
            try {
                const existingSetsRaw = localStorage.getItem(storageKey);
                const existingSets = existingSetsRaw ? JSON.parse(existingSetsRaw) : [];
                // Keep sets that are NOT from today
                const setsToKeep = existingSets.filter(s => !isToday(parseISO(s.date)));
                localStorage.setItem(storageKey, JSON.stringify(setsToKeep));
                setHistoryEmitter.emit('setLogged');
            } catch (e) {
                 console.error("Could not remove nominal set", e);
            }
        }
    }
    
    // Save the updated completion log
    updateLog(newLog);
  }, [log]);
  
  const isCompleted = useCallback((exerciseId: string) => {
    return !!log[exerciseId];
  }, [log]);

  return { isLoaded, isCompleted, toggleComplete, log };
}
