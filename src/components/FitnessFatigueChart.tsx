
"use client";

import { useFitnessFatigue } from '@/hooks/use-fitness-fatigue';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Area, AreaChart, CartesianGrid, Legend, Line, LineChart, XAxis, YAxis } from "recharts";
import { useMemo } from 'react';

export function FitnessFatigueChart() {
    const { isLoaded, chartData, latestFitnessScore } = useFitnessFatigue();
    
    if (!isLoaded) {
        return (
            <Card className="bg-gray-900 text-white border-gray-700">
                <CardHeader>
                    <CardTitle>Fitness</CardTitle>
                    <CardDescription className="text-gray-400">Calculating your fitness and fatigue levels...</CardDescription>
                </CardHeader>
                <CardContent className="h-80 flex items-center justify-center">
                    <p className="text-gray-400">Loading chart data...</p>
                </CardContent>
            </Card>
        );
    }
    
    const chartConfig = {
      fitness: {
        label: "Fitness",
        color: "hsl(var(--accent))",
      },
      fatigue: {
        label: "Fatigue",
        color: "hsl(var(--primary))",
      },
    };

    return (
        <Card className="bg-gray-900 text-white border-gray-700">
            <CardHeader>
                 <div className="flex justify-between items-start">
                    <div>
                        <CardTitle className="text-lg font-normal text-gray-300">FITNESS</CardTitle>
                        <p className="text-5xl font-bold text-white">{latestFitnessScore}</p>
                    </div>
                    <div className="flex flex-col items-end text-xs">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-primary rounded-sm" />
                            <span>Fatigue</span>
                        </div>
                        <div className="flex items-center gap-2">
                             <div className="w-3 h-3 bg-accent rounded-sm" />
                            <span>Fitness</span>
                        </div>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="h-64 w-full">
                    <AreaChart accessibilityLayer data={chartData} margin={{ left: -20, right: 10, top: 10, bottom: 10 }}>
                        <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" />
                        <XAxis
                            dataKey="name"
                            tickLine={false}
                            axisLine={false}
                            tickMargin={10}
                            tickFormatter={(value) => value.substring(0, 3)}
                            stroke="rgba(255, 255, 255, 0.5)"
                        />
                         <YAxis
                            tickLine={false}
                            axisLine={false}
                            tick={false}
                            domain={[0, 'dataMax + 20']}
                         />
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent
                                indicator='line'
                                labelClassName="text-white"
                                className="bg-gray-800 border-gray-700"
                                itemStyle={{color: 'white'}}
                            />}
                        />
                        <defs>
                            <linearGradient id="fillFatigue" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.6}/>
                                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
                            </linearGradient>
                        </defs>
                        <Area
                            dataKey="fatigue"
                            type="natural"
                            fill="url(#fillFatigue)"
                            stroke="hsl(var(--primary))"
                            strokeWidth={3}
                            stackId="a"
                            dot={false}
                        />
                        <Area
                            dataKey="fitness"
                            type="natural"
                            fill="transparent"
                            stroke="hsl(var(--accent))"
                            strokeWidth={3}
                            stackId="b"
                             dot={{
                                r: 6,
                                fill: "hsl(var(--accent))",
                                fillOpacity: 0.5,
                                strokeWidth: 2,
                                stroke: 'white'
                            }}
                             activeDot={{
                                r: 8,
                                fill: "hsl(var(--accent))",
                                strokeWidth: 2,
                                stroke: 'white'
                            }}
                        />
                    </AreaChart>
                </ChartContainer>
            </CardContent>
        </Card>
    );
}


