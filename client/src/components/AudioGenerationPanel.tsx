import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Volume2, Zap, AlertCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface Voice {
  voice_id: string;
  name: string;
  category?: string;
  description?: string;
  preview_url?: string;
}

interface AudioSegment {
  id: string;
  text: string;
  emotionalContext: string;
}

interface AudioGenerationPanelProps {
  bookId: number;
  bookTitle: string;
  segments: AudioSegment[];
  onAudioGenerated?: (audioSegments: any[]) => void;
}

export function AudioGenerationPanel({
  bookId,
  bookTitle,
  segments,
  onAudioGenerated,
}: AudioGenerationPanelProps) {
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);

  // Get available voices
  const { data: voices = [], isLoading: voicesLoading } = trpc.audiobook.getAvailableVoices.useQuery();

  // Get usage stats
  const { data: usageStats } = trpc.audiobook.getUsageStats.useQuery();

  // Generate audio mutation
  const generateAudioMutation = trpc.audiobook.generateAudioWithTTS.useMutation({
    onSuccess: (data) => {
      setIsGenerating(false);
      setProgress(0);
      toast.success(`Generated audio for ${data?.length || 0} segments`);
      onAudioGenerated?.(data || []);
    },
    onError: (error) => {
      setIsGenerating(false);
      setProgress(0);
      toast.error(`Failed to generate audio: ${error.message}`);
    },
  });

  // Set default voice on load
  useEffect(() => {
    if (voices.length > 0 && !selectedVoiceId) {
      // Prefer "Bella" or first voice
      const bella = voices.find((v: Voice) => v.name.toLowerCase().includes("bella"));
      setSelectedVoiceId(bella?.voice_id || voices[0]?.voice_id || "");
    }
  }, [voices, selectedVoiceId]);

  const handleGenerateAudio = async () => {
    if (!selectedVoiceId) {
      toast.error("Please select a voice");
      return;
    }

    if (segments.length === 0) {
      toast.error("No segments to generate audio for");
      return;
    }

    setIsGenerating(true);
    setProgress(0);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setProgress((prev) => Math.min(prev + 10, 90));
    }, 500);

    try {
      await generateAudioMutation.mutateAsync({
        bookId,
        bookTitle,
        segments,
        voiceId: selectedVoiceId,
      });
      clearInterval(progressInterval);
    } catch (error) {
      clearInterval(progressInterval);
    }
  };

  const selectedVoice = voices.find((v: Voice) => v.voice_id === selectedVoiceId);
  const characterCount = segments.reduce((sum, seg) => sum + seg.text.length, 0);
  const remainingCharacters = usageStats
    ? usageStats.characterLimit - usageStats.characterCount
    : null;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Volume2 className="w-5 h-5 text-blue-600" />
          Generate Audio Narration
        </CardTitle>
        <CardDescription>
          Convert your book into expressive audio using ElevenLabs AI voices
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Usage Stats */}
        {usageStats && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-semibold text-blue-900">API Usage</p>
                <p className="text-xs text-blue-700 mt-1">
                  {usageStats.characterCount.toLocaleString()} /{" "}
                  {usageStats.characterLimit.toLocaleString()} characters used
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-blue-900">
                  {remainingCharacters !== null
                    ? remainingCharacters.toLocaleString()
                    : "—"}{" "}
                  remaining
                </p>
              </div>
            </div>
            <div className="mt-3 w-full bg-blue-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all"
                style={{
                  width: `${
                    usageStats.characterLimit > 0
                      ? (usageStats.characterCount / usageStats.characterLimit) * 100
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Character Count Warning */}
        {remainingCharacters !== null && remainingCharacters < characterCount && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-amber-900">Insufficient Credits</p>
              <p className="text-xs text-amber-700 mt-1">
                This book requires {characterCount.toLocaleString()} characters, but you only have{" "}
                {remainingCharacters?.toLocaleString()} remaining. Upgrade your plan to continue.
              </p>
            </div>
          </div>
        )}

        {/* Voice Selection */}
        <div className="space-y-3">
          <label className="block text-sm font-semibold text-slate-900">Select Narrator Voice</label>

          {voicesLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
            </div>
          ) : (
            <Select value={selectedVoiceId} onValueChange={setSelectedVoiceId}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Choose a voice..." />
              </SelectTrigger>
              <SelectContent>
                {voices.map((voice: Voice) => (
                  <SelectItem key={voice.voice_id} value={voice.voice_id}>
                    <div className="flex items-center gap-2">
                      <span>{voice.name}</span>
                      {voice.category && <span className="text-xs text-slate-500">({voice.category})</span>}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {/* Voice Preview */}
          {selectedVoice && selectedVoice.preview_url && (
            <div className="bg-slate-50 rounded-lg p-3">
              <p className="text-xs font-semibold text-slate-700 mb-2">Voice Preview</p>
              <audio
                src={selectedVoice.preview_url}
                controls
                className="w-full h-8"
              />
              {selectedVoice.description && (
                <p className="text-xs text-slate-600 mt-2">{selectedVoice.description}</p>
              )}
            </div>
          )}
        </div>

        {/* Segment Summary */}
        <div className="bg-slate-50 rounded-lg p-4">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-xs font-semibold text-slate-600">Segments</p>
              <p className="text-lg font-bold text-slate-900">{segments.length}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-600">Characters</p>
              <p className="text-lg font-bold text-slate-900">{characterCount.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-600">Est. Duration</p>
              <p className="text-lg font-bold text-slate-900">
                {Math.ceil((characterCount / 150) / 60)}h {Math.ceil((characterCount / 150) % 60)}m
              </p>
            </div>
          </div>
        </div>

        {/* Generation Progress */}
        {isGenerating && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-900">Generating audio...</p>
              <p className="text-sm text-slate-600">{progress}%</p>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-blue-600 to-purple-600 h-2 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Generate Button */}
        <Button
          onClick={handleGenerateAudio}
          disabled={
            isGenerating ||
            voicesLoading ||
            !selectedVoiceId ||
            segments.length === 0 ||
            (remainingCharacters !== null && remainingCharacters < characterCount)
          }
          className="w-full gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
          size="lg"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating Audio...
            </>
          ) : (
            <>
              <Zap className="w-4 h-4" />
              Generate Audio for {segments.length} Segments
            </>
          )}
        </Button>

        {/* Info */}
        <p className="text-xs text-slate-600 text-center">
          Audio generation typically takes a few minutes. You'll receive a notification when complete.
        </p>
      </CardContent>
    </Card>
  );
}
