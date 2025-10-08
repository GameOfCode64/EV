"use client";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const batteryTrend = [
  { day: "Mon", level: 65 },
  { day: "Tue", level: 72 },
  { day: "Wed", level: 58 },
  { day: "Thu", level: 83 },
  { day: "Fri", level: 74 },
  { day: "Sat", level: 69 },
  { day: "Sun", level: 78 },
];

const weeklySessions = [
  { day: "Mon", sessions: 1 },
  { day: "Tue", sessions: 0 },
  { day: "Wed", sessions: 2 },
  { day: "Thu", sessions: 1 },
  { day: "Fri", sessions: 0 },
  { day: "Sat", sessions: 2 },
  { day: "Sun", sessions: 1 },
];

const efficiency = [
  { km: 0, kwhPer100km: 16, regen: 2.4 },
  { km: 50, kwhPer100km: 15.2, regen: 2.8 },
  { km: 100, kwhPer100km: 15.8, regen: 2.5 },
  { km: 150, kwhPer100km: 14.9, regen: 3.1 },
  { km: 200, kwhPer100km: 15.3, regen: 2.7 },
  { km: 250, kwhPer100km: 14.7, regen: 3.0 },
];

const chargingBreakdown = [
  { type: "Home", value: 42 },
  { type: "Work", value: 18 },
  { type: "Public", value: 24 },
  { type: "FastDC", value: 16 },
];

export default function ChartsGrid() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Battery Trend */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base md:text-lg">
            Battery Level Trend
          </CardTitle>
        </CardHeader>
        <CardContent className="h-64">
          <ChartContainer
            config={{
              level: { label: "Battery (%)", color: "hsl(var(--chart-1))" },
            }}
            className="h-full"
          >
            <LineChart
              data={batteryTrend}
              margin={{ left: 8, right: 16, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis domain={[0, 100]} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Legend />
              <Line
                type="monotone"
                dataKey="level"
                stroke="var(--color-level)"
                strokeWidth={2}
                dot={{ r: 2 }}
                name="Battery (%)"
              />
            </LineChart>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Weekly Sessions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base md:text-lg">
            Charging Sessions (This Week)
          </CardTitle>
        </CardHeader>
        <CardContent className="h-64">
          <ChartContainer
            config={{
              sessions: { label: "Sessions", color: "hsl(var(--chart-2))" },
            }}
            className="h-full"
          >
            <BarChart
              data={weeklySessions}
              margin={{ left: 8, right: 16, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis allowDecimals={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Legend />
              <Bar
                dataKey="sessions"
                fill="var(--color-sessions)"
                radius={[4, 4, 0, 0]}
                name="Sessions"
              />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Efficiency */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base md:text-lg">
            Energy Efficiency & Regen
          </CardTitle>
        </CardHeader>
        <CardContent className="h-64">
          <ChartContainer
            config={{
              kwhPer100km: {
                label: "kWh / 100km",
                color: "hsl(var(--chart-3))",
              },
              regen: { label: "Regen (kWh)", color: "hsl(var(--chart-4))" },
            }}
            className="h-full"
          >
            <AreaChart
              data={efficiency}
              margin={{ left: 8, right: 16, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="km" />
              <YAxis />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Legend />
              <Area
                type="monotone"
                dataKey="kwhPer100km"
                stroke="var(--color-kwhPer100km)"
                fill="var(--color-kwhPer100km)"
                fillOpacity={0.15}
                name="kWh / 100km"
              />
              <Line
                type="monotone"
                dataKey="regen"
                stroke="var(--color-regen)"
                strokeWidth={2}
                dot={{ r: 2 }}
                name="Regen (kWh)"
              />
            </AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Charging Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base md:text-lg">
            Charging Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent className="h-64">
          <ChartContainer
            config={{
              Home: { label: "Home", color: "hsl(var(--chart-1))" },
              Work: { label: "Work", color: "hsl(var(--chart-2))" },
              Public: { label: "Public", color: "hsl(var(--chart-3))" },
              FastDC: { label: "Fast DC", color: "hsl(var(--chart-5))" },
            }}
            className="h-full"
          >
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent />} />
              <Pie
                data={chargingBreakdown}
                nameKey="type"
                dataKey="value"
                innerRadius={45}
                outerRadius={80}
                paddingAngle={2}
              >
                {chargingBreakdown.map((entry, index) => {
                  const colors = [
                    "hsl(var(--chart-1))",
                    "hsl(var(--chart-2))",
                    "hsl(var(--chart-3))",
                    "hsl(var(--chart-5))",
                  ];
                  return (
                    <Cell
                      key={`cell-${entry.type}`}
                      fill={colors[index % colors.length]}
                    />
                  );
                })}
              </Pie>
              <Legend />
            </PieChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
