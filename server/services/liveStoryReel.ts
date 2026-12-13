import * as db from "../db";
import { aggregatedSearch, fetchGutenbergContent } from "./literatureSearch";
import { buildBookInsert, normalizeExternalBookInput, type ExternalBookInput } from "./bookResolution";
import { generateAudioSegments, getAvailableVoices } from "./elevenLabsIntegration";
import { streamVisualGeneration, type AudioSegment, type VisualFrame } from "./realtimeVisualGeneration";

export type LiveStoryReelResult = {
  book: { id: number; title: string; author: string | null; coverImageUrl: string | null };
  audioSegments: Array<{ segmentId: string; audioUrl: string; text: string; durationMs: number; characterCount: number; voiceId: string }>;
  visualFrames: VisualFrame[];
  narrator: { id: string; name: string };
};

function splitIntoSegments(content: string, count = 3): Array<{ id: string; text: string; emotionalContext: string }> {
  const cleaned = content
    .replace(/\r/g, "")
    .replace(/\s+/g, " ")
    .replace(/\[.*?\]/g, "")
    .trim();
  const usable = cleaned.slice(0, 4200);
  const sentences = usable.match(/[^.!?]+[.!?]+/g) || [usable];
  const chunks: string[] = [];
  let current = "";
  for (const sentence of sentences) {
    if ((current + " " + sentence).trim().length > 680 && current) {
      chunks.push(current.trim());
      current = sentence;
    } else {
      current += ` ${sentence}`;
    }
    if (chunks.length === count - 1) break;
  }
  if (current.trim()) chunks.push(current.trim());
  while (chunks.length < count && usable.length > 0) {
    const start = Math.floor((chunks.length * usable.length) / count);
    const end = Math.floor(((chunks.length + 1) * usable.length) / count);
    chunks.push(usable.slice(start, end).trim());
  }
  return chunks.slice(0, count).filter(Boolean).map((text, index) => ({
    id: `live-reel-${index + 1}`,
    text,
    emotionalContext: index === 0 ? "curiosity" : index === 1 ? "wonder" : "hope",
  }));
}

async function resolveFeaturedBook(): Promise<{ book: NonNullable<Awaited<ReturnType<typeof db.getBookById>>>; input: ExternalBookInput }> {
  const results = await aggregatedSearch("Alice in Wonderland", 8);
  const result = results.find((item) => item.source === "gutenberg") || results[0];
  if (!result) throw new Error("No featured literature is available right now");
  const input = normalizeExternalBookInput(result);
  const existing = await db.getBookBySource(input.source, input.sourceId);
  if (existing) return { book: existing, input };

  const content = input.source === "gutenberg" ? await fetchGutenbergContent(input.sourceId) : null;
  await db.createBook(buildBookInsert(input, content));
  const created = await db.getBookBySource(input.source, input.sourceId);
  if (!created) throw new Error("The featured book could not be prepared");
  return { book: created, input };
}

export async function generateLiveStoryReel(userId: number): Promise<LiveStoryReelResult> {
  const { book, input } = await resolveFeaturedBook();
  const content = book.content || book.description || input.title;
  const narration = splitIntoSegments(content);
  const voices = await getAvailableVoices();
  const narrator = voices?.[0];
  if (!narrator?.voice_id) throw new Error("No narrator voice is available. Check the audio provider configuration.");

  const audioSegments = narration.map((segment, index) => ({
    ...segment,
    startTime: index * 3200,
    endTime: (index + 1) * 3200,
  })) satisfies AudioSegment[];

  const [audio, visualFrames] = await Promise.all([
    generateAudioSegments(narration, narrator.voice_id, book.id),
    streamVisualGeneration({
      audioSegments,
      bookId: book.id,
      userId,
      bookTitle: book.title,
      bookAuthor: book.author || undefined,
      visualStyle: "cinematic",
      colorPalette: ["midnight blue", "old gold", "misty lavender"],
      intensity: 0.72,
      transitionSpeed: 0.62,
    }),
  ]);

  if (!audio?.length) throw new Error("Audio generation did not return playable segments");
  if (!visualFrames?.length) throw new Error("Visual generation did not return any scenes");

  return {
    book: { id: book.id, title: book.title, author: book.author, coverImageUrl: book.coverImageUrl },
    audioSegments: audio.map((segment) => ({
      segmentId: segment.segmentId,
      audioUrl: segment.audioUrl,
      text: narration.find((item) => item.id === segment.segmentId)?.text || "",
      durationMs: 3200,
      characterCount: segment.characterCount,
      voiceId: narrator.voice_id,
    })),
    visualFrames,
    narrator: { id: narrator.voice_id, name: narrator.name },
  };
}
