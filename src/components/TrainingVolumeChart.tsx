
"use client";

import { useAllSetHistory } from '@/hooks/use-all-set-history';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Bar, BarChart, XAxis, YAxis } from "recharts";
import { useMemo } from 'react';

export function TrainingVolumeChart() {
    const { history, isLoaded } = useAllSetHistory();

    const chartData = useMemo(() => {
        if (!history || history.length === 0) return [];
        
        const volumeByReps: { [key: number]: number } = {};
        
        history.forEach(set => {
            const volume = set.weight * set.reps;
            if (volumeByReps[set.reps]) {
                volumeByReps[set.reps] += volume;
            } else {
                volumeByReps[set.reps] = volume;
            }
        });

        return Object.entries(volumeByReps)
            .map(([reps, volume]) => ({ reps: parseInt(reps, 10), volume: Math.round(volume) }))
            .sort((a, b) => a.reps - b.reps);

    }, [history]);
    
    if (!isLoaded) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Training Volume</CardTitle>
                    <CardDescription>Visualizing your total weight lifted over time.</CardDescription>
                </CardHeader>
                <CardContent className="h-72 flex items-center justify-center">
                    <p className="text-muted-foreground">Loading chart data...</p>
                </CardContent>
            </Card>
        );
    }
    
    if (chartData.length === 0) {
        return (
             <Card>
                <CardHeader>
                    <CardTitle>Training Volume by Reps</CardTitle>
                    <CardDescription>Visualizing your total weight lifted per repetition range.</CardDescription>
                </CardHeader>
                <CardContent className="h-72 flex items-center justify-center">
                    <p className="text-muted-foreground">Log some workouts to see your training volume.</p>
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
                <CardTitle>Training Volume by Reps</CardTitle>
                <CardDescription>Total volume (Weight x Reps) lifted per rep count.</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="h-72 w-full">
                    <BarChart accessibilityLayer data={chartData}>
                        <XAxis
                            dataKey="reps"
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                            tickFormatter={(value) => `${value} reps`}
                        />
                        <YAxis 
                            stroke="#888888"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(value) => `${value} kg`}
                            domain={[0, 500]}
                        />
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent 
                                labelFormatter={(label) => `${label} Reps`}
                                formatter={(value) => `${value} kg total volume`}
                            />}
                        />
                        <Bar dataKey="volume" fill="var(--color-volume)" radius={4} />
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>
    );
}
