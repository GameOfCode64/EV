"use client";
import useSWR from "swr";
import { AppNav } from "@/components/app-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";

type Me = {
  id: string;
  name?: string;
  email?: string;
};

type Rewards = {
  points: number;
  freeChargingCredit: number;
};

type Wallet = {
  balance: number;
  currency: string;
};

export default function DashboardPage() {
  const { data: me } = useSWR<Me>(endpoints.me, apiFetch);
  const { data: rewards } = useSWR<Rewards>(
    endpoints.rewards.summary,
    apiFetch
  );
  const { data: wallet } = useSWR<Wallet>(endpoints.wallet.summary, apiFetch);

  return (
    <main>
      <AppNav />
      <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
        <h1 className="text-2xl font-semibold text-pretty">
          Welcome{me?.name ? `, ${me.name}` : ""}
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Rewards</CardTitle>
            </CardHeader>
            <CardContent className="text-sm">
              <div>
                Points: <strong>{rewards?.points ?? "—"}</strong>
              </div>
              <div>
                Free Credits:{" "}
                <strong>{rewards?.freeChargingCredit ?? "—"}</strong>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Wallet</CardTitle>
            </CardHeader>
            <CardContent className="text-sm">
              <div>
                Balance:{" "}
                <strong>
                  {wallet ? `${wallet.balance} ${wallet.currency}` : "—"}
                </strong>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Next Steps</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-2">
              <p>• Book a nearby station</p>
              <p>• Invite a friend to charge</p>
              <p>• Earn points and redeem free credits</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
