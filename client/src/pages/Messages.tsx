/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Conversation access is enforced by the server; this client only requests a
 * selected participant's already-authorized conversation and cannot select an
 * arbitrary message record.
 */
import {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Loader2, MessageCircleMore, Send } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import {
  useRealtimeSubscription,
  type RealtimeUpdate,
} from "@/hooks/useRealtimeSubscription";

const persistedName = (name: string | null | undefined) =>
  name?.trim() || "Name unavailable";

export default function Messages() {
  const utils = trpc.useUtils();
  const conversations = trpc.chat.getConversations.useQuery(undefined, {
    staleTime: 10_000,
  });
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const [peerTyping, setPeerTyping] = useState(false);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const selectedConversation = useMemo(
    () =>
      conversations.data?.conversations.find(
        item => item.user.id === selectedUserId
      ) ?? null,
    [conversations.data?.conversations, selectedUserId]
  );
  const messages = trpc.chat.getConversation.useQuery(
    { userId: selectedUserId ?? 0, limit: 50, offset: 0 },
    { enabled: selectedUserId !== null }
  );
  const markAsRead = trpc.chat.markAsRead.useMutation({
    onSuccess: () => utils.chat.getConversations.invalidate(),
  });
  const typing = trpc.chat.typing.useMutation();
  const send = trpc.chat.send.useMutation({
    onSuccess: async () => {
      setDraft("");
      await Promise.all([
        utils.chat.getConversation.invalidate(),
        utils.chat.getConversations.invalidate(),
        utils.chat.getUnreadCount.invalidate(),
      ]);
    },
    onError: error =>
      toast.error(error.message || "Message could not be sent."),
  });

  useEffect(() => {
    if (selectedUserId === null && conversations.data?.conversations[0]) {
      setSelectedUserId(conversations.data.conversations[0].user.id);
    }
  }, [conversations.data?.conversations, selectedUserId]);

  useEffect(() => {
    if (selectedConversation && selectedConversation.unreadCount > 0) {
      markAsRead.mutate({ senderId: selectedConversation.user.id });
    }
  }, [markAsRead, selectedConversation]);

  const handleRealtimeUpdate = useCallback(
    (update: RealtimeUpdate) => {
      if (update.type === "chat:message" || update.type === "chat:read") {
        void Promise.all([
          utils.chat.getConversation.invalidate(),
          utils.chat.getConversations.invalidate(),
          utils.chat.getUnreadCount.invalidate(),
        ]);
        return;
      }

      if (
        update.type === "chat:typing" &&
        update.senderUserId === selectedUserId
      ) {
        setPeerTyping(Boolean(update.isTyping));
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        if (update.isTyping) {
          typingTimeoutRef.current = setTimeout(
            () => setPeerTyping(false),
            3_500
          );
        }
      }
    },
    [selectedUserId, utils.chat]
  );

  useRealtimeSubscription({ channels: [], onUpdate: handleRealtimeUpdate });

  useEffect(
    () => () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    },
    []
  );

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedUserId || !draft.trim()) return;
    typing.mutate({ recipientId: selectedUserId, isTyping: false });
    send.mutate({ recipientId: selectedUserId, message: draft.trim() });
  };

  const updateDraft = (value: string) => {
    setDraft(value);
    if (!selectedUserId) return;
    typing.mutate({
      recipientId: selectedUserId,
      isTyping: Boolean(value.trim()),
    });
  };

  if (conversations.isLoading) {
    return (
      <main
        className="streama-page-shell mx-auto flex min-h-[65vh] w-full max-w-7xl items-center justify-center px-4 text-slate-200 sm:px-6"
        aria-busy="true"
      >
        <div
          className="glass-control-panel flex items-center gap-3 rounded-2xl border border-white/10 px-6 py-5 shadow-[0_18px_50px_rgba(0,0,0,0.24)]"
          role="status"
          aria-live="polite"
        >
          <Loader2
            className="h-5 w-5 animate-spin text-cyan-200"
            aria-hidden="true"
          />
          <span>Loading your conversations…</span>
        </div>
      </main>
    );
  }

  if (conversations.error) {
    return (
      <main className="streama-page-shell mx-auto flex min-h-[65vh] w-full max-w-7xl items-center justify-center px-4 text-slate-100 sm:px-6">
        <section
          className="glass-control-panel w-full max-w-3xl rounded-3xl border border-rose-300/25 bg-rose-300/[0.08] p-6 shadow-[0_18px_50px_rgba(0,0,0,0.24)] backdrop-blur-xl sm:p-8"
          role="alert"
        >
          <p className="text-[11px] font-black uppercase tracking-[0.2em] text-rose-200/80">
            Direct messages
          </p>
          <h1 className="mt-3 text-2xl font-bold">
            Messages are temporarily unavailable.
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-300">
            Try refreshing to retrieve your authorized conversations.
          </p>
        </section>
      </main>
    );
  }

  const list = conversations.data?.conversations ?? [];

  return (
    <main className="streama-page-shell mx-auto min-h-[70vh] w-full max-w-7xl px-4 py-6 text-slate-100 sm:px-6 lg:py-10">
      <header className="glass-hero-panel relative mb-7 overflow-hidden rounded-3xl border border-cyan-300/15 px-5 py-6 shadow-[0_24px_70px_rgba(0,0,0,0.28)] sm:px-8 sm:py-8">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-cyan-300/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-40 w-40 rounded-full bg-indigo-300/[0.08] blur-3xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.22em] text-cyan-200">
              <MessageCircleMore className="h-4 w-4" aria-hidden="true" />{" "}
              Direct messages
            </p>
            <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
              Your conversations
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
              Messages are visible only to participants in each conversation.
            </p>
          </div>
          <span className="glass-status-chip shrink-0 rounded-full border border-cyan-200/15 px-3.5 py-2 text-xs font-semibold text-cyan-100">
            Participant-only conversations
          </span>
        </div>
      </header>

      <section
        className="glass-control-panel grid min-h-[560px] overflow-hidden rounded-3xl border border-white/10 bg-slate-950/45 shadow-[0_24px_70px_rgba(0,0,0,0.3)] backdrop-blur-xl lg:grid-cols-[minmax(280px,0.72fr)_minmax(0,1.28fr)]"
        aria-label="Direct message workspace"
      >
        <aside
          className="border-b border-white/10 bg-white/[0.015] lg:border-b-0 lg:border-r"
          aria-labelledby="conversation-list-heading"
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4 sm:px-6">
            <div>
              <h2
                id="conversation-list-heading"
                className="font-bold text-white"
              >
                Recent conversations
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Your authorized chats
              </p>
            </div>
            <span className="glass-status-chip rounded-full border border-white/10 px-3 py-1 text-xs font-semibold text-slate-300">
              {list.length} conversations
            </span>
          </div>

          {list.length ? (
            <nav
              className="divide-y divide-white/[0.06]"
              aria-label="Conversation threads"
            >
              {list.map(item => {
                const isSelected = selectedUserId === item.user.id;
                return (
                  <button
                    key={item.user.id}
                    type="button"
                    onClick={() => setSelectedUserId(item.user.id)}
                    aria-pressed={isSelected}
                    className={`group w-full border-l-2 px-5 py-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cyan-200 sm:px-6 ${
                      isSelected
                        ? "border-cyan-200 bg-cyan-200/[0.08]"
                        : "border-transparent hover:bg-white/[0.045]"
                    }`}
                  >
                    <span className="flex items-center justify-between gap-3">
                      <span className="truncate font-semibold text-slate-100">
                        {persistedName(item.user.name)}
                      </span>
                      {item.unreadCount > 0 ? (
                        <span className="shrink-0 rounded-full bg-cyan-200 px-2 py-0.5 text-xs font-black text-slate-950">
                          {item.unreadCount}
                          <span className="sr-only">
                            {item.unreadCount === 1
                              ? " unread message"
                              : " unread messages"}
                          </span>
                        </span>
                      ) : null}
                    </span>
                    <span className="mt-1 block truncate text-sm text-slate-400 group-hover:text-slate-300">
                      {item.lastMessage?.message || "No messages yet"}
                    </span>
                  </button>
                );
              })}
            </nav>
          ) : (
            <div className="px-5 py-10 text-sm leading-6 text-slate-400 sm:px-6">
              When you exchange messages with another Streama member, your
              authorized conversation will appear here.
            </div>
          )}
        </aside>

        <div className="flex min-h-[440px] flex-col">
          {selectedConversation ? (
            <section
              className="flex min-h-0 flex-1 flex-col"
              aria-labelledby="selected-conversation-title"
            >
              <header className="border-b border-white/10 bg-white/[0.02] px-5 py-4 sm:px-7">
                <h2
                  id="selected-conversation-title"
                  className="font-bold text-white"
                >
                  {persistedName(selectedConversation.user.name)}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Private conversation
                </p>
              </header>

              <div
                className="flex-1 space-y-3 overflow-y-auto px-5 py-5 sm:px-7"
                role="log"
                aria-label="Messages"
                aria-relevant="additions"
              >
                {messages.isLoading ? (
                  <div
                    className="flex items-center gap-2 text-sm text-slate-400"
                    role="status"
                    aria-live="polite"
                  >
                    <Loader2
                      className="h-4 w-4 animate-spin text-cyan-200"
                      aria-hidden="true"
                    />{" "}
                    Loading messages…
                  </div>
                ) : messages.error ? (
                  <p
                    className="rounded-2xl border border-rose-300/20 bg-rose-300/[0.06] px-4 py-3 text-sm text-rose-200"
                    role="alert"
                  >
                    Conversation could not be loaded. Try selecting it again.
                  </p>
                ) : messages.data?.messages.length ? (
                  messages.data.messages.map(message => {
                    const incoming = message.senderId === selectedUserId;
                    return (
                      <div
                        key={message.id}
                        className={`flex ${incoming ? "justify-start" : "justify-end"}`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl border px-4 py-3 text-sm leading-6 shadow-[0_8px_24px_rgba(0,0,0,0.16)] sm:max-w-[80%] ${
                            incoming
                              ? "border-white/10 bg-white/[0.07] text-slate-100"
                              : "border-cyan-100/25 bg-gradient-to-br from-cyan-200 to-sky-300 text-slate-950"
                          }`}
                        >
                          {message.message}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-4 text-sm text-slate-400">
                    No messages yet. Start the conversation below.
                  </p>
                )}
                {peerTyping ? (
                  <p
                    className="text-xs font-medium text-cyan-100"
                    role="status"
                    aria-live="polite"
                  >
                    Typing…
                  </p>
                ) : null}
              </div>

              <form
                onSubmit={submit}
                className="border-t border-white/10 bg-slate-950/35 p-4 sm:p-5"
                aria-label="Send a message"
              >
                <div className="flex items-end gap-3">
                  <label className="sr-only" htmlFor="message-draft">
                    Message
                  </label>
                  <textarea
                    id="message-draft"
                    value={draft}
                    onChange={event => updateDraft(event.target.value)}
                    onBlur={() =>
                      selectedUserId &&
                      typing.mutate({
                        recipientId: selectedUserId,
                        isTyping: false,
                      })
                    }
                    maxLength={5000}
                    rows={2}
                    placeholder="Write a message"
                    className="min-w-0 flex-1 resize-none rounded-xl border border-white/10 bg-white/[0.055] px-3 py-2.5 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus-visible:border-cyan-200/40 focus-visible:ring-2 focus-visible:ring-cyan-200/40"
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim() || send.isPending}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-200 to-sky-300 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-[0_10px_26px_rgba(103,232,249,0.14)] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-100 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {send.isPending ? (
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Send className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{send.isPending ? "Sending…" : "Send"}</span>
                  </button>
                </div>
              </form>
            </section>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-200/15 bg-cyan-200/[0.07] text-cyan-100 shadow-[0_12px_36px_rgba(103,232,249,0.08)]">
                <MessageCircleMore className="h-7 w-7" aria-hidden="true" />
              </div>
              <h2 className="mt-5 text-xl font-bold text-white">
                Choose a conversation
              </h2>
              <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
                Select a participant to read and send messages through Streama’s
                protected chat service.
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
