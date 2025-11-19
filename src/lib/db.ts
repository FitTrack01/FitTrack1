
import { firestore } from '@/firebase';
import { collection, getDocs, doc, getDoc, setDoc } from 'firebase/firestore';
import type { Exercise } from './types';

// Helper to convert Firestore doc data to Exercise type
function toExercise(doc: any): Exercise {
  const data = doc.data();
  return {
    id: doc.id,
    ...data,
  } as Exercise;
}

export async function getExercises(): Promise<Exercise[]> {
  try {
    const exercisesCol = collection(firestore, 'exercises');
    const exercisesSnapshot = await getDocs(exercisesCol);
    const exercisesList = exercisesSnapshot.docs.map(doc => toExercise(doc));
    return exercisesList;
  } catch (error) {
    console.error("Error fetching exercises:", error);
    return [];
  }
}

export async function getExercise(id: string): Promise<Exercise | null> {
  try {
    const exerciseRef = doc(firestore, 'exercises', id);
    const exerciseSnap = await getDoc(exerciseRef);
    if (exerciseSnap.exists()) {
      return toExercise(exerciseSnap);
    }
    return null;
  } catch (error) {
    console.error(`Error fetching exercise ${id}:`, error);
    return null;
  }
}

export async function addExercise(exercise: Exercise): Promise<void> {
    try {
        const exerciseRef = doc(firestore, 'exercises', exercise.id);
        await setDoc(exerciseRef, exercise);
    } catch (error) {
        console.error(`Error adding exercise ${exercise.id}:`, error);
        throw error; // Re-throw the error to be handled by the caller
    }
}

    