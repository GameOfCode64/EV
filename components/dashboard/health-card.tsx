"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Battery } from "lucide-react";

export default function HealthCard({
  battery,
  health,
}: {
  battery: number;
  health: number;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base md:text-lg">
          <Battery className="w-5 h-5 text-primary" aria-hidden="true" />
          Car Health
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-muted-foreground">Battery Level</span>
            <span className="font-medium">{battery}%</span>
          </div>
          <Progress value={battery} className="h-2" />
        </div>

        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-muted-foreground">Overall Health</span>
            <span className="font-medium">{health}%</span>
          </div>
          <Progress value={health} className="h-2" />
        </div>
      </CardContent>
    </Card>
  );
}
