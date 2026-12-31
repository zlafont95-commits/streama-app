import { streamaAccessGate } from "../middleware/streamaAccessGate";
import contentGateRoutes from "../routes/contentGateRoutes";
/**
 * PROPRIETARY AND CONFIDENTIAL
 * 
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * 
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 * 
 * OWNERSHIP AND RIGHTS:
 * - All code, features, files, and intellectual property contained herein are the sole 
 *   and exclusive property of Zachary Lafontaine.
 * - This software and all associated documentation are proprietary and confidential.
 * 
 * LICENSING AND USAGE:
 * - Unauthorized access, use, modification, reproduction, or distribution of this software 
 *   is strictly prohibited without explicit written permission from Zachary Lafontaine.
 * - Any use of this software, its code, features, or files requires:
 *   1. Explicit written permission from Zachary Lafontaine
 *   2. An agreed-upon payment to Zachary Lafontaine
 *   3. A signed licensing agreement
 * 
 * RESTRICTIONS:
 * - You may not copy, modify, merge, publish, distribute, sublicense, or sell copies 
 *   of this software without explicit written consent and payment.
 * - You may not reverse engineer, decompile, or attempt to derive the source code.
 * - You may not use this software for any commercial purpose without authorization.
 * 
 * DISCLAIMER:
 * This software is provided "as is" without warranty of any kind. Zachary Lafontaine 
 * shall not be liable for any damages arising from the use or inability to use this software.
 * 
 * For licensing inquiries, contact: zlafont95@gmail.com
 * 
 * Last Updated: April 17, 2026
 */

import "dotenv/config";
import express from "express";
import petRoutes from "../routes/petRoutes";

import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { initializeWebSocket, shutdownWebSocket } from "../websocket/wsServer";
import { initializeEventEmitters, shutdownEventEmitters } from "../websocket/eventEmitters";
import { registerStorageProxy } from "./storageProxy";
import { registerPaymentWebhookRoutes } from "../paymentWebhooks";
import { findAvailablePort } from "./ports";
import path from "path";
import fs from "fs";
import { sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { getDb } from "../db";
import { startSidecarVideoQuotaJanitor } from "../services/sidecarVideoQuota";
import {
  applySidecarVideoLeaseMigrationFallback,
  RequiredStartupMigrationError,
} from "./startupMigrationFallback";

async function runStartupMigrations() {
  try {
    const db = await getDb();
    if (!db) return;

    const migrationsFolder = path.resolve(process.cwd(), "drizzle");
    try {
      await migrate(db, { migrationsFolder });
      console.log("[DB] Drizzle migrations applied cleanly.");
    } catch (migErr) {
      console.warn("[DB] Standard migrate skipped/partial, applying idempotent schema sync:", migErr instanceof Error ? migErr.message : migErr);
    }

    // Ensure all newer columns on users exist even if initial tables predated __drizzle_migrations
    const userAlters = [
      "ALTER TABLE `users` ADD COLUMN `avatarUrl` text",
      "ALTER TABLE `users` ADD COLUMN `avatarStorageKey` varchar(512)",
      "ALTER TABLE `users` ADD COLUMN `coverImageUrl` text",
      "ALTER TABLE `users` ADD COLUMN `coverImageStorageKey` varchar(512)",
      "ALTER TABLE `users` ADD COLUMN `presenceVisibility` enum('everyone','friends','nobody') NOT NULL DEFAULT 'everyone'",
      "ALTER TABLE `users` ADD COLUMN `lastPresenceAt` timestamp NULL",
    ];
    for (const stmt of userAlters) {
      try {
        await db.execute(sql.raw(stmt));
      } catch {}
    }

    // Apply idempotent table and index statements from both legacy and nested SQL migrations.
    const migrationSources = [migrationsFolder, path.join(migrationsFolder, "migrations")]
      .filter((directory) => fs.existsSync(directory));
    for (const sourceDirectory of migrationSources) {
      const sqlFiles = fs.readdirSync(sourceDirectory).filter((f) => f.endsWith(".sql")).sort();
      for (const file of sqlFiles) {
        const content = fs.readFileSync(path.join(sourceDirectory, file), "utf8");
        if (file === "0040_sidecar_video_reservation_leases.sql") {
          await applySidecarVideoLeaseMigrationFallback(content, async statement => {
            await db.execute(sql.raw(statement));
          });
          continue;
        }
        const statements = content.split("--> statement-breakpoint");
        for (let rawStmt of statements) {
          const stmt = rawStmt.trim();
          if (!stmt) continue;
          if (/^CREATE TABLE\s+/i.test(stmt)) {
            const safeCreate = stmt.replace(/^CREATE TABLE\s+(?!IF NOT EXISTS)/i, "CREATE TABLE IF NOT EXISTS ");
            try {
              await db.execute(sql.raw(safeCreate));
            } catch {}
          } else if (/^CREATE (?:UNIQUE\s+)?INDEX\s+/i.test(stmt)) {
            try {
              await db.execute(sql.raw(stmt));
            } catch {}
          } else if (/^ALTER TABLE\s+/i.test(stmt)) {
            try {
              await db.execute(sql.raw(stmt));
            } catch {}
          }
        }
      }
    }
    console.log("[DB] Startup schema sync complete.");
  } catch (err) {
    console.error("[DB] Startup migration error:", err);
    if (err instanceof RequiredStartupMigrationError) throw err;
  }
}


async function startServer() {
  await runStartupMigrations();
  startSidecarVideoQuotaJanitor();
  const app = express();
  app.use(express.json());
  app.use("/api/pet", petRoutes);
  const server = createServer(app);
  // Managed deployments terminate TLS at a trusted proxy. Keep Express request security
  // semantics aligned with that topology and avoid exposing framework fingerprinting.
  app.set("trust proxy", 1);
  app.disable("x-powered-by");
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(self), microphone=(self), geolocation=()");
    if (process.env.NODE_ENV === "production") {
      res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }
    next();
  });
  // Load balancers need a lightweight, unauthenticated liveness contract that
  // neither requires provider access nor leaks account or infrastructure data.
  app.get("/healthz", (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ status: "ok" });
  });
  // Provider webhooks require their own raw/JSON parsing and must precede global parsers.
  registerPaymentWebhookRoutes(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  registerStorageProxy(app);
  // OAuth callback under /api/oauth/callback
  registerOAuthRoutes(app);
  // Enforce Streama user ingress/egress, content creation/import, and sale finalization gate
  app.use(streamaAccessGate);
  app.use("/api/content", contentGateRoutes);

  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // Initialize WebSocket server
  initializeWebSocket(server);
  initializeEventEmitters();

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });

  // Handle graceful shutdown. Managed deployments commonly send SIGTERM, while
  // local/container orchestration may send SIGINT. Guard the shared teardown so
  // duplicate signals cannot close the same sockets or HTTP server twice.
  let isShuttingDown = false;
  const gracefullyShutdown = (signal: "SIGTERM" | "SIGINT") => {
    if (isShuttingDown) return;
    isShuttingDown = true;
    console.log(`${signal} received, shutting down gracefully...`);
    shutdownWebSocket();
    shutdownEventEmitters();
    server.close(() => {
      console.log('Server closed');
      process.exit(0);
    });
  };

  process.once('SIGTERM', () => gracefullyShutdown('SIGTERM'));
  process.once('SIGINT', () => gracefullyShutdown('SIGINT'));
}

startServer().catch(console.error);
