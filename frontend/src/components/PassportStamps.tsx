import type { PassportStamp } from "../types/flight";

const AIRLINE_COLORS: Record<string, string> = {
  "Emirates": "#D71A21", "Qatar Airways": "#5C0632", "Etihad Airways": "#BD8B13",
  "British Airways": "#075AAA", "Lufthansa": "#05164D", "American Airlines": "#0078D2",
  "United Airlines": "#002244", "Delta Air Lines": "#003366", "Air France": "#002157",
  "KLM Royal Dutch": "#00A1DE", "Singapore Airlines": "#F0AB00", "Cathay Pacific": "#006564",
  "Qantas": "#E0001B", "Turkish Airlines": "#C70A0C", "Air India": "#E4362A",
  "Korean Air": "#003087", "Thai Airways": "#4E2683", "Ethiopian Airlines": "#009639",
  "flydubai": "#F26522", "IndiGo": "#3F0A8D", "Air Canada": "#F01428",
  "Saudia": "#006747", "easyJet": "#FF6600", "Ryanair": "#073590",
};
function getColor(a: string) { return AIRLINE_COLORS[a] || `hsl(${[...a].reduce((h, c) => c.charCodeAt(0) + ((h << 5) - h), 0) % 360}, 50%, 40%)`; }
const ROTS = [-6, 3, -4, 5, -2, 7, -5, 4];

export function PassportStamps({ stamps, onClear }: { stamps: PassportStamp[]; onClear: () => void }) {
  if (!stamps.length) return null;
  return (
    <div className="dash-panel" style={{ overflow: "hidden" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 14px", borderBottom: "1px solid #1B7268" }}>
        <span style={{ fontSize: 12, fontFamily: "'Special Elite', monospace", color: "#1B7268", letterSpacing: "2px" }}>FLIGHT LOG ({stamps.length})</span>
        <button onClick={onClear} style={{ fontSize: 9, color: "#968A7B", background: "none", border: "none", cursor: "pointer", fontFamily: "'Special Elite', monospace", letterSpacing: "1px" }}>CLEAR</button>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, padding: 14 }}>
        {stamps.map((s, i) => {
          const c = getColor(s.airline);
          return (
            <div key={`${s.flightNumber}-${s.date}-${i}`} style={{ padding: "8px 14px", border: `2px solid ${c}`, borderRadius: 2, transform: `rotate(${ROTS[i % ROTS.length]}deg)`, opacity: 0.8, minWidth: 80, textAlign: "center", animation: "stampAppear 0.3s ease forwards", animationDelay: `${i * 0.05}s`, position: "relative" }}>
              <div style={{ position: "absolute", inset: -4, border: `1px solid ${c}44`, borderRadius: 4, pointerEvents: "none" }} />
              <div style={{ fontSize: 12, fontWeight: 700, color: c, fontFamily: "'Special Elite', monospace", letterSpacing: "1.5px", lineHeight: 1, marginBottom: 3 }}>{s.flightNumber}</div>
              <div style={{ fontSize: 7, color: c, fontFamily: "'DM Mono', monospace", letterSpacing: "1px", opacity: 0.8 }}>{s.airline}</div>
              {s.from && s.to && <div style={{ fontSize: 7, color: `${c}aa`, fontFamily: "'DM Mono', monospace", marginTop: 1 }}>{s.from}{"\u2192"}{s.to}</div>}
              <div style={{ fontSize: 6, color: `${c}88`, fontFamily: "'DM Mono', monospace", marginTop: 2 }}>{s.date}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
