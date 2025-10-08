"use client";

import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Car } from "lucide-react";

type CarInfo = {
  model: string;
  brand: string;
  battery: number;
  health: number;
  range: number;
  status: string;
  image: string;
};

export default function VehicleCard({ car }: { car: CarInfo }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base md:text-lg">
          <Car className="w-5 h-5 text-primary" aria-hidden="true" />
          My EV Car
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col md:flex-row items-center md:items-start gap-6">
        <div className="relative w-56 h-32">
          <Image
            src={car.image || "/placeholder.svg"}
            alt={`${car.brand} ${car.model} side profile`}
            fill
            className="object-contain"
            sizes="(min-width: 768px) 224px, 100vw"
            priority
          />
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm w-full md:w-auto">
          <div>
            <dt className="text-muted-foreground">Brand</dt>
            <dd className="font-medium">{car.brand}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Model</dt>
            <dd className="font-medium">{car.model}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Range</dt>
            <dd className="font-medium">{car.range} km</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Status</dt>
            <dd
              className={
                car.status === "Charging"
                  ? "text-green-600 dark:text-green-400"
                  : "text-yellow-600 dark:text-yellow-400"
              }
            >
              {car.status}
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
