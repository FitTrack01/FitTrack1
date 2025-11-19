"use client";

import { useAllSetHistory } from '@/hooks/use-all-set-history';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, LabelList } from "recharts";
import { useMemo } from 'react';
import { getExerciseById } from '@/lib/data';

export function WorkoutVolumeChart() {
    const { isLoaded, allSets } = useAllSetHistory();
    
    const chartData = useMemo(() => {
        if (!allSets || allSets.length === 0) {
            return [];
        }

        const volumeByExercise: Record<string, number> = {};

        allSets.forEach(set => {
            const exercise = getExerciseById(set.exerciseId);
            if (exercise) {
                const volume = set.reps * set.weight;
                volumeByExercise[exercise.name] = (volumeByExercise[exercise.name] || 0) + volume;
            }
        });
        
        return Object.entries(volumeByExercise).map(([name, volume]) => ({
            name,
            volume,
        })).sort((a,b) => b.volume - a.volume);

    }, [allSets]);
    
    if (!isLoaded) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Workout Volume</CardTitle>
                    <CardDescription>Calculating your total volume per exercise...</CardDescription>
                </CardHeader>
                <CardContent className="h-96 flex items-center justify-center">
                    <p className="text-muted-foreground">Loading chart data...</p>
                </CardContent>
            </Card>
        );
    }

    if (chartData.length === 0) {
         return (
            <Card>
                <CardHeader>
                    <CardTitle>Workout Volume</CardTitle>
                    <CardDescription>Your total volume (reps × weight) will be shown here.</CardDescription>
                </CardHeader>
                <CardContent className="h-96 flex items-center justify-center">
                    <p className="text-muted-foreground">No workout sets logged yet.</p>
                </CardContent>
            </Card>
        );
    }
    
    const chartConfig = {
      volume: {
        label: "Volume (kg)",
        color: "hsl(var(--primary))",
      },
    };

    return (
        <Card>
            <CardHeader>
                 <CardTitle>Workout Volume</CardTitle>
                 <CardDescription>Total volume (reps × weight) per exercise.</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="h-96 w-full">
                    <BarChart accessibilityLayer data={chartData} layout="vertical" margin={{ left: 10, right: 40 }}>
                        <CartesianGrid horizontal={false} />
                         <YAxis
                            dataKey="name"
                            type="category"
                            tickLine={false}
                            axisLine={false}
                            tickMargin={10}
                            width={100}
                            tick={{fontSize: 12, fill: 'hsl(var(--foreground))'}}
                         />
                        <XAxis dataKey="volume" type="number" hide />
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent
                                indicator='line'
                                labelClassName="font-semibold"
                                className="bg-card"
                            />}
                        />
                         <Bar dataKey="volume" layout="vertical" radius={5} fill="hsl(var(--primary))">
                            <LabelList
                                dataKey="volume"
                                position="right"
                                offset={8}
                                className="fill-foreground font-semibold"
                                fontSize={12}
                                formatter={(value: number) => `${value} kg`}
                            />
                         </Bar>
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>
    );
}