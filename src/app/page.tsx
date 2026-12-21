import { CategoryTabs } from "@/components/category-tabs";
import { QuestionCatalog } from "@/components/question-catalog";
import { Card, CardContent, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { categories } from "@/lib/questions";

const topics = categories.flatMap((category) => category.topics);
const questionCount = topics.reduce((sum, topic) => sum + topic.questions.length, 0);
const tabs = categories.map(({ id, title }) => ({ id, title }));

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const { category } = await searchParams;
  const selected = categories.find(({ id }) => id === category) ?? categories[0];

  return (
    <>
      <Card className="my-5 border-accent bg-accent/70 py-0 shadow-none sm:my-8">
        <CardContent className="p-5 sm:p-8">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Question bank</h1>
          <CardDescription className="mt-2 max-w-[65ch] text-sm sm:text-base">
            Practice AWS knowledge checks in English with Thai translations and explanations.
          </CardDescription>
          <div className="mt-4 flex items-center gap-3 text-sm text-muted-foreground tabular-nums">
            <span><strong className="text-foreground">{questionCount}</strong> questions</span>
            <Separator orientation="vertical" className="data-[orientation=vertical]:h-4" />
            <span><strong className="text-foreground">{topics.length}</strong> topics</span>
          </div>
        </CardContent>
      </Card>
      <CategoryTabs categories={tabs} value={selected.id}>
        <QuestionCatalog topics={selected.topics} />
      </CategoryTabs>
    </>
  );
}
