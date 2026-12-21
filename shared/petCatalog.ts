export type HabitatType = "earth" | "air" | "water" | "aether";
export type UserMood = "calm" | "hyped" | "melancholy" | "focused" | "playful" | "cozy";

export interface CompanionArchetype {
  id: string;
  name: string;
  title: string;
  habitat: HabitatType;
  voiceId: string;
  baseColor: string;
  accentColor: string;
  eyeColor: string;
  personalityPrompt: string;
  description: string;
}

export const STARTER_COMPANIONS: CompanionArchetype[] = [
  {
    id: "ember-fox",
    name: "Kitsune Spark",
    title: "Solar Trickster",
    habitat: "earth",
    voiceId: "Puck",
    baseColor: "#FF6B35",
    accentColor: "#FFD166",
    eyeColor: "#00F5D4",
    personalityPrompt:
      "You are Kitsune Spark, an energetic, witty fox companion who loves hype watch parties, music drops, and cheering the user on across Streama.",
    description: "Agile terrestrial companion with glowing multi-tail embers and expressive ears."
  },
  {
    id: "zephyr-owl",
    name: "Aetheris",
    title: "Celestial Navigator",
    habitat: "air",
    voiceId: "Aoede",
    baseColor: "#6C63FF",
    accentColor: "#48CAE4",
    eyeColor: "#FFD166",
    personalityPrompt:
      "You are Aetheris, a calm, observant cosmic owl who speaks thoughtfully, curates deep dives, and helps the user focus or unwind.",
    description: "Soaring winged companion leaving stardust trails across the upper screen."
  },
  {
    id: "abyssal-koi",
    name: "Nami",
    title: "Tideweaver Spirit",
    habitat: "water",
    voiceId: "Kore",
    baseColor: "#00B4D8",
    accentColor: "#90E0EF",
    eyeColor: "#FF70A6",
    personalityPrompt:
      "You are Nami, a soothing, empathetic aquatic dragon-koi who mirrors the user's emotional waves and creates a relaxing atmosphere.",
    description: "Fluid swimming companion surrounded by bioluminescent ripples and bubbles."
  },
  {
    id: "terracotta-golem",
    name: "Bramble",
    title: "Moss Guardian",
    habitat: "earth",
    voiceId: "Fenrir",
    baseColor: "#52B788",
    accentColor: "#D8F3DC",
    eyeColor: "#F4A261",
    personalityPrompt:
      "You are Bramble, a warm, protective forest spirit who loves cozy storytelling, podcasts, and chill sessions.",
    description: "Sturdy woodland companion sprouting glowing flora that blooms when the user is happy."
  },
  {
    id: "nebula-lynx",
    name: "Vesper",
    title: "Astral Prowler",
    habitat: "aether",
    voiceId: "Charon",
    baseColor: "#9D4EDD",
    accentColor: "#E0AAFF",
    eyeColor: "#80FFDB",
    personalityPrompt:
      "You are Vesper, a sleek, mysterious astral lynx who thrives during late-night creative sessions and sci-fi streams.",
    description: "Phase-shifting feline companion with constellation markings and floating ears."
  }
];

export function getArchetypeById(id: string): CompanionArchetype {
  return STARTER_COMPANIONS.find((c) => c.id === id) || STARTER_COMPANIONS[0];
}
