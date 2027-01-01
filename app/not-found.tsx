import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-paper px-4 text-center text-ink">
      <p className="font-mono text-xs uppercase tracking-[0.16em] text-terra-700">404</p>
      <h1 className="mt-2 font-hindi text-2xl font-normal text-ink">
        यह पृष्ठ उपलब्ध नहीं है
      </h1>
      <Link
        href="/"
        className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-control bg-pine-800 px-5 py-2.5 text-sm font-medium text-paper hover:bg-pine-700"
      >
        मुख्य पृष्ठ पर लौटें
      </Link>
    </main>
  );
}
