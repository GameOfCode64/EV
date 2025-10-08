"use client";

import { AppNav } from "@/components/app-nav";
import VehicleCard from "@/components/dashboard/vehicle-card";
import HealthCard from "@/components/dashboard/health-card";
import SummaryCards from "@/components/dashboard/summary-cards";
import ChartsGrid from "@/components/dashboard/charts";

export default function Page() {
  // Mocked data; replace with real data or SWR as needed
  const user = { name: "Bhavishya" };
  const car = {
    model: "Nexon EV",
    brand: "Tata Motors",
    battery: 78,
    health: 92,
    range: 282,
    status: "Not Charging",
    image: "/tata-nexon-ev.png",
  };
  const rewards = { points: 480, freeChargingCredit: 1 };
  const wallet = { balance: 400, currency: "INR" };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-4 py-6 space-y-8">
        <h1 className="text-2xl md:text-3xl font-semibold text-pretty">
          Welcome{user?.name ? `, ${user.name}` : "!"}
        </h1>

        {/* Top: Vehicle + Health */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <VehicleCard car={car} />
          <HealthCard battery={car.battery} health={car.health} />
        </section>

        {/* Bottom: Summaries */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SummaryCards rewards={rewards} wallet={wallet} />
        </section>

        {/* Charts */}
        <section aria-labelledby="charts-title" className="space-y-4">
          <h2 id="charts-title" className="text-lg md:text-xl font-semibold">
            Charging & Performance Insights
          </h2>
          <ChartsGrid />
        </section>
      </div>
    </main>
  );
}
