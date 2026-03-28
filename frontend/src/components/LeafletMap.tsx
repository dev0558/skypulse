import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Aircraft } from "../types/flight";

const TILE_URL = "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";
const TILE_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>';

// Great circle arc for route line
function greatCircleArc(from: [number, number], to: [number, number], n = 60): [number, number][] {
  const R = (d: number) => (d * Math.PI) / 180, D = (r: number) => (r * 180) / Math.PI;
  const [la1, lo1, la2, lo2] = [R(from[0]), R(from[1]), R(to[0]), R(to[1])];
  const d = 2 * Math.asin(Math.sqrt(Math.pow(Math.sin((la1 - la2) / 2), 2) + Math.cos(la1) * Math.cos(la2) * Math.pow(Math.sin((lo1 - lo2) / 2), 2)));
  if (d < 1e-10) return [from, to];
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const f = i / n, A = Math.sin((1 - f) * d) / Math.sin(d), B = Math.sin(f * d) / Math.sin(d);
    const x = A * Math.cos(la1) * Math.cos(lo1) + B * Math.cos(la2) * Math.cos(lo2);
    const y = A * Math.cos(la1) * Math.sin(lo1) + B * Math.cos(la2) * Math.sin(lo2);
    const z = A * Math.sin(la1) + B * Math.sin(la2);
    pts.push([D(Math.atan2(z, Math.sqrt(x * x + y * y))), D(Math.atan2(y, x))]);
  }
  return pts;
}

