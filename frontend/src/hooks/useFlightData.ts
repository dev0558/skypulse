import { useQuery } from "@tanstack/react-query";
import { searchFlight, getAreaFlights } from "../api/flights";

// Poll every 8 seconds for live tracking
const POLL_INTERVAL = 8000;

export function useFlightSearch(query: string, enabled: boolean = true) {
  return useQuery({
    queryKey: ["flight-search", query],
    queryFn: () => searchFlight(query),
    enabled: enabled && query.length >= 2,
    refetchInterval: POLL_INTERVAL,
    refetchIntervalInBackground: false,
    staleTime: 5000,
    placeholderData: (prev) => prev,
    retry: 2,
    retryDelay: 2000,
  });
}

export function useAreaFlights(lat: number, lon: number, dist: number = 100, enabled: boolean = true) {
  return useQuery({
    queryKey: ["area-flights", lat, lon, dist],
    queryFn: () => getAreaFlights(lat, lon, dist),
    enabled,
    refetchInterval: POLL_INTERVAL,
    refetchIntervalInBackground: false,
    staleTime: 5000,
    placeholderData: (prev) => prev,
    retry: 2,
  });
}
