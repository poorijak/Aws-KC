"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { questionHref, type Category, type Question } from "@/lib/questions";

type Attempt = { selected: string[]; checked: boolean };

const emptyAttempt: Attempt = { selected: [], checked: false };

function isCorrect(question: Question, attempt: Attempt) {
  return (
    attempt.selected.length === question.correctChoiceIds.length &&
    question.correctChoiceIds.every((id) => attempt.selected.includes(id))
  );
}

export function Practice({
  category,
  initialIndex,
}: {
  category: Category;
  initialIndex: number;
}) {
  const [index, setIndex] = useState(initialIndex);
  const [attempts, setAttempts] = useState<Record<string, Attempt>>({});
  const heading = useRef<HTMLHeadingElement>(null);
  const questions = category.questions;
  const question = questions[index];
  const attempt = attempts[question.id] ?? emptyAttempt;
  const checked = questions.filter((item) => attempts[item.id]?.checked);
  const score = checked.filter((item) =>
    isCorrect(item, attempts[item.id]),
  ).length;

  function updateAttempt(next: Attempt) {
    setAttempts((current) => ({ ...current, [question.id]: next }));
  }

  function navigate(next: number) {
    if (next === index) return;
    setIndex(next);
    window.history.replaceState(
      null,
      "",
      questionHref(category.id, questions[next].id),
    );
    requestAnimationFrame(() => heading.current?.focus());
  }

  return (
    <div className="practice-layout grid items-start gap-6 pb-16 lg:grid-cols-[minmax(0,1fr)_250px]">
      <QuestionCard
        key={question.id}
        question={question}
        index={index}
        total={questions.length}
        attempt={attempt}
        onChange={updateAttempt}
        onNavigate={navigate}
        heading={heading}
      />
      <aside className="panel practice-progress" aria-label="Topic progress">
        <h2>Topic progress</h2>
        <p aria-live="polite">
          <strong>
            {checked.length} of {questions.length}
          </strong>{" "}
          checked
        </p>
        <progress
          aria-label="Questions checked"
          max={questions.length}
          value={checked.length}
        />
        <ol className="question-nav" aria-label="Go to question">
          {questions.map((item, itemIndex) => {
            const saved = attempts[item.id];
            const state = saved?.checked
              ? isCorrect(item, saved)
                ? "correct"
                : "incorrect"
              : "unchecked";
            return (
              <li key={item.id}>
                <button
                  type="button"
                  data-result={state}
                  aria-current={itemIndex === index ? "step" : undefined}
                  aria-label={"Question " + (itemIndex + 1) + ", " + state}
                  onClick={() => navigate(itemIndex)}
                >
                  {itemIndex + 1}
                </button>
              </li>
            );
          })}
        </ol>
        {checked.length > 0 && (
          <p className="progress-score" aria-live="polite">
            {score} correct out of {checked.length} checked
          </p>
        )}
      </aside>
    </div>
  );
}

type CardProps = {
  question: Question;
  index: number;
  total: number;
  attempt: Attempt;
  onChange: (attempt: Attempt) => void;
  onNavigate: (index: number) => void;
  heading: React.RefObject<HTMLHeadingElement | null>;
};

