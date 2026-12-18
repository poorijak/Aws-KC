import Link from "next/link";

export default function NotFound() {
  return (
    <section className="not-found">
      <h1>Topic not found</h1>
      <p>Pick an available topic in the question bank.</p>
      <Link className="button button-primary" href="/">Back to question bank</Link>
    </section>
  );
}
