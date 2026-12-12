import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Search, Calendar, MapPin, User, BookOpen } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { AppHeader } from "@/components/AppHeader";

export default function HistorySearch() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedContentType, setSelectedContentType] = useState<string>("all");
  const [selectedPeriod, setSelectedPeriod] = useState<string>("all");

  // Search historical content query
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const searchHistorical = trpc.storiliHistory.searchHistorical.useQuery(
    {
      query: searchQuery,
      contentType: selectedContentType !== "all" ? selectedContentType : undefined,
      period: selectedPeriod !== "all" ? selectedPeriod : undefined,
      limit: 20,
    },
    {
      enabled: false,
    }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearching(true);
      // Trigger the query
      searchHistorical.refetch().then((result) => {
        if (result.data) {
          setSearchResults(result.data);
          toast.success(`Found ${result.data.length} historical items`);
        } else {
          toast.info("No results found. Try a different search.");
        }
        setIsSearching(false);
      });
    }
  };

  const contentTypes = [
    { value: "all", label: "All Types" },
    { value: "article", label: "Articles" },
    { value: "biography", label: "Biographies" },
    { value: "timeline", label: "Timelines" },
    { value: "document", label: "Documents" },
    { value: "speech", label: "Speeches" },
    { value: "historical_fiction", label: "Historical Fiction" },
  ];

  const periods = [
    { value: "all", label: "All Periods" },
    { value: "Ancient Times", label: "Ancient Times" },
    { value: "Medieval Period", label: "Medieval Period" },
    { value: "Renaissance", label: "Renaissance" },
    { value: "Industrial Revolution", label: "Industrial Revolution" },
    { value: "Victorian Era", label: "Victorian Era" },
    { value: "World War Era", label: "World War Era" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <AppHeader />
      <div className="container py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-slate-900 mb-4">
            Discover History
          </h1>
          <p className="text-xl text-slate-600">
            Search and explore historical content with AI-powered narration and immersive visuals
          </p>
        </div>

        {/* Search Section */}
        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle>Search Historical Content</CardTitle>
            <CardDescription>
              Find articles, biographies, timelines, documents, and more from history
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="space-y-6">
              {/* Search Input */}
              <div className="flex gap-2">
                <Input
                  placeholder="Search for historical events, figures, periods..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1"
                />
                <Button
                  type="submit"
                  disabled={isSearching}
                  className="gap-2"
                >
                  {isSearching ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Searching...
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4" />
                      Search
                    </>
                  )}
                </Button>
              </div>

              {/* Filters */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Content Type
                  </label>
                  <select
                    value={selectedContentType}
                    onChange={(e) => setSelectedContentType(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {contentTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Historical Period
                  </label>
                  <select
                    value={selectedPeriod}
                    onChange={(e) => setSelectedPeriod(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {periods.map((period) => (
                      <option key={period.value} value={period.value}>
                        {period.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Results Section */}
        {searchResults && searchResults.length > 0 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">
              Results ({searchResults.length})
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {searchResults.map((item: any) => (
                <Card
                  key={item.id}
                  className="hover:shadow-lg transition-shadow cursor-pointer overflow-hidden"
                  onClick={() => setLocation(`/history/${item.id}`)}
                >
                  {item.coverImageUrl && (
                    <div className="h-48 bg-slate-200 overflow-hidden">
                      <img
                        src={item.coverImageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover hover:scale-105 transition-transform"
                      />
                    </div>
                  )}

                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <CardTitle className="line-clamp-2">{item.title}</CardTitle>
                        {item.author && (
                          <p className="text-sm text-slate-600 mt-1">{item.author}</p>
                        )}
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-3">
                    <p className="text-sm text-slate-600 line-clamp-2">
                      {item.description}
                    </p>

                    {/* Metadata */}
                    <div className="space-y-2 pt-2 border-t border-slate-200">
                      {item.period && (
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Calendar className="w-4 h-4" />
                          <span>{item.period}</span>
                        </div>
                      )}

                      {item.location && (
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <MapPin className="w-4 h-4" />
                          <span>{item.location}</span>
                        </div>
                      )}

                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <BookOpen className="w-4 h-4" />
                        <span className="capitalize">
                          {item.contentType.replace("_", " ")}
                        </span>
                      </div>
                    </div>

                    {/* CTA Button */}
                    <Button
                      className="w-full mt-4"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLocation(`/history/${item.id}`);
                      }}
                    >
                      Read with AI Narration
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {!isSearching && searchResults.length === 0 && searchQuery && (
          <Card className="text-center py-12">
            <CardContent>
              <BookOpen className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                No results found
              </h3>
              <p className="text-slate-600">
                Try adjusting your search query or filters to find historical content
              </p>
            </CardContent>
          </Card>
        )}

        {/* Featured Periods */}
        {!searchQuery && searchResults.length === 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">
              Explore Historical Periods
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {periods
                .filter((p) => p.value !== "all")
                .map((period) => (
                  <Card
                    key={period.value}
                    className="hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => {
                      setSelectedPeriod(period.value);
                      setSearchQuery(period.label);
                    }}
                  >
                    <CardContent className="pt-6">
                      <h3 className="font-semibold text-slate-900 mb-2">
                        {period.label}
                      </h3>
                      <p className="text-sm text-slate-600">
                        Discover stories and events from {period.label.toLowerCase()}
                      </p>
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
