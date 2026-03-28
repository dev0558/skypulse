import { getAirport } from "./airports.js";
import { lookupRoute } from "./routes.js";

// Airline database - common airlines with ICAO codes, names, and countries
const AIRLINES = {
  UAE: { name: "Emirates", country: "AE", iata: "EK" },
  QTR: { name: "Qatar Airways", country: "QA", iata: "QR" },
  ETD: { name: "Etihad Airways", country: "AE", iata: "EY" },
  BAW: { name: "British Airways", country: "GB", iata: "BA" },
  DLH: { name: "Lufthansa", country: "DE", iata: "LH" },
  AAL: { name: "American Airlines", country: "US", iata: "AA" },
  UAL: { name: "United Airlines", country: "US", iata: "UA" },
  DAL: { name: "Delta Air Lines", country: "US", iata: "DL" },
  AFR: { name: "Air France", country: "FR", iata: "AF" },
  KLM: { name: "KLM Royal Dutch", country: "NL", iata: "KL" },
  SIA: { name: "Singapore Airlines", country: "SG", iata: "SQ" },
  CPA: { name: "Cathay Pacific", country: "HK", iata: "CX" },
  QFA: { name: "Qantas", country: "AU", iata: "QF" },
  ANA: { name: "All Nippon Airways", country: "JP", iata: "NH" },
  JAL: { name: "Japan Airlines", country: "JP", iata: "JL" },
  THY: { name: "Turkish Airlines", country: "TR", iata: "TK" },
  AIC: { name: "Air India", country: "IN", iata: "AI" },
  SVA: { name: "Saudia", country: "SA", iata: "SV" },
  FDB: { name: "flydubai", country: "AE", iata: "FZ" },
  ABY: { name: "Air Arabia", country: "AE", iata: "G9" },
  OMA: { name: "Oman Air", country: "OM", iata: "WY" },
  GFA: { name: "Gulf Air", country: "BH", iata: "GF" },
  KAC: { name: "Kuwait Airways", country: "KW", iata: "KU" },
  MSR: { name: "EgyptAir", country: "EG", iata: "MS" },
  RJA: { name: "Royal Jordanian", country: "JO", iata: "RJ" },
  SWA: { name: "Southwest Airlines", country: "US", iata: "WN" },
  RYR: { name: "Ryanair", country: "IE", iata: "FR" },
  EZY: { name: "easyJet", country: "GB", iata: "U2" },
  IGO: { name: "IndiGo", country: "IN", iata: "6E" },
  ACA: { name: "Air Canada", country: "CA", iata: "AC" },
  VIR: { name: "Virgin Atlantic", country: "GB", iata: "VS" },
  TAP: { name: "TAP Air Portugal", country: "PT", iata: "TP" },
  IBE: { name: "Iberia", country: "ES", iata: "IB" },
  AZA: { name: "ITA Airways", country: "IT", iata: "AZ" },
  SAS: { name: "SAS Scandinavian", country: "SE", iata: "SK" },
  FIN: { name: "Finnair", country: "FI", iata: "AY" },
  LOT: { name: "LOT Polish", country: "PL", iata: "LO" },
  CSN: { name: "China Southern", country: "CN", iata: "CZ" },
  CCA: { name: "Air China", country: "CN", iata: "CA" },
  CES: { name: "China Eastern", country: "CN", iata: "MU" },
  KAL: { name: "Korean Air", country: "KR", iata: "KE" },
  EVA: { name: "EVA Air", country: "TW", iata: "BR" },
  THA: { name: "Thai Airways", country: "TH", iata: "TG" },
  MAS: { name: "Malaysia Airlines", country: "MY", iata: "MH" },
  GIA: { name: "Garuda Indonesia", country: "ID", iata: "GA" },
  PAL: { name: "Philippine Airlines", country: "PH", iata: "PR" },
  RAM: { name: "Royal Air Maroc", country: "MA", iata: "AT" },
  SAA: { name: "South African Airways", country: "ZA", iata: "SA" },
  ETH: { name: "Ethiopian Airlines", country: "ET", iata: "ET" },
  WMT: { name: "Wizz Air Malta", country: "MT", iata: "W4" },
  WZZ: { name: "Wizz Air", country: "HU", iata: "W6" },
  EZS: { name: "easyJet Switzerland", country: "CH", iata: "DS" },
  EIN: { name: "Aer Lingus", country: "IE", iata: "EI" },
  EXS: { name: "Jet2", country: "GB", iata: "LS" },
  MSC: { name: "Air Cairo", country: "EG", iata: "SM" },
  VOE: { name: "Volotea", country: "ES", iata: "V7" },
  VLG: { name: "Vueling", country: "ES", iata: "VY" },
  NAX: { name: "Norwegian", country: "NO", iata: "DY" },
  TOM: { name: "TUI Airways", country: "GB", iata: "BY" },
  BEE: { name: "Flybe", country: "GB", iata: "BE" },
  CFG: { name: "Condor", country: "DE", iata: "DE" },
  AEE: { name: "Aegean Airlines", country: "GR", iata: "A3" },
  PGT: { name: "Pegasus Airlines", country: "TR", iata: "PC" },
  SXS: { name: "SunExpress", country: "TR", iata: "XQ" },
  TVS: { name: "SmartWings", country: "CZ", iata: "QS" },
  JAT: { name: "Air Serbia", country: "RS", iata: "JU" },
  BMS: { name: "Blue Air", country: "RO", iata: "0B" },
  TCX: { name: "Thomas Cook", country: "GB", iata: "MT" },
  TRA: { name: "Transavia", country: "NL", iata: "HV" },
  AUA: { name: "Austrian Airlines", country: "AT", iata: "OS" },
  SWR: { name: "Swiss Intl", country: "CH", iata: "LX" },
  BEL: { name: "Brussels Airlines", country: "BE", iata: "SN" },
  KQA: { name: "Kenya Airways", country: "KE", iata: "KQ" },
};

