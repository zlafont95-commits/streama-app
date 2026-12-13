import { useEffect } from "react";
import { ArrowLeft, Bookmark, Loader2, Share2, Trash2 } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { buildPassageShareText, sharePassage } from "@/lib/passageSharing";
import { AppHeader } from "@/components/AppHeader";

export default function Bookmarks() {
  const [, setLocation] = useLocation();
  const { isAuthenticated, loading } = useAuth();
  const utils = trpc.useUtils();
  const bookmarks = trpc.bookmarks.list.useQuery({}, { enabled: isAuthenticated });
  const remove = trpc.bookmarks.remove.useMutation({
    onSuccess: () => { toast.success("Bookmark removed"); void utils.bookmarks.list.invalidate(); },
    onError: (error) => toast.error(error.message),
  });
  useEffect(() => { if (!loading && !isAuthenticated) window.location.href = getLoginUrl(); }, [isAuthenticated, loading]);
  if (loading || bookmarks.isLoading) return <div className="flex min-h-screen items-center justify-center bg-slate-50"><Loader2 className="h-8 w-8 animate-spin text-blue-600" /></div>;
  return <div className="min-h-screen bg-slate-50"><AppHeader /><main className="container max-w-3xl py-10"><div className="mb-8"><p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">Saved moments</p><h1 className="mt-2 font-serif text-4xl font-bold tracking-tight text-slate-950">Bookmarks & notes</h1><p className="mt-2 text-slate-600">Return to the passages that stayed with you.</p></div>{!bookmarks.data?.length ? <Card><CardContent className="py-16 text-center"><Bookmark className="mx-auto mb-4 h-12 w-12 text-slate-300" /><h2 className="text-xl font-semibold text-slate-900">No bookmarks yet</h2><p className="mt-2 text-slate-600">Create one from an audio session to keep a moment close.</p></CardContent></Card> : <div className="space-y-4">{bookmarks.data.map((bookmark) => <Card key={bookmark.id}><CardHeader className="pb-2"><div className="flex items-start justify-between gap-4"><div><CardTitle>{bookmark.label || `Book #${bookmark.bookId}`}</CardTitle><CardDescription>At {Math.floor(bookmark.positionSeconds / 60)}m {bookmark.positionSeconds % 60}s</CardDescription></div><div className="flex items-center gap-1"><Button variant="ghost" size="sm" onClick={async () => { const result = await sharePassage(buildPassageShareText(bookmark.label || `Book #${bookmark.bookId}`, bookmark.note, bookmark.positionSeconds)); toast.success(result === "shared" ? "Passage shared" : result === "copied" ? "Passage copied" : "Sharing is unavailable"); }} aria-label="Share bookmark"><Share2 className="h-4 w-4 text-slate-500" /></Button><Button variant="ghost" size="sm" onClick={() => remove.mutate({ bookmarkId: bookmark.id })} aria-label="Remove bookmark"><Trash2 className="h-4 w-4 text-slate-500" /></Button></div></div></CardHeader>{bookmark.note && <CardContent><p className="rounded-md bg-blue-50 p-3 text-sm text-slate-700">{bookmark.note}</p></CardContent>}</Card>)}</div>}</main></div>;
}
