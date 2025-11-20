
"use client";

import { useState, useEffect, useCallback } from 'react';
import { isToday, parseISO } from 'date-fns';
import { setHistoryEmitter } from '@/lib/events';
import type { Exercise } from '@/lib/types';
import { exercises } from '@/lib/data';

const STORAGE_KEY = 'fittrack-exercise-log';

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
