import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, X, Play, Pause } from "lucide-react";
import type { StoryMotionClip } from "@/lib/storyMedia";

export interface Scene {
  id: string;
  imageUrl: string;
  prompt: string;
  timestamp: number;
  duration: number;
}

export interface ImmersiveVisualPlayerProps {
  scenes: Scene[];
  currentTime: number;
  isPlaying: boolean;
  onClose: () => void;
  bookTitle: string;
  isGenerating?: boolean;
  motionVideoUrl?: string;
  motionClips?: StoryMotionClip[];
}

export function ImmersiveVisualPlayer({
  scenes,
  currentTime,
  isPlaying,
  onClose,
  bookTitle,
  isGenerating = false,
  motionVideoUrl,
  motionClips = [],
}: ImmersiveVisualPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const motionVideoRef = useRef<HTMLVideoElement>(null);
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
  const [nextSceneIndex, setNextSceneIndex] = useState(1);
  const [transitionProgress, setTransitionProgress] = useState(0);
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set());
  const [motionVideoUnavailable, setMotionVideoUnavailable] = useState(false);
  const transitionDurationRef = useRef(1000); // 1 second transition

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

  // Find current scene based on playback time
  useEffect(() => {
    if (scenes.length === 0) return;

    let newSceneIndex = 0;
    for (let i = 0; i < scenes.length; i++) {
      const scene = scenes[i];
      const sceneEndTime = scene.timestamp + scene.duration;

      if (currentTime >= scene.timestamp && currentTime < sceneEndTime) {
        newSceneIndex = i;
        break;
      }
    }

    setCurrentSceneIndex(newSceneIndex);
    setNextSceneIndex(Math.min(newSceneIndex + 1, scenes.length - 1));
    setTransitionProgress(0);
  }, [currentTime, scenes]);

  // Preload images
  useEffect(() => {
    scenes.forEach((scene) => {
      const img = new Image();
      img.onload = () => {
        setLoadedImages((prev) => {
          const newSet = new Set(prev);
          newSet.add(scene.id);
          return newSet;
        });
      };
      img.src = scene.imageUrl;
    });
  }, [scenes]);

  // Handle smooth transitions between scenes
  useEffect(() => {
    if (!isPlaying) return;

    const currentScene = scenes[currentSceneIndex];
    if (!currentScene) return;

    const sceneEndTime = currentScene.timestamp + currentScene.duration;
    const timeUntilNextScene = sceneEndTime - currentTime;

    // Start transition 1 second before scene ends
    if (timeUntilNextScene <= 1 && currentSceneIndex < scenes.length - 1) {
      const progress = 1 - timeUntilNextScene;
      setTransitionProgress(Math.min(progress, 1));
    } else {
      setTransitionProgress(0);
    }
  }, [currentTime, currentSceneIndex, isPlaying, scenes]);

  // Keep the ambient motion artwork moving with the narration timeline.
  useEffect(() => {
    const video = motionVideoRef.current;
    if (!video || motionVideoUnavailable || !activeMotionUrl) return;
    syncMotionVideo();
    if (!isPlaying) video.pause();
  }, [activeMotionClip, activeMotionUrl, currentTime, isPlaying, motionVideoUnavailable]);

  const currentScene = scenes[currentSceneIndex];
  const nextScene = scenes[nextSceneIndex];

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 bg-black z-50 overflow-hidden flex flex-col"
    >
      {/* Visual Canvas */}
      <div className="flex-1 relative overflow-hidden">
        {activeMotionUrl && !motionVideoUnavailable && (
          <video
            ref={motionVideoRef}
            className="absolute inset-0 z-0 h-full w-full object-cover opacity-30 mix-blend-screen"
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
        {/* Current Scene */}
        {currentScene && (
          <div
            className="absolute inset-0 z-[1] transition-opacity duration-1000"
            style={{
              opacity: 1 - transitionProgress,
            }}
          >
            {currentScene && loadedImages.has(currentScene.id) ? (
              <img
                src={currentScene.imageUrl}
                alt={`Scene: ${currentScene.prompt}`}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
                <Loader2 className="w-12 h-12 animate-spin text-blue-400" />
              </div>
            )}
          </div>
        )}

        {/* Next Scene (for transition) */}
        {nextScene && transitionProgress > 0 && (
          <div
            className="absolute inset-0 z-[1]"
            style={{
              opacity: transitionProgress,
            }}
          >
            {nextScene && loadedImages.has(nextScene.id) ? (
              <img
                src={nextScene.imageUrl}
                alt={`Scene: ${nextScene.prompt}`}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
                <Loader2 className="w-12 h-12 animate-spin text-blue-400" />
              </div>
            )}
          </div>
        )}

        {/* Gradient Overlay for Text Readability */}
        <div className="absolute inset-0 z-[2] bg-gradient-to-t from-black via-transparent to-transparent pointer-events-none" />

        {/* Scene Information */}
        <div className="absolute bottom-0 left-0 right-0 z-[3] p-8 text-white">
          <h2 className="text-3xl font-bold mb-2">{bookTitle}</h2>
          {currentScene && (
            <p className="text-lg text-gray-200 max-w-2xl line-clamp-2">
              {currentScene.prompt}
            </p>
          )}
        </div>

        {/* Scene Progress Indicator */}
        <div className="absolute bottom-0 left-0 right-0 z-[4] h-1 bg-gray-800">
          <div
            className="h-full bg-blue-500 transition-all duration-100"
            style={{
              width: `${((currentSceneIndex + 1) / scenes.length) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Control Bar */}
      <div className="bg-black border-t border-gray-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="text-white text-sm">
            Scene {currentSceneIndex + 1} of {scenes.length}
          </span>
          {isGenerating && (
            <div className="flex items-center gap-2 text-blue-400">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm">Generating next scenes...</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-white hover:bg-gray-800"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Scene Thumbnails (Optional - for navigation) */}
      <div className="bg-gray-900 px-6 py-3 overflow-x-auto">
        <div className="flex gap-2">
          {scenes.map((scene, index) => (
            <div
              key={scene.id}
              className={`flex-shrink-0 w-20 h-12 rounded overflow-hidden cursor-pointer border-2 transition-all ${
                index === currentSceneIndex
                  ? "border-blue-500 scale-105"
                  : "border-gray-700 hover:border-gray-500"
              }`}
              title={`Scene ${index + 1}`}
            >
              {loadedImages.has(scene.id) ? (
                <img
                  src={scene.imageUrl}
                  alt={`Thumbnail ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gray-700 flex items-center justify-center">
                  <Loader2 className="w-3 h-3 animate-spin text-gray-400" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
