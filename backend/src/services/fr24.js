import FlightRadar24API from "flightradarapi";

const fr = new FlightRadar24API.FlightRadar24API();

const IATA_TO_ICAO = {
  EK:"UAE",QR:"QTR",EY:"ETD",BA:"BAW",LH:"DLH",AA:"AAL",UA:"UAL",DL:"DAL",
  AF:"AFR",KL:"KLM",SQ:"SIA",CX:"CPA",QF:"QFA",NH:"ANA",JL:"JAL",TK:"THY",
  AI:"AIC",SV:"SVA",FZ:"FDB",G9:"ABY",WY:"OMA",GF:"GFA",KU:"KAC",MS:"MSR",
  RJ:"RJA",WN:"SWA",FR:"RYR",U2:"EZY","6E":"IGO",AC:"ACA",VS:"VIR",LX:"SWR",
  SK:"SAS",AY:"FIN",TP:"TAP",TG:"THA",MH:"MAS",KE:"KAL",BR:"EVA",ET:"ETH",
};

function normalize(f) {
  return {
    hex: f.icao24 || f.id || "",
    callsign: f.callsign || "",
    registration: f.registration || "",
    aircraftType: f.aircraftCode || "",
    latitude: f.latitude ?? null,
    longitude: f.longitude ?? null,
    altitudeFt: f.altitude ?? null,
    groundSpeedKts: f.groundSpeed ?? null,
    headingDeg: f.heading ?? null,
    verticalRateFpm: f.verticalSpeed ?? null,
    squawk: f.squawk || "",
    onGround: f.onGround || false,
    lastSeen: null,
    rssi: null,
    origin: f.originAirportIata || null,
    destination: f.destinationAirportIata || null,
    airline: null,
    departureTime: null,
    arrivalTime: null,
  };
}

// Search multiple regions to find a flight
const REGIONS = [
  "60,-15,10,70",   // Europe + Middle East + India
  "60,60,-10,150",  // Asia Pacific
  "55,-140,10,-50", // Americas
  "10,-20,-40,55",  // Africa
];

export async function searchFlight(query) {
  const q = query.toUpperCase().replace(/\s+/g, "");

  let icaoCallsign = q;
  const m = q.match(/^([A-Z0-9]{2})(\d+\w*)$/);
  if (m && IATA_TO_ICAO[m[1]]) {
    icaoCallsign = `${IATA_TO_ICAO[m[1]]}${m[2]}`;
  }

  // Search all regions in parallel
  try {
    const results = await Promise.allSettled(
      REGIONS.map(bounds => fr.getFlights(null, bounds))
    );

    const allFlights = [];
    for (const r of results) {
      if (r.status === "fulfilled") allFlights.push(...r.value);
    }

    console.log(`[FR24] Searched ${REGIONS.length} regions, found ${allFlights.length} total flights`);

    // Exact match
    const exact = allFlights.filter(f => {
      const cs = (f.callsign || "").toUpperCase();
      return cs === icaoCallsign || cs === q;
    });
    if (exact.length > 0) return exact.map(normalize);

    // Prefix match for IATA (EK158 -> UAE158*)
    if (m && IATA_TO_ICAO[m[1]]) {
      const prefix = IATA_TO_ICAO[m[1]] + m[2];
      const partial = allFlights.filter(f => (f.callsign || "").startsWith(prefix));
      if (partial.length > 0) return partial.map(normalize);
    }
  } catch (e) {
    console.error("[FR24 search]", e.message);
  }

  return [];
}

export async function getAreaFlights(lat, lon, distKm = 300) {
  try {
    const d = 3;
    const bounds = `${lat + d},${lon - d - 1},${lat - d},${lon + d + 1}`;
    const flights = await fr.getFlights(null, bounds);
    return flights.map(normalize);
  } catch (e) {
    console.error("[FR24 area]", e.message);
    return [];
  }
}
