"use client";

import { useState } from "react";
import Link from "next/link";
import { questionHref, type Category } from "@/lib/questions";

export function QuestionCatalog({ categories }: { categories: Category[] }) {
  const [topic, setTopic] = useState("");
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const questionCount = categories.reduce((sum, category) => sum + category.questions.length, 0);
  const visible = categories
    .filter((category) => !topic || category.id === topic)
    .map((category) => ({
      ...category,
      questions: category.questions.filter((question) =>
        [category.title, question.prompt, question.translation].some((value) =>
          value.toLowerCase().includes(query),
        ),
      ),
    }))
    .filter((category) => category.questions.length > 0);
  const shown = visible.reduce((sum, category) => sum + category.questions.length, 0);

  return (
    <section className="catalog-layout grid gap-7 pb-16 lg:grid-cols-[248px_minmax(0,1fr)]" aria-label="Question catalog">
      <aside className="catalog-sidebar">
        <nav aria-label="Filter by topic" className="topic-panel">
          <h2>Topics</h2>
          <button type="button" className="topic-button" aria-pressed={!topic} onClick={() => setTopic("")}>
            <span>All topics</span><span>{questionCount}</span>
          </button>
          {categories.map((category) => (
            <button key={category.id} type="button" className="topic-button"
              aria-pressed={topic === category.id} onClick={() => setTopic(category.id)}>
              <span>{category.title}</span><span>{category.questions.length}</span>
            </button>
          ))}
        </nav>
        <label className="mobile-topics">
          <span>Topic</span>
          <select value={topic} onChange={(event) => setTopic(event.target.value)}>
            <option value="">All topics</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.title}</option>)}
          </select>
        </label>
      </aside>
      <div className="min-w-0">
        <div className="catalog-tools">
          <div>
            <h2>Question bank</h2>
            <p aria-live="polite">{shown} {shown === 1 ? "question" : "questions"}</p>
          </div>
          <label className="search">
            <span className="search-icon" aria-hidden="true" />
            <span className="sr-only">Search questions or topics</span>
            <input type="search" placeholder="Search questions" value={search} onChange={(event) => setSearch(event.target.value)} />
          </label>
        </div>
        {visible.length === 0 && (
          <div className="panel empty">
            <h3>No questions found</h3>
            <p>Try another search or clear your filters.</p>
            <button className="button button-secondary" type="button" onClick={() => { setSearch(""); setTopic(""); }}>Clear filters</button>
          </div>
        )}
        <div className="grid gap-5">
          {visible.map((category) => (
            <section className="panel overflow-hidden" key={category.id}>
              <div className="group-heading">
                <h3><Link href={questionHref(category.id)}>{category.title}</Link></h3>
                <span>{category.questions.length} {category.questions.length === 1 ? "question" : "questions"}</span>
              </div>
              <ol className="divide-y divide-line">
                {category.questions.map((question) => (
                  <li key={question.id}>
                    <Link className="question-link" href={questionHref(category.id, question.id)}>
                      <span>{question.prompt}</span>
                      <span className="question-type">{question.correctChoiceIds.length === 1 ? "Single choice" : "Select " + question.correctChoiceIds.length}</span>
                      <span className="arrow" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
