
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
            // Strictly filter for sets that were created today
            const todaySets = parsedSets.filter(set => {
              try {
                const setDate = parseISO(set.date);
                return isToday(setDate);
              } catch (e) {
                // Ignore sets with invalid date format
                console.warn(`Invalid date format for set in ${storageKey}:`, set);
                return false;
              }
            });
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

    // Also listen for a 'dayChanged' event or similar app-wide signal if available
    // to re-fetch when the app is left open overnight. For now, this relies on reload.

    return () => {
      setHistoryEmitter.off('setLogged', handleSetLogged);
    };
  }, [exercises]);


  return allSets;
}
