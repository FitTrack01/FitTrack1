
"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { CheckCircle2, Play, Timer, Pause } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';

interface DailyHabitCardProps {
  habitId: string;
  title: string;
  description: string;
  icon: LucideIcon;
  isCompleted: boolean;
  isLoaded: boolean;
  toggle: () => void;
  showCheckbox?: boolean;
}

export function DailyHabitCard({ habitId, title, description, icon: Icon, isCompleted, isLoaded, toggle, showCheckbox = true }: DailyHabitCardProps) {
  const { toast } = useToast();
  const [timerActive, setTimerActive] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(300); // 5 minutes = 300 seconds

  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;

    if (timerActive && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft(prev => prev - 1);
      }, 1000);
    } else if (timerActive && secondsLeft === 0) {
      setTimerActive(false);
      if (!isCompleted) {
        toggle();
      }
      toast({
        title: "Movement Break Complete!",
        description: "Great job taking a moment to move.",
      });
    }

    return () => clearInterval(interval);
  }, [timerActive, secondsLeft, toggle, isCompleted, toast]);
  
  // Special case for movement break to show timer UI
  if (habitId === "movement_break") {
    const minutes = Math.floor(secondsLeft / 60);
    const seconds = secondsLeft % 60;
    const progress = ((300 - secondsLeft) / 300) * 100;

    const handleTimerToggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        setTimerActive(prev => !prev);
    };

    const handleCardClick = () => {
      // For movement break, only toggle if not completed and timer isn't running
      if (!isCompleted && !timerActive) {
          setTimerActive(true);
      } else if (isCompleted) {
          toggle(); // Allow un-checking
          setSecondsLeft(300); // Reset timer
      }
    };

    if (!isLoaded) {
      return (
        <Card className="h-24 flex items-center justify-center">
            <p>Loading...</p>
        </Card>
      );
    }

    return (
        <Card
            onClick={handleCardClick}
            className={`transition-all duration-300 cursor-pointer ${
                isCompleted ? "bg-primary/10 border-primary/50" : "bg-card"
            }`}
        >
            <CardContent className="p-4">
                <div className="flex items-center gap-4">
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
                </div>

                {(timerActive || isCompleted) && (
                    <div className="mt-4 space-y-3">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-muted-foreground font-medium">
                                <Timer className="h-5 w-5" />
                                <span>{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}</span>
                            </div>
                            <Button
                                size="sm"
                                variant={timerActive ? "secondary" : "default"}
                                onClick={handleTimerToggle}
                                disabled={isCompleted}
                            >
                                {timerActive ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
                                {timerActive ? "Pause" : "Start"}
                            </Button>
                        </div>
                        <Progress value={progress} />
                    </div>
                )}
            </CardContent>
        </Card>
    );
  }
  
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
          <p className="text-lg font-semibold cursor-pointer">
            {title}
          </p>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        {showCheckbox && (
            <Checkbox
                checked={isCompleted}
                aria-label={`Mark ${title} as complete`}
                className="h-6 w-6"
            />
        )}
      </CardContent>
    </Card>
  );
}
