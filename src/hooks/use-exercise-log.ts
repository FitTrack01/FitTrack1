
"use client";

import { useState, useEffect, useCallback } from 'react';
import { isToday, parseISO } from 'date-fns';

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
      // Save the cleaned log back to storage to ensure old entries are purged.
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
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newLog));
      } catch (error) {
        console.error("Failed to save exercise log to localStorage", error);
      }
      setLog(newLog);
  }

  const toggleComplete = useCallback((exerciseId: string) => {
    setLog(prevLog => {
      const newLog = { ...prevLog };
      if (newLog[exerciseId]) {
        // If it exists (and is from today), remove it
        delete newLog[exerciseId];
      } else {
        // Otherwise, add it with today's date
        newLog[exerciseId] = new Date().toISOString();
      }
      updateLog(newLog);
      return newLog;
    });
  }, []);

  const markCompleted = useCallback((exerciseId: string) => {
    setLog(prevLog => {
      // Only mark as complete if it's not already logged for today
      if (prevLog[exerciseId]) {
        return prevLog;
      }
      const newLog = { ...prevLog, [exerciseId]: new Date().toISOString() };
      updateLog(newLog);
      return newLog;
    });
  }, []);

  const isCompleted = useCallback((exerciseId: string) => {
    return !!log[exerciseId];
  }, [log]);

  return { isLoaded, isCompleted, toggleComplete, markCompleted, log };
}
