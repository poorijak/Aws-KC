import Link from "next/link";
import { QuestionCatalog } from "@/components/question-catalog";
import { categories, questionHref } from "@/lib/questions";

export default function HomePage() {
  const questionCount = categories.reduce((sum, category) => sum + category.questions.length, 0);

  return (
    <>
      <section className="intro">
        <div>
          <h1>Cloud Foundations</h1>
          <p>Practice AWS knowledge checks in English with Thai translations and explanations.</p>
          <div className="intro-meta">
            <span><strong>{questionCount}</strong> questions</span>
            <span><strong>{categories.length}</strong> topics</span>
          </div>
        </div>
        <Link className="button button-primary" href={questionHref(categories[0].id)}>
          Start practicing <span className="arrow" aria-hidden="true" />
        </Link>
      </section>
      <QuestionCatalog categories={categories} />
    </>
  );
}
