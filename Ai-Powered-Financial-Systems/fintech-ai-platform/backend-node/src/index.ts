/**
 * Node.js / Express API Server
 *
 * Responsibilities:
 *  - User authentication (JWT)
 *  - PII redaction middleware (runs before any LLM call)
 *  - Proxying AI requests to the FastAPI Python microservice
 *  - Rate limiting + security headers
 */

import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import http from "http";
import { Server } from "socket.io";
import { piiRedactor } from "./middleware/piiRedactor";
import advisorRouter from "./routes/advisor";
import fraudRouter from "./routes/fraud";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Setup Socket.IO Server
const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

app.set("io", io);

io.on("connection", (socket) => {
  console.log(`[Socket.io] Auditor client connected: ${socket.id}`);
  socket.on("disconnect", () => {
    console.log(`[Socket.io] Auditor client disconnected: ${socket.id}`);
  });
});

// ── Real-time demo ticker ──────────────────────────────────────────────────
// Every 15 seconds, fetch a demo transaction from Python and broadcast it
// to all connected auditor dashboards so the live feed actually moves.
import axios from "axios";
const PYTHON_BASE = process.env.PYTHON_SERVICE_URL || "http://localhost:8000";

setInterval(async () => {
  try {
    const { data } = await axios.get(`${PYTHON_BASE}/fraud/demo-transaction`, { timeout: 30_000 });
    io.emit("new_transaction_risk", data);
    console.log(`[Live Feed] Broadcasted demo transaction: ${data.id} → ${data.decision}`);
  } catch (e) {
    // Python service may not be running — silently skip
  }
}, 15_000);

// ── Security middleware ────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000" }));
app.use(express.json({ limit: "1mb" }));

// Rate limit: 100 requests per 15 minutes per IP
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// ── PII Redaction — runs on ALL routes before any processing ──────────────
app.use(piiRedactor);

import { authenticateJWT } from "./middleware/auth";

app.use("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "fintech-node-api" });
});

// ── Dummy Auth Route for Testing ───────────────────────────────────────────
app.post("/api/auth/login", (req, res) => {
  const { username } = req.body;
  const jwt = require("jsonwebtoken");
  // Issue a dummy token
  const token = jwt.sign(
    { username: username || "test_user", role: "admin" },
    process.env.JWT_SECRET || "default_development_secret_key",
    { expiresIn: "1h" }
  );
  res.json({ token });
});

// Mount protected API routes with JWT middleware
app.use("/api/advisor", authenticateJWT, advisorRouter);
app.use("/api/fraud", authenticateJWT, fraudRouter);

// TODO: mount transaction routes
// app.use("/api/transactions", authenticateJWT, transactionsRouter);

// ── Start ──────────────────────────────────────────────────────────────────
httpServer.listen(PORT, () => {
  console.log(`Node API & WebSocket Server running on http://localhost:${PORT}`);
});