function makeAircraftIcon(color = "#1B7268", size = 24) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${color}"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>`;
  return L.divIcon({
    html: `<div style="transform:rotate(0deg);display:flex;align-items:center;justify-content:center;">${svg}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    className: "",
  });
}

interface LeafletMapProps {
  aircraft: Aircraft | null;
  nearbyFlights?: Aircraft[];
  onSelectNearby?: (flight: Aircraft) => void;
}

export function LeafletMap({ aircraft, nearbyFlights = [], onSelectNearby }: LeafletMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const routeLineRef = useRef<L.Polyline | null>(null);
  const trailLineRef = useRef<L.Polyline | null>(null);
  const nearbyMarkersRef = useRef<L.Marker[]>([]);
  const origMarkerRef = useRef<L.Marker | null>(null);
  const destMarkerRef = useRef<L.Marker | null>(null);
  const trailPoints = useRef<[number, number][]>([]);
  const lastCallsign = useRef("");
  const lastRouteKey = useRef("");
  const [popupFlight, setPopupFlight] = useState<Aircraft | null>(null);

  // Init map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const m = L.map(containerRef.current, { zoomControl: true, attributionControl: true }).setView([25.25, 55.36], 4);
    L.tileLayer(TILE_URL, { attribution: TILE_ATTR, maxZoom: 18 }).addTo(m);
    mapRef.current = m;
    return () => { m.remove(); mapRef.current = null; markerRef.current = null; };
  }, []);

  // Route arc
  useEffect(() => {
    const m = mapRef.current;
    if (!m) return;
    const o = aircraft?.originAirport, d = aircraft?.destinationAirport;
    const rk = `${o?.iata || ""}-${d?.iata || ""}`;
    if (rk === lastRouteKey.current) return;
    lastRouteKey.current = rk;

    // Remove old
    routeLineRef.current?.remove(); routeLineRef.current = null;
    origMarkerRef.current?.remove(); origMarkerRef.current = null;
    destMarkerRef.current?.remove(); destMarkerRef.current = null;

    if (o && d) {
      const from: [number, number] = [o.lat, o.lon];
      const to: [number, number] = [d.lat, d.lon];
      const arc = greatCircleArc(from, to);
      routeLineRef.current = L.polyline(arc, { color: "#1B7268", weight: 2, opacity: 0.4, dashArray: "8,8" }).addTo(m);

      const labelIcon = (text: string, bg: string) => L.divIcon({
        html: `<div style="background:${bg};color:#F0EBE3;font-size:10px;font-family:'Special Elite',monospace;padding:2px 8px;border-radius:2px;letter-spacing:1px;white-space:nowrap;box-shadow:0 1px 4px rgba(0,0,0,0.2);">${text}</div>`,
        iconAnchor: [20, 10], className: "",
      });
      origMarkerRef.current = L.marker(from, { icon: labelIcon(o.iata, "#1B7268") }).addTo(m);
      destMarkerRef.current = L.marker(to, { icon: labelIcon(d.iata, "#B8860B") }).addTo(m);

      // Fit bounds to route
      const bounds = L.latLngBounds([from, to]);
      if (aircraft?.latitude != null && aircraft?.longitude != null) bounds.extend([aircraft.latitude, aircraft.longitude]);
      m.fitBounds(bounds, { padding: [40, 40] });
    }
  }, [aircraft?.originAirport?.iata, aircraft?.destinationAirport?.iata, aircraft?.latitude, aircraft?.longitude]);

  // Aircraft marker + trail
  useEffect(() => {
    const m = mapRef.current;
    if (!m || aircraft?.latitude == null || aircraft?.longitude == null) return;
    const ll: [number, number] = [aircraft.latitude, aircraft.longitude];
    const cs = aircraft.callsign || aircraft.hex;

    if (cs !== lastCallsign.current) {
      lastCallsign.current = cs;
      trailPoints.current = [];
      trailLineRef.current?.remove(); trailLineRef.current = null;
    }

    // Trail
    const last = trailPoints.current[trailPoints.current.length - 1];
    if (!last || last[0] !== ll[0] || last[1] !== ll[1]) {
      trailPoints.current.push(ll);
      if (trailLineRef.current) trailLineRef.current.setLatLngs(trailPoints.current);
      else trailLineRef.current = L.polyline(trailPoints.current, { color: "#1B7268", weight: 3, opacity: 0.7 }).addTo(m);
    }

    // Marker
    const icon = makeAircraftIcon("#1B7268", 28);
    if (!markerRef.current) {
      markerRef.current = L.marker(ll, { icon, rotationAngle: aircraft.headingDeg ?? 0 } as L.MarkerOptions).addTo(m);
    } else {
      markerRef.current.setLatLng(ll);
      markerRef.current.setIcon(icon);
    }

    // Rotate via CSS
    const el = markerRef.current.getElement();
    if (el && aircraft.headingDeg != null) {
      const inner = el.querySelector("div") as HTMLElement;
      if (inner) inner.style.transform = `rotate(${aircraft.headingDeg}deg)`;
    }

    if (!aircraft.originAirport || !aircraft.destinationAirport) {
      m.setView(ll, Math.max(m.getZoom(), 5));
    }
  }, [aircraft?.latitude, aircraft?.longitude, aircraft?.headingDeg]);

  // Center on origin if no position
  useEffect(() => {
    const m = mapRef.current;
    if (!m) return;
    if (aircraft?.latitude != null && aircraft?.longitude != null) return;
    if (aircraft?.originAirport) m.setView([aircraft.originAirport.lat, aircraft.originAirport.lon], 5);
    else if (aircraft?.destinationAirport) m.setView([aircraft.destinationAirport.lat, aircraft.destinationAirport.lon], 5);
  }, [aircraft?.latitude, aircraft?.longitude, aircraft?.originAirport?.iata, aircraft?.destinationAirport?.iata]);

  // Nearby flights
  useEffect(() => {
    const m = mapRef.current;
    if (!m) return;
    nearbyMarkersRef.current.forEach(mk => mk.remove());
    nearbyMarkersRef.current = [];

    nearbyFlights.forEach(nf => {
      if (nf.latitude == null || nf.longitude == null || nf.hex === aircraft?.hex) return;
      const icon = makeAircraftIcon("#1B7268", 16);
      const mk = L.marker([nf.latitude, nf.longitude], { icon } as L.MarkerOptions).addTo(m);
      const el = mk.getElement();
      if (el && nf.headingDeg != null) {
        const inner = el.querySelector("div") as HTMLElement;
        if (inner) inner.style.transform = `rotate(${nf.headingDeg}deg)`;
        el.style.opacity = "0.5";
      }
      const fn = nf.displayFlightNumber || nf.callsign || nf.hex;
      mk.bindTooltip(`${fn} | ${nf.aircraftInfo?.name || nf.aircraftType || ""} | ${nf.altitudeFt ? Math.round(nf.altitudeFt).toLocaleString() + " ft" : ""}`, { className: "", direction: "top" });
      mk.on("click", () => setPopupFlight(nf));
      nearbyMarkersRef.current.push(mk);
    });
  }, [nearbyFlights, aircraft?.hex]);

  const o = aircraft?.originAirport, d = aircraft?.destinationAirport;
  const nc = nearbyFlights.filter(f => f.hex !== aircraft?.hex).length;

  return (
    <div style={{ width: "100%", height: "100%", position: "relative" }}>
      <div ref={containerRef} style={{ width: "100%", height: "100%" }} />

      {nc > 0 && (
        <div style={{ position: "absolute", top: 8, right: 8, zIndex: 1000, background: "rgba(253,251,247,0.9)", padding: "4px 10px", borderRadius: 2, border: "1px solid #1B7268" }}>
          <span style={{ fontSize: 9, fontFamily: "'Special Elite', monospace", color: "#1B7268", letterSpacing: "1px" }}>{nc} NEARBY</span>
        </div>
      )}

      {o && d && (
        <div style={{ position: "absolute", bottom: 8, left: 8, zIndex: 1000, background: "rgba(253,251,247,0.92)", padding: "5px 12px", borderRadius: 2, border: "1px solid #1B7268", display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 11, fontFamily: "'Special Elite', monospace", color: "#1B7268" }}>{o.iata}</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="#1B7268"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>
          <span style={{ fontSize: 11, fontFamily: "'Special Elite', monospace", color: "#1B7268" }}>{d.iata}</span>
        </div>
      )}

      {/* Popup for clicked nearby flight */}
      {popupFlight && (
        <div style={{ position: "absolute", bottom: 40, left: "50%", transform: "translateX(-50%)", zIndex: 1000, background: "#FDFBF7", border: "2px solid #1B7268", borderRadius: 4, padding: "12px 16px", minWidth: 220, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}>
          <button onClick={() => setPopupFlight(null)} style={{ position: "absolute", top: 4, right: 8, background: "none", border: "none", color: "#968A7B", cursor: "pointer", fontSize: 14 }}>x</button>
          <div style={{ fontSize: 15, fontFamily: "'Special Elite', monospace", color: "#1B7268", marginBottom: 6 }}>{popupFlight.displayFlightNumber || popupFlight.callsign}</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 12px", fontSize: 10, fontFamily: "'DM Mono', monospace" }}>
            {popupFlight.airline?.name && <div><span style={{ color: "#968A7B", fontSize: 8 }}>AIRLINE</span><div>{popupFlight.airline.name}</div></div>}
            {popupFlight.altitudeFt != null && <div><span style={{ color: "#968A7B", fontSize: 8 }}>ALT</span><div>{Math.round(popupFlight.altitudeFt).toLocaleString()} ft</div></div>}
            {popupFlight.groundSpeedKts != null && <div><span style={{ color: "#968A7B", fontSize: 8 }}>SPD</span><div>{Math.round(popupFlight.groundSpeedKts)} kts</div></div>}
            {popupFlight.aircraftType && <div><span style={{ color: "#968A7B", fontSize: 8 }}>TYPE</span><div>{popupFlight.aircraftInfo?.name || popupFlight.aircraftType}</div></div>}
          </div>
          {onSelectNearby && <button onClick={() => { onSelectNearby(popupFlight); setPopupFlight(null); }} style={{ marginTop: 8, width: "100%", padding: "6px", borderRadius: 2, background: "#1B7268", border: "none", color: "#F0EBE3", fontSize: 10, fontFamily: "'Special Elite', monospace", letterSpacing: "1px", cursor: "pointer" }}>TRACK THIS FLIGHT</button>}
        </div>
      )}
    </div>
  );
}
