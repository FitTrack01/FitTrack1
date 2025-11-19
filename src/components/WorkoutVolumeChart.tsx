
"use client";

import { useAllSetHistory } from '@/hooks/use-all-set-history';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, LabelList } from "recharts";
import { useMemo } from 'react';

export function WorkoutVolumeChart() {
    const { isLoaded, allSets } = useAllSetHistory();
    
    const chartData = useMemo(() => {
        if (!allSets || allSets.length === 0) {
            return [];
        }

        const maxWeightByRep: Record<string, number> = {};

        allSets.forEach(set => {
            const currentMax = maxWeightByRep[set.reps] || 0;
            if (set.weight > currentMax) {
                maxWeightByRep[set.reps] = set.weight;
            }
        });
        
        return Object.entries(maxWeightByRep).map(([reps, weight]) => ({
            reps: parseInt(reps),
            weight,
        })).sort((a,b) => a.reps - b.reps);

    }, [allSets]);
    
    if (!isLoaded) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Max Weight per Rep</CardTitle>
                    <CardDescription>Calculating your personal records...</CardDescription>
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
                    <CardTitle>Max Weight per Rep</CardTitle>
                    <CardDescription>Your max weight for different rep ranges will be shown here.</CardDescription>
                </CardHeader>
                <CardContent className="h-96 flex items-center justify-center">
                    <p className="text-muted-foreground">No workout sets logged yet.</p>
                </CardContent>
            </Card>
        );
    }
    
    const chartConfig = {
      weight: {
        label: "Weight (kg)",
        color: "hsl(var(--primary))",
      },
    };

    return (
        <Card>
            <CardHeader>
                 <CardTitle>Max Weight per Rep</CardTitle>
                 <CardDescription>Your personal best weight for each rep count.</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="h-96 w-full">
                    <BarChart accessibilityLayer data={chartData} margin={{ top: 20, left: -10, right: 10 }}>
                        <CartesianGrid vertical={false} />
                         <XAxis
                            dataKey="reps"
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                            tickFormatter={(value) => `${value} reps`}
                         />
                        <YAxis 
                            dataKey="weight"
                            tickFormatter={(value) => `${value}kg`}
                        />
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent
                                indicator='line'
                                labelClassName="font-semibold"
                                className="bg-card"
                            />}
                        />
                         <Bar dataKey="weight" radius={8} fill="hsl(var(--primary))">
                            <LabelList
                                dataKey="weight"
                                position="top"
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
