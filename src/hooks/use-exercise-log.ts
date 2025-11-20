
"use client";

import { useState, useEffect, useCallback } from 'react';
import { isSameDay, parseISO } from 'date-fns';

const STORAGE_KEY = 'fittrack-exercise-log';

// Stores a record of exerciseId to the ISO date string of completion.
export type ExerciseLog = Record<string, string>;

// This function gets all logs, not just for today.
const getFullLog = (): ExerciseLog => {
  try {
    const storedLog = localStorage.getItem(STORAGE_KEY);
    if (storedLog) {
      return JSON.parse(storedLog);
    }
  } catch (error) {
    console.error("Failed to parse exercise log from localStorage", error);
  }
  return {};
};

export function useExerciseLog() {
  const [log, setLog] = useState<ExerciseLog>({});
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setLog(getFullLog());
    setIsLoaded(true);
  }, []);
  
  const updateLog = (newLog: ExerciseLog) => {
     try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newLog));
        setLog(newLog);
      } catch (error) {
        console.error("Failed to save exercise log to localStorage", error);
      }
  }

  const toggleComplete = useCallback((exerciseId: string, date: Date = new Date()) => {
    const fullLog = getFullLog();
    const completionDateStr = fullLog[exerciseId];
    
    // Check if the exercise was completed on the given date
    const isCurrentlyCompletedOnDate = !!(completionDateStr && isSameDay(parseISO(completionDateStr), date));
    
    if (isCurrentlyCompletedOnDate) {
      // If it's already completed for this date, un-complete it by removing the entry.
      // This is a simplification. A more robust solution for multiple completions would store an array of dates.
      delete fullLog[exerciseId];
    } else {
      // If not completed on this date, mark it as completed for this date.
      fullLog[exerciseId] = date.toISOString();
    }
    
    updateLog(fullLog);
  }, []);
  
  const isCompleted = useCallback((exerciseId: string, date: Date = new Date()) => {
    const completionDateStr = log[exerciseId];
    if (!completionDateStr) {
      return false;
    }
    // Check if the exercise was completed on the *specific date* passed to the function.
    return isSameDay(parseISO(completionDateStr), date);
  }, [log]);

  return { isLoaded, isCompleted, toggleComplete, log };
}
