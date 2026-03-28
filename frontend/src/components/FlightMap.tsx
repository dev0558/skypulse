import { useEffect, useRef, useCallback, useState, lazy, Suspense } from "react";
import maplibregl from "maplibre-gl";
import type { Aircraft } from "../types/flight";

const LeafletMap = lazy(() => import("./LeafletMap").then(m => ({ default: m.LeafletMap })));

const TILE_STYLE = "https://tiles.openfreemap.org/styles/positron";
const ROUTE_SOURCE = "flight-route";
const ROUTE_LAYER = "flight-route-line";
const TRAIL_SOURCE = "flight-trail";
const TRAIL_LAYER = "flight-trail-line";

interface FlightMapProps {
  aircraft: Aircraft | null;
  nearbyFlights?: Aircraft[];
  fullscreen?: boolean;
  onSelectNearby?: (flight: Aircraft) => void;
}

function greatCircleArc(from: [number, number], to: [number, number], n = 100): [number, number][] {
  const R = (d: number) => (d * Math.PI) / 180, D = (r: number) => (r * 180) / Math.PI;
  const [la1, lo1, la2, lo2] = [R(from[1]), R(from[0]), R(to[1]), R(to[0])];
  const d = 2 * Math.asin(Math.sqrt(Math.pow(Math.sin((la1 - la2) / 2), 2) + Math.cos(la1) * Math.cos(la2) * Math.pow(Math.sin((lo1 - lo2) / 2), 2)));
  if (d < 1e-10) return [from, to];
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const f = i / n, A = Math.sin((1 - f) * d) / Math.sin(d), B = Math.sin(f * d) / Math.sin(d);
    const x = A * Math.cos(la1) * Math.cos(lo1) + B * Math.cos(la2) * Math.cos(lo2);
    const y = A * Math.cos(la1) * Math.sin(lo1) + B * Math.cos(la2) * Math.sin(lo2);
    const z = A * Math.sin(la1) + B * Math.sin(la2);
    pts.push([D(Math.atan2(y, x)), D(Math.atan2(z, Math.sqrt(x * x + y * y)))]);
  }
  return pts;
}

function NearbyPopup({ flight, onClose, onTrack }: { flight: Aircraft; onClose: () => void; onTrack: () => void }) {
  const fn = flight.displayFlightNumber || flight.callsign || flight.hex;
  let status = "In Flight", statusColor = "#1B7268";
  if (flight.onGround) { status = "On Ground"; statusColor = "#968A7B"; }
  else if (flight.verticalRateFpm && flight.verticalRateFpm > 500) { status = "Climbing"; statusColor = "#1B7268"; }
  else if (flight.verticalRateFpm && flight.verticalRateFpm < -500) { status = "Descending"; statusColor = "#B8860B"; }
  return (
    <div style={{ position: "absolute", bottom: 52, left: "50%", transform: "translateX(-50%)", zIndex: 20, background: "#FDFBF7", border: "2px solid #1B7268", borderRadius: 4, padding: "14px 18px", minWidth: 240, maxWidth: 300, boxShadow: "0 4px 16px rgba(0,0,0,0.15)", animation: "fadeSlideUp 0.2s ease forwards" }}>
      <button onClick={onClose} style={{ position: "absolute", top: 6, right: 10, background: "none", border: "none", color: "#968A7B", cursor: "pointer", fontSize: 16 }}>x</button>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
        <div style={{ fontSize: 16, fontFamily: "'Special Elite', monospace", fontWeight: 400, color: "#1B7268", letterSpacing: "1px" }}>{fn}</div>
        <div style={{ fontSize: 9, fontWeight: 600, color: statusColor, letterSpacing: "1.5px", textTransform: "uppercase", border: `1px solid ${statusColor}`, padding: "2px 8px", borderRadius: 2 }}>{status}</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 14px", fontSize: 11 }}>
        {flight.airline?.name && <div><span style={{ color: "#968A7B", fontSize: 9, letterSpacing: "1px" }}>AIRLINE</span><div style={{ color: "#1C1814" }}>{flight.airline.name}</div></div>}
        {(flight.aircraftInfo?.name || flight.aircraftType) && <div><span style={{ color: "#968A7B", fontSize: 9, letterSpacing: "1px" }}>AIRCRAFT</span><div style={{ color: "#1C1814" }}>{flight.aircraftInfo?.name || flight.aircraftType}</div></div>}
        {flight.altitudeFt != null && <div><span style={{ color: "#968A7B", fontSize: 9, letterSpacing: "1px" }}>ALT</span><div style={{ color: "#1C1814", fontFamily: "'DM Mono', monospace" }}>{Math.round(flight.altitudeFt).toLocaleString()} ft</div></div>}
        {flight.groundSpeedKts != null && <div><span style={{ color: "#968A7B", fontSize: 9, letterSpacing: "1px" }}>SPD</span><div style={{ color: "#1C1814", fontFamily: "'DM Mono', monospace" }}>{Math.round(flight.groundSpeedKts)} kts</div></div>}
      </div>
      <button onClick={onTrack} style={{ marginTop: 12, width: "100%", padding: "7px", borderRadius: 3, background: "#1B7268", border: "none", color: "#F0EBE3", fontSize: 11, fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", cursor: "pointer", fontFamily: "'Special Elite', monospace" }}>Track this flight</button>
    </div>
  );
}

// Check if WebGL is available
function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl") || canvas.getContext("webgl2") || canvas.getContext("experimental-webgl"));
  } catch { return false; }
}

