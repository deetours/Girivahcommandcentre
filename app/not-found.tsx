import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center text-basalt">
      <p className="font-mono text-xs uppercase tracking-[0.16em] text-oxidised">
        404 · Not Found
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-basalt">
        This page could not be found
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted">
        The requested route does not exist in the Girivah Command Centre developer demo.
      </p>
      <Link
        href="/studio"
        className="mt-6 inline-flex min-h-[40px] items-center justify-center rounded-[10px] bg-basalt px-5 py-2.5 text-sm font-medium text-surface hover:bg-basalt/90 transition-colors"
      >
        Return to Command Centre
      </Link>
    </main>
  );
}
