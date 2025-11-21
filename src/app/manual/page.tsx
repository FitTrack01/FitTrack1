import Link from 'next/link';
import { bodyParts, type BodyPart } from '@/lib/types';
import { getIconForBodyPart } from '@/components/icons';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function ManualWorkoutPage() {
  return (
    <div className="flex flex-col min-h-dvh bg-background">
      <header className="p-4 sm:p-6 flex items-center gap-4 sticky top-0 bg-background/80 backdrop-blur-sm z-10 border-b">
        <Button asChild variant="outline" size="icon">
          <Link href="/" aria-label="Back to homepage">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground font-headline">
          Manual Workout
        </h1>
      </header>
      <main className="flex-1 px-4 py-8">
        <section id="exercises-by-body-part" className="max-w-4xl mx-auto">
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(bodyParts as readonly BodyPart[]).map((part) => {
              const Icon = getIconForBodyPart(part);
              return (
                <Link
                  href={`/exercises/${part.toLowerCase()}`}
                  key={part}
                  className="group"
                  aria-label={`View exercises for ${part}`}
                >
                  <Card className="w-full h-full overflow-hidden relative rounded-xl shadow-sm border-2 border-transparent hover:border-primary hover:shadow-lg transition-all duration-300 ease-in-out transform hover:-translate-y-1">
                     <CardContent className="p-6 flex flex-col items-center justify-center text-center gap-4">
                        {Icon && <Icon className="w-12 h-12 text-primary" />}
                        <span className="text-xl font-bold">{part}</span>
                        <div className="absolute bottom-4 right-4 p-2 bg-muted/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                            <ArrowRight className="w-5 h-5 text-primary" />
                        </div>
                     </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
