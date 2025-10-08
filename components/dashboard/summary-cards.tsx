"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Zap, WalletIcon, MapPin, Users, Gift } from "lucide-react";

export default function SummaryCards({
  rewards,
  wallet,
}: {
  rewards: { points: number; freeChargingCredit: number };
  wallet: { balance: number; currency: string };
}) {
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base md:text-lg">
            <Zap className="w-5 h-5 text-primary" aria-hidden="true" />
            Rewards
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-2">
          <div>
            Points: <strong>{rewards.points}</strong>
          </div>
          <div>
            Free Charging Credits: <strong>{rewards.freeChargingCredit}</strong>
          </div>
          <p className="pt-2 text-xs text-muted-foreground">
            Earn 10 points per charge — 100 points = 1 free charging.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base md:text-lg">
            <WalletIcon className="w-5 h-5 text-primary" aria-hidden="true" />
            Wallet
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm">
          <div>
            Balance:{" "}
            <strong>
              {wallet.balance} {wallet.currency}
            </strong>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base md:text-lg">Next Steps</CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-2">
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" aria-hidden="true" /> Find
            nearby stations
          </p>
          <p className="flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" aria-hidden="true" /> Invite
            a friend and earn 50 points
          </p>
          <p className="flex items-center gap-2">
            <Gift className="h-4 w-4 text-primary" aria-hidden="true" /> Redeem
            rewards for free charging
          </p>
        </CardContent>
      </Card>
    </>
  );
}
