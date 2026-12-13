import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Trash2, Sparkles, ArrowLeft } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { AppHeader } from "@/components/AppHeader";

export default function CreationsHistory() {
  const [, setLocation] = useLocation();
  const { isAuthenticated, user } = useAuth();
  const [selectedCreation, setSelectedCreation] = useState<number | null>(null);

  // Get user's creations
  const { data: creations = [], isLoading, refetch } = trpc.creations.getMyCreations.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  // Delete creation mutation
  const deleteCreation = trpc.creations.deleteCreation.useMutation({
    onSuccess: () => {
      toast.success("Creation deleted");
      setSelectedCreation(null);
      refetch();
    },
    onError: (error) => {
      toast.error(`Failed to delete: ${error.message}`);
    },
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-600 mb-4">Please sign in to view your creations</p>
          <Button onClick={() => setLocation("/")}>Go Home</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <AppHeader />
      <div className="border-b border-slate-200/70 bg-white/70">
        <div className="container py-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-700">Your visual archive</p>
          <h1 className="mt-2 text-4xl font-serif font-bold tracking-tight text-slate-950">My Creations</h1>
          <p className="mt-2 text-slate-600">
            {creations.length} {creations.length === 1 ? "creation" : "creations"}
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="container py-12">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : creations.length === 0 ? (
          <div className="text-center py-20">
            <Sparkles className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-slate-900 mb-2">No creations yet</h2>
            <p className="text-slate-600 mb-6">
              Use the voice creation bubble to generate your first visual!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {creations.map((creation: any) => (
              <Card
                key={creation.id}
                className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setSelectedCreation(creation.id)}
              >
                {/* Image */}
                {creation.imageUrl && (
                  <div className="w-full h-48 bg-slate-200 overflow-hidden">
                    <img
                      src={creation.imageUrl}
                      alt={creation.title || "Creation"}
                      className="w-full h-full object-cover hover:scale-105 transition-transform"
                    />
                  </div>
                )}

                {/* Content */}
                <CardContent className="pt-4">
                  {/* Emotion Badge */}
                  {creation.emotionalTone && (
                    <div className="inline-block bg-purple-100 text-purple-700 text-xs font-semibold px-3 py-1 rounded-full mb-3">
                      {creation.emotionalTone}
                    </div>
                  )}

                  {/* Title */}
                  {creation.title && (
                    <h3 className="font-semibold text-slate-900 mb-2 line-clamp-2">
                      {creation.title}
                    </h3>
                  )}

                  {/* Transcription */}
                  {creation.voiceTranscription && (
                    <p className="text-sm text-slate-600 line-clamp-2 mb-3">
                      {creation.voiceTranscription}
                    </p>
                  )}

                  {/* Style Badge */}
                  {creation.visualStyle && (
                    <div className="inline-block bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded mb-3 mr-2">
                      {creation.visualStyle}
                    </div>
                  )}

                  {/* Date */}
                  <p className="text-xs text-slate-500">
                    {new Date(creation.createdAt).toLocaleDateString()}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedCreation && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedCreation(null)}
        >
          <Card
            className="max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {creations
              .filter((c: any) => c.id === selectedCreation)
              .map((creation: any) => (
                <div key={creation.id}>
                  {/* Image */}
                  {creation.imageUrl && (
                    <div className="w-full h-96 bg-slate-200 overflow-hidden">
                      <img
                        src={creation.imageUrl}
                        alt={creation.title || "Creation"}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {/* Content */}
                  <CardContent className="pt-6 space-y-4">
                    {/* Emotion */}
                    {creation.emotionalTone && (
                      <div>
                        <p className="text-sm font-semibold text-slate-700 mb-1">Emotion</p>
                        <div className="inline-block bg-purple-100 text-purple-700 px-3 py-1 rounded-full">
                          {creation.emotionalTone}
                        </div>
                      </div>
                    )}

                    {/* Style */}
                    {creation.visualStyle && (
                      <div>
                        <p className="text-sm font-semibold text-slate-700 mb-1">Visual Style</p>
                        <div className="inline-block bg-blue-100 text-blue-700 px-3 py-1 rounded-full capitalize">
                          {creation.visualStyle}
                        </div>
                      </div>
                    )}

                    {/* Transcription */}
                    {creation.voiceTranscription && (
                      <div>
                        <p className="text-sm font-semibold text-slate-700 mb-2">What You Said</p>
                        <p className="text-slate-600 bg-slate-50 p-3 rounded">
                          {creation.voiceTranscription}
                        </p>
                      </div>
                    )}

                    {/* Visual Prompt */}
                    {creation.visualPrompt && (
                      <div>
                        <p className="text-sm font-semibold text-slate-700 mb-2">Visual Prompt</p>
                        <p className="text-slate-600 bg-slate-50 p-3 rounded text-sm">
                          {creation.visualPrompt}
                        </p>
                      </div>
                    )}

                    {/* Confidence */}
                    {creation.confidenceScore !== undefined && (
                      <div>
                        <p className="text-sm font-semibold text-slate-700 mb-2">
                          Emotion Confidence
                        </p>
                        <div className="w-full bg-slate-200 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-blue-600 to-purple-600 h-2 rounded-full"
                            style={{ width: `${creation.confidenceScore}%` }}
                          />
                        </div>
                        <p className="text-xs text-slate-500 mt-1">{creation.confidenceScore}%</p>
                      </div>
                    )}

                    {/* Date */}
                    <p className="text-xs text-slate-500 pt-4 border-t">
                      Created {new Date(creation.createdAt).toLocaleString()}
                    </p>

                    {/* Actions */}
                    <div className="flex gap-2 pt-4">
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => setSelectedCreation(null)}
                      >
                        Close
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={() => {
                          deleteCreation.mutate({ creationId: creation.id });
                        }}
                        disabled={deleteCreation.isPending}
                      >
                        {deleteCreation.isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        ) : (
                          <Trash2 className="w-4 h-4 mr-2" />
                        )}
                        Delete
                      </Button>
                    </div>
                  </CardContent>
                </div>
              ))}
          </Card>
        </div>
      )}
    </div>
  );
}
