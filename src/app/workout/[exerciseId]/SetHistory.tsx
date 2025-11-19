"use client";

import type { WorkoutSet } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { format, parseISO } from "date-fns";

export function SetHistory({ sets, isLoaded }: { sets: WorkoutSet[], isLoaded: boolean }) {
  if (!isLoaded) {
    return (
      <Card>
        <CardHeader>
            <CardTitle>Set History</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Loading history...</p>
        </CardContent>
      </Card>
    );
  }

  if (sets.length === 0) {
    return (
      <Card>
        <CardHeader>
            <CardTitle>Set History</CardTitle>
            <CardDescription>Your completed sets for this exercise will appear here.</CardDescription>
        </CardHeader>
        <CardContent className="text-center py-10">
          <p className="text-muted-foreground">No sets logged yet.</p>
        </CardContent>
      </Card>
    );
  }
  
  const sortedSets = [...sets].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <Card>
      <CardHeader>
        <CardTitle>Set History</CardTitle>
        <CardDescription>A complete log of your sets for this exercise.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {sortedSets.map((set) => (
            <div key={set.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div>
                    <p className="font-semibold">{set.weight}kg x {set.reps} reps</p>
                </div>
                <p className="text-sm text-muted-foreground">
                    {format(parseISO(set.date), "MMM d, h:mm a")}
                </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
