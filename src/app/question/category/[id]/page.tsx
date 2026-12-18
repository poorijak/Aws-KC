import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Practice } from "@/components/practice";
import { categories } from "@/lib/questions";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ question?: string | string[] }>;
};

export function generateStaticParams() {
  return categories.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  return { title: categories.find((category) => category.id === id)?.title ?? "Topic not found" };
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const [{ id }, { question }] = await Promise.all([params, searchParams]);
  const category = categories.find((item) => item.id === id);
  if (!category) notFound();

  const initialIndex = Math.max(0, category.questions.findIndex((item) => item.id === question));

  return (
    <div className="practice-page">
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link href="/">Question bank</Link>
        <span className="chevron" aria-hidden="true" />
        <span aria-current="page">{category.title}</span>
      </nav>
      <h1>{category.title}</h1>
      <Practice key={category.id + ":" + initialIndex} category={category} initialIndex={initialIndex} />
    </div>
  );
}
