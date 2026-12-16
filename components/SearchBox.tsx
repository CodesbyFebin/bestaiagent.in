"use client";
import { useEffect, useState } from "react";

type Result = {
  id: string;
  name: string;
  type: string;
  slug: string;
  summary: string;
  verification: string;
  url: string;
};

export function SearchBox() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const value = q.trim();
    if (value.length < 2) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(value)}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Search unavailable");
        const body = await response.json() as { results: Result[] };
        if (!controller.signal.aborted) {
          setResults(body.results);
          setStatus(`${body.results.length} result(s)`);
        }
      } catch {
        if (!controller.signal.aborted) setStatus("Search is temporarily unavailable. Try again.");
      }
    }, 180);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [q]);

  return (
    <form className="searchWidget" action="/search" role="search">
      <label htmlFor="entity-search">Search the authority graph</label>
      <input
        id="entity-search"
        value={q}
        name="q"
        type="search"
        maxLength={160}
        onChange={(event) => {
          const next = event.target.value;
          if (next !== q) {
            setQ(next);
            setResults([]);
            setStatus(next.trim().length >= 2 ? "Searching…" : "");
          }
        }}
        placeholder="Cursor pricing, MCP, OpenHands, Sarvam, LangGraph…"
        autoComplete="off"
      />
      <p className="muted" role="status">{status || "Search verified entities and reviewed authority guides."}</p>
      <div className="searchResults">
        {results.map((result) => <a key={result.id} href={result.url}>
          <strong>{result.name}</strong>
          <span>{result.type} · {result.verification}</span>
          <small>{result.summary}</small>
        </a>)}
      </div>
    </form>
  );
}
