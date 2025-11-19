"use client";

import { useState, useEffect, useCallback } from 'react';
import { isToday, parseISO } from 'date-fns';

const getStorageKey = (habitId: string) => `fittrack-habit-${habitId}`;

type HabitState = {
  completed: boolean;
  date: string; // ISO date string
};

export function useDaily_habit(habitId: string) {
  const [isCompleted, setIsCompleted] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const storageKey = getStorageKey(habitId);

  useEffect(() => {
    try {
      const storedState = localStorage.getItem(storageKey);
      if (storedState) {
        const parsedState: HabitState = JSON.parse(storedState);
        // Reset if it's a new day
        if (isToday(parseISO(parsedState.date))) {
          setIsCompleted(parsedState.completed);
        } else {
          localStorage.removeItem(storageKey);
        }
      }
    } catch (error) {
      console.error(`Failed to parse habit state for ${habitId}`, error);
    }
    setIsLoaded(true);
  }, [habitId, storageKey]);

  const saveState = (completed: boolean) => {
    try {
      const state: HabitState = {
        completed,
        date: new Date().toISOString(),
      };
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch (error) {
      console.error(`Failed to save habit state for ${habitId}`, error);
    }
  };

  const toggle = useCallback(() => {
    setIsCompleted(prev => {
      const newState = !prev;
      saveState(newState);
      return newState;
    });
  }, [habitId]);
  
  return { isCompleted, toggle, isLoaded };
}
