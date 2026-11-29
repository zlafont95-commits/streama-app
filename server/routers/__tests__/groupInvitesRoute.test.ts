import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/GroupInvites.tsx"), "utf8");

describe("Group Invites route", () => {
  it("uses the authenticated pending-invitation contract with user-controlled responses", () => {
    expect(source).toContain("trpc.groupChat.listInvites.useQuery");
    expect(source).toContain("trpc.groupChat.respondToInvite.useMutation");
    expect(source).toContain("No pending group invitations");
    expect(source).not.toContain("ContentGrid");
    expect(source).not.toContain("via.placeholder.com");
  });
});
