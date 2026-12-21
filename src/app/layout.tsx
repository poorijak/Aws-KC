import type { Metadata } from "next";
import Link from "next/link";
import { ChartNoAxesColumnIncreasing } from "lucide-react";
import { Button } from "@/components/ui/button";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "AWS Learning", template: "%s · AWS Learning" },
  description: "Practice Cloud Foundations and Linux with English questions and Thai explanations.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <Button asChild className="fixed top-3 left-3 z-10 -translate-y-24 focus:translate-y-0">
          <a href="#main">Skip to content</a>
        </Button>
        <header className="border-b bg-card">
          <div className="shell flex min-h-16 items-center">
            <Button asChild variant="ghost" className="-ml-2 h-11 gap-2.5 px-2 text-base font-semibold tracking-tight">
              <Link href="/">
                <span className="grid size-8 place-items-center rounded-md bg-primary text-primary-foreground">
                  <ChartNoAxesColumnIncreasing aria-hidden="true" />
                </span>
                AWS Learning
              </Link>
            </Button>
          </div>
        </header>
        <main id="main" className="shell">{children}</main>
      </body>
    </html>
  );
}
