"use client";

import { useEffect, useState } from "react";
import type { Booking } from "@/components/find-station/types";

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("ev_demo_bookings");
      if (saved) setBookings(JSON.parse(saved));
    } catch {}
  }, []);

  function cancel(id: string) {
    const next = bookings.filter((b) => b.id !== id);
    setBookings(next);
    try {
      localStorage.setItem("ev_demo_bookings", JSON.stringify(next));
    } catch {}
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
        <header>
          <h1 className="text-2xl md:text-3xl font-semibold">Your Bookings</h1>
          <p className="text-sm text-muted-foreground">
            Prototype demo — client-side only
          </p>
        </header>

        {bookings.length === 0 ? (
          <div className="rounded-lg border bg-card p-6">
            <p className="text-sm text-muted-foreground">
              No bookings yet. Find a station and book a slot.
            </p>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-3">
            {bookings.map((b) => (
              <li key={b.id} className="rounded-lg border bg-card p-4">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                  <div>
                    <div className="font-medium">{b.stationName}</div>
                    <div className="text-sm text-muted-foreground">
                      {b.date} • {b.slot} • {b.connectorType} • {b.powerKw} kW
                    </div>
                  </div>
                  <button
                    onClick={() => cancel(b.id)}
                    className="inline-flex h-9 items-center rounded-md border border-input bg-accent px-3 text-sm hover:bg-accent/80"
                  >
                    Cancel
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