function QuestionCard({
  question,
  index,
  total,
  attempt,
  onChange,
  onNavigate,
  heading,
}: CardProps) {
  const [showPrompt, setShowPrompt] = useState(false);
  const [translations, setTranslations] = useState<string[]>([]);
  const required = question.correctChoiceIds.length;
  const single = required === 1;
  const allTranslated = translations.length === question.choices.length;
  const correct = isCorrect(question, attempt);

  function toggleChoice(id: string) {
    const selected = single
      ? [id]
      : attempt.selected.includes(id)
        ? attempt.selected.filter((choice) => choice !== id)
        : [...attempt.selected, id];
    onChange({ selected, checked: false });
  }

  function toggleTranslation(id: string) {
    setTranslations((current) =>
      current.includes(id)
        ? current.filter((choice) => choice !== id)
        : [...current, id],
    );
  }

  return (
    <article className="panel question-card">
      <div className="question-meta">
        <span>
          Question {index + 1} of {total}
        </span>
        <span>{single ? "Single choice" : "Multiple choice"}</span>
      </div>
      <h2 tabIndex={-1} ref={heading} className="question-prompt">
        {question.prompt}
      </h2>
      <button
        className="text-button prompt-toggle"
        type="button"
        aria-expanded={showPrompt}
        aria-controls="prompt-translation"
        onClick={() => setShowPrompt(!showPrompt)}
      >
        {showPrompt ? "Hide question translation" : "Show question translation"}
      </button>
      <p
        id="prompt-translation"
        className="prompt-translation"
        lang="th"
        hidden={!showPrompt}
      >
        {showPrompt ? question.translation : ""}
      </p>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (attempt.selected.length === required)
            onChange({ ...attempt, checked: true });
        }}
      >
        <fieldset className="answer-group" aria-describedby="selection-count">
          <legend>
            {single ? "Select one answer" : "Select " + required + " answers"}
          </legend>
          <div className="answer-toolbar">
            <span id="selection-count" aria-live="polite">
              {attempt.selected.length} of {required} selected
            </span>
            <button
              type="button"
              className="text-button"
              onClick={() =>
                setTranslations(
                  allTranslated
                    ? []
                    : question.choices.map((choice) => choice.id),
                )
              }
            >
              {allTranslated
                ? "Hide option translations"
                : "Translate all options"}
            </button>
          </div>
          <div className="grid gap-2.5">
            {question.choices.map((choice) => {
              const selected = attempt.selected.includes(choice.id);
              const translated = translations.includes(choice.id);
              const result =
                attempt.checked && question.correctChoiceIds.includes(choice.id)
                  ? "correct"
                  : attempt.checked && selected
                    ? "incorrect"
                    : undefined;
              const translationId = choice.id + "-translation";
              return (
                <div
                  key={choice.id}
                  className="answer-row"
                  data-selected={selected}
                  data-result={result}
                >
                  <label className="answer-label">
                    <input
                      type={single ? "radio" : "checkbox"}
                      name={single ? question.id : choice.id}
                      checked={selected}
                      disabled={
                        attempt.checked ||
                        (!single &&
                          !selected &&
                          attempt.selected.length === required)
                      }
                      onChange={() => toggleChoice(choice.id)}
                    />
                    <span className="answer-letter" aria-hidden="true">
                      {choice.id.toUpperCase()}.
                    </span>
                    <span>{choice.text}</span>
                  </label>
                  <button
                    type="button"
                    className="translation-button"
                    aria-expanded={translated}
                    aria-label={
                      (translated ? "Hide" : "Show") +
                      " Thai translation for choice " +
                      choice.id.toUpperCase()
                    }
                    aria-controls={translationId}
                    onClick={() => toggleTranslation(choice.id)}
                  >
                    {translated ? "Hide" : "TH"}
                  </button>
                  <p
                    id={translationId}
                    className="answer-translation"
                    lang="th"
                    hidden={!translated}
                  >
                    {translated ? choice.translation : ""}
                  </p>
                  {result && (
                    <span className="answer-result">
                      {result === "correct" ? "Correct answer" : "Your answer"}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </fieldset>
        <div className="question-actions">
          {attempt.checked ? (
            <button
              type="button"
              className="button button-secondary"
              onClick={() => onChange(emptyAttempt)}
            >
              Try again
            </button>
          ) : (
            <button
              type="submit"
              className="button button-primary"
              disabled={attempt.selected.length !== required}
            >
              Check answer
            </button>
          )}
        </div>
      </form>

      <div aria-live="polite">
        {attempt.checked && (
          <section className="feedback" data-correct={correct}>
            <h3>{correct ? "Correct" : "Incorrect"}</h3>
            <p className="feedback-keys">
              {single ? "Correct answer" : "Correct answers"}
              {" · "}
              {question.correctChoiceIds
                .map((id) => id.toUpperCase())
                .join(", ")}
            </p>
            <p lang="th">{question.explanation}</p>
          </section>
        )}
      </div>

      <div className="question-footer">
        <button
          type="button"
          className="button button-secondary"
          disabled={index === 0}
          onClick={() => onNavigate(index - 1)}
        >
          Previous
        </button>
        {index < total - 1 ? (
          <button
            type="button"
            className="button button-secondary"
            onClick={() => onNavigate(index + 1)}
          >
            Next question <span className="arrow" aria-hidden="true" />
          </button>
        ) : (
          <Link href="/" className="button button-secondary">
            Question bank <span className="arrow" aria-hidden="true" />
          </Link>
        )}
      </div>
    </article>
  );
}
