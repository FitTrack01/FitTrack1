
"use client";

import { useHydration } from "@/hooks/use-hydration";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { WellnessIcons } from "@/components/icons";
import { Droplets, GlassWater, Plus, Check, RefreshCw } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

export function HydrationTracker() {
  const { intake, addIntake, goal, percentage, isLoaded, resetIntake } = useHydration();
  const isGoalReached = intake >= goal;

  if (!isLoaded) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Droplets className="w-6 h-6 text-blue-400" />
            Hydration Tracker
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-24 flex items-center justify-center">
            <p>Loading...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Droplets className="w-6 h-6 text-blue-500" />
          Hydration Tracker
        </CardTitle>
        <CardDescription>
          {isGoalReached 
            ? "You've reached your daily hydration goal. Great job!" 
            : "Log your water intake to stay hydrated throughout the day."
          }
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="text-center relative">
          <p className="text-4xl font-bold text-blue-500">{intake}<span className="text-lg font-medium text-muted-foreground">ml</span></p>
          <p className="text-sm text-muted-foreground">Goal: {goal}ml</p>
           <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon" className="absolute top-0 right-0 text-muted-foreground hover:text-destructive">
                    <RefreshCw className="h-4 w-4" />
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                <AlertDialogTitle>Reset Hydration?</AlertDialogTitle>
                <AlertDialogDescription>
                    This will reset your daily water intake to 0 ml. Are you sure?
                </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={resetIntake}>Reset</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
            </AlertDialog>
        </div>
        
        <Progress value={percentage} className="h-3 [&>div]:bg-blue-500" />

        <div className="grid grid-cols-2 gap-4">
          <Button variant="outline" onClick={() => addIntake(250)} disabled={isGoalReached} className="py-6 text-lg">
            <Plus className="mr-2 h-5 w-5" /> 250 ml
          </Button>
          <Button variant="outline" onClick={() => addIntake(500)} disabled={isGoalReached} className="py-6 text-lg">
            <Plus className="mr-2 h-5 w-5" /> 500 ml
          </Button>
        </div>
        
        {isGoalReached && (
          <div className="flex items-center justify-center text-green-600 font-medium">
            <Check className="mr-2 h-5 w-5" />
            Daily Goal Reached!
          </div>
        )}
      </CardContent>
    </Card>
  );
}
