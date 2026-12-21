import Link from "next/link";
import { ChevronRight, ClipboardCheck, RotateCcw } from "lucide-react";
import type { RefObject } from "react";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

type Result = { id: string; prompt: string; correct: boolean };

export function PracticeResults({
  results,
  catalogHref,
  heading,
  onReview,
  onRetry,
}: {
  results: Result[];
  catalogHref: string;
  heading: RefObject<HTMLHeadingElement | null>;
  onReview: (index: number) => void;
  onRetry: () => void;
}) {
  const total = results.length;
  const correct = results.filter((result) => result.correct).length;
  const percent = Math.round((correct / total) * 100);

  return (
    <section aria-labelledby="practice-results" className="grid gap-5 pb-16">
      <Card className="overflow-hidden py-0 shadow-none">
        <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(17rem,0.65fr)]">
          <CardHeader className="content-center gap-3 px-5 py-6 sm:px-8 sm:py-8">
            <span className="grid size-11 place-items-center rounded-lg bg-accent text-primary">
              <ClipboardCheck className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="practice-results" ref={heading} tabIndex={-1} className="text-2xl font-bold tracking-tight outline-none sm:text-3xl">
                Practice results
              </h2>
              <CardDescription className="mt-1.5">You checked all {total} questions in this topic.</CardDescription>
            </div>
            <div className="mt-1 flex flex-wrap gap-2">
              <Button type="button" className="min-h-11" onClick={onRetry}>
                <RotateCcw aria-hidden="true" /> Retry this set
              </Button>
              <Button asChild variant="outline" className="min-h-11">
                <Link href={catalogHref}>Question bank</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col justify-center bg-primary px-5 py-6 text-primary-foreground sm:px-8 sm:py-8">
            <p className="text-sm font-medium text-blue-100">Your score</p>
            <div className="mt-1 mb-3 flex items-baseline justify-between gap-3 tabular-nums">
              <p className="text-5xl font-bold tracking-tight">{correct}<span className="text-2xl font-medium text-blue-100"> / {total}</span></p>
              <span className="text-lg font-semibold">{percent}%</span>
            </div>
            <Progress aria-label="Score" aria-valuetext={correct + " of " + total + " correct"}
              value={percent} className="bg-white/25 [&_[data-slot=progress-indicator]]:bg-white" />
            <dl className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-blue-50 tabular-nums">
              <div className="flex gap-1.5"><dt>Correct</dt><dd className="font-semibold">{correct}</dd></div>
              <div className="flex gap-1.5"><dt>Incorrect</dt><dd className="font-semibold">{total - correct}</dd></div>
            </dl>
          </CardContent>
        </div>
      </Card>
      <Card className="gap-0 overflow-hidden py-0 shadow-none">
        <CardHeader className="gap-1 border-b bg-muted/60 px-4 py-4 sm:px-6">
          <h3 className="text-base font-semibold">Review answers</h3>
          <CardDescription>Select a question to see your answer and the explanation.</CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <ol className="divide-y divide-border">
            {results.map(({ id, prompt, correct: answeredCorrectly }, index) => (
              <li key={id}>
                <Button type="button" variant="ghost" onClick={() => onReview(index)}
                  className="grid h-auto min-h-14 w-full grid-cols-[auto_minmax(0,1fr)_auto] justify-items-start gap-x-3 gap-y-1.5 rounded-none px-4 py-3 text-left font-normal whitespace-normal focus-visible:ring-inset sm:grid-cols-[auto_minmax(0,1fr)_auto_auto] sm:px-6">
                  <span className="grid size-8 place-items-center rounded-md bg-muted font-medium text-muted-foreground tabular-nums">
                    <span className="sr-only">Review question </span>{index + 1}
                  </span>
                  <span className="text-sm leading-snug [overflow-wrap:anywhere]">{prompt}</span>
                  <Badge variant="outline" className={cn(
                    "col-start-2 row-start-2 sm:col-start-3 sm:row-start-1",
                    answeredCorrectly
                      ? "border-success-border bg-success-soft text-success"
                      : "border-destructive-border bg-destructive-soft text-destructive",
                  )}>
                    {answeredCorrectly ? "Correct" : "Incorrect"}
                  </Badge>
                  <ChevronRight className="col-start-3 row-start-1 text-muted-foreground sm:col-start-4" aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </section>
  );
}
