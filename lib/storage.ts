export const isClient = typeof window !== "undefined";

export function loadJSON<T>(key: string, fallback: T): T {
  if (!isClient) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveJSON<T>(key: string, value: T) {
  if (!isClient) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

// Wallet
export type WalletTxn = {
  id: string;
  type: "credit" | "debit";
  amount: number;
  description: string;
  at: string; // ISO
};
export type WalletState = {
  balance: number;
  ledger: WalletTxn[];
};
export const WALLET_KEY = "wallet_state_v1";

export function getDefaultWallet(): WalletState {
  const now = new Date();
  return {
    balance: 2500,
    ledger: [
      {
        id: "txn_demo_1",
        type: "credit",
        amount: 2500,
        description: "Initial balance",
        at: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 6).toISOString(),
      },
      {
        id: "txn_demo_2",
        type: "debit",
        amount: 220,
        description: "Charging session · Raj Nagar",
        at: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 2).toISOString(),
      },
    ],
  };
}

export function readWallet(): WalletState {
  return loadJSON<WalletState>(WALLET_KEY, getDefaultWallet());
}

export function writeWallet(next: WalletState) {
  saveJSON(WALLET_KEY, next);
}

// Rewards
export type RewardEntry = {
  id: string;
  points: number;
  reason: string;
  at: string;
};
export type RewardsState = { points: number; history: RewardEntry[] };
export const REWARDS_KEY = "rewards_state_v1";

export function getDefaultRewards(): RewardsState {
  const now = new Date();
  return {
    points: 850,
    history: [
      {
        id: "rw_demo_1",
        points: 500,
        reason: "Welcome bonus",
        at: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 10).toISOString(),
      },
      {
        id: "rw_demo_2",
        points: 200,
        reason: "Charging session",
        at: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 7).toISOString(),
      },
      {
        id: "rw_demo_3",
        points: 150,
        reason: "Off-peak charging",
        at: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 2).toISOString(),
      },
    ],
  };
}

export function readRewards(): RewardsState {
  return loadJSON<RewardsState>(REWARDS_KEY, getDefaultRewards());
}

export function writeRewards(next: RewardsState) {
  saveJSON(REWARDS_KEY, next);
}

// Profile
export type Profile = {
  name: string;
  email: string;
  vehicleModel: string;
  plate: string;
  preferredConnector: "CCS2" | "Type 2" | "CHAdeMO";
  notifications: boolean;
};
export const PROFILE_KEY = "profile_v1";
export function getDefaultProfile(): Profile {
  return {
    name: "Alex Sharma",
    email: "alex@example.com",
    vehicleModel: "Tata Nexon EV",
    plate: "DL 3C AB 1234",
    preferredConnector: "CCS2",
    notifications: true,
  };
}
export function readProfile(): Profile {
  return loadJSON<Profile>(PROFILE_KEY, getDefaultProfile());
}
export function writeProfile(next: Profile) {
  saveJSON(PROFILE_KEY, next);
}
