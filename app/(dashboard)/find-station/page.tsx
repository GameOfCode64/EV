"use client";

import { useMemo, useState, useEffect, useRef } from "react";
import type {
  Station,
  Booking,
  ConnectorType,
} from "@/components/find-station/types";
import { stations } from "@/data/stations";
import { getDistanceKm, distancePointToSegmentKm } from "@/lib/geo";
import SearchForm from "@/components/find-station/search-form";
import StationResults from "@/components/find-station/station-results";

type Query = {
  origin: string;
  destination: string;
  date: string; // ISO date
  connector?: ConnectorType | "any";
  minPower?: number;
};

function parseQuery(): Query {
  if (typeof window === "undefined")
    return {
      origin: "",
      destination: "",
      date: new Date().toISOString().slice(0, 10),
    };
  const p = new URLSearchParams(window.location.search);
  return {
    origin: p.get("origin") || "Delhi",
    destination: p.get("destination") || "Dehradun",
    date: p.get("date") || new Date().toISOString().slice(0, 10),
    connector: (p.get("connector") as any) || "any",
    minPower: p.get("minPower") ? Number(p.get("minPower")) : 0,
  };
}

export default function FindStationPage() {
  const [query, setQuery] = useState<Query>(parseQuery);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [hasSearched, setHasSearched] = useState<boolean>(false);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("ev_demo_bookings");
      if (saved) setBookings(JSON.parse(saved));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("ev_demo_bookings", JSON.stringify(bookings));
    } catch {}
  }, [bookings]);

  useEffect(() => {
    const params = new URLSearchParams();
    params.set("origin", query.origin);
    params.set("destination", query.destination);
    params.set("date", query.date);
    if (query.connector && query.connector !== "any")
      params.set("connector", query.connector);
    if (query.minPower && query.minPower > 0)
      params.set("minPower", String(query.minPower));
    const url = `/find-station?${params.toString()}`;
    window.history.replaceState(null, "", url);
  }, [query]);

  const cityCoords: Record<string, { lat: number; lng: number }> = {
    Delhi: { lat: 28.6139, lng: 77.209 },
    Dehradun: { lat: 30.3165, lng: 78.0322 },
    Gurugram: { lat: 28.4595, lng: 77.0266 },
    Ghaziabad: { lat: 28.6692, lng: 77.4538 },
    Haridwar: { lat: 29.9457, lng: 78.1642 },
    Rishikesh: { lat: 30.0869, lng: 78.2676 },
  };

  const start = cityCoords[query.origin] ?? cityCoords["Delhi"];
  const end = cityCoords[query.destination] ?? cityCoords["Dehradun"];

  const results: Array<{
    station: Station;
    meta: { onRoute: boolean; distFromStart: number; distFromEnd: number };
  }> = useMemo(() => {
    const corridorKm = 30; // corridor width on either side of segment
    return stations
      .filter((s) => {
        const hasConnector =
          query.connector === "any" ||
          s.connectors.some(
            (c) =>
              c.type === query.connector &&
              (query.minPower ? c.powerKw >= query.minPower : true)
          );
        if (!hasConnector) return false;

        const d = distancePointToSegmentKm(
          { lat: start.lat, lng: start.lng },
          { lat: end.lat, lng: end.lng },
          { lat: s.lat, lng: s.lng }
        );
        return d <= corridorKm;
      })
      .map((s) => ({
        station: s,
        meta: {
          onRoute: true,
          distFromStart: getDistanceKm(start.lat, start.lng, s.lat, s.lng),
          distFromEnd: getDistanceKm(end.lat, end.lng, s.lat, s.lng),
        },
      }))
      .sort((a, b) => a.meta.distFromStart - b.meta.distFromStart);
  }, [start.lat, start.lng, end.lat, end.lng, query.connector, query.minPower]);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl md:text-3xl font-semibold text-pretty">
            Find Charging Stations
          </h1>
        </header>

        <SearchForm
          query={query}
          cities={Object.keys(cityCoords)}
          onChange={setQuery}
          onSwap={() =>
            setQuery((q) => ({
              ...q,
              origin: query.destination,
              destination: query.origin,
            }))
          }
          onSubmit={() => {
            setHasSearched(true);
            queueMicrotask(() => {
              resultsRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              });
            });
          }}
        />

        {!hasSearched ? (
          <div className="rounded-md border bg-muted/40 p-4 text-sm text-muted-foreground">
            Select your route and filters, then click Search to see stations
            along the way.
          </div>
        ) : (
          <div ref={resultsRef}>
            <StationResults
              queryDate={query.date}
              start={start}
              end={end}
              results={results}
              bookings={bookings}
              onBook={(b) => setBookings((prev) => [...prev, b])}
              onCancel={(id) =>
                setBookings((prev) => prev.filter((x) => x.id !== id))
              }
            />
          </div>
        )}
      </div>
    </main>
  );
}
