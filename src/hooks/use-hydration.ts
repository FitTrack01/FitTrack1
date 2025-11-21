
"use client";

import { useState, useEffect, useCallback } from 'react';
import { isToday, parseISO } from 'date-fns';

const HYDRATION_STORAGE_KEY = 'fittrack-hydration';

type HydrationState = {
  intake: number;
  date: string; // ISO date string
};

const DAILY_GOAL = 2000; // 2000ml goal

export function useHydration() {
  const [intake, setIntake] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const goal = DAILY_GOAL;

  useEffect(() => {
    try {
      const storedState = localStorage.getItem(HYDRATION_STORAGE_KEY);
      if (storedState) {
        const parsedState: HydrationState = JSON.parse(storedState);
        // Reset if it's a new day
        if (isToday(parseISO(parsedState.date))) {
          setIntake(parsedState.intake);
        } else {
          // It's a new day, so we reset
          localStorage.removeItem(HYDRATION_STORAGE_KEY);
        }
      }
    } catch (error) {
      console.error("Failed to parse hydration state from localStorage", error);
    }
    setIsLoaded(true);
  }, []);

  const saveState = (newIntake: number) => {
    try {
      const state: HydrationState = {
        intake: newIntake,
        date: new Date().toISOString(),
      };
      localStorage.setItem(HYDRATION_STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error("Failed to save hydration state to localStorage", error);
    }
  };

  const addIntake = useCallback((amount: number) => {
    setIntake(prevIntake => {
      const newIntake = Math.min(goal, prevIntake + amount);
      saveState(newIntake);
      return newIntake;
    });
  }, [goal]);

  const resetIntake = useCallback(() => {
    setIntake(0);
    saveState(0);
  }, []);
  
  const percentage = Math.min(100, (intake / goal) * 100);

  return { intake, addIntake, resetIntake, goal, percentage, isLoaded };
}
