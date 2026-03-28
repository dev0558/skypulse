const ADSB_BASE = process.env.ADSB_BASE_URL || "https://api.adsb.lol/v2";

async function fetchFromAdsb(path) {
  const url = `${ADSB_BASE}${path}`;
  console.log(`[ADSB] Fetching: ${url}`);
  
  const res = await fetch(url, {
    headers: { "Accept": "application/json" }
  });
  
  if (!res.ok) {
    throw new Error(`ADSB.lol returned ${res.status}: ${res.statusText}`);
  }
  
  return res.json();
}

// Normalize ADSB.lol aircraft object to our schema
function normalizeAircraft(ac) {
  return {
    hex: ac.hex || "",
    callsign: (ac.flight || ac.callsign || "").trim(),
    registration: ac.r || "",
    aircraftType: ac.t || "",
    latitude: ac.lat ?? null,
    longitude: ac.lon ?? null,
    altitudeFt: ac.alt_baro === "ground" ? 0 : (ac.alt_baro ?? null),
    groundSpeedKts: ac.gs ?? null,
    headingDeg: ac.track ?? ac.true_heading ?? null,
    verticalRateFpm: ac.baro_rate ?? null,
    squawk: ac.squawk || "",
    onGround: ac.alt_baro === "ground",
    category: ac.category || "",
    lastSeen: ac.seen ?? null,
    rssi: ac.rssi ?? null,
    // Enrichment fields (filled later if available)
    airline: null,
    origin: null,
    destination: null,
    departureTime: null,
    arrivalTime: null,
  };
}

// Search by callsign (flight number like "EK203" -> callsign "UAE203" or "EK203")
export async function searchByCallsign(callsign) {
  const data = await fetchFromAdsb(`/callsign/${callsign}`);
  const aircraft = (data.ac || []).map(normalizeAircraft);
  return { aircraft, total: aircraft.length, source: "adsb.lol" };
}

// Search by ICAO hex code
export async function searchByHex(hex) {
  const data = await fetchFromAdsb(`/hex/${hex}`);
  const aircraft = (data.ac || []).map(normalizeAircraft);
  return { aircraft, total: aircraft.length, source: "adsb.lol" };
}

// Search by registration (tail number)
export async function searchByRegistration(reg) {
  const data = await fetchFromAdsb(`/reg/${reg}`);
  const aircraft = (data.ac || []).map(normalizeAircraft);
  return { aircraft, total: aircraft.length, source: "adsb.lol" };
}

// Search by aircraft type (e.g., "A388", "B77W")
export async function searchByType(type) {
  const data = await fetchFromAdsb(`/type/${type}`);
  const aircraft = (data.ac || []).map(normalizeAircraft);
  return { aircraft, total: aircraft.length, source: "adsb.lol" };
}

// Get aircraft in area (lat, lon, radius in nautical miles)
export async function searchByArea(lat, lon, distNm) {
  const data = await fetchFromAdsb(`/lat/${lat}/lon/${lon}/dist/${distNm}`);
  const aircraft = (data.ac || []).map(normalizeAircraft);
  return { aircraft, total: aircraft.length, source: "adsb.lol" };
}

// Common IATA to ICAO airline code mappings
const IATA_TO_ICAO = {
  "EK": "UAE", "QR": "QTR", "EY": "ETD", "BA": "BAW", "LH": "DLH",
  "AA": "AAL", "UA": "UAL", "DL": "DAL", "AF": "AFR", "KL": "KLM",
  "SQ": "SIA", "CX": "CPA", "QF": "QFA", "NH": "ANA", "JL": "JAL",
  "TK": "THY", "AI": "AIC", "SV": "SVA", "FZ": "FDB", "G9": "ABY",
  "WY": "OMA", "GF": "GFA", "KU": "KAC", "MS": "MSR", "RJ": "RJA",
  "WN": "SWA", "FR": "RYR", "U2": "EZY", "6E": "IGO", "AC": "ACA",
  "KE": "KAL", "BR": "EVA", "TG": "THA", "MH": "MAS", "GA": "GIA",
  "PR": "PAL", "AT": "RAM", "SA": "SAA", "ET": "ETH", "KQ": "KQA",
  "VS": "VIR", "TP": "TAP", "IB": "IBE", "AZ": "AZA", "SK": "SAS",
  "AY": "FIN", "LO": "LOT", "CZ": "CSN", "CA": "CCA", "MU": "CES",
};

// Simple, accurate search — only returns exact matches
export async function smartSearch(query) {
  const q = query.toUpperCase().replace(/\s+/g, "");

  // 1. Try direct callsign (exact match)
  try {
    const result = await searchByCallsign(q);
    if (result.aircraft.length > 0) return result;
  } catch (e) { /* continue */ }

  // 2. Try registration
  try {
    const result = await searchByRegistration(q);
    if (result.aircraft.length > 0) return result;
  } catch (e) { /* continue */ }

  // 3. IATA to ICAO conversion (e.g., EK528 -> UAE528)
  const match = q.match(/^([A-Z0-9]{2})(\d+)$/);
  if (match) {
    const icaoCode = IATA_TO_ICAO[match[1]];
    const flightNum = match[2];

    if (icaoCode) {
      // Try exact ICAO callsign
      try {
        const result = await searchByCallsign(`${icaoCode}${flightNum}`);
        if (result.aircraft.length > 0) return result;
      } catch (e) { /* continue */ }
    }
  }

  // 4. Try 3-letter ICAO code directly (e.g., user types "UAE528")
  const icaoMatch = q.match(/^([A-Z]{3})(\d+)$/);
  if (icaoMatch) {
    try {
      const result = await searchByCallsign(q);
      if (result.aircraft.length > 0) return result;
    } catch (e) { /* continue */ }
  }

  // 5. Flight not found with exact match. Return "not found" with a clear message.
  //    The flight may not be airborne, or uses an operational callsign.
  const airlineCode = match ? IATA_TO_ICAO[match[1]] : null;
  const airlineName = airlineCode ? Object.entries(IATA_TO_ICAO).find(([k,v]) => v === airlineCode)?.[0] : null;

  return {
    aircraft: [],
    total: 0,
    source: "adsb.lol",
    message: airlineName
      ? `Flight ${q} is not currently airborne. ADS-B only shows live signals. Try a different ${airlineName} flight.`
      : "No aircraft found. The flight may not be airborne right now."
  };
}
