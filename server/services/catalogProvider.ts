export type CatalogMediaType = "track" | "video" | "podcast";

export type CatalogItem = {
  provider: string;
  providerAssetId: string;
  mediaType: CatalogMediaType;
  title: string;
  creatorName: string | null;
  artworkUrl: string | null;
  durationSeconds: number | null;
  territories: string[];
  playback: {
    permitted: boolean;
    reason: string | null;
  };
};

export type CatalogSearchResult = {
  items: CatalogItem[];
  sourceConfigured: boolean;
  message: string | null;
};

/**
 * Provider integrations must stay server-side. Implementations must return only
 * rights-safe catalog entries and must not manufacture media or playback URLs.
 */
export interface CatalogProvider {
  readonly name: string;
  search(input: { query: string; mediaTypes?: CatalogMediaType[]; territory?: string }): Promise<CatalogSearchResult>;
}

/**
 * Default until a licensed provider agreement and server-side credentials exist.
 */
export class UnconfiguredCatalogProvider implements CatalogProvider {
  readonly name = "unconfigured";

  async search(): Promise<CatalogSearchResult> {
    return {
      items: [],
      sourceConfigured: false,
      message: "A licensed catalog provider has not been configured.",
    };
  }
}

export const catalogProvider: CatalogProvider = new UnconfiguredCatalogProvider();
