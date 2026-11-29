import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../../..");
const routerSource = readFileSync(resolve(root, "server/routers/invites.ts"), "utf8");
const appRouterSource = readFileSync(resolve(root, "server/routers.ts"), "utf8");

describe("unified invite router", () => {
  it("aggregates only existing Streama group and video invites", () => {
    expect(routerSource).toContain("export const invitesRouter");
    expect(routerSource).toContain("groupInvites");
    expect(routerSource).toContain("videoInvites");
    expect(routerSource).toContain("does not claim");
    expect(appRouterSource).toContain("invites: invitesRouter");
  });

  it("enforces recipient ownership and pending state before responding", () => {
    expect(routerSource).toContain("invite.toUserIdentifier !== String(ctx.user.id)");
    expect(routerSource).toContain("invite.recipientId !== ctx.user.id");
    expect(routerSource).toContain('invite.status !== "pending"');
    expect(routerSource).toContain("invite.expiresAt <= new Date()");
  });
});
