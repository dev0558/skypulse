import type { FlightSearchResult } from "../types/flight";

const API_BASE = import.meta.env.VITE_API_URL || "/api/flights";

async function fetchApi<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `API error: ${res.status}`);
  }
  return res.json();
}

export function searchFlight(query: string): Promise<FlightSearchResult> {
  return fetchApi(`/search?q=${encodeURIComponent(query)}`);
}

export function getFlightByCallsign(callsign: string): Promise<FlightSearchResult> {
  return fetchApi(`/callsign/${encodeURIComponent(callsign)}`);
}

export function getFlightByHex(hex: string): Promise<FlightSearchResult> {
  return fetchApi(`/hex/${encodeURIComponent(hex)}`);
}

export function getFlightByReg(reg: string): Promise<FlightSearchResult> {
  return fetchApi(`/reg/${encodeURIComponent(reg)}`);
}

export function getAreaFlights(lat: number, lon: number, dist: number = 50): Promise<FlightSearchResult> {
  return fetchApi(`/area?lat=${lat}&lon=${lon}&dist=${dist}`);
}
