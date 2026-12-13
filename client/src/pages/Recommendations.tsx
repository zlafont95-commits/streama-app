import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Heart, Share2, BookOpen, Sparkles, ArrowLeft } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { AppHeader } from "@/components/AppHeader";

interface BookRecommendation {
  bookId: number;
  title: string;
  author: string;
  genre: string;
  description: string;
  matchScore: number;
  recommendationReason: string;
  similarTo?: string[];
}

export default function Recommendations() {
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  const [savedBooks, setSavedBooks] = useState<number[]>([]);

  // Get personalized recommendations
  const { data: recommendations = [], isLoading } = trpc.recommendations.getPersonalizedRecommendations.useQuery(
    { limit: 12 },
    { enabled: isAuthenticated }
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-600 mb-4">Please sign in to see personalized recommendations</p>
          <Button onClick={() => setLocation("/")}>Go Home</Button>
        </div>
      </div>
    );
  }

  const toggleSaveBook = (bookId: number) => {
    if (savedBooks.includes(bookId)) {
      setSavedBooks(savedBooks.filter((id) => id !== bookId));
      toast.success("Removed from library");
    } else {
      setSavedBooks([...savedBooks, bookId]);
      toast.success("Added to library");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <AppHeader />
      <div className="border-b border-slate-200/70 bg-white/70">
        <div className="container py-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-700">A reading list that learns</p>
          <h1 className="mt-2 flex items-center gap-2 text-4xl font-serif font-bold tracking-tight text-slate-950"><Sparkles className="h-7 w-7 text-violet-600" />Personalized For You</h1>
          <p className="mt-2 text-slate-600">
            Recommendations based on your reading history and creative preferences
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="container py-12">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : !recommendations || recommendations.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-slate-900 mb-2">No recommendations yet</h2>
            <p className="text-slate-600">Start reading books to get personalized recommendations</p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Recommendations Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendations && recommendations.map((book: BookRecommendation) => (
                <Card key={book.bookId} className="overflow-hidden hover:shadow-lg transition-shadow flex flex-col">
                  {/* Cover Placeholder */}
                  <div className="w-full h-48 bg-gradient-to-br from-blue-400 to-purple-600 flex items-center justify-center">
                    <BookOpen className="w-16 h-16 text-white opacity-50" />
                  </div>

                  {/* Content */}
                  <CardContent className="pt-4 flex-1 flex flex-col">
                    {/* Match Score */}
                    <div className="mb-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-slate-600">Match Score</span>
                        <span className="text-sm font-bold text-purple-600">{book.matchScore}%</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-blue-600 to-purple-600 h-2 rounded-full"
                          style={{ width: `${book.matchScore}%` }}
                        />
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="font-bold text-slate-900 mb-1 line-clamp-2">{book.title}</h3>

                    {/* Author & Genre */}
                    <p className="text-sm text-slate-600 mb-2">
                      {book.author} • <span className="text-blue-600">{book.genre}</span>
                    </p>

                    {/* Description */}
                    <p className="text-sm text-slate-600 mb-3 line-clamp-3 flex-1">{book.description}</p>

                    {/* Recommendation Reason */}
                    <div className="bg-blue-50 rounded p-2 mb-3">
                      <p className="text-xs text-blue-700">{book.recommendationReason}</p>
                    </div>

                    {/* Similar To */}
                    {book.similarTo && book.similarTo.length > 0 && (
                      <div className="mb-3">
                        <p className="text-xs font-semibold text-slate-600 mb-1">Similar to:</p>
                        <div className="flex flex-wrap gap-1">
                          {book.similarTo.slice(0, 2).map((title, idx) => (
                            <span key={idx} className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded">
                              {title}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-2 mt-auto">
                      <Button
                        size="sm"
                        variant={savedBooks.includes(book.bookId) ? "default" : "outline"}
                        onClick={() => toggleSaveBook(book.bookId)}
                        className="flex-1 gap-2"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            savedBooks.includes(book.bookId) ? "fill-current" : ""
                          }`}
                        />
                        {savedBooks.includes(book.bookId) ? "Saved" : "Save"}
                      </Button>
                      <Button size="sm" variant="outline" className="gap-2">
                        <Share2 className="w-4 h-4" />
                        Share
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Saved Books Summary */}
            {savedBooks.length > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
                <p className="text-blue-900 font-semibold mb-3">
                  You've saved {savedBooks.length} book{savedBooks.length !== 1 ? "s" : ""} to your library
                </p>
                <Button onClick={() => setLocation("/library")} className="gap-2">
                  <BookOpen className="w-4 h-4" />
                  View My Library
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
