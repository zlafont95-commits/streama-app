import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, ArrowLeft, BookOpen, Headphones, Sparkles, Bookmark, Download } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { EnhancedAudioPlayer } from "@/components/EnhancedAudioPlayer";
import { AudioGenerationPanel } from "@/components/AudioGenerationPanel";
import { RealtimeVisualPlayer } from "@/components/RealtimeVisualPlayer";
import { toast } from "sonner";
import type { Scene } from "@/components/ImmersiveVisualPlayer";
import { saveOfflineBook, getOfflineBook, removeOfflineBook } from "@/lib/offlineLibrary";
import { AppHeader } from "@/components/AppHeader";
import {
  IT_OPENING_MOTION_VIDEO_URL,
  STORY_MOTION_CLIPS,
  STORY_MOTION_VIDEO_URL,
} from "@/lib/storyMedia";

export default function BookDetail() {
  const [, setLocation] = useLocation();
  const [bookId, setBookId] = useState<number | null>(null);
  const [visualScenes, setVisualScenes] = useState<Scene[]>([]);
  const [isGeneratingVisuals, setIsGeneratingVisuals] = useState(false);
  const [audioSegments, setAudioSegments] = useState<any[]>([]);
  const [realtimeVisuals, setRealtimeVisuals] = useState<any[]>([]);
  const [isGeneratingRealtimeVisuals, setIsGeneratingRealtimeVisuals] = useState(false);
  const [isOfflineSaved, setIsOfflineSaved] = useState(false);
  const [bookmarkNote, setBookmarkNote] = useState("");
  const { isAuthenticated } = useAuth();

  // Get book ID from URL
  useEffect(() => {
    const match = window.location.pathname.match(/\/book\/(\d+)/);
    if (match) {
      setBookId(parseInt(match[1]));
    }
  }, []);

  useEffect(() => {
    if (bookId) setIsOfflineSaved(Boolean(getOfflineBook(bookId)));
  }, [bookId]);

  // Get book details
  const { data: book, isLoading: bookLoading } = trpc.literature.getBook.useQuery(
    { bookId: bookId ?? 0 },
    { enabled: !!bookId }
  );

  // Get audio files
  const { data: audioFiles = [], isLoading: audioLoading } = trpc.storiliAudio.getAudioFiles.useQuery(
    { bookId: bookId ?? 0 },
    { enabled: !!bookId }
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

  const createBookmark = trpc.bookmarks.create.useMutation({
    onSuccess: () => {
      setBookmarkNote("");
      toast.success("Bookmark saved");
    },
    onError: (error) => toast.error(error.message),
  });

  // Start audio session
  const startSession = trpc.storiliAudio.startSession.useMutation({
    onSuccess: () => {
      toast.success("Audio session started!");
    },
    onError: (error) => {
      toast.error(`Failed to start session: ${error.message}`);
    },
  });

  // Generate realtime visuals mutation
  const generateRealtimeVisuals = trpc.visuals.generateRealtimeVisuals.useMutation({
    onSuccess: (visuals) => {
      setIsGeneratingRealtimeVisuals(false);
      if (visuals) {
        setRealtimeVisuals(visuals);
        toast.success("Real-time visuals ready!");
      }
    },
    onError: (error) => {
      setIsGeneratingRealtimeVisuals(false);
      toast.error(`Failed to generate visuals: ${error.message}`);
    },
  });

  // Generate visual scenes mutation
  const generateScenes = trpc.visuals.generateScenes.useMutation({
    onSuccess: (scenes) => {
      toast.success("Visual scenes generated!");
    },
    onError: (error) => {
      toast.error(`Failed to generate scenes: ${error.message}`);
    },
  });

  // Generate visuals mutation
  const generateVisuals = trpc.visuals.generateVisuals.useMutation({
    onSuccess: (visuals) => {
      setVisualScenes(
        visuals.map((v) => ({
          id: v.id,
          imageUrl: v.imageUrl,
          prompt: v.prompt,
          timestamp: v.timestamp,
          duration: v.duration,
        }))
      );
      setIsGeneratingVisuals(false);
      toast.success("Visual storytelling ready!");
    },
    onError: (error) => {
      setIsGeneratingVisuals(false);
      toast.error(`Failed to generate visuals: ${error.message}`);
    },
  });

  // Generate visual scenes when user requests
  const handleGenerateVisuals = async () => {
    if (!book || !isAuthenticated) return;

    setIsGeneratingVisuals(true);
    try {
      const scenes = await generateScenes.mutateAsync({
        bookId: book.id,
        text: book.content || book.description || "",
        chapterNumber: 1,
      });

      if (scenes && scenes.length > 0) {
        await generateVisuals.mutateAsync({
          bookId: book.id,
          prompts: scenes.map((s) => ({
            prompt: s.prompt,
            timestamp: s.timestamp,
            duration: s.duration,
          })),
        });
      }
    } catch (error) {
      setIsGeneratingVisuals(false);
      console.error("Error generating visuals:", error);
    }
  };

  const handleGenerateRealtimeVisuals = async () => {
    if (!book || !isAuthenticated || !audioFiles[0]) return;

    setIsGeneratingRealtimeVisuals(true);
    const durationSeconds = audioFiles[0].durationSeconds || 60;
    const segments = (audioSegments.length > 0 ? audioSegments : [{
      id: "book-opening",
      text: book.content || book.description || book.title,
      startTime: 0,
      endTime: durationSeconds,
      emotionalContext: "wonder",
    }]).map((segment, index) => ({
      id: String(segment.id || `segment-${index}`),
      text: String(segment.text || book.title),
      startTime: Number(segment.startTime) || 0,
      endTime: Number(segment.endTime) || durationSeconds,
      emotionalContext: String(segment.emotionalContext || "neutral"),
    }));

    await generateRealtimeVisuals.mutateAsync({
      bookId: book.id,
      bookTitle: book.title,
      bookAuthor: book.author || undefined,
      audioSegments: segments,
      visualStyle: "cinematic",
      colorPalette: ["midnight blue", "cobalt", "violet", "soft silver"],
      intensity: 0.7,
    });
  };

  const isItBook = Boolean(book && /^(it)$/i.test(book.title.trim()) && /stephen\s+king/i.test(book.author || ""));
  const storyMotionClips = realtimeVisuals.length > 0
    ? realtimeVisuals.map((frame, index) => ({
        id: `story-motion-${frame.id || index}`,
        url: isItBook && index === 0 ? IT_OPENING_MOTION_VIDEO_URL : STORY_MOTION_VIDEO_URL,
        startTime: Number(frame.timestamp || 0) / 1000,
        duration: Math.max(1, Number(frame.duration || 3000) / 1000),
        sourceOffset: (index * 1.3) % 5,
      }))
    : isItBook
      ? [{ ...STORY_MOTION_CLIPS[0], url: IT_OPENING_MOTION_VIDEO_URL }, ...STORY_MOTION_CLIPS.slice(1)]
      : STORY_MOTION_CLIPS;

  if (bookLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
        <div className="container mx-auto px-4 py-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/")}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="text-center py-20">
            <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-slate-900">Book not found</h2>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <AppHeader />

      {/* Content */}
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Sidebar */}
          <div className="md:col-span-1">
            {book.coverImageUrl && (
              <div className="w-full bg-slate-200 rounded-lg overflow-hidden mb-6 shadow-lg">
                <img
                  src={book.coverImageUrl}
                  alt={book.title}
                  className="w-full h-auto object-cover"
                />
              </div>
            )}

            <div className="space-y-4">
              {isAuthenticated ? (
                <Button
                  className="w-full"
                  size="lg"
                  onClick={() => addToLibrary.mutate({ bookId: book.id })}
                  disabled={addToLibrary.isPending}
                >
                  {addToLibrary.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <BookOpen className="w-4 h-4 mr-2" />
                  )}
                  Add to Library
                </Button>
              ) : (
                <Button
                  className="w-full"
                  size="lg"
                  onClick={() => {
                    toast.error("Please sign in to add books to your library");
                  }}
                >
                  Sign In to Save
                </Button>
              )}

              {audioFiles.length > 0 && (
                <Button
                  variant="outline"
                  className="w-full"
                  size="lg"
                  onClick={() => {
                    if (audioFiles[0]) {
                      startSession.mutate({ audioFileId: audioFiles[0].id });
                    }
                  }}
                  disabled={startSession.isPending}
                >
                  <Headphones className="w-4 h-4 mr-2" />
                  {startSession.isPending ? "Starting..." : "Listen Now"}
                </Button>
              )}

              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  if (isOfflineSaved) {
                    removeOfflineBook(book.id);
                    setIsOfflineSaved(false);
                    toast.success("Removed from offline reading");
                  } else {
                    saveOfflineBook({
                      bookId: book.id,
                      title: book.title,
                      author: book.author,
                      content: book.content || book.description || "",
                    });
                    setIsOfflineSaved(true);
                    toast.success("Saved for offline reading on this device");
                  }
                }}
              >
                <Download className="mr-2 h-4 w-4" />
                {isOfflineSaved ? "Remove offline copy" : "Save for offline reading"}
              </Button>

              {isAuthenticated && (
                <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3">
                  <textarea
                    value={bookmarkNote}
                    onChange={(event) => setBookmarkNote(event.target.value)}
                    placeholder="Add a note to this bookmark..."
                    className="min-h-20 w-full resize-y rounded-md border border-slate-200 p-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => createBookmark.mutate({
                      bookId: book.id,
                      positionSeconds: 0,
                      label: book.title,
                      note: bookmarkNote || undefined,
                    })}
                    disabled={createBookmark.isPending}
                  >
                    <Bookmark className="mr-2 h-4 w-4" />Save bookmark and note
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Main Content */}
          <div className="md:col-span-2">
            <h1 className="text-4xl font-bold text-slate-900 mb-2">{book.title}</h1>
            <p className="text-xl text-slate-600 mb-6">{book.author || "Unknown Author"}</p>

            {/* Metadata */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {book.publicationYear && (
                <Card>
                  <CardContent className="pt-6">
                    <p className="text-sm text-slate-600">Published</p>
                    <p className="text-lg font-semibold text-slate-900">{book.publicationYear}</p>
                  </CardContent>
                </Card>
              )}
              {book.language && (
                <Card>
                  <CardContent className="pt-6">
                    <p className="text-sm text-slate-600">Language</p>
                    <p className="text-lg font-semibold text-slate-900 uppercase">{book.language}</p>
                  </CardContent>
                </Card>
              )}
              {book.wordCount && (
                <Card>
                  <CardContent className="pt-6">
                    <p className="text-sm text-slate-600">Word Count</p>
                    <p className="text-lg font-semibold text-slate-900">
                      {(book.wordCount / 1000).toFixed(1)}K
                    </p>
                  </CardContent>
                </Card>
              )}
              {book.source && (
                <Card>
                  <CardContent className="pt-6">
                    <p className="text-sm text-slate-600">Source</p>
                    <p className="text-lg font-semibold text-slate-900 capitalize">{book.source}</p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Tabs */}
            <Tabs defaultValue="description" className="w-full">
              <TabsList>
                <TabsTrigger value="description">Description</TabsTrigger>
                {realtimeVisuals.length > 0 && <TabsTrigger value="visual">Visual</TabsTrigger>}
                {audioFiles.length > 0 && <TabsTrigger value="audio">Audio</TabsTrigger>}
              </TabsList>

              <TabsContent value="description" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>About This Book</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-700 whitespace-pre-wrap">
                      {book.description || "No description available."}
                    </p>
                  </CardContent>
                </Card>
              </TabsContent>

              {audioFiles.length > 0 && realtimeVisuals.length > 0 && (
                <TabsContent value="visual" className="mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5" />
                        Real-Time Visual Experience
                      </CardTitle>
                      <CardDescription>
                        Visual frames evolve with narration; background motion uses shared static clips, not per-book video generation.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {audioFiles[0] && (
                        <RealtimeVisualPlayer
                          audioUrl={audioFiles[0].audioUrl}
                          frames={realtimeVisuals}
                          title={book.title}
                          author={book.author || undefined}
                          isGenerating={isGeneratingRealtimeVisuals}
                          motionVideoUrl={STORY_MOTION_VIDEO_URL}
                          motionClips={storyMotionClips}
                        />
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              )}

              {audioFiles.length > 0 && (
                <TabsContent value="audio" className="mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Headphones className="w-5 h-5" />
                        Audio Narration
                      </CardTitle>
                      <CardDescription>
                        Experience this book through AI-powered storytelling
                        {visualScenes.length > 0 && (
                          <span className="block mt-2 text-blue-600 font-semibold flex items-center gap-1">
                            <Sparkles className="w-4 h-4" />
                            with animated visual scenes
                          </span>
                        )}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {/* Audio Generation Section */}
                      {audioSegments.length === 0 && isAuthenticated && (
                        <div className="bg-slate-50 rounded-lg p-6 mb-6">
                          <h3 className="text-lg font-bold text-slate-900 mb-4">Generate Audio Narration</h3>
                          <AudioGenerationPanel
                            bookId={book.id}
                            bookTitle={book.title}
                            segments={[
                              {
                                id: "intro",
                                text: book.description || "Book introduction",
                                emotionalContext: "neutral",
                              },
                            ]}
                            onAudioGenerated={(segments) => {
                              setAudioSegments(segments);
                              toast.success("Audio narration generated!");
                            }}
                          />
                        </div>
                      )}

                      {audioFiles.map((audio) => (
                        <div key={audio.id}>
                          <EnhancedAudioPlayer
                            audioUrl={audio.audioUrl}
                            title={audio.chapterTitle || book.title}
                            author={book.author || undefined}
                            durationSeconds={audio.durationSeconds || 0}
                            scenes={visualScenes}
                            motionVideoUrl={STORY_MOTION_VIDEO_URL}
                            motionClips={storyMotionClips}
                            isGeneratingVisuals={isGeneratingVisuals}
                            onProgress={(position) => {
                              // Update progress in background
                            }}
                          />

                          {visualScenes.length === 0 && isAuthenticated && (
                            <Button
                              onClick={handleGenerateVisuals}
                              className="mt-4 w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                              disabled={isGeneratingVisuals || generateScenes.isPending}
                            >
                              {isGeneratingVisuals ? (
                                <>
                                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                  Generating Visual Scenes...
                                </>
                              ) : (
                                <>
                                  <Sparkles className="w-4 h-4 mr-2" />
                                  Enable Visual Storytelling
                                </>
                              )}
                            </Button>
                          )}

                          {realtimeVisuals.length === 0 && isAuthenticated && (
                            <Button
                              onClick={handleGenerateRealtimeVisuals}
                              variant="outline"
                              className="mt-3 w-full border-violet-200 bg-violet-50 text-violet-800 hover:bg-violet-100"
                              disabled={isGeneratingRealtimeVisuals || generateRealtimeVisuals.isPending}
                            >
                              {isGeneratingRealtimeVisuals ? (
                                <>
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  Creating Motion Scenes...
                                </>
                              ) : (
                                <>
                                  <Sparkles className="mr-2 h-4 w-4" />
                                  Create Motion Scenes
                                </>
                              )}
                            </Button>
                          )}

                          {audio.durationSeconds && (
                            <p className="text-sm text-slate-600 mt-2">
                              Duration: {Math.floor(audio.durationSeconds / 60)}m{" "}
                              {audio.durationSeconds % 60}s
                            </p>
                          )}
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </TabsContent>
              )}
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}
