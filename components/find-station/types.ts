export type ConnectorType = "CCS2" | "Type2" | "CHAdeMO" | "GB/T";

export type Station = {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  rating: number;
  pricePerKwh: number;
  amenities: string[];
  connectors: Array<{ type: ConnectorType; powerKw: number; count: number }>;
};

export type Booking = {
  id: string;
  stationId: string;
  stationName: string;
  date: string; // ISO date (yyyy-mm-dd)
  slot: string; // "HH:MM"
  connectorType: ConnectorType;
  powerKw: number;
};
