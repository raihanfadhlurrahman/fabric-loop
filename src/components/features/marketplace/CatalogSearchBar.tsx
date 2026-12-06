"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

interface CatalogSearchBarProps {
  basePath: string;
  initialQuery: string;
  placeholder: string;
}

export function CatalogSearchBar({
  basePath,
  initialQuery,
  placeholder,
}: CatalogSearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(
      trimmed ? `${basePath}?q=${encodeURIComponent(trimmed)}` : basePath
    );
  }

  function handleClear() {
    setQuery("");
    router.push(basePath);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center bg-white rounded-full pl-4 pr-1.5 py-1.5 border border-[var(--color-border)] focus-within:border-[var(--color-indigo)] transition"
    >
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        className="flex-1 bg-transparent text-[13px] text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:outline-none"
      />
      {query && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Hapus pencarian"
          className="p-1.5 text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
      <button
        type="submit"
        aria-label="Cari"
        className="w-8 h-8 rounded-full bg-[var(--color-ink)] text-white flex items-center justify-center hover:opacity-90 transition shrink-0"
      >
        <Search className="w-3.5 h-3.5" />
      </button>
    </form>
  );
}
