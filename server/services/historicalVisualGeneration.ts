import { generateImage } from "../_core/imageGeneration";
import { invokeLLM } from "../_core/llm";
import { storagePut } from "../storage";

export interface HistoricalVisualPrompt {
  eventTitle: string;
  period: string;
  location: string;
  description: string;
  historicalContext: string;
  visualType:
    | "period_artwork"
    | "historical_photo"
    | "map"
    | "portrait"
    | "document"
    | "reconstruction";
}

/**
 * Generate historical visual prompts from content
 */
export async function generateHistoricalVisualPrompts(
  contentTitle: string,
  contentText: string,
  period: string,
  location: string
): Promise<HistoricalVisualPrompt[] | null> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "You are an expert historical visualization AI. Generate detailed visual prompts for historical scenes that are historically accurate and visually compelling.",
        },
        {
          role: "user",
          content: `Create 5 detailed visual prompts for this historical content. Each should be a specific scene or visual representation.

Title: ${contentTitle}
Period: ${period}
Location: ${location}
Content excerpt: ${contentText.substring(0, 1000)}

For each visual, specify:
1. Event/Scene title
2. Period (era/century)
3. Location
4. Detailed description for image generation
5. Historical context
6. Visual type (period_artwork, historical_photo, map, portrait, document, or reconstruction)

Format as JSON array of objects.`,
        },
      ],
    });

    if (response.choices[0]?.message.content) {
      const content = response.choices[0].message.content;
      try {
        const parsed =
          typeof content === "string" ? JSON.parse(content) : content;
        return Array.isArray(parsed) ? parsed : parsed.visuals || [];
      } catch {
        return null;
      }
    }

    return null;
  } catch (error) {
    console.error("[Historical Visual Prompts] Error:", error);
    return null;
  }
}

/**
 * Generate period-accurate historical images
 */
export async function generateHistoricalVisuals(
  prompts: HistoricalVisualPrompt[],
  contentId: number,
  onProgress?: (completed: number, total: number) => void
): Promise<
  Array<{
    visualType: string;
    imageUrl: string;
    imageKey: string;
    caption: string;
    historicalContext: string;
    period: string;
  }> | null
> {
  try {
    const visuals = [];

    for (let i = 0; i < prompts.length; i++) {
      const prompt = prompts[i];

      // Create historically accurate prompt
      const enhancedPrompt = createHistoricalVisualPrompt(prompt);

      // Generate image
      const imageResult = await generateImage({
        prompt: enhancedPrompt,
      });

      if (imageResult?.url) {
        // Upload to S3
        const imageKey = `historical/${contentId}/${prompt.visualType}-${i}-${Date.now()}.png`;
        const storageResult = await storagePut(
          imageKey,
          imageResult.url,
          "image/png"
        );

        visuals.push({
          visualType: prompt.visualType,
          imageUrl: storageResult.url,
          imageKey: storageResult.key,
          caption: prompt.eventTitle,
          historicalContext: prompt.historicalContext,
          period: prompt.period,
        });
      }

      onProgress?.(i + 1, prompts.length);
    }

    return visuals.length > 0 ? visuals : null;
  } catch (error) {
    console.error("[Historical Visuals] Error:", error);
    return null;
  }
}

/**
 * Create historically accurate visual prompt
 */
function createHistoricalVisualPrompt(prompt: HistoricalVisualPrompt): string {
  const styleGuide: Record<string, string> = {
    period_artwork: "in the style of period artwork from the era, authentic historical painting",
    historical_photo: "historical photograph, sepia toned, authentic period photography",
    map: "historical map, period-accurate cartography, detailed geographical representation",
    portrait: "historical portrait, period-accurate clothing and styling, formal portrait painting",
    document: "historical document, aged parchment, period-accurate script and design",
    reconstruction: "historical reconstruction, artistic interpretation of historical scene, period-accurate details",
  };

  const style = styleGuide[prompt.visualType] || styleGuide.period_artwork;

  return `${prompt.description}. 
Period: ${prompt.period}
Location: ${prompt.location}
Historical context: ${prompt.historicalContext}
Style: ${style}
Historically accurate, detailed, immersive, educational`;
}

