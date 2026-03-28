import { useState, useEffect, useRef } from "react";

const CHARS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.-/()";

function SplitFlapChar({ target, delay = 0, speed = 35, size = 28, color = "#145C53" }: { target: string; delay?: number; speed?: number; size?: number; color?: string }) {
  const [current, setCurrent] = useState(" ");
  const [flipping, setFlipping] = useState(false);
  const intervalRef = useRef<number | null>(null);
  useEffect(() => {
    const t = (target || " ").toUpperCase();
    const targetIdx = Math.max(0, CHARS.indexOf(t));
    const timeout = window.setTimeout(() => {
      let idx = 0; setFlipping(true);
      intervalRef.current = window.setInterval(() => {
        if (idx >= targetIdx) { if (intervalRef.current) clearInterval(intervalRef.current); setCurrent(t); setFlipping(false); return; }
        idx++; setCurrent(CHARS[idx % CHARS.length]);
      }, speed);
    }, delay);
    return () => { clearTimeout(timeout); if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [target, delay, speed]);

  return (
    <span style={{
      display: "inline-flex", alignItems: "center", justifyContent: "center",
      width: size * 0.65, height: size * 1.3, fontSize: size,
      fontFamily: "'DM Mono', monospace", fontWeight: 500, color,
      background: flipping ? "#E0D5C0" : "#F0EBE3",
      borderRadius: 2, margin: "0 1px", position: "relative",
      boxShadow: "0 1px 3px rgba(0,0,0,0.08), inset 0 -1px 0 rgba(0,0,0,0.04)",
      transition: "background 0.05s", overflow: "hidden", lineHeight: 1,
    }}>
      {current}
      <span style={{ position: "absolute", left: 0, right: 0, top: "50%", height: 1, background: "rgba(0,0,0,0.04)", transform: "translateY(-50%)" }} />
    </span>
  );
}

export function SplitFlap({ text = "", maxLen = 20, size = 28, staggerMs = 25, speed = 35, color = "#145C53" }: { text?: string; maxLen?: number; size?: number; staggerMs?: number; speed?: number; color?: string; label?: string }) {
  const padded = text.toUpperCase().padEnd(maxLen).slice(0, maxLen);
  return (
    <div style={{ display: "flex", gap: 1 }}>
      {padded.split("").map((ch, i) => <SplitFlapChar key={`${i}-${text}`} target={ch} delay={i * staggerMs} speed={speed} size={size} color={color} />)}
    </div>
  );
}
