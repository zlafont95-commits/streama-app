export function buildPassageShareText(title: string, note?: string | null, positionSeconds = 0) {
  const position = `${Math.floor(positionSeconds / 60)}m ${positionSeconds % 60}s`;
  const noteText = note ? ` — “${note}”` : "";
  return `A moment from ${title} at ${position}${noteText} · Literature Storyteller`;
}

export async function sharePassage(text: string) {
  const nav = typeof navigator !== "undefined"
    ? navigator as Navigator & { share?: (data: { title: string; text: string }) => Promise<void> }
    : undefined;
  if (nav?.share) {
    await nav.share({ title: "A passage from Literature Storyteller", text });
    return "shared" as const;
  }
  if (nav?.clipboard) {
    await nav.clipboard.writeText(text);
    return "copied" as const;
  }
  return "unavailable" as const;
}
