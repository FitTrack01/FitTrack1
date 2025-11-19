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
      if (storedLog) {
        // Filter out old entries
        const parsedLog: ExerciseLog = JSON.parse(storedLog);
        const todayLog: ExerciseLog = {};
        for (const exerciseId in parsedLog) {
          if (isToday(parseISO(parsedLog[exerciseId]))) {
            todayLog[exerciseId] = parsedLog[exerciseId];
          }
        }
        setLog(todayLog);
        // **FIX**: Save the cleaned log back to storage to remove old entries
        localStorage.setItem(STORAGE_KEY, JSON.stringify(todayLog));
      }
    } catch (error) {
      console.error("Failed to parse exercise log from localStorage", error);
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
    return isToday(parseISO(log[exerciseId]));
  }, [log]);

  return { isLoaded, isCompleted, toggleComplete, log, markCompleted };
}
