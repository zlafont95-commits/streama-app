import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Play, Pause, Volume2, VolumeX, Maximize2, Minimize2, SkipBack, SkipForward } from "lucide-react";

interface AudioSegment {
  id: string;
  text: string;
  startTime: number;
  endTime: number;
  emotionalContext: string;
}

interface VisualSegment {
  segmentId: string;
  visualPrompt: string;
  emotionalTone: string;
  visualStyle: string;
  imageUrl?: string;
}

interface SyncedAudioVisualPlayerProps {
  audioUrl: string;
  audioSegments: AudioSegment[];
  visualSegments: VisualSegment[];
  bookTitle: string;
  onSegmentChange?: (segmentId: string) => void;
}

export function SyncedAudioVisualPlayer({
  audioUrl,
  audioSegments,
  visualSegments,
  bookTitle,
  onSegmentChange,
}: SyncedAudioVisualPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(100);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Find current segment based on playback time
  useEffect(() => {
    const segmentIndex = audioSegments.findIndex(
      (seg) => currentTime >= seg.startTime && currentTime < seg.endTime
    );

    if (segmentIndex !== -1 && segmentIndex !== currentSegmentIndex) {
      setCurrentSegmentIndex(segmentIndex);
      onSegmentChange?.(audioSegments[segmentIndex].id);
    }
  }, [currentTime, audioSegments, currentSegmentIndex, onSegmentChange]);

  const handlePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleSeek = (value: number[]) => {
    const newTime = value[0];
    setCurrentTime(newTime);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
  };

  const handleVolumeChange = (value: number[]) => {
    const newVolume = value[0];
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume / 100;
    }
  };

  const handleMute = () => {
    if (audioRef.current) {
      if (isMuted) {
        audioRef.current.volume = volume / 100;
      } else {
        audioRef.current.volume = 0;
      }
      setIsMuted(!isMuted);
    }
  };

  const handleSkip = (direction: "forward" | "backward") => {
    const skipAmount = 15; // 15 seconds
    const newTime = direction === "forward" ? currentTime + skipAmount : currentTime - skipAmount;
    const clampedTime = Math.max(0, Math.min(newTime, duration));
    handleSeek([clampedTime]);
  };

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;

    try {
      if (!isFullscreen) {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch (error) {
      console.error("Fullscreen error:", error);
    }
  };

  const currentVisual = visualSegments[currentSegmentIndex];
  const currentSegment = audioSegments[currentSegmentIndex];
  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div
      ref={containerRef}
      className={`w-full bg-black rounded-lg overflow-hidden ${
        isFullscreen ? "fixed inset-0 z-50" : ""
      }`}
    >
      {/* Visual Display */}
      <div className="relative w-full bg-gradient-to-b from-slate-900 to-black">
        {/* Main Visual */}
        <div className="aspect-video w-full bg-slate-800 flex items-center justify-center overflow-hidden relative">
          {currentVisual?.imageUrl ? (
            <img
              src={currentVisual.imageUrl}
              alt={`Scene: ${currentVisual.emotionalTone}`}
              className="w-full h-full object-cover transition-opacity duration-500"
            />
          ) : (
            <div className="text-center text-slate-400 space-y-4">
              <div className="text-6xl">🎬</div>
              <p className="text-lg">Visual loading...</p>
              <p className="text-sm">{currentVisual?.emotionalTone || "Preparing scene"}</p>
            </div>
          )}

          {/* Current Segment Info Overlay */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-6">
            <p className="text-white text-sm mb-2">{currentSegment?.emotionalContext}</p>
            <p className="text-slate-200 text-xs line-clamp-2">{currentSegment?.text}</p>
          </div>
        </div>

        {/* Audio Element */}
        <audio
          ref={audioRef}
          src={audioUrl}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={() => setIsPlaying(false)}
        />

        {/* Progress Bar */}
        <div className="w-full h-1 bg-slate-700 hover:h-2 transition-all cursor-pointer">
          <div
            className="h-full bg-gradient-to-r from-blue-600 to-purple-600 transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Controls */}
        <div className="bg-slate-900 border-t border-slate-700 p-4 space-y-4">
          {/* Timeline Slider */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 w-10">{formatTime(currentTime)}</span>
            <Slider
              value={[currentTime]}
              min={0}
              max={duration || 100}
              step={0.1}
              onValueChange={handleSeek}
              className="flex-1"
            />
            <span className="text-xs text-slate-400 w-10 text-right">{formatTime(duration)}</span>
          </div>

          {/* Control Buttons */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {/* Play/Pause */}
              <Button
                size="sm"
                variant="ghost"
                onClick={handlePlayPause}
                className="text-white hover:bg-slate-700"
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5" />
                ) : (
                  <Play className="w-5 h-5" />
                )}
              </Button>

              {/* Skip Buttons */}
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleSkip("backward")}
                className="text-white hover:bg-slate-700"
              >
                <SkipBack className="w-4 h-4 mr-1" />
                15s
              </Button>

              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleSkip("forward")}
                className="text-white hover:bg-slate-700"
              >
                15s
                <SkipForward className="w-4 h-4 ml-1" />
              </Button>

              {/* Volume Control */}
              <div className="flex items-center gap-2 ml-4 px-3 py-2 rounded hover:bg-slate-700 transition-colors">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleMute}
                  className="text-white hover:bg-slate-600 p-0 h-auto"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </Button>
                <Slider
                  value={[isMuted ? 0 : volume]}
                  min={0}
                  max={100}
                  step={1}
                  onValueChange={handleVolumeChange}
                  className="w-24"
                />
                <span className="text-xs text-slate-400 w-8">{volume}%</span>
              </div>
            </div>

            {/* Fullscreen Button */}
            <Button
              size="sm"
              variant="ghost"
              onClick={toggleFullscreen}
              className="text-white hover:bg-slate-700"
            >
              {isFullscreen ? (
                <Minimize2 className="w-5 h-5" />
              ) : (
                <Maximize2 className="w-5 h-5" />
              )}
            </Button>
          </div>

          {/* Book Title */}
          <div className="text-center">
            <p className="text-sm text-slate-300">{bookTitle}</p>
            <p className="text-xs text-slate-500">
              Segment {currentSegmentIndex + 1} of {audioSegments.length}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