// Fallback when WebGL is not available
function MapFallback({ aircraft }: { aircraft: Aircraft | null }) {
  const o = aircraft?.originAirport;
  const d = aircraft?.destinationAirport;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#F0EBE3", padding: 20, textAlign: "center" }}>
      <svg width="48" height="48" viewBox="0 0 24 24" fill="#1B7268" style={{ marginBottom: 16, opacity: 0.4 }}><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>
      <div style={{ fontSize: 13, fontFamily: "'Special Elite', monospace", color: "#1B7268", letterSpacing: "1px", marginBottom: 8 }}>MAP UNAVAILABLE</div>
      <div style={{ fontSize: 11, color: "#968A7B", lineHeight: 1.5, maxWidth: 300 }}>WebGL is disabled in your browser. Enable it in browser settings to see the live map.</div>
      {aircraft?.latitude != null && aircraft?.longitude != null && (
        <div style={{ marginTop: 12, fontSize: 12, fontFamily: "'DM Mono', monospace", color: "#1B7268" }}>
          Position: {aircraft.latitude.toFixed(4)}, {aircraft.longitude.toFixed(4)}
        </div>
      )}
      {o && d && (
        <div style={{ marginTop: 8, fontSize: 14, fontFamily: "'Special Elite', monospace", color: "#1B7268", display: "flex", alignItems: "center", gap: 8 }}>
          <span>{o.iata} ({o.city})</span>
          <span style={{ color: "#968A7B" }}>{"\u2192"}</span>
          <span>{d.iata} ({d.city})</span>
        </div>
      )}
    </div>
  );
}

