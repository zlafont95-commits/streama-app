import { invokeLLM } from "../_core/llm";

export interface ShareableCreation {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  voiceTranscription: string;
  emotionalTone: string;
  visualStyle: string;
  shareUrl: string;
  shareToken: string;
}

export interface SocialShareMetadata {
  platform: "twitter" | "facebook" | "linkedin" | "reddit";
  title: string;
  description: string;
  imageUrl: string;
  hashtags: string[];
  mentions: string[];
}

/**
 * Generate engaging social media captions for creations
 */
export async function generateSocialCaption(
  voiceTranscription: string,
  emotionalTone: string,
  visualStyle: string
): Promise<string | null> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: `You are a social media expert. Create an engaging, shareable caption for an AI-generated visual creation. 
          
The caption should:
- Be concise and compelling (under 280 characters for Twitter)
- Include relevant emojis
- Highlight the emotional tone and visual style
- Encourage engagement and sharing
- Include a call-to-action`,
        },
        {
          role: "user",
          content: `Create a social media caption for this creation:

What the user said: "${voiceTranscription}"
Emotion: ${emotionalTone}
Visual Style: ${visualStyle}

Make it shareable and engaging!`,
        },
      ],
    });

    const content = response.choices[0]?.message.content;
    if (typeof content === "string") {
      return content.trim();
    }

    return null;
  } catch (error) {
    console.error("[Social Caption] Error:", error);
    return null;
  }
}

/**
 * Generate platform-specific share metadata
 */
export async function generateShareMetadata(
  creation: {
    voiceTranscription: string;
    emotionalTone: string;
    visualStyle: string;
    imageUrl: string;
  },
  platform: "twitter" | "facebook" | "linkedin" | "reddit"
): Promise<SocialShareMetadata | null> {
  try {
    const platformGuidelines = {
      twitter: "280 characters max, include relevant hashtags",
      facebook: "More casual, longer format acceptable, encourage comments",
      linkedin: "Professional tone, focus on creativity and AI innovation",
      reddit: "Community-focused, authentic, include relevant subreddits",
    };

    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: `You are a social media strategist. Create platform-specific share metadata.

Return a JSON object with:
- title: string (platform-appropriate title)
- description: string (engaging description)
- hashtags: string[] (relevant hashtags)
- mentions: string[] (accounts to mention, if any)

Platform guidelines: ${platformGuidelines[platform]}`,
        },
        {
          role: "user",
          content: `Create ${platform} share metadata for:

User said: "${creation.voiceTranscription}"
Emotion: ${creation.emotionalTone}
Visual Style: ${creation.visualStyle}

Return as JSON.`,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "share_metadata",
          strict: true,
          schema: {
            type: "object",
            properties: {
              title: { type: "string" },
              description: { type: "string" },
              hashtags: {
                type: "array",
                items: { type: "string" },
              },
              mentions: {
                type: "array",
                items: { type: "string" },
              },
            },
            required: ["title", "description", "hashtags", "mentions"],
          },
        },
      },
    });

    const content = response.choices[0]?.message.content;
    if (typeof content === "string") {
      const parsed = JSON.parse(content);
      return {
        platform,
        title: parsed.title,
        description: parsed.description,
        imageUrl: creation.imageUrl,
        hashtags: parsed.hashtags || [],
        mentions: parsed.mentions || [],
      };
    }

    return null;
  } catch (error) {
    console.error("[Share Metadata] Error:", error);
    return null;
  }
}

/**
 * Generate shareable creation link
 */
export function generateShareLink(
  creationId: number,
  baseUrl: string = "https://literature-storyteller.app"
): ShareableCreation {
  const shareToken = Buffer.from(`${creationId}-${Date.now()}`).toString("base64");
  const shareUrl = `${baseUrl}/share/${creationId}?token=${shareToken}`;

  return {
    id: creationId,
    title: "My AI Creation",
    description: "Check out this amazing AI-generated visual I created!",
    imageUrl: "",
    voiceTranscription: "",
    emotionalTone: "",
    visualStyle: "",
    shareUrl,
    shareToken,
  };
}

/**
 * Generate social share URLs for different platforms
 */
export function generatePlatformShareUrls(
  shareUrl: string,
  metadata: SocialShareMetadata
): Record<string, string> {
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(metadata.title);
  const encodedDescription = encodeURIComponent(metadata.description);
  const hashtags = metadata.hashtags.join(" ");

  return {
    twitter: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}&hashtags=${encodeURIComponent(
      hashtags
    )}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedTitle}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    reddit: `https://reddit.com/submit?url=${encodedUrl}&title=${encodedTitle}`,
  };
}

/**
 * Generate embed code for sharing on websites
 */
export function generateEmbedCode(
  creationId: number,
  imageUrl: string,
  title: string
): string {
  return `<iframe src="https://literature-storyteller.app/embed/${creationId}" width="600" height="400" frameborder="0" allowfullscreen></iframe>`;
}