// Aircraft type database
const AIRCRAFT_TYPES = {
  A388: { name: "Airbus A380-800", category: "Super Heavy", seats: "~500" },
  B77W: { name: "Boeing 777-300ER", category: "Heavy", seats: "~350" },
  B77L: { name: "Boeing 777-200LR", category: "Heavy", seats: "~300" },
  B789: { name: "Boeing 787-9", category: "Heavy", seats: "~290" },
  B78X: { name: "Boeing 787-10", category: "Heavy", seats: "~330" },
  A359: { name: "Airbus A350-900", category: "Heavy", seats: "~300" },
  A35K: { name: "Airbus A350-1000", category: "Heavy", seats: "~350" },
  B738: { name: "Boeing 737-800", category: "Medium", seats: "~160" },
  B38M: { name: "Boeing 737 MAX 8", category: "Medium", seats: "~170" },
  A320: { name: "Airbus A320", category: "Medium", seats: "~150" },
  A321: { name: "Airbus A321", category: "Medium", seats: "~185" },
  A20N: { name: "Airbus A320neo", category: "Medium", seats: "~160" },
  A21N: { name: "Airbus A321neo", category: "Medium", seats: "~195" },
  B744: { name: "Boeing 747-400", category: "Heavy", seats: "~400" },
  B748: { name: "Boeing 747-8", category: "Heavy", seats: "~410" },
  A332: { name: "Airbus A330-200", category: "Heavy", seats: "~250" },
  A333: { name: "Airbus A330-300", category: "Heavy", seats: "~280" },
  A339: { name: "Airbus A330-900neo", category: "Heavy", seats: "~290" },
  E190: { name: "Embraer E190", category: "Regional", seats: "~100" },
  E195: { name: "Embraer E195", category: "Regional", seats: "~120" },
  B752: { name: "Boeing 757-200", category: "Medium", seats: "~200" },
  B753: { name: "Boeing 757-300", category: "Medium", seats: "~240" },
  B763: { name: "Boeing 767-300", category: "Heavy", seats: "~210" },
  B764: { name: "Boeing 767-400", category: "Heavy", seats: "~245" },
  A319: { name: "Airbus A319", category: "Medium", seats: "~130" },
  A306: { name: "Airbus A300-600", category: "Heavy", seats: "~250" },
  B734: { name: "Boeing 737-400", category: "Medium", seats: "~145" },
  B739: { name: "Boeing 737-900", category: "Medium", seats: "~175" },
  B39M: { name: "Boeing 737 MAX 9", category: "Medium", seats: "~180" },
  CRJ9: { name: "Bombardier CRJ-900", category: "Regional", seats: "~76" },
  CRJ7: { name: "Bombardier CRJ-700", category: "Regional", seats: "~66" },
  E170: { name: "Embraer E170", category: "Regional", seats: "~72" },
  E75L: { name: "Embraer E175", category: "Regional", seats: "~76" },
  C295: { name: "CASA C-295", category: "Military", seats: "Transport" },
  F2TH: { name: "Falcon 2000", category: "Business Jet", seats: "~10" },
  E550: { name: "Embraer Praetor 600", category: "Business Jet", seats: "~12" },
  A21N: { name: "Airbus A321neo", category: "Medium", seats: "~195" },
  B788: { name: "Boeing 787-8", category: "Heavy", seats: "~240" },
};