/**
 * Generate timeline visuals
 */
export async function generateTimelineVisuals(
  events: Array<{
    date: string;
    title: string;
    description: string;
    location?: string;
  }>,
  period: string,
  contentId: number
): Promise<
  Array<{
    date: string;
    title: string;
    imageUrl: string;
    imageKey: string;
    description: string;
  }> | null
> {
  try {
    const visuals = [];

    for (const event of events) {
      const prompt = `Historical event: ${event.title}
Date: ${event.date}
Period: ${period}
Location: ${event.location || "Unknown"}
Description: ${event.description}

Create a historically accurate visual representation of this event. Use period-appropriate art style, clothing, architecture, and settings. Make it visually compelling and educational.`;

      const imageResult = await generateImage({
        prompt,
      });

      if (imageResult?.url) {
        const imageKey = `timeline/${contentId}/${event.date.replace(/\s/g, "-")}-${Date.now()}.png`;
        const storageResult = await storagePut(
          imageKey,
          imageResult.url,
          "image/png"
        );

        visuals.push({
          date: event.date,
          title: event.title,
          imageUrl: storageResult.url,
          imageKey: storageResult.key,
          description: event.description,
        });
      }
    }

    return visuals.length > 0 ? visuals : null;
  } catch (error) {
    console.error("[Timeline Visuals] Error:", error);
    return null;
  }
}

/**
 * Generate historical character portraits
 */
export async function generateHistoricalPortraits(
  figures: Array<{
    name: string;
    role: string;
    period: string;
    description?: string;
  }>,
  contentId: number
): Promise<
  Array<{
    name: string;
    role: string;
    imageUrl: string;
    imageKey: string;
  }> | null
> {
  try {
    const portraits = [];

    for (const figure of figures) {
      const prompt = `Historical portrait of ${figure.name}, ${figure.role}
Period: ${figure.period}
${figure.description ? `Description: ${figure.description}` : ""}

Create a historically accurate portrait in the style of period portraiture. Include period-appropriate clothing, hairstyle, and background. Make it formal and dignified.`;

      const imageResult = await generateImage({
        prompt,
      });

      if (imageResult?.url) {
        const imageKey = `portraits/${contentId}/${figure.name.replace(/\s/g, "-")}-${Date.now()}.png`;
        const storageResult = await storagePut(
          imageKey,
          imageResult.url,
          "image/png"
        );

        portraits.push({
          name: figure.name,
          role: figure.role,
          imageUrl: storageResult.url,
          imageKey: storageResult.key,
        });
      }
    }

    return portraits.length > 0 ? portraits : null;
  } catch (error) {
    console.error("[Historical Portraits] Error:", error);
    return null;
  }
}

/**
 * Generate historical maps
 */
export async function generateHistoricalMaps(
  location: string,
  period: string,
  contentId: number
): Promise<{
  imageUrl: string;
  imageKey: string;
} | null> {
  try {
    const prompt = `Historical map of ${location}
Period: ${period}

Create a historically accurate map showing ${location} during the ${period}. Include period-appropriate borders, place names, geographical features, and cartographic style. Make it detailed and educational.`;

    const imageResult = await generateImage({
      prompt,
    });

    if (imageResult?.url) {
      const imageKey = `maps/${contentId}/${location.replace(/\s/g, "-")}-${period.replace(/\s/g, "-")}-${Date.now()}.png`;
      const storageResult = await storagePut(
        imageKey,
        imageResult.url,
        "image/png"
      );

      return {
        imageUrl: storageResult.url,
        imageKey: storageResult.key,
      };
    }

    return null;
  } catch (error) {
    console.error("[Historical Maps] Error:", error);
    return null;
  }
}
