"use client";

import Link from "next/link";
import { PublicSiteFooter } from "@/components/public-site-footer";
import { PublicSiteHeader } from "@/components/public-site-header";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <>
      <PublicSiteHeader />
      <main className="min-h-[70vh] bg-paper text-ink" id="main-content">
        <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest">
            Service notice
          </p>
          <h1 className="mt-4 font-display text-4xl leading-tight tracking-tight sm:text-5xl">
            This page could not be loaded.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-muted">
            The request reached the platform, but the page failed before it
            finished rendering. Nothing was submitted or changed. Retrying is
            safe.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              className="inline-flex min-h-11 items-center rounded-full bg-brand px-6 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              onClick={reset}
              type="button"
            >
              Try again
            </button>
            <Link
              className="inline-flex min-h-11 items-center rounded-full border border-line-strong px-6 text-sm font-semibold text-ink transition-colors hover:border-forest hover:text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              href="/journals"
            >
              Back to the journal directory
            </Link>
          </div>
          {error.digest ? (
            <p className="mt-12 border-t border-line pt-5 text-sm leading-6 text-muted">
              Reference for support:{" "}
              <span className="font-mono text-ink">{error.digest}</span>
            </p>
          ) : null}
        </div>
      </main>
      <PublicSiteFooter />
    </>
  );
}
