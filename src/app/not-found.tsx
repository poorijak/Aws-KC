import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";

export default function NotFound() {
  return (
    <Empty className="my-8 border bg-card">
      <EmptyHeader>
        <EmptyTitle><h1>Topic not found</h1></EmptyTitle>
        <EmptyDescription>Pick an available topic in the question bank.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button asChild className="min-h-11">
          <Link href="/"><ArrowLeft aria-hidden="true" /> Back to question bank</Link>
        </Button>
      </EmptyContent>
    </Empty>
  );
}
