import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Loader2, BookOpen, ArrowLeft } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";
import { AppHeader } from "@/components/AppHeader";

export default function SearchResults() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const { isAuthenticated } = useAuth();

  // Get query from URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    if (q) {
      setSearchQuery(q);
    }
  }, []);

  // Search books
  const { data: searchResults = [], isLoading } = trpc.literature.search.useQuery(
    { query: searchQuery, limit: 20 },
    { enabled: !!searchQuery }
  );

  // Add to library mutation
  const addToLibrary = trpc.library.addBook.useMutation({
    onSuccess: () => {
      toast.success("Book added to your library!");
    },
    onError: (error) => {
      toast.error(`Failed to add book: ${error.message}`);
    },
  });

  const resolveBook = trpc.literature.resolveBook.useMutation({
    onError: (error) => toast.error(`Could not open this book: ${error.message}`),
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleOpenBook = async (book: (typeof searchResults)[number]) => {
    const resolved = await resolveBook.mutateAsync({
      source: book.source,
      sourceId: book.sourceId,
      title: book.title,
      author: book.author,
      description: book.description ?? null,
      coverImageUrl: book.coverImageUrl ?? null,
      publicationYear: book.publicationYear ?? null,
      sourceUrl: book.sourceUrl,
    });
    if (resolved?.id) setLocation(`/book/${resolved.id}`);
  };

  const handleAddToLibrary = async (book: (typeof searchResults)[number]) => {
    if (!isAuthenticated) {
      toast.error("Please sign in to add books to your library");
      return;
    }
    const resolved = await resolveBook.mutateAsync({
      source: book.source,
      sourceId: book.sourceId,
      title: book.title,
      author: book.author,
      description: book.description ?? null,
      coverImageUrl: book.coverImageUrl ?? null,
      publicationYear: book.publicationYear ?? null,
      sourceUrl: book.sourceUrl,
    });
    if (resolved?.id) addToLibrary.mutate({ bookId: resolved.id });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <AppHeader />
      <div className="border-b border-slate-200/70 bg-white/70">
        <div className="container py-6">
          <form onSubmit={handleSearch} className="mx-auto flex max-w-4xl gap-2">
            <Input
              type="text"
              placeholder="Search for books, authors, or genres..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="text-lg py-6 px-4"
            />
            <Button type="submit" size="lg" className="px-8" disabled={isSearching}>
              Search
            </Button>
          </form>
        </div>
      </div>

      {/* Results */}
      <div className="container py-12">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            <span className="ml-3 text-slate-600">Searching for literature...</span>
          </div>
        ) : searchResults.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-2xl font-semibold text-slate-900 mb-2">No books found</h3>
            <p className="text-slate-600">
              Try searching with different keywords or browse popular titles.
            </p>
          </div>
        ) : (
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-2">
              Search Results for "{searchQuery}"
            </h2>
            <p className="text-slate-600 mb-8">
              Found {searchResults.length} results
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {searchResults.map((book) => (
                <Card
                  key={`${book.source}-${book.sourceId}`}
                  className="overflow-hidden hover:shadow-lg transition-shadow"
                >
                  {book.coverImageUrl && (
                    <div className="w-full h-48 bg-slate-200 overflow-hidden">
                      <img
                        src={book.coverImageUrl}
                        alt={book.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle className="line-clamp-2">{book.title}</CardTitle>
                    <CardDescription>{book.author}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {book.description && (
                      <p className="text-sm text-slate-600 mb-4 line-clamp-3">
                        {book.description}
                      </p>
                    )}
                    {book.publicationYear && (
                      <p className="text-xs text-slate-500 mb-4">
                        Published: {book.publicationYear}
                      </p>
                    )}
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => void handleOpenBook(book)}
                      >
                        View Details
                      </Button>
                      {isAuthenticated && (
                        <Button
                          size="sm"
                          className="flex-1"
                          onClick={() => void handleAddToLibrary(book)}
                          disabled={addToLibrary.isPending || resolveBook.isPending}
                        >
                          {addToLibrary.isPending || resolveBook.isPending ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            "Add to Library"
                          )}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
