"use client";

import { useMemo, useState } from "react";
import type { Booking, Station, ConnectorType } from "./types";
import { cn } from "@/lib/utils";

function generateSlots(): string[] {
  // 08:00 - 22:00 every 30 minutes
  const slots: string[] = [];
  for (let h = 8; h <= 21; h++) {
    slots.push(`${String(h).padStart(2, "0")}:00`);
    slots.push(`${String(h).padStart(2, "0")}:30`);
  }
  slots.push("22:00");
  return slots;
}

const demoSlots = generateSlots();

type Props = {
  station: Station;
  date: string;
  existing: Booking[];
  onBook: (b: Booking) => void;
};

// helpers to determine congested slots (peak hours + adjacency to booked slots)
function timeToMinutes(t: string) {
  const [hh, mm] = t.split(":").map(Number);
  return hh * 60 + mm;
}

function isPeakSlot(slot: string) {
  const m = timeToMinutes(slot);
  // Morning peak: 09:00–11:00, Evening peak: 18:00–20:00
  const morning = m >= 9 * 60 && m < 11 * 60;
  const evening = m >= 18 * 60 && m < 20 * 60;
  return morning || evening;
}

function computeCongested(slots: string[], occupied: Set<string>) {
  const congested = new Set<string>();
  const slotMinutes = slots.map(timeToMinutes);
  for (let i = 0; i < slots.length; i++) {
    const s = slots[i];
    // Congested if in peak window
    if (isPeakSlot(s)) {
      congested.add(s);
      continue;
    }
    // Congested if adjacent to an occupied slot (within +/- 30 min)
    const m = slotMinutes[i];
    const nearTaken =
      occupied.has(s) ||
      occupied.has(slots[i - 1] || "") ||
      occupied.has(slots[i + 1] || "");
    if (!occupied.has(s) && nearTaken) {
      congested.add(s);
    }
  }
  return congested;
}

export default function BookingDialog({
  station,
  date,
  existing,
  onBook,
}: Props) {
  const [open, setOpen] = useState(false);
  const [slot, setSlot] = useState(demoSlots[0]);
  const [connector, setConnector] = useState<ConnectorType>(
    station.connectors[0].type
  );

  const occupied = useMemo(
    () =>
      new Set(
        existing
          .filter((b) => b.stationId === station.id && b.date === date)
          .map((b) => b.slot)
      ),
    [existing, station.id, date]
  );

  const congested = useMemo(
    () => computeCongested(demoSlots, occupied),
    [occupied]
  );

  const powerKw =
    station.connectors.find((c) => c.type === connector)?.powerKw ??
    station.connectors[0].powerKw;

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-9 items-center rounded-md border border-input bg-primary px-3 text-sm text-primary-foreground hover:opacity-95"
      >
        Book a Slot
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 grid place-items-center bg-black/30 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-lg border bg-card p-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold">{station.name}</h3>
                <p className="text-sm text-muted-foreground">
                  {station.address}
                </p>
              </div>
              <button
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-input hover:bg-accent"
                aria-label="Close"
                onClick={() => setOpen(false)}
              >
                <span aria-hidden="true">×</span>
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Connector
                </label>
                <select
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                  value={connector}
                  onChange={(e) =>
                    setConnector(e.target.value as ConnectorType)
                  }
                >
                  {station.connectors.map((c) => (
                    <option key={c.type} value={c.type}>
                      {c.type} · {c.powerKw} kW
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Time Slot
                </label>
                <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                  {demoSlots.map((s) => {
                    const isTaken = occupied.has(s);
                    const isCongested = congested.has(s);
                    const isSelected = slot === s;
                    const status = isTaken
                      ? "full"
                      : isCongested
                      ? "congested"
                      : "available";

                    return (
                      <button
                        key={s}
                        disabled={isTaken}
                        onClick={() => setSlot(s)}
                        aria-label={`${s} ${
                          status === "full"
                            ? "(full)"
                            : status === "congested"
                            ? "(congestion likely)"
                            : "(available)"
                        }`}
                        className={cn(
                          "h-9 rounded-md border text-sm transition-colors",
                          status === "full" &&
                            "bg-destructive text-destructive-foreground cursor-not-allowed opacity-90",
                          status === "congested" &&
                            "bg-amber-500/15 border-amber-500/40 hover:bg-amber-500/20",
                          status === "available" &&
                            "bg-background hover:bg-accent",
                          isSelected && "ring-2 ring-primary"
                        )}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-block h-3 w-3 rounded-sm bg-destructive"
                      aria-hidden="true"
                    />
                    <span>Full</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-block h-3 w-3 rounded-sm bg-amber-500"
                      aria-hidden="true"
                    />
                    <span>Congestion likely</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-block h-3 w-3 rounded-sm bg-background border border-input"
                      aria-hidden="true"
                    />
                    <span>Available</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Estimated session</span>
                <span>45–60 min</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Connector power</span>
                <span>{powerKw} kW</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  const booking: Booking = {
                    id: `${station.id}-${date}-${slot}-${connector}`,
                    stationId: station.id,
                    stationName: station.name,
                    date,
                    slot,
                    connectorType: connector,
                    powerKw,
                  };
                  onBook(booking);
                  setOpen(false);
                }}
                className="mt-2 inline-flex h-10 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground hover:opacity-95"
              >
                Confirm Booking
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
