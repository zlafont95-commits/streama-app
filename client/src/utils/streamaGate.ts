// Copyright (c) 2026 Streama. All Rights Reserved.

export function buildStreamaSaleUrl(itemId: string, creatorId: string): string {
  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://streampointapp.com";
  const params = new URLSearchParams({
    finalizeItem: itemId,
    creator: creatorId,
    mode: "checkout",
  });
  return `${origin}/pet-marketplace?${params.toString()}`;
}

export async function importExternalContent(payload: {
  sourceUrl: string;
  visibility: "personal" | "public";
  forSale?: boolean;
}) {
  const response = await fetch("/api/content/import", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...payload,
      enforceStreamaCheckout: true,
    }),
  });

  if (!response.ok) {
    throw new Error("Content import blocked or unauthorized.");
  }

  return response.json();
}
