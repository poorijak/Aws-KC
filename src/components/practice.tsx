"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CircleAlert, CircleCheck } from "lucide-react";
import { cn } from "cn";
import { PracticeResults } from "@/components/practice-results";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { questionHref, type Topic, type Question } from "@/lib/questions";

type Attempt = { selected: string[]; checked: boolean };

const emptyAttempt: Attempt = { selected: [], checked: false };

function isCorrect(question: Question, attempt: Attempt) {
  return (
    attempt.selected.length === question.correctChoiceIds.length &&
    question.correctChoiceIds.every((id) => attempt.selected.includes(id))
  );
}

export function Practice({
  topic,
  initialIndex,
  catalogHref,
}: {
  topic: Topic;
  initialIndex: number;
  catalogHref: string;
}) {
  const [index, setIndex] = useState(initialIndex);
  const [attempts, setAttempts] = useState<Record<string, Attempt>>({});
  const [showResults, setShowResults] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const questions = topic.questions;
  const question = questions[index];
  const attempt = attempts[question.id] ?? emptyAttempt;
  const checked = questions.filter((item) => attempts[item.id]?.checked);
  const score = checked.filter((item) =>
    isCorrect(item, attempts[item.id]),
  ).length;
  const complete = checked.length === questions.length;

  function updateAttempt(next: Attempt) {
    setAttempts((current) => ({ ...current, [question.id]: next }));
    if (next.checked && !attempt.checked && checked.length === questions.length - 1) {
      openResults();
    }
  }

  function openResults() {
    setShowResults(true);
    requestAnimationFrame(() => heading.current?.focus());
  }

  function navigate(next: number) {
    if (next === index && !showResults) return;
    setShowResults(false);
    if (next !== index) {
      setIndex(next);
      window.history.replaceState(null, "", questionHref(topic.id, questions[next].id));
    }
    requestAnimationFrame(() => heading.current?.focus());
  }

  if (showResults && complete) {
    return (
      <PracticeResults
        results={questions.map((item) => ({
          id: item.id,
          prompt: item.prompt,
          correct: isCorrect(item, attempts[item.id]),
        }))}
        catalogHref={catalogHref}
        heading={heading}
        onReview={navigate}
        onRetry={() => {
          setAttempts({});
          navigate(0);
        }}
      />
    );
  }

  return (
    <div className="grid items-start gap-5 pb-16 lg:grid-cols-[minmax(0,1fr)_250px]">
      <QuestionCard
        key={question.id}
        question={question}
        index={index}
        total={questions.length}
        catalogHref={catalogHref}
        attempt={attempt}
        onChange={updateAttempt}
        onNavigate={navigate}
        onViewResults={complete ? openResults : undefined}
        heading={heading}
      />
      <aside aria-labelledby="progress-heading">
        <Card className="gap-3 py-4 shadow-none">
          <CardHeader className="gap-1 px-4">
            <h2 id="progress-heading" className="font-semibold">Topic progress</h2>
            <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
              <strong>{checked.length} of {questions.length}</strong> checked
            </p>
          </CardHeader>
          <CardContent className="space-y-3 px-4">
            <Progress
              aria-label="Questions checked"
              aria-valuetext={checked.length + " of " + questions.length + " checked"}
              value={(checked.length / questions.length) * 100}
            />
            <ol className="flex flex-wrap gap-1" aria-label="Go to question">
              {questions.map((item, itemIndex) => {
                const saved = attempts[item.id];
                const state = saved?.checked
                  ? isCorrect(item, saved) ? "correct" : "incorrect"
                  : "unchecked";
                return (
                  <li key={item.id}>
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      className={cn(
                        "size-10 tabular-nums aria-[current=step]:ring-2 aria-[current=step]:ring-ring",
                        state === "correct" && "border-success-border bg-success-soft text-success",
                        state === "incorrect" && "border-destructive-border bg-destructive-soft text-destructive",
                      )}
                      aria-current={itemIndex === index ? "step" : undefined}
                      aria-label={"Question " + (itemIndex + 1) + ", " + state}
                      onClick={() => navigate(itemIndex)}
                    >
                      {itemIndex + 1}
                    </Button>
                  </li>
                );
              })}
            </ol>
            {checked.length > 0 && (
              <p className="text-sm text-muted-foreground" aria-live="polite">
                {score} correct out of {checked.length} checked
              </p>
            )}
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}

type CardProps = {
  question: Question;
  index: number;
  total: number;
  catalogHref: string;
  attempt: Attempt;
  onChange: (attempt: Attempt) => void;
  onNavigate: (index: number) => void;
  onViewResults?: () => void;
  heading: React.RefObject<HTMLHeadingElement | null>;
};

function QuestionCard({
  question,
  index,
  total,
  catalogHref,
  attempt,
  onChange,
  onNavigate,
  onViewResults,
  heading,
}: CardProps) {
  const [translations, setTranslations] = useState<string[]>([]);
  const required = question.correctChoiceIds.length;
  const single = required === 1;
  const allTranslated = translations.length === question.choices.length;
  const correct = isCorrect(question, attempt);

  function toggleChoice(id: string, selected: boolean) {
    onChange({
      selected: selected
        ? [...attempt.selected, id]
        : attempt.selected.filter((choice) => choice !== id),
      checked: false,
    });
  }

  function toggleTranslation(id: string, open: boolean) {
    setTranslations((current) =>
      open ? [...current, id] : current.filter((choice) => choice !== id),
    );
  }

  const choices = question.choices.map((choice) => {
    const selected = attempt.selected.includes(choice.id);
    const translated = translations.includes(choice.id);
    const isAnswer = attempt.checked && question.correctChoiceIds.includes(choice.id);
    const isMiss = attempt.checked && selected && !isAnswer;
    const disabled = attempt.checked || (!single && !selected && attempt.selected.length === required);
    const id = question.id + "-" + choice.id;
    const letter = choice.id.toUpperCase();

    return (
      <Collapsible
        key={choice.id}
        open={translated}
        onOpenChange={(open) => toggleTranslation(choice.id, open)}
        className={cn(
          "min-w-0 rounded-lg border bg-card",
          selected && "border-primary/55 bg-accent/50",
          isAnswer && "border-success-border bg-success-soft",
          isMiss && "border-destructive-border bg-destructive-soft",
        )}
      >
        <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-2 px-3 sm:gap-x-3">
          {single ? (
            <RadioGroupItem id={id} value={choice.id} disabled={disabled} className="peer mt-4 data-[state=checked]:disabled:opacity-100" />
          ) : (
            <Checkbox
              id={id}
              name={choice.id}
              checked={selected}
              disabled={disabled}
              onCheckedChange={(checked) => toggleChoice(choice.id, checked === true)}
              className="mt-4 data-[state=checked]:disabled:opacity-100"
            />
          )}
          <Label htmlFor={id} className="min-h-12 cursor-pointer items-start gap-2 py-3.5 leading-snug font-normal peer-disabled:cursor-default peer-disabled:opacity-100">
            <span aria-hidden="true" className="font-semibold text-muted-foreground">{letter}.</span>
            <span className="min-w-0 [overflow-wrap:anywhere]">{choice.text}</span>
          </Label>
          <CollapsibleTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="my-1 min-h-10 min-w-10 px-2 text-xs text-primary data-[state=open]:bg-accent"
              aria-label={(translated ? "Hide" : "Show") + " Thai translation for choice " + letter}
            >
              {translated ? "Hide" : "TH"}
            </Button>
          </CollapsibleTrigger>
        </div>
        <CollapsibleContent className="px-3 pb-3 pl-9 text-sm text-muted-foreground sm:pl-10">
          <p lang="th" className="[overflow-wrap:anywhere]">{choice.translation}</p>
        </CollapsibleContent>
        {(isAnswer || isMiss) && (
          <Badge className={cn(
            "mb-2 ml-9 border-current/25 bg-card sm:ml-10",
            isAnswer ? "text-success" : "text-destructive",
          )}>
            {isAnswer ? "Correct answer" : "Your answer"}
          </Badge>
        )}
      </Collapsible>
    );
  });

  return (
    <Card className="min-w-0 gap-4 py-4 shadow-none sm:py-6" role="article" aria-labelledby="question-prompt">
      <CardHeader className="gap-3 px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground tabular-nums">
          <span>Question {index + 1} of {total}</span>
          <Badge variant="secondary" className="bg-accent text-accent-foreground">
            {single ? "Single choice" : "Multiple choice"}
          </Badge>
        </div>
        <h2 id="question-prompt" tabIndex={-1} ref={heading} className="text-xl leading-snug font-semibold tracking-tight [overflow-wrap:anywhere] sm:text-2xl">
          {question.prompt}
        </h2>
        <Collapsible>
          <CollapsibleTrigger asChild>
            <Button type="button" variant="ghost" size="sm" className="group -ml-2 min-h-10 px-2 text-primary">
              <span className="group-data-[state=open]:hidden">Show question translation</span>
              <span className="hidden group-data-[state=open]:inline">Hide question translation</span>
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-1 rounded-md bg-accent/70 px-3 py-2 text-sm">
            <p lang="th">{question.translation}</p>
          </CollapsibleContent>
        </Collapsible>
      </CardHeader>

      <CardContent className="px-4 sm:px-6">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!attempt.checked && attempt.selected.length === required)
              onChange({ ...attempt, checked: true });
          }}
        >
          <fieldset className="min-w-0" aria-describedby="selection-count">
            <legend id="answer-legend" className="font-semibold">
              {single ? "Select one answer" : "Select " + required + " answers"}
            </legend>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-x-2 text-sm text-muted-foreground">
              <span id="selection-count" aria-live="polite">{attempt.selected.length} of {required} selected</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="min-h-10 px-2 text-primary"
                onClick={() => setTranslations(allTranslated ? [] : question.choices.map(({ id }) => id))}
              >
                {allTranslated ? "Hide option translations" : "Translate all options"}
              </Button>
            </div>
            {single ? (
              <RadioGroup
                name={question.id}
                value={attempt.selected[0] ?? ""}
                onValueChange={(id) => onChange({ selected: [id], checked: false })}
                aria-labelledby="answer-legend"
                aria-describedby="selection-count"
                className="gap-2"
              >
                {choices}
              </RadioGroup>
            ) : (
              <div className="grid gap-2">{choices}</div>
            )}
          </fieldset>
          <div className="mt-4">
            {attempt.checked ? (
              <Button type="button" variant="outline" className="min-h-11" onClick={() => onChange(emptyAttempt)}>
                Try again
              </Button>
            ) : (
              <Button type="submit" className="min-h-11" disabled={attempt.selected.length !== required}>
                Check answer
              </Button>
            )}
          </div>
        </form>

        <div aria-live="polite">
          {attempt.checked && (
            <Alert
              role="group"
              className={cn("mt-4", correct
                ? "border-success-border bg-success-soft text-success"
                : "border-destructive-border bg-destructive-soft text-destructive")}
            >
              {correct ? <CircleCheck aria-hidden="true" /> : <CircleAlert aria-hidden="true" />}
              <AlertTitle>{correct ? "Correct" : "Incorrect"}</AlertTitle>
              <AlertDescription className="text-current">
                <p className="font-medium">
                  {single ? "Correct answer" : "Correct answers"}
                  {" · "}
                  {question.correctChoiceIds.map((id) => id.toUpperCase()).join(", ")}
                </p>
                <p lang="th">{question.explanation}</p>
              </AlertDescription>
            </Alert>
          )}
        </div>
      </CardContent>

      <Separator />
      <CardFooter className="flex flex-wrap justify-between gap-2 px-4 sm:px-6">
        <Button type="button" variant="outline" className="min-h-11" disabled={index === 0} onClick={() => onNavigate(index - 1)}>
          <ArrowLeft aria-hidden="true" /> Previous
        </Button>
        <div className="flex flex-wrap gap-2">
          {index < total - 1 ? (
            <Button type="button" variant="outline" className="min-h-11" onClick={() => onNavigate(index + 1)}>
              Next question <ArrowRight aria-hidden="true" />
            </Button>
          ) : !onViewResults && (
            <Button asChild variant="outline" className="min-h-11">
              <Link href={catalogHref}>Question bank <ArrowRight aria-hidden="true" /></Link>
            </Button>
          )}
          {onViewResults && (
            <Button type="button" className="min-h-11" onClick={onViewResults}>
              View results
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
