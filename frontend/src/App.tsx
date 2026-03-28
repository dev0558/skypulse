import { useState, useCallback, useEffect, useMemo, Component, type ReactNode, type ErrorInfo } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SearchBar } from "./components/SearchBar";
import { SplitFlap } from "./components/SplitFlap";
import { BoardingPassCard } from "./components/BoardingPassCard";
import { FlightMap } from "./components/FlightMap";
import { PassportStamps } from "./components/PassportStamps";
import { StampLogo } from "./components/StampLogo";
import { useFlightSearch, useAreaFlights } from "./hooks/useFlightData";
import type { Aircraft, PassportStamp } from "./types/flight";

const qc = new QueryClient({ defaultOptions: { queries: { refetchOnWindowFocus: true, gcTime: 5 * 60 * 1000 } } });

/* ── SVG Icons ── */
function RadarIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1B7268" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="10" /><path d="M12 2a10 10 0 0 1 0 20" /><line x1="12" y1="12" x2="12" y2="2" />
    </svg>
  );
}
function GlobeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1B7268" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="10" /><path d="M2 12h20" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10A15.3 15.3 0 0 1 12 2z" />
    </svg>
  );
}
function WarningIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#B8860B" strokeWidth="2" strokeLinecap="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

/* ── Stat card ── */
function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <div className="dash-panel" style={{ textAlign: "center", padding: "14px 10px" }}>
      <div style={{ fontSize: 28, fontFamily: "'Special Elite', monospace", color: "#1B7268", lineHeight: 1, animation: "countUp 0.4s ease forwards" }}>{value}</div>
      <div style={{ fontSize: 9, fontFamily: "'Special Elite', monospace", color: "#968A7B", letterSpacing: "1.5px", marginTop: 4, textTransform: "uppercase" }}>{label}</div>
    </div>
  );
}

