import { Router } from "express";
import { searchFlight, getAreaFlights } from "../services/fr24.js";
import { enrichAircraft, enrichMultiple } from "../services/enrichment.js";

export const flightRoutes = Router();

// Smart search
flightRoutes.get("/search", async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ error: "Query parameter 'q' is required" });

    const raw = await searchFlight(String(q));
    const aircraft = enrichMultiple(raw);
    res.json({ aircraft, total: aircraft.length, source: "flightradar24" });
  } catch (err) {
    console.error("[/search] Error:", err.message);
    res.status(502).json({ error: "Failed to fetch flight data", detail: err.message });
  }
});

// Get aircraft in area
flightRoutes.get("/area", async (req, res) => {
  try {
    const { lat, lon, dist } = req.query;
    if (!lat || !lon) return res.status(400).json({ error: "lat and lon are required" });

    const raw = await getAreaFlights(parseFloat(String(lat)), parseFloat(String(lon)), parseFloat(String(dist || "300")));
    const aircraft = enrichMultiple(raw);
    res.json({ aircraft, total: aircraft.length, source: "flightradar24" });
  } catch (err) {
    console.error("[/area] Error:", err.message);
    res.status(502).json({ error: "Failed to fetch flight data", detail: err.message });
  }
});
