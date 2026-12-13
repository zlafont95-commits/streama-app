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
 * Last Updated: December 1, 2026
 */

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig, loadEnv } from "vite";
import { vitePluginManusRuntime } from "vite-plugin-manus-runtime";

const plugins = [react(), tailwindcss(), vitePluginManusRuntime()];

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins,
    define: {
      // Prevents an empty system-injected variable from breaking the build.
      "import.meta.env.VITE_FRONTEND_FORGE_API_KEY": JSON.stringify(
        env.VITE_STREAMA_FORGE_KEY || env.VITE_FRONTEND_FORGE_API_KEY || "placeholder-key",
      ),
    },
    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "client", "src"),
        "@shared": path.resolve(import.meta.dirname, "shared"),
        "@assets": path.resolve(import.meta.dirname, "attached_assets"),
      },
    },
    envDir: path.resolve(import.meta.dirname),
    root: path.resolve(import.meta.dirname, "client"),
    publicDir: path.resolve(import.meta.dirname, "client", "public"),
    optimizeDeps: {
      include: [
        "@tanstack/react-query",
        "@trpc/client",
        "@trpc/react-query",
        "lucide-react",
        "sonner",
        "superjson",
        "wouter",
      ],
    },
    build: {
      outDir: path.resolve(import.meta.dirname, "dist/public"),
      emptyOutDir: true,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes("node_modules")) return;
            if (id.includes("lucide-react")) return "vendor-icons";
            if (id.includes("@radix-ui") || id.includes("cmdk") || id.includes("sonner")) return "vendor-ui";
            if (id.includes("node_modules/react/") || id.includes("node_modules/react-dom/") || id.includes("node_modules/scheduler/")) return "vendor-react";
            if (id.includes("@tanstack") || id.includes("@trpc") || id.includes("superjson")) return "vendor-data";
            if (id.includes("date-fns")) return "vendor-date";
            if (id.includes("@livekit") || id.includes("livekit-client")) return "vendor-livekit";
            if (id.includes("@capacitor")) return "vendor-native";
            if (id.includes("stripe")) return "vendor-payments";
            if (id.includes("recharts")) return "vendor-charts";
            if (id.includes("framer-motion")) return "vendor-motion";
            if (id.includes("react-hook-form") || id.includes("zod")) return "vendor-forms";
            return "vendor-misc";
          },
        },
      },
    },
    server: {
      host: true,
      allowedHosts: [
        ".manuspre.computer",
        ".manus.computer",
        ".manus-asia.computer",
        ".manuscomputer.ai",
        ".manusvm.computer",
        "localhost",
        "127.0.0.1",
      ],
      fs: {
        strict: true,
        deny: ["**/.*"],
      },
    },
  };
});
