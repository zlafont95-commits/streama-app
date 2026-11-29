import { Link } from "wouter";
import { Check, Loader2, UsersRound, X } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function GroupInvites() {
  const utils = trpc.useUtils();
  const invites = trpc.groupChat.listInvites.useQuery();
  const respond = trpc.groupChat.respondToInvite.useMutation({
    onSuccess: async result => {
      await Promise.all([utils.groupChat.listInvites.invalidate(), utils.groupChat.listGroups.invalidate()]);
      toast.success(result.accepted ? "Group invitation accepted" : "Group invitation declined");
    },
    onError: error => toast.error(error.message || "Could not update the invitation"),
  });

  if (invites.isLoading) {
    return <main className="flex min-h-[420px] items-center justify-center" aria-busy="true"><Loader2 className="h-7 w-7 animate-spin text-violet-200" /></main>;
  }

  if (invites.error) {
    return <main className="mx-auto max-w-3xl px-5 py-12 text-slate-100"><h1 className="text-3xl font-black">Group invitations unavailable</h1><p className="mt-3 text-slate-300">Your pending invitations could not be loaded. Please retry shortly.</p></main>;
  }

  const records = invites.data ?? [];

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 text-slate-100 sm:px-6 lg:py-12">
      <header className="max-w-3xl">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-violet-200"><UsersRound className="h-4 w-4" /> Group invitations</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Decide which groups to join</h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">Only invitations addressed to your account appear here. Joining a group requires your explicit acceptance.</p>
      </header>
      <section className="mt-8 rounded-2xl border border-white/10 bg-slate-950/80 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div><h2 className="text-xl font-black">Pending invitations</h2><p className="mt-1 text-sm text-slate-400">{records.length} {records.length === 1 ? "invitation" : "invitations"}</p></div>
          <Link href="/group-chat" className="rounded-xl border border-violet-200/30 px-4 py-2.5 text-sm font-bold text-violet-100">Open group chat</Link>
        </div>
        {records.length ? (
          <div className="mt-5 divide-y divide-white/10">
            {records.map(invite => (
              <article key={invite.id} className="py-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold">{invite.groupName}</h3>
                    {invite.message ? <p className="mt-1 max-w-xl text-sm leading-6 text-slate-400">{invite.message}</p> : null}
                    <p className="mt-2 text-xs text-slate-500">{invite.createdAt ? `Received ${new Date(invite.createdAt).toLocaleDateString()}` : "Received date unavailable"}</p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" disabled={respond.isPending} onClick={() => respond.mutate({ inviteId: invite.id, accept: false })} className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-2 text-sm font-bold text-slate-200 disabled:opacity-50"><X className="h-4 w-4" /> Decline</button>
                    <button type="button" disabled={respond.isPending} onClick={() => respond.mutate({ inviteId: invite.id, accept: true })} className="inline-flex items-center gap-1.5 rounded-xl bg-violet-200 px-3 py-2 text-sm font-black text-slate-950 disabled:opacity-50"><Check className="h-4 w-4" /> Accept</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-xl border border-dashed border-white/15 px-5 py-10 text-center"><UsersRound className="mx-auto h-9 w-9 text-slate-500" /><p className="mt-3 font-semibold">No pending group invitations</p><p className="mt-1 text-sm text-slate-400">New group invitations sent directly to you will appear here.</p></div>
        )}
      </section>
    </main>
  );
}
