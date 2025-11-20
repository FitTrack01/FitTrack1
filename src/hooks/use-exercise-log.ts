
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
    
    setLog(logForToday);
    setIsLoaded(true);
  }, []);
  
  const updateLog = (newLog: ExerciseLog) => {
     try {
        const currentStoredLog = localStorage.getItem(STORAGE_KEY);
        let currentLog = {};
        if (currentStoredLog) {
          try {
            const parsedLog = JSON.parse(currentStoredLog);
            // Filter for today's entries before merging
            for (const key in parsedLog) {
                if (isToday(parseISO(parsedLog[key]))) {
                currentLog[key] = parsedLog[key];
                }
            }
          } catch(e) {
             console.error("Error parsing current log", e);
             currentLog = {};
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
    } else {
        delete newLog[exerciseId];
    }
    
    // Save the updated completion log
    updateLog(newLog);
  }, [log, updateLog]);
  
  const isCompleted = useCallback((exerciseId: string) => {
    return !!log[exerciseId];
  }, [log]);

  return { isLoaded, isCompleted, toggleComplete, log };
}
