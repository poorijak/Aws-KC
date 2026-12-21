"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { questionHref, type Topic } from "@/lib/questions";

export function QuestionCatalog({ topics }: { topics: Topic[] }) {
  const [search, setSearch] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const query = search.trim().toLowerCase();
  const visible = topics
    .map((topic) => ({
      ...topic,
      questions: topic.questions.filter((question) =>
        [topic.title, question.prompt, question.translation].some((value) =>
          value.toLowerCase().includes(query),
        ),
      ),
    }))
    .filter((topic) => topic.questions.length > 0);
  const shown = visible.reduce((sum, topic) => sum + topic.questions.length, 0);

  return (
    <section aria-label="Question catalog" className="pb-16">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Topics</h2>
          <p className="text-sm text-muted-foreground" aria-live="polite">{shown} {shown === 1 ? "question" : "questions"}</p>
        </div>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <div className="relative min-w-40 flex-1 sm:w-56">
            <Label htmlFor="question-search" className="sr-only">Search questions or topics</Label>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="question-search" ref={searchInput} type="search" className="h-11 bg-card pl-9"
              placeholder="Search questions" value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>
          <Button asChild className="min-h-11">
            <Link href={questionHref(topics[0].id)}>Start practicing <ArrowRight aria-hidden="true" /></Link>
          </Button>
        </div>
      </div>
      {visible.length === 0 ? (
        <Empty className="border bg-card">
          <EmptyHeader>
            <EmptyTitle><h3>No questions found</h3></EmptyTitle>
            <EmptyDescription>Try searching for another question or topic in this category.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" type="button" onClick={() => {
              setSearch("");
              searchInput.current?.focus();
            }}>
              Clear search
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="grid gap-5">
          {visible.map((topic) => (
            <Card className="gap-0 overflow-hidden py-0 shadow-none" key={topic.id}>
              <CardHeader className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b bg-muted/60 px-4 py-3 [.border-b]:pb-3 sm:px-5">
                <h3>
                  <Button asChild variant="link" className="inline h-auto px-0 py-0 text-left font-semibold whitespace-normal text-card-foreground">
                    <Link href={questionHref(topic.id)}>{topic.title}</Link>
                  </Button>
                </h3>
                <span className="text-xs text-muted-foreground tabular-nums">{topic.questions.length} {topic.questions.length === 1 ? "question" : "questions"}</span>
              </CardHeader>
              <CardContent className="px-0">
                <ol className="divide-y divide-border">
                  {topic.questions.map((question) => (
                    <li key={question.id}>
                      <Button asChild variant="ghost" className="grid h-auto min-h-13 w-full grid-cols-[minmax(0,1fr)_auto] justify-items-start gap-x-3 gap-y-1.5 rounded-none px-4 py-3 text-left leading-relaxed font-normal whitespace-normal focus-visible:ring-inset sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:px-5">
                        <Link href={questionHref(topic.id, question.id)}>
                          <span className="break-words">{question.prompt}</span>
                          <Badge variant="secondary" className="col-start-1 row-start-2 text-muted-foreground sm:col-start-2 sm:row-start-1">
                            {question.correctChoiceIds.length === 1 ? "Single choice" : "Select " + question.correctChoiceIds.length}
                          </Badge>
                          <ArrowRight className="col-start-2 row-start-1 text-primary sm:col-start-3" aria-hidden="true" />
                        </Link>
                      </Button>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
