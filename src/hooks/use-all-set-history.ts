
"use client";

import { useState, useEffect } from 'react';
import type { WorkoutSet } from '@/lib/types';
import { getExercises } from '@/lib/data';
import { setHistoryEmitter } from '@/lib/events';
import { isToday, parseISO } from 'date-fns';

export function useAllSetHistory() {
  const [allSets, setAllSets] = useState<WorkoutSet[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const exercises = getExercises();

  useEffect(() => {
    function fetchAllSets() {
      const sets: WorkoutSet[] = [];
      try {
        exercises.forEach(exercise => {
          const storageKey = `fittrack-set-history-${exercise.id}`;
          const storedSets = localStorage.getItem(storageKey);
          if (storedSets) {
            const parsedSets: WorkoutSet[] = JSON.parse(storedSets);
            // Filter for sets that were created today
            const todaySets = parsedSets.filter(set => isToday(parseISO(set.date)));
            sets.push(...todaySets);
          }
        });
      } catch (error) {
        console.error("Failed to parse set history from localStorage", error);
      }
      setAllSets(sets.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
    }

    fetchAllSets();
    setIsLoaded(true);

    const handleSetLogged = () => {
      fetchAllSets();
    };

    setHistoryEmitter.on('setLogged', handleSetLogged);

    return () => {
      setHistoryEmitter.off('setLogged', handleSetLogged);
    };
  }, [exercises]);


  return allSets;
}

    