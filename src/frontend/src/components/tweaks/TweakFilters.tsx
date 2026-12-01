import type { TweakCategory } from "@/backend";
import { CATEGORY_LABEL, CATEGORY_ORDER } from "@/components/tweaks/tweakMeta";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Search, X } from "lucide-react";

export function TweakFilters({
  query,
  category,
  onQueryChange,
  onCategoryChange,
  resultCount,
}: {
  query: string;
  category: TweakCategory | "all";
  onQueryChange: (value: string) => void;
  onCategoryChange: (value: TweakCategory | "all") => void;
  resultCount: number;
}) {
  const options: { value: TweakCategory | "all"; label: string }[] = [
    { value: "all", label: "All" },
    ...CATEGORY_ORDER.map((value) => ({
      value,
      label: CATEGORY_LABEL[value],
    })),
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <label htmlFor="tweak-search" className="sr-only">
            Search tweaks
          </label>
          <Input
            id="tweak-search"
            type="search"
            data-ocid="tweak.search_input"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search by name, command or effect…"
            className="h-10 pl-9 pr-9"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              data-ocid="tweak.clear_search_button"
              onClick={() => onQueryChange("")}
              className="absolute right-2 top-1/2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
        <span className="readout shrink-0 text-xs text-muted-foreground">
          {resultCount} {resultCount === 1 ? "tweak" : "tweaks"}
        </span>
      </div>

      <fieldset
        aria-label="Filter by category"
        className="flex flex-wrap gap-1.5"
      >
        {options.map((option) => {
          const active = category === option.value;
          return (
            <button
              key={option.value}
              type="button"
              data-ocid={`tweak.filter.${option.value}`}
              aria-pressed={active}
              onClick={() => onCategoryChange(option.value)}
              className={cn(
                "rounded-full border px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-wider transition-smooth focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </fieldset>
    </div>
  );
}
