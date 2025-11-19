
"use client";

import { useState, useEffect, useMemo } from 'react';
import type { WorkoutSet } from '@/lib/types';
import { exercises } from '@/lib/data';
import { eachDayOfInterval, format, parseISO, subDays } from 'date-fns';

const getStorageKey = (exerciseId: string) => `fittrack-set-history-${exerciseId}`;

// Constants for Fitness/Fatigue calculation
const FATIGUE_DAYS = 7; // Acute Training Load (ATL)
const FITNESS_DAYS = 42; // Chronic Training Load (CTL)

export function useFitnessFatigue() {
  const [dailyVolumes, setDailyVolumes] = useState<Record<string, number>>({});
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const allSets: WorkoutSet[] = [];
      exercises.forEach(exercise => {
        const storedSets = localStorage.getItem(getStorageKey(exercise.id));
        if (storedSets) {
          allSets.push(...JSON.parse(storedSets));
        }
      });
      
      const volumes: Record<string, number> = {};
      allSets.forEach(set => {
        const date = format(parseISO(set.date), 'yyyy-MM-dd');
        const volume = set.weight * set.reps;
        volumes[date] = (volumes[date] || 0) + volume;
      });
      
      setDailyVolumes(volumes);
    } catch (error) {
      console.error("Failed to parse set history from localStorage", error);
    }
    setIsLoaded(true);
  }, []);

  const chartData = useMemo(() => {
    if (Object.keys(dailyVolumes).length === 0) {
        // Generate placeholder data for the last 6 months if no real data
        const endDate = new Date();
        const startDate = subDays(endDate, 180);
        const interval = eachDayOfInterval({ start: startDate, end: endDate });

        let lastFitness = 50;
        let lastFatigue = 40;
        
        return interval.map(day => {
            const dateStr = format(day, 'MMM');
            
            // Simulate some data fluctuation
            const fitnessChange = (Math.random() - 0.45) * 3;
            const fatigueChange = (Math.random() - 0.5) * 5;
            
            lastFitness = Math.max(20, Math.min(80, lastFitness + fitnessChange));
            lastFatigue = Math.max(10, Math.min(90, lastFatigue + fatigueChange + Math.sin(day.getTime() / (1000 * 60 * 60 * 24 * 7)) * 10));

            return {
                name: dateStr,
                fitness: Math.round(lastFitness),
                fatigue: Math.round(lastFatigue),
            };
        }).filter((_, index, arr) => index % 30 === 0 || index === arr.length - 1); // Sample data monthly
    }

    const sortedDates = Object.keys(dailyVolumes).sort();
    const startDate = parseISO(sortedDates[0]);
    const endDate = new Date();
    const interval = eachDayOfInterval({ start: startDate, end: endDate });

    const data = [];
    let fatigueSum = 0;
    let fitnessSum = 0;
    
    const fatigueWindow: number[] = [];
    const fitnessWindow: number[] = [];

    for (const day of interval) {
        const dateStr = format(day, 'yyyy-MM-dd');
        const dailyVolume = dailyVolumes[dateStr] || 0;

        // Update fatigue window
        fatigueWindow.push(dailyVolume);
        fatigueSum += dailyVolume;
        if (fatigueWindow.length > FATIGUE_DAYS) {
            fatigueSum -= fatigueWindow.shift()!;
        }

        // Update fitness window
        fitnessWindow.push(dailyVolume);
        fitnessSum += dailyVolume;
        if (fitnessWindow.length > FITNESS_DAYS) {
            fitnessSum -= fitnessWindow.shift()!;
        }

        const fatigue = fatigueWindow.length > 0 ? fatigueSum / fatigueWindow.length : 0;
        const fitness = fitnessWindow.length > 0 ? fitnessSum / fitnessWindow.length : 0;

        data.push({
            name: format(day, 'MMM d'),
            fitness: Math.round(fitness / 10), // Scale for better visualization
            fatigue: Math.round(fatigue / 10), // Scale for better visualization
        });
    }
    
    // Return a sample of the data to avoid overcrowding the chart
    if (data.length > 90) {
      const step = Math.floor(data.length / 30);
      return data.filter((_, i) => i % step === 0);
    }

    return data;
  }, [dailyVolumes]);

  const latestFitnessScore = useMemo(() => {
    if (chartData.length > 0) {
      return chartData[chartData.length - 1].fitness;
    }
    return 58; // Default if no data
  }, [chartData]);

  return { isLoaded, chartData, latestFitnessScore };
}
