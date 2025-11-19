
"use client";

import { useMemo, useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Dot,
} from "recharts";
import { format, parseISO } from "date-fns";
import { useAllSetHistory } from "@/hooks/use-all-set-history";
import { fetchExercises } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { bodyParts, type BodyPart, type Exercise } from "@/lib/types";

const bodyPartColors: Record<BodyPart, string> = {
  Chest: "hsl(var(--chart-1))",
  Back: "hsl(var(--chart-2))",
  Arms: "hsl(var(--chart-3))",
  Legs: "hsl(var(--chart-4))",
  Shoulders: "hsl(var(--chart-5))",
  Core: "hsl(var(--chart-6))",
};

export function BodyGroupVolumeChart() {
  const allSets = useAllSetHistory();
  const [exercises, setExercises] = useState<Exercise[]>([]);

  useEffect(() => {
    async function loadExercises() {
      const fetchedExercises = await fetchExercises();
      setExercises(fetchedExercises);
    }
    loadExercises();
  }, []);

  const data = useMemo(() => {
    if (!allSets || allSets.length === 0 || exercises.length === 0) {
      return [];
    }

    // Group sets by date and then find max weight for each body part
    const maxWeightByDateAndBodyPart: Record<string, Record<string, number>> = {};

    allSets.forEach((set) => {
      const exercise = exercises.find((ex) => ex.id === set.exerciseId);
      if (!exercise) return;

      const date = format(parseISO(set.date), "yyyy-MM-dd");
      const weight = set.weight;

      if (!maxWeightByDateAndBodyPart[date]) {
        maxWeightByDateAndBodyPart[date] = {};
      }
      
      const bodyPart = exercise.bodyPart;
      
      // If we haven't seen this body part for this date, or the new weight is heavier, update it
      if (!maxWeightByDateAndBodyPart[date][bodyPart] || weight > maxWeightByDateAndBodyPart[date][bodyPart]) {
        maxWeightByDateAndBodyPart[date][bodyPart] = weight;
      }
    });

    const chartData = Object.entries(maxWeightByDateAndBodyPart).map(
      ([date, bodyPartWeights]) => {
        return {
          date,
          ...bodyPartWeights,
        };
      }
    ).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return chartData;
  }, [allSets, exercises]);

  if (!allSets || allSets.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Performance Over Time</CardTitle>
          <CardDescription>Your workout progress per body part will appear here once you log your sets.</CardDescription>
        </CardHeader>
        <CardContent className="h-96 flex items-center justify-center">
          <p className="text-muted-foreground">No workout data yet. Go lift something!</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card/50 dark:bg-card/20 border-border/50">
       <CardHeader>
          <CardTitle>Performance Over Time</CardTitle>
          <CardDescription>Showing heaviest weight lifted per body part.</CardDescription>
        </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart
            data={data}
            margin={{
              top: 5,
              right: 30,
              left: 20,
              bottom: 40,
            }}
          >
            <defs>
              <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted-foreground) / 0.2)" />
            <XAxis
              dataKey="date"
              tickFormatter={(str) => format(parseISO(str), "MMM d")}
              stroke="hsl(var(--muted-foreground))"
              tick={{ fill: 'hsl(var(--muted-foreground))' }}
            />
            <YAxis 
                stroke="hsl(var(--muted-foreground))"
                tick={{ fill: 'hsl(var(--muted-foreground))' }}
                label={{ value: 'Heaviest Weight (kg)', angle: -90, position: 'insideLeft', fill: 'hsl(var(--foreground))', dy: 60 }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--background) / 0.8)",
                borderColor: "hsl(var(--border))",
                color: "hsl(var(--foreground))",
              }}
              labelFormatter={(label) => format(parseISO(label), "eeee, MMM d")}
              formatter={(value, name) => [`${value} kg`, name]}
            />
            <Legend wrapperStyle={{ bottom: 0 }} />
            {(bodyParts as readonly BodyPart[]).map(part => (
                 <Line
                    key={part}
                    type="monotone"
                    dataKey={part}
                    stroke={bodyPartColors[part]}
                    strokeWidth={2.5}
                    filter="url(#glow)"
                    dot={({ key, ...rest }) => <Dot key={key} {...rest} r={4} fill={bodyPartColors[part]} />}
                    activeDot={{ r: 6 }}
                />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

    