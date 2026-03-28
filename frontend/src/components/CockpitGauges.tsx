interface GaugeProps { label: string; value: number | null; unit: string; max: number; color?: string; }

function MiniGauge({ label, value, unit, max, color = "#1B7268" }: GaugeProps) {
  const pct = value != null ? Math.min(1, Math.max(0, value / max)) : 0;
  const dv = value != null ? (value >= 1000 ? `${(value / 1000).toFixed(1)}k` : Math.round(value).toString()) : "---";
  const r = 28, sa = -140, ea = 140, sw = sa + pct * (ea - sa), cx = 36, cy = 36;
  const R = (d: number) => (d * Math.PI) / 180;
  const pt = (a: number) => ({ x: cx + r * Math.cos(R(a - 90)), y: cy + r * Math.sin(R(a - 90)) });
  const bs = pt(sa), be = pt(ea), ve = pt(sw);
  const lab = ea - sa > 180 ? 1 : 0, lav = sw - sa > 180 ? 1 : 0;
  return (
    <div style={{ textAlign: "center", flex: 1, minWidth: 0 }}>
      <svg viewBox="0 0 72 54" style={{ width: "100%", maxWidth: 90, height: "auto" }}>
        <path d={`M ${bs.x} ${bs.y} A ${r} ${r} 0 ${lab} 1 ${be.x} ${be.y}`} fill="none" stroke="#E0D5C0" strokeWidth={4} strokeLinecap="round" />
        {value != null && <path d={`M ${bs.x} ${bs.y} A ${r} ${r} 0 ${lav} 1 ${ve.x} ${ve.y}`} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" style={{ transition: "all 0.8s ease-out" }} />}
        {value != null && <circle cx={ve.x} cy={ve.y} r={2.5} fill={color} style={{ transition: "all 0.8s ease-out" }} />}
        <text x={cx} y={cy + 2} textAnchor="middle" fill="#145C53" fontSize={12} fontFamily="'DM Mono', monospace" fontWeight={500}>{dv}</text>
        <text x={cx} y={cy + 13} textAnchor="middle" fill="#968A7B" fontSize={6.5} fontFamily="'DM Sans'" fontWeight={600} letterSpacing={1}>{unit}</text>
      </svg>
      <div style={{ fontSize: 9, fontFamily: "'Special Elite', monospace", color: "#968A7B", letterSpacing: "1.5px", textTransform: "uppercase", marginTop: -2 }}>{label}</div>
    </div>
  );
}

export function CockpitGauges({ altitude, speed, heading, verticalRate }: { altitude: number | null; speed: number | null; heading: number | null; verticalRate: number | null }) {
  return (
    <div style={{ display: "flex", gap: 8, justifyContent: "space-between" }}>
      <MiniGauge label="Altitude" value={altitude} unit="FT" max={45000} color="#1B7268" />
      <MiniGauge label="Speed" value={speed} unit="KTS" max={600} color="#1C1814" />
      <MiniGauge label="Heading" value={heading} unit="DEG" max={360} color="#B8860B" />
      <MiniGauge label="V/S" value={verticalRate != null ? Math.abs(verticalRate) : null} unit={verticalRate != null && verticalRate < 0 ? "FPM \u2193" : "FPM \u2191"} max={4000} color={verticalRate != null && verticalRate < 0 ? "#8B4513" : "#1B7268"} />
    </div>
  );
}
