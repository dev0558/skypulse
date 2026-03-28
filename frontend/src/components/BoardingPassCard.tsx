import type { Aircraft } from "../types/flight";
import { CockpitGauges } from "./CockpitGauges";

function Field({ label, value, large, mono }: { label?: string; value: string; large?: boolean; mono?: boolean }) {
  return (
    <div style={{ minWidth: 0 }}>
      {label && <div style={{ fontSize: 9, fontFamily: "'Special Elite', monospace", color: "#968A7B", letterSpacing: "1.8px", textTransform: "uppercase", marginBottom: large ? 4 : 2 }}>{label}</div>}
      <div style={{ fontSize: large ? 34 : 14, fontWeight: large ? 400 : 500, color: "#1B7268", fontFamily: large ? "'Special Elite', monospace" : mono ? "'DM Mono', monospace" : "'DM Sans'", letterSpacing: large ? "3px" : "0.3px", lineHeight: large ? 1 : 1.4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{value || "---"}</div>
    </div>
  );
}

function StatusStamp({ status }: { status: string }) {
  const m: Record<string, { text: string; color: string; r: number }> = {
    active: { text: "IN FLIGHT", color: "#1B7268", r: -4 }, ground: { text: "ON GROUND", color: "#968A7B", r: -3 },
    climbing: { text: "CLIMBING", color: "#1B7268", r: -5 }, descending: { text: "DESCENDING", color: "#B8860B", r: -3 },
  };
  const s = m[status] || m.active;
  return (
    <div style={{ display: "inline-block", padding: "5px 14px", border: `2.5px solid ${s.color}`, borderRadius: 2, color: s.color, fontSize: 10, fontWeight: 700, letterSpacing: "2.5px", textTransform: "uppercase", transform: `rotate(${s.r}deg)`, fontFamily: "'Special Elite', monospace", opacity: 0.85, position: "relative" }}>
      {s.text}
      <div style={{ position: "absolute", inset: -5, border: `1px solid ${s.color}33`, borderRadius: 4, pointerEvents: "none" }} />
    </div>
  );
}

export function BoardingPassCard({ flight, isLive }: { flight: Aircraft; isLive?: boolean }) {
  const fn = flight.displayFlightNumber || flight.callsign || "---";
  const al = flight.airline?.name || "";
  const ac = flight.aircraftInfo?.name || flight.aircraftType || "";
  let st = "active";
  if (flight.onGround) st = "ground";
  else if (flight.verticalRateFpm && flight.verticalRateFpm > 500) st = "climbing";
  else if (flight.verticalRateFpm && flight.verticalRateFpm < -500) st = "descending";

  return (
    <div className="boarding-pass" style={{ animation: "fadeSlideUp 0.6s ease forwards" }}>
      <div className="dash-panel" style={{ borderRadius: "4px 4px 0 0", borderBottom: "none", padding: "20px 24px 16px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18 }}>
          <div>
            <div style={{ fontSize: 11, fontFamily: "'Special Elite', monospace", color: "#968A7B", letterSpacing: "2px", textTransform: "uppercase", marginBottom: 4 }}>{al}</div>
            <div style={{ fontSize: 28, fontFamily: "'Special Elite', monospace", color: "#1B7268", letterSpacing: "2px", lineHeight: 1 }}>{fn}</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {isLive && <div style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 7, height: 7, borderRadius: "50%", background: "#1B7268", animation: "pulse 2s ease-in-out infinite", display: "inline-block" }} /><span style={{ fontSize: 10, color: "#1B7268", fontFamily: "'Special Elite', monospace", letterSpacing: "1px" }}>LIVE</span></div>}
            <StatusStamp status={st} />
          </div>
        </div>

        {/* Route + Position */}
        {flight.originAirport && flight.destinationAirport ? (
          <div style={{ display: "flex", alignItems: "center", marginBottom: 20 }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 9, fontFamily: "'Special Elite', monospace", color: "#968A7B", letterSpacing: "1.8px", marginBottom: 4 }}>FROM</div>
              <Field value={flight.originAirport.iata} large />
              <div style={{ fontSize: 11, color: "#968A7B", marginTop: 2 }}>{flight.originAirport.city}</div>
            </div>
            <div style={{ padding: "0 16px" }}>
              <div style={{ width: 50, borderTop: "1.5px dashed #1B7268", position: "relative" }}>
                <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", background: "#FDFBF7", padding: "0 4px" }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="#1B7268"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>
                </div>
              </div>
            </div>
            <div style={{ flex: 1, textAlign: "right" }}>
              <div style={{ fontSize: 9, fontFamily: "'Special Elite', monospace", color: "#968A7B", letterSpacing: "1.8px", marginBottom: 4 }}>TO</div>
              <Field value={flight.destinationAirport.iata} large />
              <div style={{ fontSize: 11, color: "#968A7B", marginTop: 2 }}>{flight.destinationAirport.city}</div>
            </div>
            {flight.registration && <div style={{ marginLeft: 16 }}>
              <div style={{ fontSize: 9, fontFamily: "'Special Elite', monospace", color: "#968A7B", letterSpacing: "1.8px", marginBottom: 4 }}>TAIL</div>
              <div style={{ fontSize: 13, fontFamily: "'DM Mono', monospace", color: "#1B7268" }}>{flight.registration}</div>
            </div>}
          </div>
        ) : (
          <div style={{ display: "flex", gap: 16, marginBottom: 20, flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 120 }}>
              <Field label="Position" value={flight.latitude != null && flight.longitude != null ? `${flight.latitude.toFixed(4)}, ${flight.longitude.toFixed(4)}` : "No GPS — signal only"} mono />
            </div>
            {flight.registration && <Field label="Tail" value={flight.registration} mono />}
          </div>
        )}

        <CockpitGauges altitude={flight.altitudeFt} speed={flight.groundSpeedKts} heading={flight.headingDeg} verticalRate={flight.verticalRateFpm} />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px 10px", marginTop: 16, paddingTop: 14, borderTop: "1px dashed #1B7268" }}>
          {ac && <Field label="Aircraft" value={ac} />}
          {flight.aircraftInfo?.category && <Field label="Category" value={flight.aircraftInfo.category} />}
          {flight.squawk && <Field label="Squawk" value={flight.squawk} mono />}
          {flight.hex && <Field label="ICAO" value={flight.hex.toUpperCase()} mono />}
        </div>
      </div>

      {/* Perforation */}
      <div style={{ position: "relative", height: 18 }}>
        <div style={{ position: "absolute", left: -1, right: -1, top: 0, height: 18, display: "flex", alignItems: "center", background: "#F0EBE3" }}>
          <div style={{ width: 18, height: 18, borderRadius: "50%", background: "#F0EBE3", marginLeft: -9, border: "2px solid #1B7268", borderLeft: "none", flexShrink: 0 }} />
          <div style={{ flex: 1, borderTop: "2px dashed #1B7268", opacity: 0.4 }} />
          <div style={{ width: 18, height: 18, borderRadius: "50%", background: "#F0EBE3", marginRight: -9, border: "2px solid #1B7268", borderRight: "none", flexShrink: 0 }} />
        </div>
      </div>

      <div className="dash-panel" style={{ borderRadius: "0 0 4px 4px", borderTop: "none", padding: "12px 24px", display: "flex", justifyContent: "space-between" }}>
        <span style={{ fontSize: 9, fontFamily: "'Special Elite', monospace", color: "#968A7B", letterSpacing: "1px" }}>DATA: ADSB.LOL</span>
        <span style={{ fontSize: 9, fontFamily: "'Special Elite', monospace", color: "#968A7B", letterSpacing: "1px" }}>{flight.lastSeen != null ? `SEEN ${flight.lastSeen.toFixed(0)}s AGO` : ""}</span>
        <span style={{ fontSize: 9, fontFamily: "'Special Elite', monospace", color: "#968A7B", letterSpacing: "1px" }}>SKYPULSE v1.0</span>
      </div>
    </div>
  );
}
