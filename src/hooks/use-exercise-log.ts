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
    try {
      const storedLog = localStorage.getItem(STORAGE_KEY);
      let logForToday: ExerciseLog = {};
      
      if (storedLog) {
        const parsedLog: ExerciseLog = JSON.parse(storedLog);
        // Filter out old entries, keeping only today's
        for (const exerciseId in parsedLog) {
          if (isToday(parseISO(parsedLog[exerciseId]))) {
            logForToday[exerciseId] = parsedLog[exerciseId];
          }
        }
        // Save the cleaned log back to storage to ensure old entries are purged.
        if (JSON.stringify(parsedLog) !== JSON.stringify(logForToday)) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(logForToday));
        }
      }
      
      // Set the state with only today's log
      setLog(logForToday);
    } catch (error) {
      console.error("Failed to parse exercise log from localStorage", error);
      // If parsing fails, start with an empty log
      localStorage.setItem(STORAGE_KEY, JSON.stringify({}));
    }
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

  const markCompleted = useCallback((exerciseId: string) => {
    setLog(prevLog => {
       if (prevLog[exerciseId]) {
         return prevLog; // Already completed today
       }
       const newLog = { ...prevLog, [exerciseId]: new Date().toISOString() };
       updateLog(newLog);
       return newLog;
    });
  }, []);

  const toggleComplete = useCallback((exerciseId: string) => {
    setLog(prevLog => {
      const newLog = { ...prevLog };
      if (newLog[exerciseId]) {
        delete newLog[exerciseId];
      } else {
        newLog[exerciseId] = new Date().toISOString();
      }
      updateLog(newLog);
      return newLog;
    });
  }, []);

  const isCompleted = useCallback((exerciseId: string) => {
    if (!log[exerciseId]) return false;
    // This check is technically redundant due to the useEffect cleanup,
    // but it's good for safety.
    return isToday(parseISO(log[exerciseId]));
  }, [log]);

  return { isLoaded, isCompleted, toggleComplete, log, markCompleted };
}
