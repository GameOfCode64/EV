"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(
  /\/$/,
  ""
);
const STATIONS_ENDPOINTS = ["/stations", "/api/stations"]; // fallback order, adjust to your backend

type ConnectorKey = "Type2" | "CCS" | "CHAdeMO";

export default function StationRegisterForm() {
  const [name, setName] = React.useState("");
  const [address, setAddress] = React.useState("");
  const [city, setCity] = React.useState("");
  const [state, setState] = React.useState("");
  const [postalCode, setPostalCode] = React.useState("");
  const [chargerType, setChargerType] = React.useState<"fast" | "normal" | "">(
    ""
  );
  const [connectorTypes, setConnectorTypes] = React.useState<ConnectorKey[]>(
    []
  );
  const [powerKW, setPowerKW] = React.useState<string>("");
  const [pricePerKwh, setPricePerKwh] = React.useState<string>("");
  const [openingHours, setOpeningHours] = React.useState("");
  const [available, setAvailable] = React.useState(true);
  const [notes, setNotes] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState<string | null>(null);

  function toggleConnector(conn: ConnectorKey) {
    setConnectorTypes((prev) =>
      prev.includes(conn) ? prev.filter((c) => c !== conn) : [...prev, conn]
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (
      !name ||
      !address ||
      !city ||
      !state ||
      !postalCode ||
      !chargerType ||
      !pricePerKwh
    ) {
      setError("Please complete all required fields.");
      return;
    }

    const payload = {
      name,
      address: { line1: address, city, state, postalCode },
      chargerType, // "fast" | "normal"
      connectorTypes, // ["Type2", "CCS", ...]
      powerKW: powerKW ? Number(powerKW) : undefined,
      pricePerKwh: Number(pricePerKwh),
      openingHours,
      available,
      notes,
    };

    try {
      setLoading(true);
      let lastErr: any = null;

      for (const path of STATIONS_ENDPOINTS) {
        try {
          const res = await fetch(`${API_BASE}${path}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(payload),
          });
          if (res.ok) {
            setMessage("Station registered successfully.");
            // Optionally redirect after create:
            // setTimeout(() => window.location.assign("/owner/dashboard"), 800)
            return;
          } else {
            const data = await safeJson(res);
            lastErr =
              data?.message ||
              data?.error ||
              `Registration failed (${res.status}).`;
          }
        } catch (err) {
          lastErr = err;
        }
      }

      throw new Error(
        typeof lastErr === "string"
          ? lastErr
          : "Unable to register station. Please try again."
      );
    } catch (err: any) {
      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function safeJson(res: Response) {
    return res
      .text()
      .then((t) => (t ? JSON.parse(t) : {}))
      .catch(() => ({}));
  }

  return (
    <div className="flex items-center justify-center h-screen">
      <Card className="max-w-[600px] p-8">
        <form onSubmit={onSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Station name</Label>
              <Input
                id="name"
                placeholder="Home EV Charger (South Ave)"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Street address</Label>
              <Input
                id="address"
                placeholder="123 South Avenue"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  placeholder="San Jose"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">State/Region</Label>
                <Input
                  id="state"
                  placeholder="CA"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="postal">Postal code</Label>
                <Input
                  id="postal"
                  inputMode="numeric"
                  placeholder="95002"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Charger type</Label>
                <Select
                  value={chargerType}
                  onValueChange={(v) => setChargerType(v as "fast" | "normal")}
                >
                  <SelectTrigger aria-label="Charger type">
                    <SelectValue placeholder="Select charger type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fast">Fast</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="power">Power (kW)</Label>
                <Input
                  id="power"
                  inputMode="decimal"
                  placeholder="7.2"
                  value={powerKW}
                  onChange={(e) => setPowerKW(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="price">Price per kWh</Label>
                <Input
                  id="price"
                  inputMode="decimal"
                  placeholder="0.25"
                  value={pricePerKwh}
                  onChange={(e) => setPricePerKwh(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="hours">Opening hours</Label>
                <Input
                  id="hours"
                  placeholder="24/7 or e.g. 8:00–20:00"
                  value={openingHours}
                  onChange={(e) => setOpeningHours(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Connector types</Label>
              <div className="grid grid-cols-3 gap-3">
                {(["Type2", "CCS", "CHAdeMO"] as ConnectorKey[]).map((c) => (
                  <label
                    key={c}
                    className="inline-flex items-center gap-2 text-sm"
                  >
                    <input
                      type="checkbox"
                      className="h-4 w-4"
                      checked={connectorTypes.includes(c)}
                      onChange={() => toggleConnector(c)}
                    />
                    <span>{c}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea
                id="notes"
                placeholder="Access details, parking instructions, etc."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="h-4 w-4"
                checked={available}
                onChange={(e) => setAvailable(e.target.checked)}
              />
              <span>Currently available</span>
            </label>
          </div>

          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          {message ? (
            <p className="text-sm text-muted-foreground">{message}</p>
          ) : null}

          <Button
            type="submit"
            disabled={loading}
            className={cn(
              "w-full bg-primary text-primary-foreground hover:opacity-95"
            )}
            aria-busy={loading}
            aria-live="polite"
          >
            {loading ? "Submitting…" : "Register station"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
