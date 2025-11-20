
"use client";

import { useState, useEffect, useCallback } from 'react';
import { isToday, parseISO } from 'date-fns';

const STORAGE_KEY = 'fittrack-exercise-log';

// Stores the completion date as an ISO string
export type ExerciseLog = Record<string, string>;

// This function now lives outside the hook and is the single source of truth for getting today's log.
const getLogForToday = (): ExerciseLog => {
  let logForToday: ExerciseLog = {};
  try {
    const storedLog = localStorage.getItem(STORAGE_KEY);
    if (storedLog) {
      const parsedLog: ExerciseLog = JSON.parse(storedLog);
      
      // Filter the parsed log to only include entries from today.
      for (const exerciseId in parsedLog) {
        if (Object.prototype.hasOwnProperty.call(parsedLog, exerciseId)) {
          const completionDate = parsedLog[exerciseId];
          if (completionDate && isToday(parseISO(completionDate))) {
            logForToday[exerciseId] = completionDate;
          }
        }
      }
    }
    // This is a good place to do a one-time cleanup on load.
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logForToday));
  } catch (error) {
    console.error("Failed to parse exercise log from localStorage", error);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({}));
  }
  return logForToday;
};

export function useExerciseLog() {
  const [log, setLog] = useState<ExerciseLog>({});
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const todaysLog = getLogForToday();
    setLog(todaysLog);
    setIsLoaded(true);
  }, []);
  
  const updateLog = (newLogEntry: Partial<ExerciseLog>) => {
     try {
        // Always start with a clean log for today.
        const currentLogForToday = getLogForToday();
        const updatedLog = { ...currentLogForToday, ...newLogEntry };
        
        // Clean up any undefined keys that may result from deletion.
        for (const key in updatedLog) {
          if (updatedLog[key] === undefined) {
            delete updatedLog[key];
          }
        }

        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedLog));
        setLog(updatedLog);
      } catch (error) {
        console.error("Failed to save exercise log to localStorage", error);
      }
  }

  const toggleComplete = useCallback((exerciseId: string) => {
    // Read the latest log for today to decide the next state.
    const currentLogForToday = getLogForToday();
    const isNowCompleted = !currentLogForToday[exerciseId];
    
    let newEntry: Partial<ExerciseLog> = {};

    if (isNowCompleted) {
        newEntry[exerciseId] = new Date().toISOString();
    } else {
        // Use undefined to signal deletion in the updateLog function.
        newEntry[exerciseId] = undefined;
    }
    
    updateLog(newEntry);
  }, []);
  
  const isCompleted = useCallback((exerciseId: string) => {
    // The component's state `log` is the source of truth for the UI.
    return !!log[exerciseId];
  }, [log]);

  return { isLoaded, isCompleted, toggleComplete, log };
}
