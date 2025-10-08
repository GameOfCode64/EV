export const endpoints = {
  me: "/api/me",
  auth: {
    login: "/api/auth/login",
    signup: "/api/auth/signup",
    logout: "/api/auth/logout",
  },
  bookings: {
    list: "/api/bookings",
    create: "/api/bookings",
    cancel: (id: string) => `/api/bookings/${id}/cancel`,
  },
  stations: {
    register: "/api/stations",
    search: "/api/stations/search",
    details: (id: string) => `/api/stations/${id}`,
  },
  wallet: {
    summary: "/api/wallet",
    redeem: "/api/wallet/redeem",
  },
  rewards: {
    summary: "/api/rewards",
  },
} as const;
