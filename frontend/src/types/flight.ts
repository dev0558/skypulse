export interface AirlineInfo {
  icao: string;
  iata: string;
  name: string;
  country: string;
}

export interface AircraftTypeInfo {
  name: string;
  category: string;
  seats: string;
}

export interface AirportInfo {
  iata: string;
  icao: string;
  name: string;
  city: string;
  country: string;
  lat: number;
  lon: number;
}

export interface Aircraft {
  hex: string;
  callsign: string;
  registration: string;
  aircraftType: string;
  latitude: number | null;
  longitude: number | null;
  altitudeFt: number | null;
  groundSpeedKts: number | null;
  headingDeg: number | null;
  verticalRateFpm: number | null;
  squawk: string;
  onGround: boolean;
  category: string;
  lastSeen: number | null;
  rssi: number | null;
  airline: AirlineInfo | null;
  aircraftInfo?: AircraftTypeInfo;
  displayFlightNumber?: string;
  origin: string | null;
  destination: string | null;
  originAirport?: AirportInfo;
  destinationAirport?: AirportInfo;
  departureTime: string | null;
  arrivalTime: string | null;
}

export interface FlightSearchResult {
  aircraft: Aircraft[];
  total: number;
  source: string;
  message?: string;
}

export interface PassportStamp {
  flightNumber: string;
  airline: string;
  airlineCountry?: string;
  from: string;
  to: string;
  date: string;
  aircraftType: string;
}
