import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "AWS Learning", template: "%s · AWS Learning" },
  description: "Practice AWS Cloud Foundations with English questions and Thai explanations.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <header className="topbar">
          <div className="shell flex min-h-16 items-center justify-between gap-4">
            <Link href="/" className="brand">
              <span className="brand-mark" aria-hidden="true">
                <span /><span /><span />
              </span>
              AWS Learning
            </Link>
            <span className="topbar-module">Cloud Foundations</span>
          </div>
        </header>
        <main id="main" className="shell">{children}</main>
      </body>
    </html>
  );
}
