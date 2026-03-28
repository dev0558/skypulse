import express from "express";
import cors from "cors";
import { flightRoutes } from "./routes/flights.js";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: "*" }));
app.use(express.json());

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "skypulse-api", timestamp: new Date().toISOString() });
});

// Flight data routes
app.use("/api/flights", flightRoutes);

app.listen(PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════╗
  ║   ✈  SkyPulse API running on :${PORT}   ║
  ║   ADSB.lol proxy + enrichment        ║
  ╚═══════════════════════════════════════╝
  `);
});
