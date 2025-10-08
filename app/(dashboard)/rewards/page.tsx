"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  readRewards,
  writeRewards,
  type RewardsState,
  type RewardEntry,
  readWallet,
  writeWallet,
} from "@/lib/storage";
import { cn } from "@/lib/utils";

function tierFor(points: number) {
  if (points >= 2000) return { name: "Platinum", nextAt: 4000 };
  if (points >= 1000) return { name: "Gold", nextAt: 2000 };
  if (points >= 500) return { name: "Silver", nextAt: 1000 };
  return { name: "Member", nextAt: 500 };
}

export default function RewardsPage() {
  const [rw, setRw] = useState<RewardsState | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setRw(readRewards());
  }, []);

  function commit(next: RewardsState) {
    setRw(next);
    writeRewards(next);
  }

  const tier = useMemo(() => tierFor(rw?.points ?? 0), [rw]);
  const progress = useMemo(() => {
    if (!rw) return 0;
    const base =
      rw.points >= 2000
        ? 2000
        : rw.points >= 1000
        ? 1000
        : rw.points >= 500
        ? 500
        : 0;
    const span = tier.nextAt - base;
    return Math.min(100, Math.round(((rw.points - base) / span) * 100));
  }, [rw, tier]);

  function addPoints(n: number, reason: string) {
    if (!rw) return;
    const entry: RewardEntry = {
      id: `rw_${Date.now()}`,
      points: n,
      reason,
      at: new Date().toISOString(),
    };
    commit({ points: rw.points + n, history: [entry, ...rw.history] });
  }

  async function redeem500ToWallet() {
    if (!rw || rw.points < 500) return;
    setBusy(true);
    setTimeout(() => {
      // deduct points
      const after = {
        points: rw.points - 500,
        history: [
          {
            id: `rw_${Date.now()}`,
            points: -500,
            reason: "Redeemed to wallet",
            at: new Date().toISOString(),
          },
          ...rw.history,
        ],
      };
      writeRewards(after);
      setRw(after);
      // credit wallet ₹50
      const w = readWallet();
      const next = {
        balance: w.balance + 50,
        ledger: [
          {
            id: `txn_${Date.now()}`,
            type: "credit" as const,
            amount: 50,
            description: "Rewards redemption",
            at: new Date().toISOString(),
          },
          ...w.ledger,
        ],
      };
      writeWallet(next);
      setBusy(false);
    }, 400);
  }

  const referralCode = useMemo(() => {
    // shallow code for demo
    return (
      "EV-" +
      (rw?.points ?? 0).toString(36).toUpperCase().slice(-4) +
      "-" +
      new Date().getFullYear()
    );
  }, [rw]);

  return (
    <main className="mx-auto max-w-5xl p-6 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Rewards</h1>
        <div className="text-sm text-muted-foreground">
          Earn points and redeem for credits
        </div>
      </header>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>{rw ? rw.points : "—"} pts</CardTitle>
            <CardDescription>Current tier: {tier.name}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Progress value={progress} />
            <div className="text-sm text-muted-foreground">
              {progress}% to next tier ({tier.nextAt} pts)
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="default"
                disabled={!rw || rw.points < 500 || busy}
                onClick={redeem500ToWallet}
              >
                Redeem 500 pts → ₹50 wallet
              </Button>
              <Button
                variant="outline"
                onClick={() => addPoints(150, "Charging session")}
              >
                Simulate earn +150 pts
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Referral (demo)</CardTitle>
            <CardDescription>
              Share to earn 300 pts per referral
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="rounded-md border p-3 text-sm">
              Code: <span className="font-mono">{referralCode}</span>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    navigator.clipboard?.writeText(
                      `${window.location.origin}/?ref=${referralCode}`
                    );
                  }
                }}
              >
                Copy share link
              </Button>
              <Button
                variant="ghost"
                onClick={() => addPoints(300, "Referral bonus")}
              >
                Simulate referral (+300)
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>History</CardTitle>
          <CardDescription>Recent rewards activity</CardDescription>
        </CardHeader>
        <CardContent className="divide-y">
          {rw?.history.length ? (
            rw.history.map((h) => (
              <div
                key={h.id}
                className="flex items-center justify-between py-3"
              >
                <div className="text-sm">{h.reason}</div>
                <div
                  className={cn(
                    "text-sm font-medium",
                    h.points >= 0 ? "text-emerald-600" : "text-destructive"
                  )}
                >
                  {h.points >= 0 ? "+" : ""}
                  {h.points} pts
                </div>
              </div>
            ))
          ) : (
            <div className="py-8 text-center text-sm text-muted-foreground">
              No rewards yet
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
