"use client";

import type { Station, Booking } from "./types";
import BookingDialog from "./booking-dialog";
import { getDistanceKm } from "@/lib/geo";

type Props = {
  start: { lat: number; lng: number };
  end: { lat: number; lng: number };
  queryDate: string;
  results: Array<{
    station: Station;
    meta: { onRoute: boolean; distFromStart: number; distFromEnd: number };
  }>;
  bookings: Booking[];
  onBook: (b: Booking) => void;
  onCancel: (id: string) => void;
};

export default function StationResults({
  start,
  end,
  queryDate,
  results,
  bookings,
  onBook,
  onCancel,
}: Props) {
  const totalRouteKm = Math.round(
    getDistanceKm(start.lat, start.lng, end.lat, end.lng)
  );

  return (
    <section aria-labelledby="results-title" className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 id="results-title" className="text-lg md:text-xl font-semibold">
          {results.length} stations found on route
        </h2>
        <p className="text-sm text-muted-foreground">
          Approx route distance: {totalRouteKm} km
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {results.map(({ station, meta }) => {
          const existing = bookings.filter(
            (b) => b.stationId === station.id && b.date === queryDate
          );
          return (
            <article key={station.id} className="rounded-lg border bg-card p-4">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div>
                  <h3 className="text-base md:text-lg font-medium">
                    {station.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {station.address}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {station.connectors.map((c) => (
                      <span
                        key={c.type}
                        className="rounded-md border px-2 py-1 text-xs"
                      >
                        {c.type} • {c.powerKw} kW • {c.count}x
                      </span>
                    ))}
                  </div>
                  <div className="mt-2 text-sm text-muted-foreground">
                    Rating {station.rating.toFixed(1)} • ₹{station.pricePerKwh}
                    /kWh • Amenities: {station.amenities.join(", ")}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {Math.round(meta.distFromStart)} km from origin •{" "}
                    {Math.round(meta.distFromEnd)} km to destination
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <BookingDialog
                    station={station}
                    date={queryDate}
                    existing={bookings}
                    onBook={onBook}
                  />
                </div>
              </div>

              {existing.length > 0 && (
                <div className="mt-3 rounded-md border bg-muted/40 p-2">
                  <div className="text-xs font-medium mb-1">
                    Your bookings at this station on {queryDate}
                  </div>
                  <ul className="flex flex-wrap gap-2">
                    {existing.map((b) => (
                      <li
                        key={b.id}
                        className="flex items-center gap-2 rounded-md border bg-background px-2 py-1 text-xs"
                      >
                        <span>{b.slot}</span>
                        <span className="text-muted-foreground">
                          {b.connectorType} • {b.powerKw} kW
                        </span>
                        <button
                          onClick={() => onCancel(b.id)}
                          className="ml-1 inline-flex items-center justify-center rounded-sm border px-1 hover:bg-accent"
                        >
                          Cancel
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
