import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Download,
  Loader2,
  Maximize2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
} from "lucide-react";
import { ImmersiveVisualPlayer, type Scene } from "./ImmersiveVisualPlayer";
import { clampAudioTime, formatAudioTime, PLAYBACK_RATES } from "./audioPlayerUtils";
import type { StoryMotionClip } from "@/lib/storyMedia";

export interface EnhancedAudioPlayerProps {
  audioUrl: string;
  title: string;
  author?: string;
  durationSeconds?: number;
  scenes?: Scene[];
  motionVideoUrl?: string;
  motionClips?: StoryMotionClip[];
  onProgress?: (position: number) => void;
  onComplete?: () => void;
  isGeneratingVisuals?: boolean;
}

const AUDIO_CACHE_NAME = "literature-storyteller-audio-v1";

export function EnhancedAudioPlayer({
  audioUrl,
  title,
  author,
  durationSeconds = 0,
  scenes = [],
  motionVideoUrl,
  motionClips,
  onProgress,
  onComplete,
  isGeneratingVisuals = false,
}: EnhancedAudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const objectUrlRef = useRef<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(1);
  const [duration, setDuration] = useState(durationSeconds);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isCached, setIsCached] = useState(false);
  const [isCaching, setIsCaching] = useState(false);
  const [cacheMessage, setCacheMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsPlaying(false);
    setIsLoading(true);
    setCurrentTime(0);
    setDuration(durationSeconds);
    setCacheMessage(null);

    const checkCache = async () => {
      if (!("caches" in window)) return;
      try {
        const cache = await caches.open(AUDIO_CACHE_NAME);
        if (!cancelled) setIsCached(Boolean(await cache.match(audioUrl)));
      } catch {
        // Offline caching is an enhancement; playback should still work normally.
      }
    };

    void checkCache();
    return () => {
      cancelled = true;
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, [audioUrl, durationSeconds]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = playbackRate;
  }, [playbackRate]);

  const handlePlayPause = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      try {
        await audio.play();
      } catch {
        setCacheMessage("Playback could not start. Tap play again to retry.");
      }
    } else {
      audio.pause();
    }
  };

  const handleSeek = (value: number[]) => {
    const audio = audioRef.current;
    const newTime = value[0] ?? 0;
    if (!audio) return;
    audio.currentTime = newTime;
    setCurrentTime(newTime);
    onProgress?.(newTime);
  };

  const handleVolumeChange = (value: number[]) => {
    const newVolume = value[0] ?? 1;
    setVolume(newVolume);
    if (audioRef.current) audioRef.current.volume = newVolume;
  };

  const handleSkip = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const nextTime = clampAudioTime(audio.currentTime + seconds, duration || audio.duration || 0);
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
    onProgress?.(nextTime);
  };

  const handleCacheAudio = async () => {
    if (!("caches" in window)) {
      setCacheMessage("Offline audio is not supported in this browser.");
      return;
    }

    setIsCaching(true);
    setCacheMessage(null);
    try {
      const cache = await caches.open(AUDIO_CACHE_NAME);
      const response = await fetch(audioUrl, { mode: "cors" });
      if (!response.ok) throw new Error("Audio download failed");
      await cache.put(audioUrl, response.clone());
      setIsCached(true);
      setCacheMessage("Saved for offline playback on this device.");
    } catch {
      setCacheMessage("Could not save this audio offline. You can still stream it normally.");
    } finally {
      setIsCaching(false);
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="metadata"
        onLoadStart={() => setIsLoading(true)}
        onCanPlay={() => setIsLoading(false)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={() => {
          const time = audioRef.current?.currentTime ?? 0;
          setCurrentTime(time);
          onProgress?.(time);
        }}
        onLoadedMetadata={() => {
          const loadedDuration = audioRef.current?.duration;
          if (loadedDuration && Number.isFinite(loadedDuration)) setDuration(loadedDuration);
          setIsLoading(false);
        }}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
          onComplete?.();
        }}
        onError={() => {
          setIsLoading(false);
          setCacheMessage("This audio is temporarily unavailable. Please try again.");
        }}
        crossOrigin="anonymous"
      />

      <div className="w-full rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white shadow-lg">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-semibold">{title}</h3>
            {author && <p className="truncate text-sm text-blue-100">{author}</p>}
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={handleCacheAudio}
            disabled={isCaching || isCached}
            className="shrink-0 text-white hover:bg-white/20"
            title={isCached ? "Saved for offline playback" : "Save audio for offline playback"}
          >
            {isCaching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            <span className="ml-2 hidden sm:inline">{isCached ? "Saved offline" : "Save offline"}</span>
          </Button>
        </div>

        <div className="mb-4">
          <Slider
            value={[Math.min(currentTime, duration || 100)]}
            max={duration || 100}
            step={0.1}
            onValueChange={handleSeek}
            disabled={isLoading || !duration}
            className="w-full"
            aria-label="Audio progress"
          />
          <div className="mt-2 flex justify-between text-xs text-blue-100">
            <span>{formatAudioTime(currentTime)}</span>
            <span>{formatAudioTime(duration)}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Button size="sm" variant="ghost" onClick={() => handleSkip(-15)} className="text-white hover:bg-white/20" title="Skip back 15 seconds">
              <SkipBack className="h-4 w-4" />
            </Button>
            <Button size="lg" onClick={handlePlayPause} className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-blue-600 hover:bg-blue-50" aria-label={isPlaying ? "Pause" : "Play"}>
              {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : isPlaying ? <Pause className="h-6 w-6" /> : <Play className="ml-0.5 h-6 w-6" />}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => handleSkip(15)} className="text-white hover:bg-white/20" title="Skip forward 15 seconds">
              <SkipForward className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Volume2 className="h-4 w-4" />
              <Slider value={[volume]} max={1} step={0.01} onValueChange={handleVolumeChange} className="w-20 sm:w-24" aria-label="Volume" />
            </div>
            <select
              value={playbackRate}
              onChange={(event) => setPlaybackRate(Number(event.target.value))}
              className="rounded-md border border-white/30 bg-white/10 px-2 py-1 text-sm text-white outline-none"
              aria-label="Playback speed"
            >
              {PLAYBACK_RATES.map((rate) => <option key={rate} value={rate} className="text-slate-900">{rate}×</option>)}
            </select>
            {scenes.length > 0 && (
              <Button size="sm" variant="ghost" onClick={() => setIsFullscreen(true)} className="text-white hover:bg-white/20" title="Immersive visual experience">
                <Maximize2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        <div className="mt-4 text-center text-xs text-blue-100">
          {cacheMessage ?? (scenes.length > 0 ? `AI-powered storytelling with animated visuals${isGeneratingVisuals ? " (generating scenes...)" : ""}` : `AI-powered storytelling at ${playbackRate}× speed`)}
        </div>
      </div>

      {isFullscreen && scenes.length > 0 && (
        <ImmersiveVisualPlayer
          scenes={scenes}
          currentTime={currentTime}
          isPlaying={isPlaying}
          onClose={() => setIsFullscreen(false)}
          bookTitle={title}
          isGenerating={isGeneratingVisuals}
          motionVideoUrl={motionVideoUrl}
          motionClips={motionClips}
        />
      )}
    </>
  );
}
