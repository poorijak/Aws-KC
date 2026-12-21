import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryTabs } from "@/components/category-tabs";
import { Practice } from "@/components/practice";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { categories, categoryHref, findTopic } from "@/lib/questions";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ question?: string | string[] }>;
};

export function generateStaticParams() {
  return categories.flatMap(({ topics }) => topics.map(({ id }) => ({ id })));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  return { title: findTopic(id)?.topic.title ?? "Topic not found" };
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const [{ id }, { question }] = await Promise.all([params, searchParams]);
  const match = findTopic(id);
  if (!match) notFound();
  const { category, topic } = match;
  const catalogHref = categoryHref(category.id);
  const initialIndex = Math.max(0, topic.questions.findIndex((item) => item.id === question));
  const tabs = categories.map(({ id, title }) => ({ id, title }));

  return (
    <div className="pt-6 sm:pt-8">
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild><Link href="/">Question bank</Link></BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild><Link href={catalogHref}>{category.title}</Link></BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>{topic.title}</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <CategoryTabs categories={tabs} value={category.id}>
        <h1 className="mb-4 text-2xl font-bold tracking-tight sm:text-3xl">{topic.title}</h1>
        <Practice key={topic.id + ":" + initialIndex} topic={topic} initialIndex={initialIndex} catalogHref={catalogHref} />
      </CategoryTabs>
    </div>
  );
}
