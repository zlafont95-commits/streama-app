import { useEffect, useRef, useState } from "react";
import { Loader2, Pause, Play, Volume2, Maximize2, Minimize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import type { StoryMotionClip } from "@/lib/storyMedia";
import "./RealtimeVisualPlayer.css";

interface VisualFrame {
  id: string;
  timestamp: number;
  duration: number;
  imageUrl: string;
  prompt: string;
  emotionalContext: string;
  transitionType: "fade" | "slide" | "dissolve" | "morph";
  intensity: number;
}

interface RealtimeVisualPlayerProps {
  audioUrl: string;
  frames: VisualFrame[];
  title: string;
  author?: string;
  isGenerating?: boolean;
  motionVideoUrl?: string;
  motionClips?: StoryMotionClip[];
  onTimeUpdate?: (currentTime: number) => void;
}

export function RealtimeVisualPlayer({
  audioUrl,
  frames,
  title,
  author,
  isGenerating = false,
  motionVideoUrl,
  motionClips = [],
  onTimeUpdate,
}: RealtimeVisualPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const motionVideoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentFrameIndex, setCurrentFrameIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [volume, setVolume] = useState(1);
  const [nextFrameIndex, setNextFrameIndex] = useState(1);
  const [motionVideoUnavailable, setMotionVideoUnavailable] = useState(false);

  const activeMotionClip = motionClips.find(
    (clip) => currentTime / 1000 >= clip.startTime && currentTime / 1000 < clip.startTime + clip.duration,
  ) ?? motionClips[motionClips.length - 1];
  const activeMotionUrl = activeMotionClip?.url || motionVideoUrl;

  const syncMotionVideo = () => {
    const video = motionVideoRef.current;
    if (!video || !activeMotionUrl) return;
    if (Number.isFinite(video.duration) && video.duration > 0) {
      const localTime = Math.max(0, currentTime / 1000 - (activeMotionClip?.startTime || 0));
      video.currentTime = ((activeMotionClip?.sourceOffset || 0) + localTime) % video.duration;
    }
    if (isPlaying) void video.play().catch(() => undefined);
  };

  // Get current and next frames
  const currentFrame = frames[currentFrameIndex] || frames[0];
  const nextFrame = frames[nextFrameIndex] || frames[0];

  // Update frame based on current time
  useEffect(() => {
    let frameIndex = 0;
    let nextIndex = 1;

    for (let i = 0; i < frames.length; i++) {
      const frame = frames[i];
      if (currentTime >= frame.timestamp && currentTime < frame.timestamp + frame.duration) {
        frameIndex = i;
        nextIndex = Math.min(i + 1, frames.length - 1);
        break;
      }
    }

    setCurrentFrameIndex(frameIndex);
    setNextFrameIndex(nextIndex);
  }, [currentTime, frames]);

  // Keep the ambient motion scene aligned with narration without replacing the generated frame artwork.
  useEffect(() => {
    const video = motionVideoRef.current;
    if (!video || motionVideoUnavailable || !activeMotionUrl) return;

    syncMotionVideo();
    if (!isPlaying) video.pause();
  }, [activeMotionClip, activeMotionUrl, currentTime, isPlaying, motionVideoUnavailable]);

  // Handle audio time update
  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const time = audioRef.current.currentTime * 1000; // Convert to milliseconds
      setCurrentTime(time);
      onTimeUpdate?.(time);
    }
  };

  // Handle audio metadata loaded
  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration * 1000);
    }
  };

  // Handle play/pause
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

  // Handle seek
  const handleSeek = (value: number[]) => {
    const newTime = value[0];
    setCurrentTime(newTime);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime / 1000;
    }
  };

  // Handle volume change
  const handleVolumeChange = (value: number[]) => {
    const newVolume = value[0];
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  // Handle fullscreen
  const handleFullscreen = () => {
    if (containerRef.current) {
      if (!isFullscreen) {
        containerRef.current.requestFullscreen?.();
      } else {
        document.exitFullscreen?.();
      }
      setIsFullscreen(!isFullscreen);
    }
  };

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const transitionClass = currentFrame?.transitionType || "dissolve";
  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      ref={containerRef}
      className={`realtime-visual-player ${isFullscreen ? "fullscreen" : ""}`}
    >
      {/* Visual Container */}
      <div className="visual-container">
        {activeMotionUrl && !motionVideoUnavailable && (
          <video
            ref={motionVideoRef}
            className="motion-scene-video"
            key={activeMotionClip?.id || activeMotionUrl}
            src={activeMotionUrl}
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
            onLoadedMetadata={syncMotionVideo}
            onError={() => setMotionVideoUnavailable(true)}
          />
        )}
        {/* Current Frame */}
        {currentFrame && (
          <div className={`visual-frame current transition-${transitionClass}`}>
            <img
              src={currentFrame.imageUrl}
              alt={currentFrame.prompt}
              className="visual-image relative z-[1]"
            />
            <div className="visual-overlay">
              <div className="visual-info">
                <p className="visual-prompt">{currentFrame.prompt}</p>
                <p className="visual-emotion">{currentFrame.emotionalContext}</p>
              </div>
            </div>
          </div>
        )}

        {/* Next Frame (for smooth transition preview) */}
        {nextFrame && nextFrame.id !== currentFrame?.id && (
          <div className={`visual-frame next transition-${nextFrame.transitionType}`}>
            <img
              src={nextFrame.imageUrl}
              alt={nextFrame.prompt}
              className="visual-image relative z-[1]"
            />
          </div>
        )}

        {/* Loading Indicator */}
        {isGenerating && (
          <div className="visual-loading">
            <Loader2 className="w-12 h-12 animate-spin text-white" />
            <p className="text-white mt-4">Generating visuals...</p>
          </div>
        )}

        {/* Metadata Overlay */}
        <div className="metadata-overlay">
          <h2 className="text-2xl font-bold text-white">{title}</h2>
          {author && <p className="text-lg text-white/80">{author}</p>}
          <p className="text-sm text-white/60 mt-2">
            Frame {currentFrameIndex + 1} of {frames.length}
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="controls-container">
        {/* Progress Bar */}
        <div className="progress-bar-container">
          <Slider
            value={[currentTime]}
            onValueChange={handleSeek}
            max={duration}
            step={100}
            className="progress-slider"
          />
        </div>

        {/* Control Buttons */}
        <div className="controls-bar">
          <div className="controls-left">
            <Button
              size="sm"
              variant="ghost"
              onClick={handlePlayPause}
              className="text-white hover:bg-white/20"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5" />
              ) : (
                <Play className="w-5 h-5" />
              )}
            </Button>

            {/* Time Display */}
            <span className="text-white text-sm font-mono">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <div className="controls-right">
            {/* Volume Control */}
            <div className="volume-control">
              <Volume2 className="w-4 h-4 text-white" />
              <Slider
                value={[volume]}
                onValueChange={handleVolumeChange}
                max={1}
                step={0.01}
                className="volume-slider"
              />
            </div>

            {/* Fullscreen Button */}
            <Button
              size="sm"
              variant="ghost"
              onClick={handleFullscreen}
              className="text-white hover:bg-white/20"
            >
              {isFullscreen ? (
                <Minimize2 className="w-5 h-5" />
              ) : (
                <Maximize2 className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Hidden Audio Element */}
      <audio
        ref={audioRef}
        src={audioUrl}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={() => setIsPlaying(false)}
      />
    </div>
  );
}
