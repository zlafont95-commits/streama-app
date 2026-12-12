import { useState, useRef } from "react";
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
  const [isRecording, setIsRecording] = useState(false);
  const [visualStyle, setVisualStyle] = useState("cinematic");
  const [recordedAudio, setRecordedAudio] = useState<Blob | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const utils = trpc.useUtils();

  const createFromPrompt = trpc.creations.createFromPrompt.useMutation({
    onSuccess: (creation: any) => {
      toast.success("Graphic scene created!");
      setIsGenerating(false);
      utils.creations.getMyCreations.invalidate();
      if (creation?.imageUrl) {
        setGeneratedPreview({ imageUrl: creation.imageUrl, prompt: promptText });
      }
      if (creation?.id) {
        onCreationComplete?.(creation.id);
      }
    },
    onError: (error: any) => {
      toast.error(`Failed to create scene: ${error?.message || "Unknown error"}`);
      setIsGenerating(false);
    },
  });

  const createFromVoice = trpc.creations.createFromVoice.useMutation({
    onSuccess: (creation: any) => {
      toast.success("Creation generated successfully!");
      setIsOpen(false);
      setRecordedAudio(null);
      setIsRecording(false);
      setIsGenerating(false);
      utils.creations.getMyCreations.invalidate();
      if (creation?.id) {
        onCreationComplete?.(creation.id);
      }
    },
    onError: (error: any) => {
      toast.error(`Failed to create: ${error?.message || "Unknown error"}`);
      setIsGenerating(false);
    },
  });

  const handleGenerateFromPrompt = async () => {
    if (!isAuthenticated || !user) {
      toast.error("Please sign in to create a graphic scene");
      return;
    }
    if (!promptText.trim()) {
      toast.error("Please enter a scene prompt");
      return;
    }
    setGeneratedPreview(null);
    setIsGenerating(true);
    try {
      await createFromPrompt.mutateAsync({
        prompt: promptText.trim(),
        visualStyle,
      });
    } catch {
      setIsGenerating(false);
    }
  };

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

  const streamRef = useRef<MediaStream | null>(null);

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
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Audio = reader.result as string;
        await createFromVoice.mutateAsync({
          audioData: base64Audio,
          visualStyle,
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

  const busy = isGenerating || createFromPrompt.isPending || createFromVoice.isPending;

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-8 w-16 h-16 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-110 z-40"
        title="Storili AI Creator"
        aria-label="Storili AI Creator"
      >
        <Sparkles className="w-6 h-6" />
      </button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-600" />
              Storili AI Graphic Scene Creator
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-5">
            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setMode("prompt")}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition ${
                  mode === "prompt"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Type className="w-4 h-4" />
                Text Prompt
              </button>
              <button
                type="button"
                onClick={() => setMode("voice")}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition ${
                  mode === "voice"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Mic className="w-4 h-4" />
                Voice to Scene
              </button>
            </div>

            {/* Visual Style Selection */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Graphic Style
              </label>
              <Select value={visualStyle} onValueChange={setVisualStyle}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a style" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cinematic">Cinematic</SelectItem>
                  <SelectItem value="illustrated">Graphic Novel / Illustrated</SelectItem>
                  <SelectItem value="anime">Anime</SelectItem>
                  <SelectItem value="photorealistic">Photorealistic</SelectItem>
                  <SelectItem value="impressionistic">Watercolor / Impressionistic</SelectItem>
                  <SelectItem value="abstract">Abstract</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {mode === "prompt" ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Describe your scene
                  </label>
                  <textarea
                    rows={4}
                    value={promptText}
                    onChange={(e) => setPromptText(e.target.value)}
                    placeholder="e.g., A lone traveler standing before an ancient glowing library carved into a misty cliffside at twilight..."
                    disabled={busy}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <Button
                  onClick={handleGenerateFromPrompt}
                  disabled={busy || !promptText.trim()}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  {busy ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating Graphic Scene...
                    </>
                  ) : (
                    <>
                      <ImageIcon className="w-4 h-4 mr-2" />
                      Create Graphic Scene
                    </>
                  )}
                </Button>

bash
NODE_OPTIONS="--max-old-space-size=2048" ./node_modules/.bin/tsc --noEmit --skipLibCheck
git add server/routers/storili.ts client/src/components/VoiceCreationBubble.tsx
git commit -m "feat(storili): add prompt-to-graphic-scene creation in AI creator"
git push origin main
