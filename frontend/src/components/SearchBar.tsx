import { useState, useRef, useEffect } from "react";

interface SearchBarProps { onSearch: (query: string) => void; isLoading: boolean; recentSearches: string[]; }

export function SearchBar({ onSearch, isLoading, recentSearches }: SearchBarProps) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { inputRef.current?.focus(); }, []);
  const submit = () => { const q = value.trim().toUpperCase(); if (q.length >= 2) onSearch(q); };

  return (
    <div>
      <div style={{ display: "flex", gap: 8 }}>
        <input ref={inputRef} type="text" value={value} onChange={e => setValue(e.target.value.toUpperCase())} onKeyDown={e => e.key === "Enter" && submit()} placeholder="FLIGHT NO." maxLength={10}
          style={{ flex: 1, padding: "12px 16px", background: "#F0EBE3", border: "2px solid #1B7268", borderRadius: 2, color: "#1B7268", fontSize: 18, fontFamily: "'DM Mono', monospace", fontWeight: 500, letterSpacing: "3px" }}
          onFocus={e => { e.target.style.boxShadow = "0 0 0 3px rgba(27,114,104,0.15)"; }}
          onBlur={e => { e.target.style.boxShadow = "none"; }}
        />
        <button onClick={submit} disabled={isLoading || value.trim().length < 2} style={{
          padding: "12px 24px", borderRadius: 2, border: "2px solid #1B7268",
          background: isLoading ? "#E0D5C0" : "#1B7268", color: isLoading ? "#968A7B" : "#F0EBE3",
          fontSize: 13, fontWeight: 700, fontFamily: "'Special Elite', monospace",
          cursor: isLoading ? "wait" : "pointer", letterSpacing: "2px", textTransform: "uppercase",
          opacity: value.trim().length < 2 ? 0.4 : 1, transition: "all 0.2s",
        }}>{isLoading ? "..." : "Track"}</button>
      </div>
      {recentSearches.length > 0 && (
        <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 9, color: "#968A7B", letterSpacing: "1px", textTransform: "uppercase", lineHeight: "26px", marginRight: 4, fontFamily: "'Special Elite', monospace" }}>Recent:</span>
          {recentSearches.map(s => (
            <button key={s} onClick={() => { setValue(s); onSearch(s); }} style={{ padding: "3px 10px", borderRadius: 2, background: "#FDFBF7", border: "1px solid #1B7268", color: "#1B7268", fontSize: 11, fontFamily: "'DM Mono', monospace", fontWeight: 500, letterSpacing: "1px", cursor: "pointer" }}>{s}</button>
          ))}
        </div>
      )}
    </div>
  );
}
