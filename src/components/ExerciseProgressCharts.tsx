
"use client";

import { useAllSetHistory } from '@/hooks/use-all-set-history';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { LineChart, CartesianGrid, XAxis, YAxis, Line, Dot } from "recharts";
import { useMemo } from 'react';
import { exercises } from '@/lib/data';
import { format, parseISO } from 'date-fns';

const chartConfig = {
  volume: {
    label: "Volume (kg)",
    color: "hsl(var(--primary))",
  },
};

export function ExerciseProgressCharts() {
    const { isLoaded, allSets } = useAllSetHistory();
    
    const chartDataByExercise = useMemo(() => {
        if (!allSets || allSets.length === 0) {
            return new Map();
        }

        const dataMap = new Map<string, { date: string, volume: number }[]>();

        allSets.forEach(set => {
            const date = format(parseISO(set.date), 'yyyy-MM-dd');
            const volume = set.reps * set.weight;
            
            const exerciseData = dataMap.get(set.exerciseId) || [];
            
            const dayData = exerciseData.find(d => d.date === date);

            if (dayData) {
                dayData.volume += volume;
            } else {
                exerciseData.push({ date, volume });
            }
            dataMap.set(set.exerciseId, exerciseData);
        });
        
        // Sort each exercise's data by date
        dataMap.forEach((data) => {
            data.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        });

        return dataMap;

    }, [allSets]);
    
    if (!isLoaded) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Performance</CardTitle>
                    <CardDescription>Visualizing your performance...</CardDescription>
                </CardHeader>
                <CardContent className="h-96 flex items-center justify-center">
                    <p className="text-muted-foreground">Loading chart data...</p>
                </CardContent>
            </Card>
        );
    }

    if (chartDataByExercise.size === 0) {
         return (
            <Card>
                <CardHeader>
                    <CardTitle>Performance</CardTitle>
                    <CardDescription>Your workout progress will be shown here.</CardDescription>
                </CardHeader>
                <CardContent className="h-96 flex items-center justify-center">
                    <p className="text-muted-foreground">Log some workout sets to see your progress!</p>
                </CardContent>
            </Card>
        );
    }
    
    return (
        <div className="space-y-8">
            {[...chartDataByExercise.keys()].map(exerciseId => {
                const data = chartDataByExercise.get(exerciseId);
                const exerciseInfo = exercises.find(ex => ex.id === exerciseId);
                
                if (!data || !exerciseInfo) return null;

                return (
                    <Card key={exerciseId}>
                        <CardHeader>
                             <CardTitle>{exerciseInfo.name}</CardTitle>
                             <CardDescription>Your daily workout volume for {exerciseInfo.name}.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ChartContainer config={chartConfig} className="h-72 w-full">
                                <LineChart
                                    accessibilityLayer
                                    data={data}
                                    margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                                >
                                    <CartesianGrid vertical={false} />
                                     <XAxis
                                        dataKey="date"
                                        tickLine={false}
                                        axisLine={false}
                                        tickMargin={8}
                                        tickFormatter={(value) => format(parseISO(value), "MMM d")}
                                     />
                                    <YAxis 
                                        dataKey="volume"
                                        tickLine={false}
                                        axisLine={false}
                                        tickMargin={8}
                                        unit="kg"
                                    />
                                    <ChartTooltip
                                        cursor={{ strokeDasharray: '3 3' }}
                                        content={<ChartTooltipContent
                                            formatter={(value) => [`${value} kg`, 'Volume']}
                                            labelFormatter={(label) => format(parseISO(label), "eeee, MMM d")}
                                            indicator='dot'
                                            className="bg-card"
                                        />}
                                    />
                                    <Line
                                        dataKey="volume"
                                        type="monotone"
                                        stroke="hsl(var(--primary))"
                                        strokeWidth={2}
                                        dot={({ cx, cy, payload }) => (
                                          <Dot
                                            key={payload.date}
                                            r={4}
                                            cx={cx}
                                            cy={cy}
                                            fill="hsl(var(--background))"
                                            stroke="hsl(var(--primary))"
                                            strokeWidth={2}
                                          />
                                        )}
                                        activeDot={{
                                           r: 6,
                                           fill: "hsl(var(--primary))",
                                           stroke: "hsl(var(--primary))",
                                        }}
                                    />
                                </LineChart>
                            </ChartContainer>
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
}
