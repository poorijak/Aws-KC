"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { categoryHref, type Category } from "@/lib/questions";

export function CategoryTabs({
  categories,
  value,
  children,
}: {
  categories: Pick<Category, "id" | "title">[];
  value: string;
  children: ReactNode;
}) {
  const router = useRouter();

  return (
    <Tabs value={value} activationMode="manual" className="gap-4"
      onValueChange={(id) => router.push(categoryHref(id), { scroll: false })}>
      <TabsList aria-label="Categories"
        className="grid w-full grid-cols-2 gap-1 p-1 sm:w-fit group-data-[orientation=horizontal]/tabs:h-auto">
        {categories.map(({ id, title }) => (
          <TabsTrigger key={id} value={id}
            className="min-h-11 px-3 text-sm whitespace-normal sm:px-5 data-[state=active]:text-primary">
            {title}
          </TabsTrigger>
        ))}
      </TabsList>
      {categories.map(({ id }) => (
        <TabsContent key={id} value={id}
          className="min-w-0 rounded-xl focus-visible:ring-[3px] focus-visible:ring-ring/50">
          {id === value && children}
        </TabsContent>
      ))}
    </Tabs>
  );
}
