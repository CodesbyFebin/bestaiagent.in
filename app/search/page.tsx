import type { Metadata } from "next";
import Link from "next/link";
import { searchCatalog } from "@/lib/search";

export const metadata: Metadata = {
  title: "Search the AI Entity Graph",
  description: "Search verified AI projects and editorial guides.",
  robots: { index: false, follow: true }
};

type Props = { searchParams: Promise<{ q?: string | string[] }> };

export default async function SearchPage({ searchParams }: Props) {
  const { q } = await searchParams;
  const value = (Array.isArray(q) ? q[0] : q)?.trim().slice(0, 160) ?? "";
  const { results, count } = searchCatalog(value);

  return <div className="shell detail">
    <h1>Search</h1>
    <form className="searchWidget" role="search" action="/search">
      <label htmlFor="search-query">Search projects and guides</label>
      <input id="search-query" type="search" name="q" defaultValue={value} maxLength={160} />
      <button className="button buttonPrimary" type="submit">Search</button>
    </form>
    {value && <section>
      <h2>{count} {count === 1 ? "result" : "results"}</h2>
      <div className="searchResults">
        {results.map(result => <Link key={result.id} href={result.url}>
          <strong>{result.name}</strong>
          <span>{result.type} · {result.verification}</span>
          <small>{result.summary}</small>
        </Link>)}
      </div>
    </section>}
  </div>;
}
