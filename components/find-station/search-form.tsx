"use client";

import { useId } from "react";
import type { ConnectorType } from "./types";
import { cn } from "@/lib/utils";

type Props = {
  query: {
    origin: string;
    destination: string;
    date: string;
    connector?: ConnectorType | "any";
    minPower?: number;
  };
  cities: string[];
  onChange: (q: Props["query"]) => void;
  onSwap: () => void;
  onSubmit: () => void;
};

export default function SearchForm({
  query,
  cities,
  onChange,
  onSwap,
  onSubmit,
}: Props) {
  const originId = useId();
  const destId = useId();
  const dateId = useId();

  return (
    <form
      aria-label="Search route"
      className="rounded-lg border bg-card p-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label htmlFor={originId} className="block text-sm font-medium mb-1">
            Origin
          </label>
          <select
            id={originId}
            className={cn(
              "w-full h-10 rounded-md border border-input bg-background px-3 text-sm",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            )}
            value={query.origin}
            onChange={(e) => onChange({ ...query, origin: e.target.value })}
          >
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end gap-2">
          <button
            type="button"
            onClick={onSwap}
            className="inline-flex h-10 items-center rounded-md border border-input bg-accent px-3 text-sm hover:bg-accent/80"
          >
            Swap
          </button>
        </div>

        <div>
          <label htmlFor={destId} className="block text-sm font-medium mb-1">
            Destination
          </label>
          <select
            id={destId}
            className={cn(
              "w-full h-10 rounded-md border border-input bg-background px-3 text-sm",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            )}
            value={query.destination}
            onChange={(e) =>
              onChange({ ...query, destination: e.target.value })
            }
          >
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={dateId} className="block text-sm font-medium mb-1">
            Date
          </label>
          <input
            id={dateId}
            type="date"
            value={query.date}
            onChange={(e) => onChange({ ...query, date: e.target.value })}
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Connector</label>
          <select
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={query.connector ?? "any"}
            onChange={(e) =>
              onChange({ ...query, connector: e.target.value as any })
            }
          >
            <option value="any">Any</option>
            <option value="CCS2">CCS2</option>
            <option value="Type2">Type2</option>
            <option value="CHAdeMO">CHAdeMO</option>
            <option value="GB/T">GB/T</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Min Power (kW)
          </label>
          <input
            type="number"
            min={0}
            step={10}
            placeholder="0"
            value={query.minPower ?? 0}
            onChange={(e) =>
              onChange({ ...query, minPower: Number(e.target.value || 0) })
            }
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
          />
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-95"
            aria-label="Search stations"
          >
            Search
          </button>
        </div>
      </div>
    </form>
  );
}
