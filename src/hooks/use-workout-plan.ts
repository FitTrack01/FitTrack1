
"use client";

import { useState, useEffect, useCallback } from 'react';
import type { WorkoutPlan } from '@/ai/flows/get-workout-plan';
import { differenceInDays, parseISO } from 'date-fns';

const PLAN_STORAGE_KEY = 'fittrack-workout-plan';
const START_DATE_STORAGE_KEY = 'fittrack-workout-start-date';
const CURRENT_DAY_OFFSET_KEY = 'fittrack-workout-day-offset';

export function useWorkoutPlan() {
  const [activePlan, setActivePlan] = useState<WorkoutPlan | null>(null);
  const [startDate, setStartDate] = useState<string | null>(null);
  const [dayOffset, setDayOffset] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedPlan = localStorage.getItem(PLAN_STORAGE_KEY);
      const storedStartDate = localStorage.getItem(START_DATE_STORAGE_KEY);
      const storedDayOffset = localStorage.getItem(CURRENT_DAY_OFFSET_KEY);

      if (storedPlan && storedStartDate) {
        setActivePlan(JSON.parse(storedPlan));
        setStartDate(storedStartDate);
        if (storedDayOffset) {
            setDayOffset(parseInt(storedDayOffset, 10));
        }
      }
    } catch (error) {
      console.error("Failed to parse workout plan from localStorage", error);
    }
    setIsLoaded(true);
  }, []);
  
  const savePlan = useCallback((plan: WorkoutPlan) => {
    const today = new Date().toISOString();
    try {
      localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(plan));
      localStorage.setItem(START_DATE_STORAGE_KEY, today);
      localStorage.setItem(CURRENT_DAY_OFFSET_KEY, '0');
      setActivePlan(plan);
      setStartDate(today);
      setDayOffset(0);
    } catch (error) {
       console.error("Failed to save workout plan to localStorage", error);
    }
  }, []);

  const clearPlan = useCallback(() => {
     try {
      localStorage.removeItem(PLAN_STORAGE_KEY);
      localStorage.removeItem(START_DATE_STORAGE_KEY);
      localStorage.removeItem(CURRENT_DAY_OFFSET_KEY);
      setActivePlan(null);
      setStartDate(null);
      setDayOffset(0);
    } catch (error) {
       console.error("Failed to clear workout plan from localStorage", error);
    }
  }, []);
  
  const naturalDayIndex = startDate ? differenceInDays(new Date(), parseISO(startDate)) : 0;

  const advanceDay = useCallback(() => {
      setDayOffset(prevOffset => {
          const newOffset = prevOffset + 1;
          localStorage.setItem(CURRENT_DAY_OFFSET_KEY, newOffset.toString());
          return newOffset;
      });
  }, []);

  const regressDay = useCallback(() => {
      setDayOffset(prevOffset => {
          // Prevent the effective day from becoming negative
          const newOffset = (naturalDayIndex + prevOffset > 0) ? prevOffset - 1 : prevOffset;
          localStorage.setItem(CURRENT_DAY_OFFSET_KEY, newOffset.toString());
          return newOffset;
      });
  }, [naturalDayIndex]);
  
  const currentDayIndex = naturalDayIndex + dayOffset;

  return {
    isLoaded,
    activePlan,
    startDate,
    savePlan,
    clearPlan,
    currentDayIndex,
    advanceDay,
    regressDay,
  };
}
