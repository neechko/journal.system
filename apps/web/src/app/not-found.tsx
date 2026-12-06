import type { Metadata } from "next";
import Link from "next/link";
import { PublicSiteFooter } from "@/components/public-site-footer";
import { PublicSiteHeader } from "@/components/public-site-header";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <>
      <PublicSiteHeader />
      <main className="min-h-[70vh] bg-paper text-ink" id="main-content">
        <div className="mx-auto grid max-w-5xl gap-10 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.7fr)] lg:gap-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest">
              Page not found
            </p>
            <h1 className="mt-4 font-display text-4xl leading-tight tracking-tight sm:text-5xl">
              We could not find that page.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-muted">
              The address may be incomplete or out of date, or the page has not
              been published yet. A journal page uses the publisher and journal
              address, such as{" "}
              <span className="font-mono text-sm text-ink">
                /journals/publisher/journal
              </span>
              .
            </p>

            <form action="/journals" className="mt-8 max-w-xl" method="get" role="search">
              <label
                className="block text-sm font-semibold text-ink"
                htmlFor="not-found-journal-search"
              >
                Search journal profiles
              </label>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input
                  autoComplete="off"
                  className="min-h-12 min-w-0 flex-1 border border-line-strong bg-paper px-4 text-base text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                  id="not-found-journal-search"
                  maxLength={100}
                  name="q"
                  placeholder="Title, publisher, or subject"
                  type="search"
                />
                <button
                  className="min-h-12 bg-forest px-6 text-sm font-semibold text-paper transition-colors hover:bg-forest-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                  type="submit"
                >
                  Search journals
                </button>
              </div>
            </form>
          </div>

          <aside className="border-t-2 border-ink pt-6" aria-labelledby="not-found-links">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-muted" id="not-found-links">
              Where to go next
            </h2>
            <ul className="mt-4 space-y-1">
              <li>
                <Link
                  className="inline-flex min-h-11 items-center font-semibold text-forest underline decoration-forest/35 underline-offset-4 hover:decoration-forest"
                  href="/journals"
                >
                  Journal directory
                </Link>
              </li>
              <li>
                <Link
                  className="inline-flex min-h-11 items-center font-semibold text-forest underline decoration-forest/35 underline-offset-4 hover:decoration-forest"
                  href="/"
                >
                  Platform home
                </Link>
              </li>
            </ul>
            <p className="mt-4 text-sm leading-6 text-muted">
              If a published article or issue address stopped working, the
              journal publisher can confirm whether it is still available.
            </p>
          </aside>
        </div>
      </main>
      <PublicSiteFooter />
    </>
  );
}