/* ── Nearby flights table ── */
function NearbyTable({ flights, trackedHex, onSelect }: { flights: Aircraft[]; trackedHex?: string; onSelect: (f: Aircraft) => void }) {
  const rows = flights.filter(f => f.hex !== trackedHex && f.callsign).slice(0, 8);
  if (!rows.length) return null;
  return (
    <div className="dash-panel" style={{ overflow: "hidden" }}>
      <div className="dash-panel-title">Current Flights</div>
      <div style={{ padding: "0" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 10, fontFamily: "'DM Mono', monospace" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid #1B7268" }}>
              {["FLIGHT", "AIRLINE", "TYPE", "ALT", "SPD", "STATUS"].map(h => (
                <th key={h} style={{ padding: "6px 6px", textAlign: "left", fontSize: 8, fontFamily: "'Special Elite', monospace", color: "#968A7B", letterSpacing: "1.5px", fontWeight: 400 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(f => {
              let st = "EN ROUTE";
              if (f.onGround) st = "GROUND";
              else if (f.verticalRateFpm && f.verticalRateFpm > 500) st = "CLIMB";
              else if (f.verticalRateFpm && f.verticalRateFpm < -500) st = "DESCEND";
              const airlineName = f.airline?.name || "";
              const acType = f.aircraftType || "";
              return (
                <tr key={f.hex} onClick={() => onSelect(f)} style={{ borderBottom: "1px solid var(--cream-dark)", cursor: "pointer" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#F0EBE3")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                  <td style={{ padding: "5px 6px", color: "#1B7268", fontWeight: 600 }}>{f.displayFlightNumber || f.callsign}</td>
                  <td style={{ padding: "5px 6px", color: "#1C1814", fontSize: 9, maxWidth: 80, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{airlineName || "---"}</td>
                  <td style={{ padding: "5px 6px", color: "#1C1814" }}>{acType || "---"}</td>
                  <td style={{ padding: "5px 6px", color: "#1C1814" }}>{f.altitudeFt ? `${Math.round(f.altitudeFt / 1000)}k` : "---"}</td>
                  <td style={{ padding: "5px 6px", color: "#1C1814" }}>{f.groundSpeedKts ? Math.round(f.groundSpeedKts) : "---"}</td>
                  <td style={{ padding: "5px 6px", color: "#1B7268", fontSize: 8, letterSpacing: "0.5px" }}>{st}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ── Intelligence Feed Item ── */
interface FeedItem {
  id: string;
  icon: "radar" | "globe" | "warning";
  text: string;
  time: string;
}

function FeedItemRow({ item }: { item: FeedItem }) {
  const icons = { radar: <RadarIcon />, globe: <GlobeIcon />, warning: <WarningIcon /> };
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "flex-start", padding: "8px 12px", borderBottom: "1px solid rgba(27,114,104,0.15)" }}>
      <div style={{ flexShrink: 0, marginTop: 1 }}>{icons[item.icon]}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 10, fontFamily: "'DM Mono', monospace", color: "#1C1814", lineHeight: 1.4 }}>{item.text}</div>
        <div style={{ fontSize: 8, fontFamily: "'DM Mono', monospace", color: "#968A7B", marginTop: 2 }}>{item.time}</div>
      </div>
    </div>
  );
}

function generateFeedItems(flight: Aircraft, nearby: Aircraft[]): FeedItem[] {
  const items: FeedItem[] = [];
  const now = new Date();
  const fmt = (m: number) => {
    const d = new Date(now.getTime() - m * 60000);
    return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  };
  const cs = flight.displayFlightNumber || flight.callsign || flight.hex;
  items.push({ id: "track-main", icon: "radar", text: `TRACKING: ${cs} -- ADS-B signal acquired`, time: fmt(0) });
  if (flight.altitudeFt != null) {
    items.push({ id: "alt", icon: "radar", text: `ALTITUDE: ${cs} cruising at ${Math.round(flight.altitudeFt).toLocaleString()} ft`, time: fmt(1) });
  }
  if (flight.destinationAirport?.country) {
    items.push({ id: "airspace", icon: "globe", text: `AIRSPACE: ${cs} in ${flight.destinationAirport.country} airspace`, time: fmt(2) });
  }
  if (flight.originAirport && flight.destinationAirport) {
    items.push({ id: "route", icon: "globe", text: `ROUTE: ${flight.originAirport.city} to ${flight.destinationAirport.city}`, time: fmt(3) });
  }
  if (flight.verticalRateFpm && Math.abs(flight.verticalRateFpm) > 500) {
    const dir = flight.verticalRateFpm > 0 ? "CLIMBING" : "DESCENDING";
    items.push({ id: "vs", icon: "warning", text: `${dir}: ${cs} at ${Math.abs(Math.round(flight.verticalRateFpm))} fpm`, time: fmt(1) });
  }
  if (flight.groundSpeedKts != null) {
    items.push({ id: "spd", icon: "radar", text: `GROUND SPEED: ${cs} at ${Math.round(flight.groundSpeedKts)} kts`, time: fmt(4) });
  }
  nearby.filter(n => n.hex !== flight.hex && n.callsign).slice(0, 3).forEach((n, i) => {
    const ncs = n.displayFlightNumber || n.callsign;
    items.push({ id: `nearby-${i}`, icon: "globe", text: `NEARBY: ${ncs} detected ${n.altitudeFt ? `at ${Math.round(n.altitudeFt / 1000)}k ft` : "in vicinity"}`, time: fmt(5 + i) });
  });
  if (flight.squawk === "7700") {
    items.push({ id: "emg", icon: "warning", text: `ALERT: ${cs} squawking 7700 -- EMERGENCY`, time: fmt(0) });
  }
  return items;
}

/* ── Main Tracker ── */
function FlightTracker() {
  const [activeQuery, setActiveQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  // map removed
  const [stamps, setStamps] = useState<PassportStamp[]>(() => { try { return JSON.parse(window.sessionStorage?.getItem?.("skypulse_stamps") || "[]"); } catch { return []; } });

  useEffect(() => {
    // map removed
  }, []);

  const { data, isLoading, isError, error } = useFlightSearch(activeQuery, activeQuery.length >= 2);
  const selectedFlight: Aircraft | null = data?.aircraft?.[0] ?? null;
  const hasPos = selectedFlight?.latitude != null && selectedFlight?.longitude != null;
  // If flight has no position, use origin/destination airport or default hub (Dubai) for nearby search
  const fallbackLat = selectedFlight?.originAirport?.lat ?? selectedFlight?.destinationAirport?.lat ?? 25.25;
  const fallbackLon = selectedFlight?.originAirport?.lon ?? selectedFlight?.destinationAirport?.lon ?? 55.36;
  const searchLat = hasPos ? selectedFlight!.latitude! : fallbackLat;
  const searchLon = hasPos ? selectedFlight!.longitude! : fallbackLon;
  const { data: nearbyData } = useAreaFlights(searchLat, searchLon, 250, !!selectedFlight);
  const nearby = nearbyData?.aircraft ?? [];

  const handleSearch = useCallback((q: string) => { setActiveQuery(q); setRecentSearches(p => [q, ...p.filter(s => s !== q)].slice(0, 6)); }, []);
  const handleSelectNearby = useCallback((f: Aircraft) => { const q = f.callsign || f.hex; if (q) handleSearch(q); setMapFullscreen(false); }, [handleSearch]);

  const prevRef = useState<string>("");
  if (selectedFlight && selectedFlight.callsign !== prevRef[0]) {
    prevRef[1](selectedFlight.callsign);
    const ns: PassportStamp = { flightNumber: selectedFlight.displayFlightNumber || selectedFlight.callsign, airline: selectedFlight.airline?.name || "Unknown", airlineCountry: selectedFlight.airline?.country || "", from: selectedFlight.origin || "", to: selectedFlight.destination || "", date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "2-digit" }), aircraftType: selectedFlight.aircraftType };
    if (!stamps.some(s => s.flightNumber === ns.flightNumber && s.date === ns.date)) { const u = [ns, ...stamps].slice(0, 12); setStamps(u); try { window.sessionStorage?.setItem?.("skypulse_stamps", JSON.stringify(u)); } catch {} }
  }
  const clearStamps = () => { setStamps([]); try { window.sessionStorage?.removeItem?.("skypulse_stamps"); } catch {} };

  let flapText = "ENTER FLIGHT NO";
  if (isLoading) flapText = "SCANNING AIRSPACE";
  else if (selectedFlight) { const fn = selectedFlight.displayFlightNumber || selectedFlight.callsign || ""; const al = selectedFlight.airline?.name?.toUpperCase() || ""; flapText = `${fn}  ${al}`.trim(); }
  else if (isError) flapText = "NOT FOUND";
  else if (activeQuery && data?.total === 0) flapText = "NO AIRCRAFT FOUND";

  const feedItems = useMemo(() => {
    if (!selectedFlight) return [];
    return generateFeedItems(selectedFlight, nearby);
  }, [selectedFlight, nearby]);

  return (
    <div style={{ minHeight: "100vh" }}>
      {/* Fullscreen map */}
      {/* map removed */}

      {/* Header */}
      <header style={{ borderBottom: "2px solid #1B7268", padding: "12px 0", background: "rgba(253,251,247,0.95)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <StampLogo size={64} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 18, fontFamily: "'Special Elite', monospace", color: "#1B7268", letterSpacing: "3px", textTransform: "uppercase" }}>SkyPulse Flight Tracker Dashboard</div>
              <div style={{ display: "flex", gap: 8, marginTop: 4, alignItems: "center" }}>
                {["LIVE TRAFFIC", "AIRSPACE DATA", "FLIGHT LOG", "SETTINGS"].map((t, i) => (
                  <span key={t} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    {i > 0 && <span style={{ color: "#1B7268", opacity: 0.3 }}>|</span>}
                    <span style={{ fontSize: 10, fontFamily: "'Special Elite', monospace", color: "#1B7268", letterSpacing: "2px", cursor: "pointer", opacity: 0.7 }}>{t}</span>
                  </span>
                ))}
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              {nearby.length > 0 && (
                <div style={{ display: "inline-block", padding: "3px 10px", border: "1px solid #1B7268", borderRadius: 2, marginBottom: 4 }}>
                  <span style={{ fontSize: 11, fontFamily: "'Special Elite', monospace", color: "#1B7268", letterSpacing: "1px" }}>{nearby.length} AIRCRAFT</span>
                </div>
              )}
              <div style={{ fontSize: 9, fontFamily: "'DM Mono', monospace", color: "#968A7B", marginTop: 2 }}>DATA: ADSB.LOL</div>
            </div>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1100, margin: "0 auto", padding: "20px" }}>
        {/* Search bar row */}
        <div style={{ marginBottom: 16 }}>
          <SearchBar onSearch={handleSearch} isLoading={isLoading} recentSearches={recentSearches} />
        </div>

        {/* Split-flap departure board */}
        <div className="dash-panel" style={{ padding: "14px 18px", overflow: "hidden", marginBottom: 20 }}>
          <div className="dash-panel-title" style={{ padding: "0 0 8px", margin: "0 0 10px" }}>Departures</div>
          <div style={{ display: "flex", justifyContent: "center", overflow: "hidden" }}>
            <SplitFlap text={flapText} maxLen={22} size={16} staggerMs={20} speed={30} color="#145C53" />
          </div>
          {/* Route info removed — ADS-B data only */}
        </div>

        {/* Loading */}
        {isLoading && !selectedFlight && (
          <div style={{ textAlign: "center", padding: "40px" }}>
            <div style={{ width: 36, height: 36, margin: "0 auto 12px", border: "3px solid var(--cream-dark)", borderTop: "3px solid #1B7268", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
            <div style={{ fontSize: 11, fontFamily: "'Special Elite', monospace", color: "#968A7B", letterSpacing: "2px" }}>SCANNING ADS-B SIGNALS...</div>
          </div>
        )}

        {/* Error */}
        {isError && (
          <div className="dash-panel" style={{ padding: 20, textAlign: "center" }}>
            <div style={{ fontSize: 13, color: "#8B2020", fontWeight: 600 }}>{(error as Error)?.message || "Failed to fetch"}</div>
          </div>
        )}

        {/* No results */}
        {!isLoading && !isError && activeQuery && data?.total === 0 && (
          <div className="dash-panel" style={{ padding: "24px", textAlign: "center" }}>
            <div style={{ fontSize: 14, fontFamily: "'Special Elite', monospace", color: "#1B7268" }}>No aircraft found for "{activeQuery}"</div>
            <div style={{ fontSize: 11, color: "#968A7B", marginTop: 6 }}>Aircraft may not be airborne. ADSB.lol shows live signals only.</div>
          </div>
        )}

        {/* Flight result */}
        {selectedFlight && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Map */}
            <div className="dash-panel" style={{ position: "relative" }}>
              <div className="dash-panel-title">Live Map</div>
              <div style={{ height: 400, position: "relative" }}>
                <FlightMap aircraft={selectedFlight} />
              </div>
            </div>

            {/* Boarding pass */}
            <BoardingPassCard flight={selectedFlight} isLive={true} />

            {/* Nearby flights + stats */}
            <div className="dash-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
              <StatCard value={selectedFlight.altitudeFt ? `${(selectedFlight.altitudeFt / 1000).toFixed(1)}k` : "---"} label="Altitude (ft)" />
              <StatCard value={selectedFlight.groundSpeedKts ? `${Math.round(selectedFlight.groundSpeedKts)}` : "---"} label="Speed (kts)" />
              <StatCard value={selectedFlight.headingDeg ? `${Math.round(selectedFlight.headingDeg)}` : "---"} label="Heading (deg)" />
            </div>

            {nearby.length > 1 && <NearbyTable flights={nearby} trackedHex={selectedFlight.hex} onSelect={handleSelectNearby} />}

            <PassportStamps stamps={stamps} onClear={clearStamps} />
          </div>
        )}

        {/* Empty state */}
        {!activeQuery && !isLoading && (
          <div style={{ animation: "fadeSlideUp 0.5s ease 0.2s both" }}>
            <div style={{ textAlign: "center", padding: "40px 20px 28px" }}>
              <div style={{ fontSize: 22, fontFamily: "'Special Elite', monospace", color: "#1B7268", letterSpacing: "2px" }}>Track any flight in real time</div>
              <div style={{ fontSize: 13, color: "#968A7B", lineHeight: 1.6, maxWidth: 440, margin: "8px auto 0" }}>
                Enter a flight number, registration, or callsign to see live position,
                route, speed, altitude, and nearby aircraft worldwide.
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap", marginBottom: 28 }}>
              {["EK508", "BA115", "QR901", "SQ22", "LH400", "KAL081"].map(ex => (
                <button key={ex} onClick={() => handleSearch(ex)} style={{ padding: "8px 16px", borderRadius: 2, background: "var(--paper)", border: "1px solid #1B7268", color: "#1B7268", fontSize: 12, fontFamily: "'Special Elite', monospace", letterSpacing: "2px", cursor: "pointer", transition: "all 0.15s" }}
                  onMouseEnter={e => { e.currentTarget.style.background = "#1B7268"; e.currentTarget.style.color = "#F0EBE3"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "var(--paper)"; e.currentTarget.style.color = "#1B7268"; }}
                >{ex}</button>
              ))}
            </div>
            <div className="dash-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
              {[
                { title: "Live Tracking", desc: "Real-time ADS-B data with 8-second updates" },
                { title: "Route Map", desc: "Great circle routes with origin and destination" },
                { title: "Nearby Aircraft", desc: "All flights in surrounding airspace" },
                { title: "Cockpit Gauges", desc: "Altitude, speed, heading, vertical rate" },
                { title: "Boarding Pass", desc: "Ticket-style cards with flight details" },
                { title: "Passport Stamps", desc: "Collect stamps for every tracked flight" },
              ].map(f => (
                <div key={f.title} className="dash-panel" style={{ padding: "14px" }}>
                  <div style={{ fontSize: 12, fontFamily: "'Special Elite', monospace", color: "#1B7268", letterSpacing: "1px", marginBottom: 4 }}>{f.title}</div>
                  <div style={{ fontSize: 10, color: "#968A7B", lineHeight: 1.4 }}>{f.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer style={{ borderTop: "2px solid #1B7268", padding: "12px 20px", textAlign: "center", marginTop: 32, background: "rgba(253,251,247,0.95)" }}>
        <div style={{ fontSize: 10, fontFamily: "'Special Elite', monospace", color: "#968A7B", letterSpacing: "2px" }}>
          SKYPULSE FLIGHT TRACKER // DATA: ADSB.LOL // WORLDWIDE COVERAGE
        </div>
      </footer>
    </div>
  );
}

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error("App crash:", error, info); }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 40, textAlign: "center", fontFamily: "'DM Mono', monospace", color: "#1B7268" }}>
          <h2>Something went wrong</h2>
          <p style={{ color: "#968A7B", marginTop: 8 }}>{this.state.error.message}</p>
          <button onClick={() => { this.setState({ error: null }); window.location.reload(); }} style={{ marginTop: 16, padding: "10px 20px", background: "#1B7268", color: "#F0EBE3", border: "none", borderRadius: 4, cursor: "pointer", fontSize: 14 }}>Reload</button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return <ErrorBoundary><QueryClientProvider client={qc}><FlightTracker /></QueryClientProvider></ErrorBoundary>;
}