export function FlightMap({ aircraft, nearbyFlights = [], fullscreen = false, onSelectNearby }: FlightMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const marker = useRef<maplibregl.Marker | null>(null);
  const originMarker = useRef<maplibregl.Marker | null>(null);
  const destMarker = useRef<maplibregl.Marker | null>(null);
  const nearbyMarkers = useRef<maplibregl.Marker[]>([]);
  const trail = useRef<[number, number][]>([]);
  const lastCallsign = useRef<string>("");
  const lastRouteKey = useRef<string>("");
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState(false);
  const [selectedNearby, setSelectedNearby] = useState<Aircraft | null>(null);

  const updateSource = useCallback((id: string, coords: [number, number][]) => {
    const src = map.current?.getSource(id) as maplibregl.GeoJSONSource | undefined;
    src?.setData({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: coords } });
  }, []);

  const mkAirportMarker = useCallback((ll: [number, number], label: string, city: string, isOrig: boolean) => {
    const el = document.createElement("div");
    el.style.cssText = "display:flex;flex-direction:column;align-items:center;pointer-events:none;";
    const bg = isOrig ? "#1B7268" : "#B8860B";
    el.innerHTML = `<div style="background:${bg};color:#F0EBE3;font-size:10px;font-family:'Special Elite',monospace;padding:3px 8px;border-radius:2px;letter-spacing:1px;box-shadow:0 2px 6px rgba(0,0,0,0.2);white-space:nowrap;">${label}</div><div style="font-size:9px;color:#1C1814;font-family:'DM Sans',sans-serif;font-weight:600;background:rgba(253,251,247,0.9);padding:1px 6px;border-radius:2px;margin-top:2px;">${city}</div><div style="width:8px;height:8px;border-radius:50%;background:${bg};border:2px solid #FDFBF7;margin-top:2px;"></div>`;
    return new maplibregl.Marker({ element: el, anchor: "bottom" }).setLngLat(ll);
  }, []);

  useEffect(() => {
    if (!mapContainer.current || map.current || mapError) return;
    if (!hasWebGL()) { setMapError(true); return; }
    try {
      const m = new maplibregl.Map({ container: mapContainer.current, style: TILE_STYLE, center: [55.36, 25.25], zoom: 4, attributionControl: false, pitchWithRotate: false });
      m.on("error", () => { setMapError(true); });
      m.addControl(new maplibregl.NavigationControl({ showCompass: true, showZoom: true }), "top-right");
      m.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");
      m.on("load", () => {
        m.addSource(ROUTE_SOURCE, { type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: [] } } });
        m.addLayer({ id: ROUTE_LAYER, type: "line", source: ROUTE_SOURCE, layout: { "line-join": "round", "line-cap": "round" }, paint: { "line-color": "#1B7268", "line-width": 2, "line-opacity": 0.4, "line-dasharray": [4, 4] } });
        m.addSource(TRAIL_SOURCE, { type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: [] } } });
        m.addLayer({ id: TRAIL_LAYER, type: "line", source: TRAIL_SOURCE, layout: { "line-join": "round", "line-cap": "round" }, paint: { "line-color": "#1B7268", "line-width": 3, "line-opacity": 0.7 } });
        setMapReady(true);
      });
      map.current = m;
      return () => { marker.current = null; originMarker.current?.remove(); originMarker.current = null; destMarker.current?.remove(); destMarker.current = null; nearbyMarkers.current.forEach(mk => mk.remove()); nearbyMarkers.current = []; trail.current = []; lastRouteKey.current = ""; m.remove(); map.current = null; setMapReady(false); };
    } catch { setMapError(true); }
  }, [mapError]);

  useEffect(() => {
    if (!map.current || !mapReady) return;
    const o = aircraft?.originAirport, d = aircraft?.destinationAirport;
    const rk = `${o?.iata || ""}-${d?.iata || ""}`;
    if (rk === lastRouteKey.current) return;
    lastRouteKey.current = rk;
    originMarker.current?.remove(); originMarker.current = null;
    destMarker.current?.remove(); destMarker.current = null;
    if (o && d) {
      const from: [number, number] = [o.lon, o.lat], to: [number, number] = [d.lon, d.lat];
      const arc = greatCircleArc(from, to);
      updateSource(ROUTE_SOURCE, arc);
      originMarker.current = mkAirportMarker(from, o.iata, o.city, true).addTo(map.current!);
      destMarker.current = mkAirportMarker(to, d.iata, d.city, false).addTo(map.current!);
      const bounds = new maplibregl.LngLatBounds();
      arc.forEach(c => bounds.extend(c));
      if (aircraft?.latitude != null && aircraft?.longitude != null) bounds.extend([aircraft.longitude, aircraft.latitude]);
      map.current!.fitBounds(bounds, { padding: 60, duration: 2000 });
    } else { updateSource(ROUTE_SOURCE, []); }
  }, [mapReady, aircraft?.originAirport?.iata, aircraft?.destinationAirport?.iata, aircraft?.latitude, aircraft?.longitude, updateSource, mkAirportMarker]);

  useEffect(() => {
    if (!map.current || !mapReady || aircraft?.latitude == null || aircraft?.longitude == null) return;
    const ll: [number, number] = [aircraft.longitude, aircraft.latitude];
    const cs = aircraft.callsign || aircraft.hex;
    if (cs !== lastCallsign.current) { lastCallsign.current = cs; trail.current = []; }
    const last = trail.current[trail.current.length - 1];
    if (!last || last[0] !== ll[0] || last[1] !== ll[1]) { trail.current.push(ll); updateSource(TRAIL_SOURCE, trail.current); }
    if (!marker.current) {
      const el = document.createElement("div");
      el.className = "aircraft-marker";
      el.innerHTML = `<svg width="32" height="32" viewBox="0 0 24 24" fill="#1B7268" style="filter:drop-shadow(0 1px 3px rgba(0,0,0,0.3));"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>`;
      marker.current = new maplibregl.Marker({ element: el, rotationAlignment: "map" }).setLngLat(ll).addTo(map.current);
    } else { marker.current.setLngLat(ll); }
    if (aircraft.headingDeg != null) marker.current.setRotation(aircraft.headingDeg);
    if (!aircraft.originAirport || !aircraft.destinationAirport) map.current.flyTo({ center: ll, zoom: Math.max(map.current.getZoom(), 5), duration: 1500, essential: true });
  }, [mapReady, aircraft?.latitude, aircraft?.longitude, aircraft?.headingDeg, updateSource]);

  // If no aircraft position but we have an origin/destination, center map there
  useEffect(() => {
    if (!map.current || !mapReady) return;
    if (aircraft?.latitude != null && aircraft?.longitude != null) return; // has position, handled above
    if (aircraft?.originAirport) {
      map.current.flyTo({ center: [aircraft.originAirport.lon, aircraft.originAirport.lat], zoom: 5, duration: 1500, essential: true });
    } else if (aircraft?.destinationAirport) {
      map.current.flyTo({ center: [aircraft.destinationAirport.lon, aircraft.destinationAirport.lat], zoom: 5, duration: 1500, essential: true });
    }
  }, [mapReady, aircraft?.latitude, aircraft?.longitude, aircraft?.originAirport?.iata, aircraft?.destinationAirport?.iata]);

  useEffect(() => {
    if (!map.current || !mapReady) return;
    nearbyMarkers.current.forEach(mk => mk.remove()); nearbyMarkers.current = [];
    nearbyFlights.forEach(nf => {
      if (nf.latitude == null || nf.longitude == null || nf.hex === aircraft?.hex) return;
      const el = document.createElement("div");
      el.style.cssText = "cursor:pointer;transition:transform 0.3s;";
      el.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="#1B7268" opacity="0.5"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>`;
      el.addEventListener("mouseenter", () => { el.style.transform = "scale(1.5)"; });
      el.addEventListener("mouseleave", () => { el.style.transform = "scale(1)"; });
      el.addEventListener("click", e => { e.stopPropagation(); setSelectedNearby(nf); });
      const mk = new maplibregl.Marker({ element: el, rotationAlignment: "map" }).setLngLat([nf.longitude, nf.latitude]);
      if (nf.headingDeg != null) mk.setRotation(nf.headingDeg);
      mk.addTo(map.current!); nearbyMarkers.current.push(mk);
    });
  }, [mapReady, nearbyFlights, aircraft?.hex]);

  const o = aircraft?.originAirport, d = aircraft?.destinationAirport;
  const nc = nearbyFlights.filter(f => f.hex !== aircraft?.hex).length;
  const cs: React.CSSProperties = fullscreen ? { position: "fixed", inset: 0, zIndex: 1000 } : { width: "100%", height: "100%" };

  if (mapError) {
    return (
      <div style={cs}>
        <Suspense fallback={<div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#F0EBE3", color: "#1B7268", fontFamily: "'Special Elite', monospace" }}>Loading map...</div>}>
          <LeafletMap aircraft={aircraft} nearbyFlights={nearbyFlights} onSelectNearby={onSelectNearby} />
        </Suspense>
      </div>
    );
  }

  return (
    <div style={cs}>
      <div ref={mapContainer} style={{ width: "100%", height: "100%" }} />
      {nc > 0 && <div style={{ position: "absolute", top: 8, right: 52, background: "rgba(253,251,247,0.9)", padding: "4px 10px", borderRadius: 2, border: "1px solid #1B7268" }}><span style={{ fontSize: 9, fontFamily: "'Special Elite', monospace", color: "#1B7268", letterSpacing: "1px" }}>{nc} NEARBY</span></div>}
      {o && d && <div style={{ position: "absolute", bottom: 8, left: 8, background: "rgba(253,251,247,0.92)", padding: "5px 12px", borderRadius: 2, border: "1px solid #1B7268", display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 11, fontFamily: "'Special Elite', monospace", color: "#1B7268" }}>{o.iata}</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="#1B7268"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>
        <span style={{ fontSize: 11, fontFamily: "'Special Elite', monospace", color: "#1B7268" }}>{d.iata}</span>
      </div>}
      {selectedNearby && <NearbyPopup flight={selectedNearby} onClose={() => setSelectedNearby(null)} onTrack={() => { if (onSelectNearby) onSelectNearby(selectedNearby); setSelectedNearby(null); }} />}
      {fullscreen && <button onClick={() => window.dispatchEvent(new CustomEvent("exit-fullscreen"))} style={{ position: "absolute", top: 8, left: 8, zIndex: 1001, width: 32, height: 32, borderRadius: 2, background: "rgba(253,251,247,0.9)", border: "1px solid #1B7268", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1B7268" strokeWidth="2" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12" /></svg></button>}
    </div>
  );
}
