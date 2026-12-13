/** PROPRIETARY AND CONFIDENTIAL — Streama © 2026 Zachary Lafontaine. */

export const PET_MARKETPLACE_CATEGORIES = [
  { id: "all", label: "Everything" },
  { id: "apparel", label: "Apparel" },
  { id: "accessories", label: "Accessories & add-ons" },
  { id: "customization", label: "Customizations" },
  { id: "habitat", label: "Habitat & play" },
  { id: "upgrades", label: "Style upgrades" },
  { id: "care", label: "Care & services" },
  { id: "memecards", label: "MemeCards" },
  { id: "companions", label: "Pet exchange" },
  { id: "breeding", label: "Breeding concepts" },
] as const;

export type PetMarketplaceCategoryId =
  (typeof PET_MARKETPLACE_CATEGORIES)[number]["id"];
export type PetMarketplaceItemCategory = Exclude<
  PetMarketplaceCategoryId,
  "all"
>;

export type PetMarketplaceItem = {
  id: string;
  title: string;
  category: PetMarketplaceItemCategory;
  description: string;
  detail: string;
  visual:
    | "apparel"
    | "accessories"
    | "customization"
    | "habitat"
    | "upgrades"
    | "care"
    | "memecards"
    | "companions"
    | "breeding";
  availability: "demo-only";
};

/** Static copy for interface preview only. This intentionally contains no price, owner, inventory, or transaction data. */
export const PET_MARKETPLACE_ITEMS: readonly PetMarketplaceItem[] = [
  {
    id: "aurora-knit-wrap",
    title: "Aurora knit wrap",
    category: "apparel",
    description:
      "A soft, color-shifting outfit concept for slow, cozy afternoons.",
    detail:
      "A wardrobe idea for a future companion shop. It is an illustration only: no garment, inventory, order, or companion profile is connected.",
    visual: "apparel",
    availability: "demo-only",
  },
  {
    id: "comet-step-booties",
    title: "Comet-step booties",
    category: "apparel",
    description: "A bright little outfit accent with a playful starfield look.",
    detail:
      "A fictional apparel concept shown to make the catalog feel tangible. Nothing is made, reserved, delivered, or applied to a pet.",
    visual: "apparel",
    availability: "demo-only",
  },
  {
    id: "orbit-charm-kit",
    title: "Orbit charm kit",
    category: "accessories",
    description: "Small, mix-and-match charm ideas for a companion’s look.",
    detail:
      "An accessory concept only. There are no real items, sellers, stock counts, checkout steps, or saved selections behind this card.",
    visual: "accessories",
    availability: "demo-only",
  },
  {
    id: "prism-parade-trail",
    title: "Prism parade trail",
    category: "customization",
    description:
      "A gentle ribbon of color as a purely visual personalization idea.",
    detail:
      "A visual-effects concept, not a feature or gameplay modifier. It does not change companion skills, levels, XP, or progression.",
    visual: "customization",
    availability: "demo-only",
  },
  {
    id: "daydream-palette",
    title: "Daydream palette",
    category: "customization",
    description: "A set of soft color directions for a future style editor.",
    detail:
      "A design preview only; no appearance settings are read or changed by this page.",
    visual: "customization",
    availability: "demo-only",
  },
  {
    id: "sunroom-nook",
    title: "Sunroom nook",
    category: "habitat",
    description:
      "A calm little home-space concept with warm light and leafy shapes.",
    detail:
      "A habitat idea for a future catalog. It is not a purchasable room or an active companion feature.",
    visual: "habitat",
    availability: "demo-only",
  },
  {
    id: "cloud-climber",
    title: "Cloud-climber play set",
    category: "habitat",
    description: "A modular play-space concept for curious companions.",
    detail:
      "A fictional play-space preview; it does not introduce new activities, rewards, progression, or gameplay outcomes.",
    visual: "habitat",
    availability: "demo-only",
  },
  {
    id: "starlight-style-set",
    title: "Starlight style set",
    category: "upgrades",
    description: "A cosmetic bundle concept for a little extra sparkle.",
    detail:
      "“Upgrade” here means a visual idea only. No stat boosts, XP, levels, eligibility, or progression rules are implemented or implied.",
    visual: "upgrades",
    availability: "demo-only",
  },
  {
    id: "gentle-care-studio",
    title: "Gentle care studio",
    category: "care",
    description: "A future-facing grooming and care service concept.",
    detail:
      "No provider, appointment, care advice, booking, or fulfillment flow is connected. This is a category preview, not a service offer.",
    visual: "care",
    availability: "demo-only",
  },
  {
    id: "snapshot-card-concept",
    title: "MemeCard snapshot",
    category: "memecards",
    description:
      "A fixed-card design concept that is separate from a living pet.",
    detail:
      "This does not create or show an account’s MemeCard or readiness record. Minting, token ownership, listing, sale, and trade remain unavailable.",
    visual: "memecards",
    availability: "demo-only",
  },
  {
    id: "companion-exchange-concept",
    title: "Companion exchange preview",
    category: "companions",
    description:
      "A placeholder for a future pet-listing and exchange experience.",
    detail:
      "No real pets, owners, listings, offers, sales, or ownership transfers are connected. A living pet’s control remains outside this demo.",
    visual: "companions",
    availability: "demo-only",
  },
  {
    id: "breeding-studio-concept",
    title: "Breeding studio preview",
    category: "breeding",
    description:
      "A planning placeholder for a possible future companion feature.",
    detail:
      "No breeding service, pairings, eligibility rules, genetics, offspring, or outcomes are configured. Nothing can be started from this page.",
    visual: "breeding",
    availability: "demo-only",
  },
];

export function filterPetMarketplaceItems(
  items: readonly PetMarketplaceItem[],
  category: PetMarketplaceCategoryId,
  query: string
): PetMarketplaceItem[] {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  return items.filter(item => {
    const inCategory = category === "all" || item.category === category;
    if (!inCategory) return false;
    if (!normalizedQuery) return true;
    const categoryLabel =
      PET_MARKETPLACE_CATEGORIES.find(entry => entry.id === item.category)
        ?.label ?? "";
    return `${item.title} ${item.description} ${item.detail} ${categoryLabel}`
      .toLocaleLowerCase()
      .includes(normalizedQuery);
  });
}
