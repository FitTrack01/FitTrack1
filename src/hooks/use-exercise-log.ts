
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

  const getLogForToday = (): ExerciseLog => {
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
      // Store only today's log back to localStorage to keep it clean.
      localStorage.setItem(STORAGE_KEY, JSON.stringify(logForToday));
    } catch (error) {
      console.error("Failed to parse exercise log from localStorage", error);
      localStorage.setItem(STORAGE_KEY, JSON.stringify({}));
    }
    return logForToday;
  };

  useEffect(() => {
    const todaysLog = getLogForToday();
    setLog(todaysLog);
    setIsLoaded(true);
  }, []);
  
  const updateLog = (newLogEntry: Partial<ExerciseLog>) => {
     try {
        const currentLogForToday = getLogForToday();
        const updatedLog = { ...currentLogForToday, ...newLogEntry };
        
        // Clean up any undefined keys that may result from deletion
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
    const currentLogForToday = getLogForToday();
    const isNowCompleted = !currentLogForToday[exerciseId];
    
    let newEntry: Partial<ExerciseLog> = {};

    if (isNowCompleted) {
        newEntry[exerciseId] = new Date().toISOString();
    } else {
        // Use undefined to signal deletion in updateLog
        newEntry[exerciseId] = undefined;
    }
    
    updateLog(newEntry);
  }, []);
  
  const isCompleted = useCallback((exerciseId: string) => {
    // We re-read from state here to ensure the UI is reactive
    return !!log[exerciseId];
  }, [log]);

  return { isLoaded, isCompleted, toggleComplete, log };
}
