"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  readWallet,
  writeWallet,
  type WalletState,
  type WalletTxn,
} from "@/lib/storage";
import { cn } from "@/lib/utils";

function formatINR(n: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
}

export default function WalletPage() {
  const [wallet, setWallet] = useState<WalletState | null>(null);
  const [amount, setAmount] = useState<string>("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setWallet(readWallet());
  }, []);

  function commit(next: WalletState) {
    setWallet(next);
    writeWallet(next);
  }

  function pushTxn(type: WalletTxn["type"], amt: number, desc: string) {
    if (!wallet) return;
    const tx: WalletTxn = {
      id: `txn_${Date.now()}`,
      type,
      amount: amt,
      description: desc,
      at: new Date().toISOString(),
    };
    const next: WalletState = {
      balance: type === "credit" ? wallet.balance + amt : wallet.balance - amt,
      ledger: [tx, ...wallet.ledger],
    };
    commit(next);
  }

  const parsedAmount = useMemo(() => {
    const n = Number(amount);
    return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
  }, [amount]);

  return (
    <main className="mx-auto max-w-5xl p-6 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-balance">Wallet</h1>
        <div className="text-sm text-muted-foreground">
          Manage your EV charging funds
        </div>
      </header>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Balance</CardTitle>
            <CardDescription>Your available funds for charging</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-4xl font-semibold">
              {wallet ? formatINR(wallet.balance) : "—"}
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Input
                inputMode="numeric"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Amount (₹)"
                aria-label="Amount in rupees"
              />
              <Button
                variant="default"
                disabled={busy || parsedAmount <= 0}
                onClick={() => {
                  setBusy(true);
                  setTimeout(() => {
                    pushTxn("credit", parsedAmount, "Added funds");
                    setAmount("");
                    setBusy(false);
                  }, 400);
                }}
              >
                Add funds
              </Button>
              <Button
                variant="secondary"
                disabled={
                  busy ||
                  parsedAmount <= 0 ||
                  (wallet ? wallet.balance < parsedAmount : true)
                }
                onClick={() => {
                  setBusy(true);
                  setTimeout(() => {
                    pushTxn("debit", parsedAmount, "Withdrawal");
                    setAmount("");
                    setBusy(false);
                  }, 400);
                }}
              >
                Withdraw
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick actions</CardTitle>
            <CardDescription>Common top-ups</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {[200, 500, 1000].map((amt) => (
              <Button
                key={amt}
                variant="outline"
                onClick={() => setAmount(String(amt))}
              >
                +{formatINR(amt)}
              </Button>
            ))}
            <Separator className="my-2 w-full" />
            <Button
              variant="ghost"
              onClick={() =>
                pushTxn("debit", 220, "Charging session · Raj Nagar")
              }
            >
              Simulate charge (₹220)
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Transactions</CardTitle>
          <CardDescription>Recent activity</CardDescription>
        </CardHeader>
        <CardContent className="divide-y">
          {wallet?.ledger.length ? (
            wallet.ledger.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between py-3"
              >
                <div className="space-y-0.5">
                  <div className="text-sm font-medium">{tx.description}</div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(tx.at).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </div>
                </div>
                <div
                  className={cn(
                    "text-sm font-semibold",
                    tx.type === "credit"
                      ? "text-emerald-600"
                      : "text-destructive"
                  )}
                >
                  {tx.type === "credit" ? "+" : "-"}
                  {formatINR(tx.amount)}
                </div>
              </div>
            ))
          ) : (
            <div className="py-8 text-center text-sm text-muted-foreground">
              No transactions yet
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