// OpenSky route cache
const _osCache = new Map();
async function openSkyRoute(callsign) {
  if (!callsign) return null;
  const cs = callsign.trim();
  if (_osCache.has(cs)) return _osCache.get(cs);
  try {
    const r = await fetch(`https://opensky-network.org/api/routes?callsign=${cs}`, { signal: AbortSignal.timeout(4000) });
    if (!r.ok) { _osCache.set(cs, null); return null; }
    const d = await r.json();
    if (d.route && d.route.length >= 2) {
      const result = { originIcao: d.route[0], destIcao: d.route[d.route.length - 1] };
      _osCache.set(cs, result);
      return result;
    }
  } catch {}
  _osCache.set(cs, null);
  return null;
}

// Enrich aircraft data with airline, type, and route info
export function enrichAircraft(aircraft) {
  const enriched = { ...aircraft };

  // Extract ICAO airline code from callsign (first 3 letters)
  if (enriched.callsign) {
    const icaoMatch = enriched.callsign.match(/^([A-Z]{3})/);
    if (icaoMatch && AIRLINES[icaoMatch[1]]) {
      const airline = AIRLINES[icaoMatch[1]];
      enriched.airline = {
        icao: icaoMatch[1],
        iata: airline.iata,
        name: airline.name,
        country: airline.country,
      };
      // Create display flight number (IATA format)
      const flightNum = enriched.callsign.replace(icaoMatch[1], "").trim();
      enriched.displayFlightNumber = `${airline.iata}${flightNum}`;
    }
  }
  
  // Enrich aircraft type
  if (enriched.aircraftType && AIRCRAFT_TYPES[enriched.aircraftType]) {
    enriched.aircraftInfo = AIRCRAFT_TYPES[enriched.aircraftType];
  }

  // Route enrichment — FR24 already provides origin/destination IATA codes
  // Just need to add airport details (coordinates, city names)
  if (enriched.origin) {
    const orig = getAirport(enriched.origin);
    if (orig) enriched.originAirport = orig;
  }
  if (enriched.destination) {
    const dest = getAirport(enriched.destination);
    if (dest) enriched.destinationAirport = dest;
  }

  return enriched;
}

// Batch enrich multiple aircraft
export function enrichMultiple(aircraftList) {
  return aircraftList.map(enrichAircraft);
}
