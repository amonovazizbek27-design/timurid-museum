"use client";
import { Check, Search } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/hooks/use-i18n";
import { resolveGuess, searchCountries, type SearchResult } from "@/lib/game/search";
import { cn } from "@/lib/utils";

export interface CountrySearchProps {
  onSubmit: (countryId: string) => void;
  /** Ids already tried in this round — shown as "tried" and never charged twice. */
  tried: readonly string[];
  disabled?: boolean;
  /** Message callback for "not found" / "ambiguous". */
  onMessage: (text: string) => void;
  autoFocus?: boolean;
  resetKey: string;
}

/**
 * Accessible combobox with autocomplete in all languages. Deliberately shows names only —
 * never flags — so the list cannot give the answer away.
 */
export function CountrySearch({ onSubmit, tried, disabled, onMessage, autoFocus, resetKey }: CountrySearchProps) {
  const { d, locale } = useI18n();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [override, setOverride] = useState<SearchResult[] | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  const results = useMemo(() => override ?? searchCountries(query, locale, 7), [query, locale, override]);

  useEffect(() => {
    setQuery("");
    setOpen(false);
    setOverride(null);
    if (autoFocus && window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus({ preventScroll: true });
  }, [resetKey, autoFocus]);

  useEffect(() => setActive(0), [query]);

  const choose = (id: string) => {
    setQuery("");
    setOpen(false);
    setOverride(null);
    onSubmit(id);
  };

  const submitText = () => {
    if (open && results[active]) return choose(results[active].country.id);
    const q = query.trim();
    if (!q) return onMessage(d.game.pickFromList);
    const r = resolveGuess(q);
    if (r.kind === "match") return choose(r.country.id);
    if (r.kind === "ambiguous") {
      setOverride(r.candidates.map((c) => ({ country: c, name: c.names[locale], rank: 0 })));
      setOpen(true);
      return onMessage(d.game.ambiguous);
    }
    if (results.length) {
      setOpen(true);
      return onMessage(d.game.pickFromList);
    }
    onMessage(d.game.noResults);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(a + 1, Math.max(0, results.length - 1)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      submitText();
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const showList = open && query.trim().length > 0 && !disabled;

  return (
    <form
      className="relative flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        submitText();
      }}
    >
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label={d.game.searchLabel}
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList && results[active] ? `${listId}-${results[active].country.id}` : undefined}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          placeholder={d.game.searchPlaceholder}
          value={query}
          disabled={disabled}
          onChange={(e) => {
            setQuery(e.target.value);
            setOverride(null);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={onKeyDown}
          data-testid="country-input"
          className="flex h-12 w-full rounded-xl border bg-card pl-11 pr-4 text-base text-foreground shadow-[inset_0_1px_2px_rgb(15_23_42/0.04)] transition-colors placeholder:text-muted-foreground/80 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15 disabled:opacity-50"
        />
        {showList && (
          <ul
            id={listId}
            role="listbox"
            aria-label={d.game.searchLabel}
            className="absolute inset-x-0 bottom-full z-30 mb-2 max-h-72 overflow-y-auto rounded-xl border bg-card p-1 shadow-lg sm:bottom-auto sm:top-full sm:mb-0 sm:mt-2"
          >
            {results.length === 0 ? (
              <li className="px-3 py-2.5 text-sm text-muted-foreground">{d.game.noResults}</li>
            ) : (
              results.map((r, i) => {
                const isTried = tried.includes(r.country.id);
                return (
                  <li
                    key={r.country.id}
                    id={`${listId}-${r.country.id}`}
                    role="option"
                    aria-selected={i === active}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => choose(r.country.id)}
                    onMouseEnter={() => setActive(i)}
                    className={cn(
                      "flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm",
                      i === active ? "bg-secondary text-secondary-foreground" : "text-foreground",
                      isTried && "text-muted-foreground line-through decoration-danger/60",
                    )}
                  >
                    <span className="font-medium">{r.name}</span>
                    {r.matched && <span className="truncate text-xs text-muted-foreground">{r.matched}</span>}
                  </li>
                );
              })
            )}
          </ul>
        )}
      </div>
      <Button type="submit" size="lg" disabled={disabled} className="h-12 px-4 sm:px-6" data-testid="submit-guess">
        <Check className="sm:hidden" />
        <span className="hidden sm:inline">{d.game.submit}</span>
        <span className="sr-only sm:hidden">{d.game.submit}</span>
      </Button>
    </form>
  );
}
