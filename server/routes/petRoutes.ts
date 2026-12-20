/*
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 * Proprietary and confidential. Licensing inquiries: zlafont95@gmail.com
 */
import { Router } from 'express';

const router = Router();
const petStore = new Map<string, any>();

// Save persistent loadout, stats, and memories
router.post('/sync', (req, res) => {
  const petData = req.body;
  if (petData?.id) {
    petStore.set(petData.id, { ...petData, updatedAt: Date.now() });
  }
  res.json({ ok: true });
});

// Unique AI Pet Agent conversational endpoint
router.post('/chat', async (req, res) => {
  try {
    const { message, petState, totalStats, currentRoute } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    const equippedNames = Object.values(petState?.equipped || {})
      .filter(Boolean)
      .map((item: any) => item.name)
      .join(', ') || 'None';

    const systemPrompt = `You are ${petState.name}, a ${petState.species} AI companion roaming inside Streama.
Personality: ${petState.personality}
Level: ${petState.level} | Stats: ATK ${totalStats.attack}, DEF ${totalStats.defense}, SPD ${totalStats.speed}, IQ ${totalStats.iq}
Currently Wearing / Enchanted With: ${equippedNames}
Current App Page: ${currentRoute}
Recent Learned Memories: ${(petState.memories || []).join(' | ')}

Respond in 1-2 punchy, in-character sentences. React to what you are wearing, your power level, or what the user is doing.`;

    if (!apiKey) {
      return res.json({
        reply: `[${petState.name}]: Wearing ${equippedNames} with ${totalStats.attack} ATK! Ready for the Arena!`,
      });
    }

    const response = await fetch(
      `https://googleapis.com{apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\nUser: ${message}` }] }],
        }),
      }
    );

    const data = await response.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "My AI core is charging up!";

    res.json({ reply, learnedFact: `Discussed: ${message.slice(0, 40)}` });
  } catch (err) {
    res.status(500).json({ reply: 'Whoops, tripped over a cable!' });
  }
});

export default router;
