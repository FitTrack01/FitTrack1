"use client";

import { useDailyHabit } from "@/hooks/use-daily-habit";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { CheckCircle2 } from 'lucide-react';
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
      className={`transition-all duration-300 ${
        isCompleted ? "bg-primary/10 border-primary/50" : "bg-card"
      }`}
    >
      <Label htmlFor={habitId} className="cursor-pointer">
        <CardContent className="p-4 flex items-center gap-4">
          <div className="flex-shrink-0">
            {isCompleted ? (
              <CheckCircle2 className="h-8 w-8 text-primary" />
            ) : (
              <Icon className="h-8 w-8 text-muted-foreground" />
            )}
          </div>
          <div className="flex-1">
            <p className="text-lg font-semibold cursor-pointer">
              {title}
            </p>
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
      </Label>
    </Card>
  );
}
