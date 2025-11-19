"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Pause, RefreshCw } from 'lucide-react';

export function BreathingExercise() {
  const [isAnimating, setIsAnimating] = useState(false);
  const [phase, setPhase] = useState(0); // 0: Inhale, 1: Hold, 2: Exhale, 3: Hold
  const [timer, setTimer] = useState(4);

  const phases = ["Breathe In", "Hold", "Breathe Out", "Hold"];

  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;
    if (isAnimating) {
      interval = setInterval(() => {
        setTimer(prev => {
          if (prev > 1) {
            return prev - 1;
          } else {
            setPhase(p => (p + 1) % 4);
            return 4;
          }
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isAnimating]);

  const toggleAnimation = () => {
    if (isAnimating) {
      setIsAnimating(false);
    } else {
      setIsAnimating(true);
      // If starting from a paused or reset state, ensure timer and phase are correct
      if (timer === 4 && phase !== 0) {
        setPhase(0);
      }
    }
  };

  const resetAnimation = () => {
    setIsAnimating(false);
    setPhase(0);
    setTimer(4);
  };
  
  const getDotStyle = (dotIndex: number) => {
    let baseStyle = "w-3 h-3 rounded-full transition-all duration-500";
    if (isAnimating && dotIndex === phase) {
      return `${baseStyle} bg-purple-300 scale-125`;
    }
    return `${baseStyle} bg-purple-500/50`;
  };

  return (
    <Card className="bg-accent/10 border-accent/20">
      <CardHeader>
        <CardTitle>Breathing Exercise</CardTitle>
        <CardDescription>A simple exercise to calm your mind.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center space-y-6 text-center">
        <div 
          className="relative w-48 h-48 rounded-full bg-background flex items-center justify-center transition-all duration-1000 ease-in-out"
          style={{ transform: `scale(${isAnimating ? 1 : 0.95})` }}
        >
          <div 
            className="absolute w-full h-full rounded-full bg-purple-400/20 transition-all duration-1000 ease-in-out"
            style={{ 
                transform: `scale(${isAnimating && (phase === 0 || phase === 1) ? 1 : 0.5})`,
                opacity: `${isAnimating && (phase === 0 || phase === 1) ? 1 : 0}`
            }}
          ></div>

          <div className="z-10 text-center">
            <p className="text-2xl font-semibold text-purple-800 dark:text-purple-300">{phases[phase]}</p>
            <p className="text-5xl font-bold">{timer}</p>
          </div>
        </div>

        <div className="flex items-center space-x-3 pt-2">
            <div className={getDotStyle(0)}></div>
            <div className={getDotStyle(1)}></div>
            <div className={getDotStyle(2)}></div>
            <div className={getDotStyle(3)}></div>
        </div>

        <div className="flex items-center space-x-4 pt-4">
          <Button onClick={toggleAnimation} size="lg" className="bg-purple-600 hover:bg-purple-700 text-white rounded-full w-24">
            {isAnimating ? <Pause className="mr-2 h-5 w-5" /> : <Play className="mr-2 h-5 w-5" />}
            {isAnimating ? 'Pause' : 'Start'}
          </Button>
          <Button onClick={resetAnimation} variant="outline" size="lg" className="rounded-full w-24">
            <RefreshCw className="mr-2 h-5 w-5" />
            Reset
          </Button>
        </div>
        <div className='text-center pt-2'>
            <p className='text-sm font-semibold'>Box Breathing (4-4-4-4)</p>
            <p className='text-xs text-muted-foreground'>A simple technique for relaxation.</p>
        </div>
      </CardContent>
    </Card>
  );
}
