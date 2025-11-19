
"use client";

import { useAllSetHistory } from '@/hooks/use-all-set-history';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from "@/components/ui/chart";
import { Scatter, ScatterChart, CartesianGrid, XAxis, YAxis, ZAxis } from "recharts";
import { useMemo } from 'react';
import { exercises } from '@/lib/data';

const SHAPES = ["circle", "cross", "diamond", "square", "star", "triangle", "wye"] as const;

export function WorkoutVolumeChart() {
    const { isLoaded, allSets } = useAllSetHistory();
    
    const { chartData, exerciseMapping, chartConfig } = useMemo(() => {
        if (!allSets || allSets.length === 0) {
            return { chartData: [], exerciseMapping: new Map(), chartConfig: {} };
        }

        const exercisesWithSets = new Set(allSets.map(s => s.exerciseId));
        const exerciseMapping = new Map<string, { name: string; color: string; shape: typeof SHAPES[number]}>();
        const chartConfig: any = {};

        let colorIndex = 1;
        exercisesWithSets.forEach((exerciseId, index) => {
            const exerciseDetails = exercises.find(e => e.id === exerciseId);
            const shape = SHAPES[index % SHAPES.length];
            const color = `hsl(var(--chart-${colorIndex}))`;
            
            exerciseMapping.set(exerciseId, {
                name: exerciseDetails?.name || exerciseId,
                color,
                shape
            });

            chartConfig[exerciseDetails?.name || exerciseId] = {
                label: exerciseDetails?.name || exerciseId,
                color: color,
            };
            
            colorIndex = colorIndex === 5 ? 1 : colorIndex + 1;
        });

        const chartData = Array.from(exercisesWithSets).map(exerciseId => ({
            id: exerciseId,
            name: exerciseMapping.get(exerciseId)?.name || exerciseId,
            data: allSets.filter(set => set.exerciseId === exerciseId)
        }));

        return { chartData, exerciseMapping, chartConfig };

    }, [allSets]);
    
    if (!isLoaded) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Reps vs. Weight</CardTitle>
                    <CardDescription>Visualizing your performance...</CardDescription>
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
                    <CardTitle>Reps vs. Weight</CardTitle>
                    <CardDescription>Each point on this chart will represent a set you've logged.</CardDescription>
                </CardHeader>
                <CardContent className="h-96 flex items-center justify-center">
                    <p className="text-muted-foreground">Log some workout sets to see your progress!</p>
                </CardContent>
            </Card>
        );
    }
    
    return (
        <Card>
            <CardHeader>
                 <CardTitle>Reps vs. Weight</CardTitle>
                 <CardDescription>Each point represents a set, showing weight lifted for a number of reps.</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="h-96 w-full">
                    <ScatterChart margin={{ top: 20, left: -10, right: 20, bottom: 20 }}>
                        <CartesianGrid vertical={false} />
                         <XAxis
                            dataKey="reps"
                            type="number"
                            name="Reps"
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                            domain={['dataMin - 1', 'dataMax + 1']}
                            tickFormatter={(value) => `${value}`}
                            label={{ value: "Reps", position: 'insideBottom', offset: -15 }}
                         />
                        <YAxis 
                            dataKey="weight"
                            type="number"
                            name="Weight"
                            unit="kg"
                            tickFormatter={(value) => `${value}kg`}
                            domain={['dataMin - 5', 'dataMax + 5']}
                            label={{ value: "Weight (kg)", angle: -90, position: 'insideLeft', offset: 10 }}
                        />
                         <ZAxis dataKey="id" type="category" name="Exercise" />
                        <ChartTooltip
                            cursor={{ strokeDasharray: '3 3' }}
                            content={<ChartTooltipContent
                                labelFormatter={(value, payload) => {
                                     const exerciseId = payload?.[0]?.payload?.exerciseId;
                                     if(exerciseId) {
                                         return exerciseMapping.get(exerciseId)?.name || 'Unknown';
                                     }
                                     return "Set";
                                }}
                                formatter={(value, name) => {
                                    if(name === 'weight') return `${value} kg`;
                                    if(name === 'reps') return `${value} reps`;
                                    return value;
                                }}
                                indicator='dot'
                                className="bg-card"
                            />}
                        />
                        {chartData.map((series) => (
                           <Scatter 
                                key={series.id}
                                data={series.data} 
                                name={series.name}
                                fill={exerciseMapping.get(series.id)?.color || '#8884d8'}
                                shape={exerciseMapping.get(series.id)?.shape || 'circle'}
                           />
                        ))}
                        <ChartLegend content={<ChartLegendContent />} />
                    </ScatterChart>
                </ChartContainer>
            </CardContent>
        </Card>
    );
}
