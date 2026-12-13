import { useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Loader2, BookOpen, ArrowLeft } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { AppHeader } from "@/components/AppHeader";

export default function Library() {
  const [, setLocation] = useLocation();
  const { isAuthenticated, loading } = useAuth();

  // Get user's library
  const { data: libraryEntries = [], isLoading } = trpc.library.getMyLibrary.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      window.location.href = getLoginUrl();
    }
  }, [isAuthenticated, loading]);

  if (loading || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <AppHeader />
      <div className="border-b border-slate-200/70 bg-white/70">
        <div className="container py-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">Your reading room</p>
          <h1 className="mt-2 text-4xl font-serif font-bold tracking-tight text-slate-950">My Library</h1>
          <p className="mt-2 text-slate-600">
            {libraryEntries.length} book{libraryEntries.length !== 1 ? "s" : ""} in your library
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="container py-12">
        {libraryEntries.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-2xl font-semibold text-slate-900 mb-2">
              Your library is empty
            </h3>
            <p className="text-slate-600 mb-6">
              Start by searching for books and adding them to your library.
            </p>
            <Button onClick={() => setLocation("/search")}>
              Search for Books
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {libraryEntries.map((entry) => (
              <Card
                key={entry.id}
                className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setLocation(`/book/${entry.bookId}`)}
              >
                <CardHeader className="pb-3">
                  <CardTitle className="line-clamp-2">Book #{entry.bookId}</CardTitle>
                  <CardDescription>
                    Status: <span className="capitalize font-semibold">{entry.status}</span>
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {/* Progress */}
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-slate-600">Reading Progress</span>
                      <span className="font-semibold text-slate-900">
                        {entry.readingProgress}%
                      </span>
                    </div>
                    <Progress value={entry.readingProgress} className="h-2" />
                  </div>

                  {/* Metadata */}
                  <div className="space-y-2 text-sm text-slate-600">
                    {(entry.currentChapter ?? 0) > 0 && (
                      <p>Chapter: {entry.currentChapter}</p>
                    )}
                    {(entry.currentPosition ?? 0) > 0 && (
                      <p>Position: {Math.floor((entry.currentPosition ?? 0) / 60)}m {(entry.currentPosition ?? 0) % 60}s</p>
                    )}
                    {entry.lastReadAt && (
                      <p>
                        Last read:{" "}
                        {new Date(entry.lastReadAt as any).toLocaleDateString()}
                      </p>
                    )}
                  </div>

                  {/* Notes */}
                  {entry.notes && (
                    <div className="mt-4 p-3 bg-blue-50 rounded text-sm text-slate-700">
                      <p className="font-semibold mb-1">Notes</p>
                      <p className="line-clamp-3">{entry.notes}</p>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="mt-4 flex gap-2">
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLocation(`/book/${entry.bookId}`);
                      }}
                    >
                      Continue Reading
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
