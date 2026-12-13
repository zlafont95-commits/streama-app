import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Mic, Upload, X, Loader2, Sparkles, Type, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";

interface VoiceCreationBubbleProps {
  onCreationComplete?: (creationId: number) => void;
}

export function VoiceCreationBubble({ onCreationComplete }: VoiceCreationBubbleProps) {
  const { isAuthenticated, user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"prompt" | "voice">("prompt");
  const [promptText, setPromptText] = useState("");
  const [generatedPreview, setGeneratedPreview] = useState<{ imageUrl: string; prompt: string } | null>(null);
  const utils = trpc.useUtils();
  const [isRecording, setIsRecording] = useState(false);
  const [visualStyle, setVisualStyle] = useState("cinematic");
  const [recordedAudio, setRecordedAudio] = useState<Blob | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const createFromPrompt = trpc.creations.createFromPrompt.useMutation({
    onSuccess: (creation: any) => { toast.success("Graphic scene created!"); setIsGenerating(false); utils.creations.getMyCreations.invalidate(); if (creation?.imageUrl) setGeneratedPreview({ imageUrl: creation.imageUrl, prompt: promptText }); if (creation?.id) onCreationComplete?.(creation.id); },
    onError: (err: any) => { toast.error(err?.message || "Failed to create scene"); setIsGenerating(false); },
  });
  const handleGenerateFromPrompt = async () => {
    if (!promptText.trim()) return toast.error("Please enter a scene prompt");
    setGeneratedPreview(null); setIsGenerating(true);
    try { await createFromPrompt.mutateAsync({ prompt: promptText.trim(), visualStyle }); } catch { setIsGenerating(false); }
  };
  const createFromVoice = trpc.creations.createFromVoice.useMutation({
    onSuccess: (creation: any) => {
      toast.success("Creation generated successfully!");
      setIsOpen(false);
      setRecordedAudio(null);
      setIsRecording(false);
      setIsGenerating(false);
      if (creation?.id) {
        onCreationComplete?.(creation.id);
      }
    },
    onError: (error: any) => {
      toast.error(`Failed to create: ${error?.message || 'Unknown error'}`);
      setIsGenerating(false);
    },
  });

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        setRecordedAudio(audioBlob);
      };

      mediaRecorder.start();
      setIsRecording(true);
      toast.success("Recording started...");
    } catch (error) {
      toast.error("Failed to access microphone. Please check permissions.");
      console.error("Microphone access error:", error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }

      toast.success("Recording stopped");
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type.startsWith("audio/")) {
        setRecordedAudio(file);
        toast.success("Audio file loaded");
      } else {
        toast.error("Please select an audio file");
      }
    }
  };

  const handleGenerateVisual = async () => {
    if (!recordedAudio || !isAuthenticated || !user) {
      toast.error("Please record audio and sign in");
      return;
    }

    setIsGenerating(true);

    try {
      // Convert blob to base64 for transmission
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Audio = reader.result as string;

        await createFromVoice.mutateAsync({
          audioData: base64Audio,
          visualStyle: visualStyle,
        });
      };
      reader.readAsDataURL(recordedAudio);
    } catch (error) {
      setIsGenerating(false);
      console.error("Error generating visual:", error);
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <>
      {/* Floating Bubble Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-8 w-16 h-16 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-110 z-40"
        title="Create with voice"
        aria-label="Voice creation bubble"
      >
        <Sparkles className="w-6 h-6" />
      </button>

      {/* Dialog Modal */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-600" />
              Create with Voice
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {/* Visual Style Selection */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Visual Style
              </label>
              <Select value={visualStyle} onValueChange={setVisualStyle}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a style" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cinematic">Cinematic</SelectItem>
                  <SelectItem value="illustrated">Illustrated</SelectItem>
                  <SelectItem value="abstract">Abstract</SelectItem>
                  <SelectItem value="impressionistic">Impressionistic</SelectItem>
                  <SelectItem value="photorealistic">Photorealistic</SelectItem>
                  <SelectItem value="anime">Anime</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2">
              <Button type="button" size="sm" variant={mode === "prompt" ? "default" : "outline"} onClick={() => setMode("prompt")} className="flex-1"><Type className="w-3.5 h-3.5 mr-1.5" />Text Prompt</Button>
              <Button type="button" size="sm" variant={mode === "voice" ? "default" : "outline"} onClick={() => setMode("voice")} className="flex-1"><Mic className="w-3.5 h-3.5 mr-1.5" />Voice Mode</Button>
            </div>
            {mode === "prompt" ? (
              <div className="space-y-3">
                <label className="block text-sm font-medium text-slate-700">Describe your graphic scene</label>
                <textarea rows={3} value={promptText} onChange={(e) => setPromptText(e.target.value)} placeholder="Describe a scene to illustrate..." className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900" />
                <Button onClick={handleGenerateFromPrompt} disabled={isGenerating || createFromPrompt.isPending || !promptText.trim()} className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                  <ImageIcon className="w-4 h-4 mr-2" /> {isGenerating || createFromPrompt.isPending ? "Creating Scene..." : "Create Graphic Scene"}
                </Button>
                {generatedPreview && <img src={generatedPreview.imageUrl} alt={generatedPreview.prompt} className="w-full max-h-56 object-cover rounded-lg border" />}
              </div>
            ) : (
            <div className="space-y-4">
            {/* Recording Section */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-700">
                Record or Upload Audio
              </label>

              {!recordedAudio ? (
                <div className="space-y-3">
                  {/* Record Button */}
                  <Button
                    onClick={isRecording ? stopRecording : startRecording}
                    className={`w-full ${
                      isRecording
                        ? "bg-red-600 hover:bg-red-700"
                        : "bg-blue-600 hover:bg-blue-700"
                    }`}
                    disabled={isGenerating}
                  >
                    <Mic className="w-4 h-4 mr-2" />
                    {isRecording ? "Stop Recording" : "Start Recording"}
                  </Button>

                  {/* Upload Button */}
                  <div className="relative">
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="audio-upload"
                      disabled={isGenerating}
                    />
                    <label htmlFor="audio-upload">
                      <Button
                        asChild
                        variant="outline"
                        className="w-full cursor-pointer"
                        disabled={isGenerating}
                      >
                        <span>
                          <Upload className="w-4 h-4 mr-2" />
                          Upload Audio
                        </span>
                      </Button>
                    </label>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Audio Preview */}
                  <div className="bg-slate-100 rounded-lg p-4">
                    <p className="text-sm text-slate-600 mb-2">Audio Ready</p>
                    <audio
                      src={URL.createObjectURL(recordedAudio)}
                      controls
                      className="w-full"
                    />
                  </div>

                  {/* Clear Button */}
                  <Button
                    variant="outline"
                    onClick={() => setRecordedAudio(null)}
                    disabled={isGenerating}
                  >
                    <X className="w-4 h-4 mr-2" />
                    Clear Audio
                  </Button>
                </div>
              )}
            </div>

            {/* Generate Button */}
            {recordedAudio && (
              <Button
                onClick={handleGenerateVisual}
                disabled={isGenerating || createFromVoice.isPending}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                {isGenerating || createFromVoice.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Generate Visual
                  </>
                )}
              </Button>
            )}

            </div>
            )}
            {/* Status Messages */}
            {isRecording && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-sm text-blue-700 flex items-center gap-2">
                  <span className="w-2 h-2 bg-blue-600 rounded-full animate-pulse" />
                  Recording in progress...
                </p>
              </div>
            )}

            {isGenerating && (
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                <p className="text-sm text-purple-700 flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analyzing voice and generating visual...
                </p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
