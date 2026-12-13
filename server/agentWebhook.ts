import type { Express, Request, Response } from "express";

export function registerAgentWebhook(app: Express, broadcastFn?: (channel: string, data: unknown) => void) {
  app.post("/api/agent/callback", (req: Request, res: Response) => {
    const secret = req.headers["x-agent-secret"];
    if (secret !== process.env.AGENT_WEBHOOK_SECRET) {
      return res.status(401).json({ error: "Unauthorized agent callback" });
    }

    const { streamId, eventType, payload } = req.body;
    if (broadcastFn) {
      broadcastFn("streams:live", { streamId, eventType, payload, timestamp: Date.now() });
    }

    return res.json({ ok: true });
  });
}
