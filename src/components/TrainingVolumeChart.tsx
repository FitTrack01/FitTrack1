"use client";

import { useAllSetHistory } from '@/hooks/use-all-set-history';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartStyle } from "@/components/ui/chart";
import { Bar, BarChart, XAxis, YAxis } from "recharts";
import { format } from "date-fns";
import { useMemo } from 'react';

export function TrainingVolumeChart() {
    const { history, isLoaded } = useAllSetHistory();

    const chartData = useMemo(() => {
        if (!history || history.length === 0) return [];
        
        const volumeByDay: { [key: string]: number } = {};
        
        history.forEach(set => {
            const day = format(new Date(set.date), 'yyyy-MM-dd');
            const volume = set.weight * set.reps;
            if (volumeByDay[day]) {
                volumeByDay[day] += volume;
            } else {
                volumeByDay[day] = volume;
            }
        });

        return Object.entries(volumeByDay)
            .map(([date, volume]) => ({ date, volume: Math.round(volume) }))
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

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
                    <CardTitle>Training Volume</CardTitle>
                    <CardDescription>Visualizing your total weight lifted over time.</CardDescription>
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
                <CardTitle>Training Volume</CardTitle>
                <CardDescription>Total volume (Weight x Reps) lifted per day.</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="h-72 w-full">
                    <BarChart accessibilityLayer data={chartData}>
                        <XAxis
                            dataKey="date"
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                            tickFormatter={(value) => format(new Date(value), "MMM d")}
                        />
                        <YAxis 
                            stroke="#888888"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(value) => `${value} kg`}
                        />
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent 
                                labelFormatter={(label) => format(new Date(label), "eeee, MMM d")}
                                formatter={(value) => `${value} kg`}
                            />}
                        />
                        <Bar dataKey="volume" fill="var(--color-volume)" radius={4} />
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>
    );
}