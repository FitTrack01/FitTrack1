
"use client";

import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useWorkoutPlan } from "@/hooks/use-workout-plan";
import { BellRing } from "lucide-react";
import { useEffect, useState, useCallback } from "react";

const NOTIFICATION_TIME = 9; // 9 AM

// Helper to check if a reminder has been scheduled for today
const hasScheduledReminderToday = () => {
    const lastScheduled = localStorage.getItem('fittrack-reminder-scheduled-date');
    if (!lastScheduled) return false;
    return lastScheduled === new Date().toISOString().split('T')[0];
};

// Helper to mark that a reminder has been scheduled for today
const markReminderScheduledForToday = () => {
    localStorage.setItem('fittrack-reminder-scheduled-date', new Date().toISOString().split('T')[0]);
};

export function NotificationButton() {
    const { toast } = useToast();
    const [permission, setPermission] = useState<"default" | "denied" | "granted">("default");
    const [isClient, setIsClient] = useState(false);
    const { activePlan, isLoaded: isPlanLoaded } = useWorkoutPlan();

    useEffect(() => {
        setIsClient(true);
        if ("Notification" in window) {
            setPermission(Notification.permission);
        }
    }, []);

    const scheduleDailyReminder = useCallback(() => {
        if (hasScheduledReminderToday()) {
            console.log("Reminder already scheduled for today.");
            return;
        }

        const now = new Date();
        const notificationDate = new Date();
        notificationDate.setHours(NOTIFICATION_TIME, 0, 0, 0);

        let timeoutMs;
        if (now > notificationDate) {
            // It's past 9 AM, schedule for tomorrow
            notificationDate.setDate(now.getDate() + 1);
            timeoutMs = notificationDate.getTime() - now.getTime();
        } else {
            // It's before 9 AM, schedule for today
            timeoutMs = notificationDate.getTime() - now.getTime();
        }
        
        console.log(`Scheduling reminder in ${timeoutMs / 1000 / 60} minutes.`);

        setTimeout(() => {
            new Notification("FitTrack Workout Reminder", {
                body: "Time for your daily workout! Let's get moving.",
                icon: "/favicon.ico", // Ensure you have a favicon
            });
            // After showing today's notification, this will run again tomorrow when the component mounts.
        }, timeoutMs);

        markReminderScheduledForToday();
        
        toast({
            title: "Daily Reminders Set",
            description: `You'll be reminded for your workout at ${NOTIFICATION_TIME}:00 AM.`,
        });

    }, []);

    useEffect(() => {
        if (isClient && permission === "granted" && activePlan && isPlanLoaded) {
            scheduleDailyReminder();
        }
    }, [isClient, permission, activePlan, isPlanLoaded, scheduleDailyReminder]);

    const handleRequestPermission = async () => {
        if (!isClient || !("Notification" in window)) {
            toast({
                title: "Unsupported Browser",
                description: "This browser does not support desktop notifications.",
                variant: "destructive",
            });
            return;
        }

        if (Notification.permission === "granted") {
            toast({
                title: "Notifications Already Enabled",
                description: "You're all set for workout reminders!",
            });
            if (activePlan) {
                scheduleDailyReminder();
            }
            return;
        }

        if (Notification.permission === "denied") {
            toast({
                title: "Permission Denied",
                description: "Please enable notifications in your browser settings to receive reminders.",
                variant: "destructive",
            });
            return;
        }

        const result = await Notification.requestPermission();
        setPermission(result);
        if (result === 'granted') {
            toast({
                title: "Notifications Enabled!",
                description: "You'll receive reminders for your workouts. Great job!",
            });
            new Notification("Welcome to FitTrack Reminders!", {
                body: "Thanks for enabling notifications! We'll help you stay on track.",
            });
            if (activePlan) {
                scheduleDailyReminder();
            }
        } else {
            toast({
                title: "Notifications Not Enabled",
                description: "You can enable them anytime from this button.",
            });
        }
    }

    if (!isClient || permission === 'granted' || !('Notification' in window)) {
        return null;
    }

    return (
        <Button onClick={handleRequestPermission} variant="outline" size="sm">
            <BellRing className="mr-2 h-4 w-4" />
            Enable Reminders
        </Button>
    )
}
