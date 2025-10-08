export type DemoUser = {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  walletBalance: number;
  rewardsPoints: number;
  points: number;
  freeChargingCredits: number;
};

export type DemoStation = {
  id: string;
  name: string;
  address: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  connectors: Array<"Type2" | "CCS" | "CHAdeMO" | "NEMA-14-50">;
  powerKw: number;
  pricePerKwh: number;
  available: boolean;
  image?: string;
  ownerId?: string;
};

export type DemoBooking = {
  id: string;
  userId: string;
  stationId: string;
  startTime: string; // ISO
  endTime: string; // ISO
  status: "upcoming" | "completed" | "cancelled";
  kwhReserved?: number;
  costEstimate?: number;
};

let uid = 1000;
function nextId(prefix: string) {
  uid += 1;
  return `${prefix}_${uid}`;
}

export const demoUsers: DemoUser[] = [
  {
    id: "u1",
    name: "Riley Park",
    email: "riley@example.com",
    avatarUrl: "/diverse-avatars.png",
    walletBalance: 18.5,
    rewardsPoints: 0,
    points: 0,
    freeChargingCredits: 0,
  },
  {
    id: "u2",
    name: "Alex Johnson",
    email: "alex@example.com",
    avatarUrl: "/diverse-avatars.png",
    walletBalance: 42.75,
    rewardsPoints: 0,
    points: 0,
    freeChargingCredits: 0,
  },
  {
    id: "u3",
    name: "Sam Rivera",
    email: "sam@example.com",
    avatarUrl: "/diverse-avatars.png",
    walletBalance: 9.25,
    rewardsPoints: 0,
    points: 0,
    freeChargingCredits: 0,
  },
];

export const demoUser = demoUsers.find((u) => u.id === "u2")!;

export const demoStations: DemoStation[] = [
  {
    id: "st_1",
    name: "GreenLeaf Charging - Downtown",
    address: "123 Market St",
    city: "San Francisco",
    country: "USA",
    latitude: 37.7749,
    longitude: -122.4194,
    connectors: ["CCS", "Type2"],
    powerKw: 150,
    pricePerKwh: 0.29,
    available: true,
    image: "/electric-vehicle-charger-downtown.jpg",
  },
  {
    id: "st_2",
    name: "Harbor FastCharge",
    address: "55 Embarcadero",
    city: "San Francisco",
    country: "USA",
    latitude: 37.7955,
    longitude: -122.3937,
    connectors: ["CCS", "CHAdeMO"],
    powerKw: 250,
    pricePerKwh: 0.35,
    available: false,
    image: "/fast-ev-charging-harbor.jpg",
  },
  {
    id: "st_3",
    name: "Mission District Plug",
    address: "777 Valencia St",
    city: "San Francisco",
    country: "USA",
    latitude: 37.7599,
    longitude: -122.4148,
    connectors: ["Type2", "NEMA-14-50"],
    powerKw: 22,
    pricePerKwh: 0.22,
    available: true,
    image: "/neighborhood-charging-station.jpg",
  },
];

export const demoBookings: DemoBooking[] = [
  {
    id: "bk_1",
    userId: demoUser.id,
    stationId: "st_1",
    startTime: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    endTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    status: "upcoming",
    kwhReserved: 30,
    costEstimate: 8.7,
  },
  {
    id: "bk_2",
    userId: demoUser.id,
    stationId: "st_2",
    startTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    endTime: new Date(
      Date.now() - 2 * 24 * 60 * 60 * 1000 + 90 * 60 * 1000
    ).toISOString(),
    status: "completed",
    kwhReserved: 24,
    costEstimate: 7.1,
  },
];

// Helpers
export function addStation(
  input: Partial<DemoStation> &
    Pick<
      DemoStation,
      | "name"
      | "address"
      | "city"
      | "country"
      | "connectors"
      | "powerKw"
      | "pricePerKwh"
      | "latitude"
      | "longitude"
    >,
  ownerId?: string
) {
  const station: DemoStation = {
    id: nextId("st"),
    available: true,
    image: "/home-charger.jpg",
    ownerId,
    ...input,
  };
  demoStations.push(station);
  return station;
}

export function addBooking(
  input: Pick<DemoBooking, "userId" | "stationId" | "startTime" | "endTime"> &
    Partial<DemoBooking>
) {
  const booking: DemoBooking = {
    id: nextId("bk"),
    status: input.status ?? "upcoming",
    ...input,
  };
  demoBookings.push(booking);
  return booking;
}

/**
 * Recompute reward points and free credits for a user based on completed bookings.
 * Rule: +10 points per completed booking. Every 100 points -> 1 free credit (points deducted accordingly).
 */
export function applyRewardsForUser(userId: string) {
  const user = demoUsers.find((u) => u.id === userId);
  if (!user) return { ok: false, message: "User not found" as const };

  // Count completed bookings for this user
  const completedCount = demoBookings.filter(
    (b) => b.userId === userId && b.status === "completed"
  ).length;

  const totalPoints = completedCount * 10;
  const credits = Math.floor(totalPoints / 100);
  const remainder = totalPoints % 100;

  user.points = remainder;
  user.freeChargingCredits = credits;

  return {
    ok: true as const,
    points: user.points,
    freeChargingCredits: user.freeChargingCredits,
  };
}

/**
 * Consume one free charging credit if available.
 */
export function redeemCredit(userId: string) {
  const user = demoUsers.find((u) => u.id === userId);
  if (!user) return { ok: false as const, message: "User not found" };

  if (user.freeChargingCredits > 0) {
    user.freeChargingCredits -= 1;
    return { ok: true as const, freeChargingCredits: user.freeChargingCredits };
  }
  return { ok: false as const, message: "No free credits available" };
}
