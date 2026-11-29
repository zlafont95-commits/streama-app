/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { UserRound } from "lucide-react";
import type { ReactNode } from "react";

export type StreamaUserCardMember = {
  id: number | string;
  name: string | null | undefined;
  avatarUrl?: string | null;
  supportingText?: string | null;
};

type UserCardProps = {
  member: StreamaUserCardMember;
  action?: ReactNode;
};

export default function UserCard({ member, action }: UserCardProps) {
  const name = member.name?.trim() || "Name unavailable";
  return (
    <article className="flex items-center justify-between gap-3 rounded-lg bg-white/[0.04] p-2.5">
      <div className="flex min-w-0 items-center gap-2.5">
        {member.avatarUrl ? <img src={member.avatarUrl} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover" /> : <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-200/10 text-violet-100" aria-hidden="true"><UserRound className="h-4 w-4" /></span>}
        <div className="min-w-0"><p className="truncate text-sm font-semibold">{name}</p>{member.supportingText ? <p className="truncate text-xs text-slate-400">{member.supportingText}</p> : null}</div>
      </div>
      {action ? <div className="flex shrink-0 gap-1">{action}</div> : null}
    </article>
  );
}
