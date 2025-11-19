"use client";

import { useDailyHabit } from "@/hooks/use-daily-habit";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { CheckCircle2, Circle } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface DailyHabitCardProps {
  habitId: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

export function DailyHabitCard({ habitId, title, description, icon: Icon }: DailyHabitCardProps) {
  const { isCompleted, toggle, isLoaded } = useDailyHabit(habitId);
  
  if (!isLoaded) {
    return (
        <Card className="h-24 flex items-center justify-center">
            <p>Loading...</p>
        </Card>
    );
  }

  return (
    <Card
      onClick={toggle}
      className={`transition-all duration-300 cursor-pointer ${
        isCompleted ? "bg-primary/10 border-primary/50" : "bg-card"
      }`}
    >
      <CardContent className="p-4 flex items-center gap-4">
        <div className="flex-shrink-0">
          {isCompleted ? (
            <CheckCircle2 className="h-8 w-8 text-primary" />
          ) : (
            <Icon className="h-8 w-8 text-muted-foreground" />
          )}
        </div>
        <div className="flex-1">
          <Label htmlFor={habitId} className="text-lg font-semibold cursor-pointer">
            {title}
          </Label>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <Checkbox
          id={habitId}
          checked={isCompleted}
          onCheckedChange={toggle}
          className="h-6 w-6"
          aria-label={`Mark ${title} as complete`}
        />
      </CardContent>
    </Card>
  );
}
