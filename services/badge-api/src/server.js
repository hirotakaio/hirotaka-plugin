import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import Database from "better-sqlite3";
import { rateLimit } from "express-rate-limit";

const app = express();
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || "0.0.0.0";
const databasePath = process.env.DATABASE_PATH || "./data/badges.sqlite";
const adminApiKey = process.env.ADMIN_API_KEY || "";
const allowedOrigins = (process.env.CORS_ORIGINS || "*").split(",").map(value => value.trim());

if (!adminApiKey || adminApiKey.length < 32) {
  throw new Error("ADMIN_API_KEY must be set to a random value of at least 32 characters.");
}
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be a valid TCP port.");
}

fs.mkdirSync(path.dirname(path.resolve(databasePath)), { recursive: true });
const db = new Database(databasePath);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");
db.exec(`
  CREATE TABLE IF NOT EXISTS badges (
    id TEXT PRIMARY KEY,
    owner_id TEXT NOT NULL,
    title TEXT NOT NULL,
    subtitle TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    icon_url TEXT NOT NULL,
    rarity TEXT NOT NULL DEFAULT 'Common',
    rarity_color TEXT NOT NULL DEFAULT '#9ca3af',
    button_label TEXT NOT NULL DEFAULT '',
    button_url TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_badges_owner_updated ON badges(owner_id, updated_at DESC);
`);

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origin is not allowed by CORS."));
  },
  methods: ["GET", "POST", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "X-Admin-Key"]
}));
app.use(express.json({ limit: "32kb" }));
app.use(rateLimit({ windowMs: 60_000, limit: 90, standardHeaders: "draft-8", legacyHeaders: false }));

const text = (value, max) => typeof value === "string" ? value.trim().slice(0, max) : "";
const validColor = value => /^#[0-9a-fA-F]{6}$/.test(value);
const validHttpsUrl = value => {
  try { return new URL(value).protocol === "https:"; } catch { return false; }
};
const authenticateAdmin = (req, res, next) => {
  const supplied = req.get("X-Admin-Key") || "";
  const a = Buffer.from(supplied);
  const b = Buffer.from(adminApiKey);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
};

app.get("/health", (_req, res) => res.json({ ok: true, service: "hirotaka-badge-api" }));

app.get("/v1/users/:userId/badges", (req, res) => {
  const userId = text(req.params.userId, 32);
  if (!/^\d{17,20}$/.test(userId)) return res.status(400).json({ error: "Invalid Discord user ID" });
  const badges = db.prepare(`
    SELECT id, owner_id AS ownerId, title, subtitle, description, icon_url AS iconUrl,
           rarity, rarity_color AS rarityColor, button_label AS buttonLabel,
           button_url AS buttonUrl, created_at AS createdAt, updated_at AS updatedAt
    FROM badges WHERE owner_id = ? ORDER BY created_at ASC
  `).all(userId);
  res.set("Cache-Control", "public, max-age=30");
  res.json({ userId, badges });
});

// Temporary owner-only publishing endpoint for server administration/testing.
// Do not embed ADMIN_API_KEY in the Valenced plugin. Per-user publishing requires Discord OAuth.
app.post("/v1/badges", authenticateAdmin, (req, res) => {
  const body = req.body ?? {};
  const ownerId = text(body.ownerId, 20);
  const title = text(body.title, 60);
  const subtitle = text(body.subtitle, 80);
  const description = text(body.description, 240);
  const iconUrl = text(body.iconUrl, 2048);
  const rarity = text(body.rarity, 24) || "Common";
  const rarityColor = text(body.rarityColor, 7) || "#9ca3af";
  const buttonLabel = text(body.buttonLabel, 32);
  const buttonUrl = text(body.buttonUrl, 2048);

  if (!/^\d{17,20}$/.test(ownerId)) return res.status(400).json({ error: "Invalid Discord ownerId" });
  if (!title) return res.status(400).json({ error: "title is required" });
  if (!validHttpsUrl(iconUrl)) return res.status(400).json({ error: "iconUrl must be an HTTPS URL" });
  if (!validColor(rarityColor)) return res.status(400).json({ error: "rarityColor must be a hex color" });
  if (buttonUrl && !validHttpsUrl(buttonUrl)) return res.status(400).json({ error: "buttonUrl must be an HTTPS URL" });
  if (buttonLabel && !buttonUrl) return res.status(400).json({ error: "buttonUrl is required when buttonLabel is set" });

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO badges (id, owner_id, title, subtitle, description, icon_url, rarity, rarity_color, button_label, button_url, created_at, updated_at)
    VALUES (@id, @ownerId, @title, @subtitle, @description, @iconUrl, @rarity, @rarityColor, @buttonLabel, @buttonUrl, @now, @now)
  `).run({ id, ownerId, title, subtitle, description, iconUrl, rarity, rarityColor, buttonLabel, buttonUrl, now });
  res.status(201).json({ id, ownerId, title, subtitle, description, iconUrl, rarity, rarityColor, buttonLabel, buttonUrl, createdAt: now, updatedAt: now });
});

app.delete("/v1/badges/:id", authenticateAdmin, (req, res) => {
  const result = db.prepare("DELETE FROM badges WHERE id = ?").run(text(req.params.id, 64));
  if (!result.changes) return res.status(404).json({ error: "Badge not found" });
  res.status(204).end();
});

app.use((error, _req, res, _next) => {
  if (res.headersSent) return;
  const status = error?.message?.includes("CORS") ? 403 : 500;
  res.status(status).json({ error: status === 500 ? "Internal server error" : error.message });
});

const server = app.listen(port, host, () => {
  console.log(`Badge API listening on http://${host}:${port}`);
  console.log(`SQLite database: ${path.resolve(databasePath)}`);
});
const shutdown = () => {
  server.close(() => {
    db.close();
    process.exit(0);
  });
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
