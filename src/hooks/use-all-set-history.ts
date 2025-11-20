
"use client";

import { useState, useEffect } from 'react';
import type { WorkoutSet } from '@/lib/types';
import { exercises } from '@/lib/data';
import { setHistoryEmitter } from '@/lib/events';
import { isToday, parseISO } from 'date-fns';

const getStorageKey = (exerciseId: string) => `fittrack-set-history-${exerciseId}`;

async function fetchAllSets(): Promise<WorkoutSet[]> {
    let allSets: WorkoutSet[] = [];
    
    for (const exercise of exercises) {
        try {
            const storedSets = localStorage.getItem(getStorageKey(exercise.id));
            if (storedSets) {
                const parsedSets: WorkoutSet[] = JSON.parse(storedSets);
                // Ensure we only add sets from today
                const todaysSets = parsedSets.filter(set => isToday(parseISO(set.date)));
                allSets = allSets.concat(todaysSets);
            }
        } catch (error) {
            console.error(`Failed to parse set history for exercise ${exercise.id}:`, error);
        }
    }
    
    return allSets;
}

export function useAllSetHistory() {
  const [allSets, setAllSets] = useState<WorkoutSet[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const refreshHistory = async () => {
    setIsLoaded(false);
    const sets = await fetchAllSets();
    setAllSets(sets);
    setIsLoaded(true);
  };
  
  useEffect(() => {
    refreshHistory();

    setHistoryEmitter.on('setLogged', refreshHistory);

    return () => {
      setHistoryEmitter.off('setLogged', refreshHistory);
    };
  }, []);

  return { isLoaded, allSets, refreshHistory };
}
