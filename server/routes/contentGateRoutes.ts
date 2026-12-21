// Copyright (c) 2026 Streama. All Rights Reserved.
import { Router } from "express";

const router = Router();

router.post("/import", async (req, res) => {
  const user = (req as any).user;
  if (!user) {
    return res.status(401).json({ error: "User ingress required." });
  }

  const { sourceUrl, visibility = "personal", forSale = false } = req.body;

  if (!sourceUrl || typeof sourceUrl !== "string") {
    return res.status(400).json({ error: "Valid external source URL is required." });
  }

  const checkoutRedirect = forSale
    ? `/pet-marketplace?finalizeImport=${encodeURIComponent(sourceUrl)}&seller=${user.id}`
    : null;

  return res.json({
    status: "imported",
    ownerId: user.id,
    sourceUrl,
    visibility: visibility === "public" ? "public" : "personal",
    checkoutRedirect,
  });
});

export default router;
