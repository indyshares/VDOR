"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  BookmarkPlus,
  ChevronDown,
  ChevronUp,
  Download,
  FastForward,
  Headphones,
  ListMusic,
  Maximize2,
  MessageSquare,
  Pause,
  PictureInPicture2,
  Play,
  Rewind,
  Share2,
  SkipBack,
  SkipForward,
  Subtitles,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { formatDuration, formatViewCount } from "@/data/catalog";
import { THUMBNAIL_ASSETS } from "@/data/thumbnails";
import { useApp } from "@/context/AppContext";
import { Thumbnail } from "@/components/Thumbnail";
import { StreamCard } from "@/components/StreamCard";
import {
  GlassButton,
  GlassCard,
  GlassFloatingPanel,
  GlassIconButton,
  GlassPlayerControl,
  GlassTab,
} from "@/components/glass/GlassSystem";

function renderDescriptionWithLinks(
  text: string,
  onTimestampClick: (seconds: number) => void,
  onHashtagClick: (tag: string) => void
) {
  const tokenRegex = /(\b\d{1,2}:\d{2}(?::\d{2})?\b|#[A-Za-z0-9_]+)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (/^\d{1,2}:\d{2}(?::\d{2})?$/.test(part)) {
      const segs = part.split(":").map(Number);
      const secs =
        segs.length === 3
          ? segs[0] * 3600 + segs[1] * 60 + segs[2]
          : segs[0] * 60 + segs[1];
      return (
        <button
          key={idx}
          type="button"
          onClick={() => onTimestampClick(secs)}
          className="vdor-mono text-blue-600 dark:text-sky-400 hover:underline font-medium cursor-pointer"
        >
          {part}
        </button>
      );
    }
    if (part.startsWith("#")) {
      return (
        <button
          key={idx}
          type="button"
          onClick={() => onHashtagClick(part.slice(1))}
          className="text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
        >
          {part}
        </button>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function PlayerOverlay() {
  const {
    currentStream,
    queue,
    queueIndex,
    streams,
    channels,
    services,
    settings,
    updateSettings,
    isPlaying,
    isPlayerMinimized,
    isBackgroundAudio,
    isPopupMini,
    playbackRate,
    selectedQuality,
    seekRequestSeconds,
    setIsPlaying,
    setIsPlayerMinimized,
    setIsBackgroundAudio,
    setIsPopupMini,
    setPlaybackRate,
    setSelectedQuality,
    clearSeekRequest,
    playStream,
    playNext,
    playPrevious,
    removeFromQueue,
    clearQueue,
    closePlayer,
    isSubscribed,
    toggleSubscription,
    setAddToPlaylistStream,
    setDownloadModalStream,
    setRoute,
    showToast,
  } = useApp();

  const videoRef = useRef<HTMLVideoElement>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [videoLoading, setVideoLoading] = useState(false);
  const [detailTab, setDetailTab] = useState<"related" | "queue">("related");
  const [descExpanded, setDescExpanded] = useState(true);
  const [likedIds, setLikedIds] = useState<Record<string, "up" | "down">>({});

  useEffect(() => {
    if (!currentStream) return;
    setCurrentTime(0);
    setDuration(currentStream.durationSeconds || 300);
    const hasVideo = Boolean(!currentStream.audioOnly && currentStream.videoUrl);
    setVideoError(!hasVideo);
    setVideoLoading(hasVideo);
  }, [currentStream]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || videoError) return;
    vid.playbackRate = playbackRate;
    vid.muted = muted;
    vid.volume = volume;
    if (isPlaying) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [isPlaying, playbackRate, muted, volume, videoError, currentStream]);

  useEffect(() => {
    if (seekRequestSeconds === null) return;
    setCurrentTime(seekRequestSeconds);
    if (videoRef.current && !videoError) {
      videoRef.current.currentTime = seekRequestSeconds;
    }
    clearSeekRequest();
  }, [seekRequestSeconds, videoError, clearSeekRequest]);

  useEffect(() => {
    if (!currentStream || !isPlaying) return;
    if (!videoError && currentStream.videoUrl) return;

    const timer = window.setInterval(() => {
      setCurrentTime((t) => {
        const total = duration || currentStream.durationSeconds || 300;
        const next = t + playbackRate * 0.5;
        if (currentStream.streamType !== "LIVE_STREAM" && next >= total) {
          playNext();
          return 0;
        }
        return next;
      });
    }, 500);
    return () => window.clearInterval(timer);
  }, [currentStream, isPlaying, videoError, duration, playbackRate, playNext]);

  const relatedStreams = useMemo(() => {
    if (!currentStream) return [];
    return streams.filter((s) => s.id !== currentStream.id).slice(0, 6);
  }, [currentStream, streams]);

  if (!currentStream) return null;

  const totalDuration =
    duration ||
    currentStream.durationSeconds ||
    (currentStream.streamType === "LIVE_STREAM" ? 0 : 300);
  const service = services[currentStream.serviceId];
  const channel = channels.find((c) => c.id === currentStream.channelId);
  const subscribed = isSubscribed(currentStream.channelId);

  const seekTo = (secs: number) => {
    const clamped = Math.max(0, Math.min(totalDuration || secs, secs));
    setCurrentTime(clamped);
    if (videoRef.current && !videoError) {
      videoRef.current.currentTime = clamped;
    }
  };

  const seekBy = (delta: number) => {
    seekTo(currentTime + delta);
  };

  const toggleFullscreen = () => {
    const el = playerContainerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  };

  const activeChapter = [...currentStream.chapters]
    .reverse()
    .find((ch) => currentTime >= ch.startSeconds);

  // Floating Mini Player (Popup or Bottom Glass Bar)
  if (isPlayerMinimized) {
    if (isPopupMini) {
      return (
        <GlassFloatingPanel className="fixed bottom-20 lg:bottom-5 right-4 z-50 w-80 max-w-[92vw] overflow-hidden shadow-2xl">
          <div className="relative aspect-video bg-slate-950">
            {currentStream.videoUrl && !videoError ? (
              <video
                ref={videoRef}
                src={currentStream.videoUrl}
                className="w-full h-full object-contain"
                playsInline
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) =>
                  setDuration(
                    e.currentTarget.duration || currentStream.durationSeconds
                  )
                }
                onEnded={playNext}
                onError={() => setVideoError(true)}
              />
            ) : (
              <Thumbnail stream={currentStream} className="w-full h-full" />
            )}
            <div className="absolute top-2 right-2 flex gap-1.5">
              <button
                type="button"
                aria-label="Expand player"
                onClick={() => {
                  setIsPopupMini(false);
                  setIsPlayerMinimized(false);
                }}
                className="w-8 h-8 rounded-full bg-slate-950/70 backdrop-blur-md text-white flex items-center justify-center hover:bg-slate-900 cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label="Close player"
                onClick={closePlayer}
                className="w-8 h-8 rounded-full bg-slate-950/70 backdrop-blur-md text-white flex items-center justify-center hover:bg-slate-900 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate">
                {currentStream.title}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {currentStream.channelName}
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <GlassIconButton
                label={isPlaying ? "Pause" : "Play"}
                onClick={() => setIsPlaying(!isPlaying)}
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
              </GlassIconButton>
              <GlassIconButton label="Next" onClick={playNext}>
                <SkipForward className="w-4 h-4" />
              </GlassIconButton>
            </div>
          </div>
        </GlassFloatingPanel>
      );
    }

    return (
      <div className="fixed bottom-16 lg:bottom-4 left-3 right-3 lg:left-auto lg:right-5 lg:w-[440px] z-40">
        <GlassFloatingPanel
          onClick={() => {
            setIsPlayerMinimized(false);
            setIsBackgroundAudio(false);
          }}
          className="overflow-hidden shadow-2xl"
        >
          {totalDuration > 0 && (
            <div className="h-0.5 w-full bg-slate-300/30 dark:bg-slate-700/50">
              <div
                className="h-full bg-blue-500 transition-all duration-300"
                style={{
                  width: `${Math.min(100, (currentTime / totalDuration) * 100)}%`,
                }}
              />
            </div>
          )}
          <div className="px-3 py-2 flex items-center gap-3">
            {currentStream.videoUrl && !videoError && !isBackgroundAudio ? (
              <video
                ref={videoRef}
                src={currentStream.videoUrl}
                className="w-16 h-10 object-cover rounded-lg bg-black shrink-0"
                playsInline
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onEnded={playNext}
                onError={() => setVideoError(true)}
              />
            ) : (
              <Thumbnail
                stream={currentStream}
                compact
                className="w-16 h-10 rounded-lg shrink-0"
              />
            )}

            <div className="flex-1 min-w-0">
              <div className="text-xs sm:text-sm font-semibold truncate flex items-center gap-1.5">
                {isBackgroundAudio && (
                  <Headphones className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                )}
                <span className="truncate">{currentStream.title}</span>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate vdor-mono">
                {currentStream.channelName} · {formatDuration(currentTime)}
                {totalDuration > 0 ? ` / ${formatDuration(totalDuration)}` : ""}
              </div>
            </div>

            <div
              className="flex items-center gap-0.5 shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              <GlassIconButton
                label={isPlaying ? "Pause" : "Play"}
                onClick={() => setIsPlaying(!isPlaying)}
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
              </GlassIconButton>
              <GlassIconButton label="Next" onClick={playNext}>
                <SkipForward className="w-4 h-4" />
              </GlassIconButton>
              <GlassIconButton label="Close mini player" onClick={closePlayer}>
                <X className="w-4 h-4" />
              </GlassIconButton>
            </div>
          </div>
        </GlassFloatingPanel>
      </div>
    );
  }

  const userVote = likedIds[currentStream.id];
  const displayLikes = currentStream.likes + (userVote === "up" ? 1 : 0);
  const displayDislikes = currentStream.dislikes + (userVote === "down" ? 1 : 0);
  const fallbackImg = currentStream.thumbnailImageKey
    ? THUMBNAIL_ASSETS[currentStream.thumbnailImageKey]
    : null;

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto vdor-ambient-canvas">
      {/* Sticky Glass Header */}
      <div className="vdor-glass-strong sticky top-0 z-30 border-b border-slate-200/70 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 min-w-0">
            <GlassIconButton
              label="Minimize player"
              onClick={() => setIsPlayerMinimized(true)}
            >
              <ChevronDown className="w-5 h-5" />
            </GlassIconButton>
            <span className="vdor-display text-sm font-semibold truncate">
              {currentStream.title}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <GlassButton
              size="sm"
              variant="secondary"
              onClick={() => setDetailTab("queue")}
            >
              <ListMusic className="w-4 h-4" />
              <span className="vdor-mono">{queue.length}</span>
            </GlassButton>
            <GlassIconButton label="Close player" onClick={closePlayer}>
              <X className="w-5 h-5" />
            </GlassIconButton>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 pb-20">
        {/* Left: Player + Video Information */}
        <div className="lg:col-span-8 space-y-4">
          <div
            ref={playerContainerRef}
            className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800/80 shadow-2xl"
          >
            <div className="relative aspect-video w-full flex items-center justify-center">
              {currentStream.videoUrl && !videoError ? (
                <video
                  ref={videoRef}
                  src={currentStream.videoUrl}
                  className="w-full h-full object-contain bg-black"
                  playsInline
                  onClick={() => setIsPlaying(!isPlaying)}
                  onWaiting={() => setVideoLoading(true)}
                  onCanPlay={() => setVideoLoading(false)}
                  onTimeUpdate={(e) => {
                    setVideoLoading(false);
                    setCurrentTime(e.currentTarget.currentTime);
                  }}
                  onLoadedMetadata={(e) => {
                    setVideoLoading(false);
                    setDuration(
                      e.currentTarget.duration || currentStream.durationSeconds
                    );
                  }}
                  onEnded={playNext}
                  onError={() => {
                    setVideoLoading(false);
                    setVideoError(true);
                  }}
                />
              ) : (
                <div
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-full h-full relative cursor-pointer flex flex-col items-center justify-center overflow-hidden"
                  style={{
                    backgroundImage: `linear-gradient(135deg, ${currentStream.thumbnailColors[0]}, ${currentStream.thumbnailColors[1]})`,
                  }}
                >
                  {fallbackImg && (
                    <Image
                      src={fallbackImg}
                      alt={currentStream.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 65vw"
                      referrerPolicy="no-referrer"
                      className="object-cover opacity-50"
                    />
                  )}
                  <div className="absolute inset-0 bg-slate-950/55 backdrop-blur-xs" />
                  <div className="relative z-10 flex flex-col items-center text-center px-6">
                    <div className="w-16 h-16 rounded-full bg-blue-600/90 border border-white/25 flex items-center justify-center text-white mb-3 shadow-xl shadow-blue-600/30">
                      {isPlaying ? (
                        <Pause className="w-7 h-7" />
                      ) : (
                        <Play className="w-7 h-7 fill-white ml-0.5" />
                      )}
                    </div>
                    <div className="text-white font-semibold text-sm sm:text-base max-w-md">
                      {currentStream.audioOnly
                        ? "Audio Playback Mode"
                        : currentStream.title}
                    </div>
                    <div className="vdor-mono text-sky-200/85 text-xs mt-1">
                      {isPlaying ? "Playing" : "Paused"} · {selectedQuality} ·{" "}
                      {playbackRate}x
                    </div>
                  </div>
                </div>
              )}

              {videoLoading && !videoError && (
                <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center pointer-events-none">
                  <div className="px-4 py-2 rounded-xl bg-slate-950/80 border border-white/15 text-white text-xs font-medium">
                    Buffering stream...
                  </div>
                </div>
              )}

              {activeChapter && (
                <div className="absolute top-3 left-3 px-3 py-1.5 rounded-xl bg-slate-950/70 backdrop-blur-md border border-white/15 text-white text-xs pointer-events-none">
                  {activeChapter.title}
                </div>
              )}

              {settings.subtitlesEnabled && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-lg bg-slate-950/80 backdrop-blur-md text-white text-xs text-center max-w-lg pointer-events-none">
                  {activeChapter
                    ? `[Subtitles] ${activeChapter.title}`
                    : "[Subtitles enabled · English]"}
                </div>
              )}
            </div>

            {/* Frosted Glass Player Controls HUD */}
            <div className="bg-slate-950/90 backdrop-blur-xl border-t border-white/10 text-white px-4 py-3 space-y-2.5">
              <input
                type="range"
                aria-label="Seek position"
                min={0}
                max={Math.max(1, totalDuration)}
                value={Math.min(currentTime, Math.max(1, totalDuration))}
                onChange={(e) => seekTo(Number(e.target.value))}
                disabled={currentStream.streamType === "LIVE_STREAM"}
                className="w-full accent-blue-500 h-1.5 cursor-pointer"
              />

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5">
                  <GlassPlayerControl label="Previous" onClick={playPrevious}>
                    <SkipBack className="w-4 h-4" />
                  </GlassPlayerControl>
                  <GlassPlayerControl
                    label={`Rewind ${settings.seekDurationSeconds}s`}
                    onClick={() => seekBy(-settings.seekDurationSeconds)}
                  >
                    <Rewind className="w-4 h-4" />
                  </GlassPlayerControl>
                  <GlassPlayerControl
                    primary
                    label={isPlaying ? "Pause" : "Play"}
                    onClick={() => setIsPlaying(!isPlaying)}
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4 fill-white ml-0.5" />
                    )}
                  </GlassPlayerControl>
                  <GlassPlayerControl
                    label={`Forward ${settings.seekDurationSeconds}s`}
                    onClick={() => seekBy(settings.seekDurationSeconds)}
                  >
                    <FastForward className="w-4 h-4" />
                  </GlassPlayerControl>
                  <GlassPlayerControl label="Next" onClick={playNext}>
                    <SkipForward className="w-4 h-4" />
                  </GlassPlayerControl>

                  <div className="hidden sm:flex items-center gap-1.5 ml-1">
                    <GlassPlayerControl
                      label={muted ? "Unmute" : "Mute"}
                      onClick={() => setMuted((m) => !m)}
                    >
                      {muted || volume === 0 ? (
                        <VolumeX className="w-4 h-4" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                    </GlassPlayerControl>
                    <input
                      type="range"
                      aria-label="Volume"
                      min={0}
                      max={1}
                      step={0.05}
                      value={muted ? 0 : volume}
                      onChange={(e) => {
                        setMuted(false);
                        setVolume(Number(e.target.value));
                      }}
                      className="w-16 accent-sky-400 h-1 cursor-pointer"
                    />
                  </div>

                  <span className="ml-2 vdor-mono text-slate-200">
                    {currentStream.streamType === "LIVE_STREAM"
                      ? "Live"
                      : `${formatDuration(currentTime)} / ${formatDuration(
                          totalDuration
                        )}`}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Toggle subtitles"
                    onClick={() =>
                      updateSettings({
                        subtitlesEnabled: !settings.subtitlesEnabled,
                      })
                    }
                    className={`min-h-[38px] px-2.5 rounded-xl border text-xs flex items-center gap-1.5 cursor-pointer ${
                      settings.subtitlesEnabled
                        ? "bg-blue-600 border-blue-400 text-white"
                        : "bg-white/10 border-white/15 text-slate-200"
                    }`}
                  >
                    <Subtitles className="w-3.5 h-3.5" />
                    <span>CC</span>
                  </button>

                  <select
                    aria-label="Playback speed"
                    value={playbackRate}
                    onChange={(e) => setPlaybackRate(Number(e.target.value))}
                    className="min-h-[38px] bg-white/10 text-white text-xs px-2.5 rounded-xl border border-white/15 cursor-pointer vdor-mono"
                  >
                    {[0.5, 0.75, 1, 1.25, 1.5, 2].map((r) => (
                      <option key={r} value={r} className="bg-slate-900">
                        {r}x
                      </option>
                    ))}
                  </select>

                  {!currentStream.audioOnly && (
                    <select
                      aria-label="Resolution"
                      value={selectedQuality}
                      onChange={(e) => setSelectedQuality(e.target.value)}
                      className="min-h-[38px] bg-white/10 text-white text-xs px-2.5 rounded-xl border border-white/15 cursor-pointer vdor-mono"
                    >
                      {["1080p", "720p", "480p", "360p"].map((q) => (
                        <option key={q} value={q} className="bg-slate-900">
                          {q}
                        </option>
                      ))}
                    </select>
                  )}

                  <GlassPlayerControl
                    label="Fullscreen"
                    onClick={toggleFullscreen}
                  >
                    <Maximize2 className="w-4 h-4" />
                  </GlassPlayerControl>
                </div>
              </div>
            </div>
          </div>

          {/* Stream Metadata & Actions */}
          <GlassCard className="p-5 space-y-4">
            <div>
              <h1 className="vdor-display text-lg sm:text-xl font-bold leading-snug text-balance">
                {currentStream.title}
              </h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                <span className="vdor-mono">
                  {formatViewCount(currentStream.viewCount)} views
                </span>
                <span aria-hidden="true">·</span>
                <span>{currentStream.uploadDate}</span>
                <span aria-hidden="true">·</span>
                <span>{service.name}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <GlassButton
                size="sm"
                variant={userVote === "up" ? "primary" : "secondary"}
                onClick={() =>
                  setLikedIds((prev) => ({
                    ...prev,
                    [currentStream.id]:
                      prev[currentStream.id] === "up"
                        ? (undefined as never)
                        : "up",
                  }))
                }
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span className="vdor-mono">{formatViewCount(displayLikes)}</span>
              </GlassButton>
              <GlassButton
                size="sm"
                variant={userVote === "down" ? "primary" : "secondary"}
                onClick={() =>
                  setLikedIds((prev) => ({
                    ...prev,
                    [currentStream.id]:
                      prev[currentStream.id] === "down"
                        ? (undefined as never)
                        : "down",
                  }))
                }
              >
                <ThumbsDown className="w-3.5 h-3.5" />
                <span className="vdor-mono">
                  {formatViewCount(displayDislikes)}
                </span>
              </GlassButton>
              <GlassButton
                size="sm"
                onClick={() => {
                  setIsBackgroundAudio(true);
                  setIsPopupMini(false);
                  setIsPlayerMinimized(true);
                }}
              >
                <Headphones className="w-3.5 h-3.5" />
                Background
              </GlassButton>
              <GlassButton
                size="sm"
                onClick={() => {
                  setIsPopupMini(true);
                  setIsBackgroundAudio(false);
                  setIsPlayerMinimized(true);
                }}
              >
                <PictureInPicture2 className="w-3.5 h-3.5" />
                Mini player
              </GlassButton>
              <GlassButton
                size="sm"
                onClick={() => setAddToPlaylistStream(currentStream)}
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                Save
              </GlassButton>
              <GlassButton
                size="sm"
                onClick={() => setDownloadModalStream(currentStream)}
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </GlassButton>
              <GlassButton
                size="sm"
                onClick={() => {
                  if (navigator.clipboard) {
                    navigator.clipboard
                      .writeText(
                        `${currentStream.title} — ${currentStream.channelName}`
                      )
                      .catch(() => {});
                  }
                  showToast("Stream link copied");
                }}
              >
                <Share2 className="w-3.5 h-3.5" />
                Share
              </GlassButton>
            </div>

            <div className="pt-4 border-t border-slate-200/70 dark:border-slate-800/80 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => {
                  setIsPlayerMinimized(true);
                  setRoute({
                    type: "channel",
                    channelId: currentStream.channelId,
                  });
                }}
                className="flex items-center gap-3 text-left min-w-0 cursor-pointer"
              >
                <div
                  className="w-11 h-11 rounded-full shrink-0 flex items-center justify-center text-white text-sm font-bold shadow-sm"
                  style={{ backgroundColor: currentStream.channelAvatarColor }}
                >
                  {currentStream.channelName.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate hover:underline">
                    {currentStream.channelName}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {channel?.subscribersText ?? "Creator channel"}
                  </div>
                </div>
              </button>

              <GlassButton
                size="sm"
                variant={subscribed ? "secondary" : "primary"}
                onClick={() => toggleSubscription(currentStream.channelId)}
              >
                {subscribed ? "Subscribed" : "Subscribe"}
              </GlassButton>
            </div>
          </GlassCard>

          {/* Chapters */}
          {currentStream.chapters.length > 0 && (
            <GlassCard className="p-4 space-y-2.5">
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Chapters
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {currentStream.chapters.map((ch) => {
                  const active = activeChapter?.startSeconds === ch.startSeconds;
                  return (
                    <button
                      key={ch.startSeconds}
                      type="button"
                      onClick={() => seekTo(ch.startSeconds)}
                      className={`px-3.5 py-2 rounded-xl border text-xs shrink-0 text-left transition-colors cursor-pointer ${
                        active
                          ? "bg-blue-600/15 border-blue-500/40 text-blue-600 dark:text-sky-400 font-semibold"
                          : "border-slate-200/70 dark:border-slate-800/80 hover:bg-slate-900/5 dark:hover:bg-white/5"
                      }`}
                    >
                      <span className="vdor-mono mr-2 opacity-80">
                        {formatDuration(ch.startSeconds)}
                      </span>
                      <span>{ch.title}</span>
                    </button>
                  );
                })}
              </div>
            </GlassCard>
          )}

          {/* Description */}
          {settings.showDescription && (
            <GlassCard className="p-5">
              <button
                type="button"
                onClick={() => setDescExpanded((v) => !v)}
                className="w-full flex items-center justify-between text-sm font-semibold cursor-pointer"
              >
                <span>Description</span>
                {descExpanded ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>

              {descExpanded && (
                <div className="mt-3 space-y-3">
                  <p className="text-sm whitespace-pre-line leading-relaxed text-slate-700 dark:text-slate-300 max-w-[70ch]">
                    {renderDescriptionWithLinks(
                      currentStream.description,
                      seekTo,
                      (tag) => {
                        setIsPlayerMinimized(true);
                        setRoute({
                          type: "search",
                          query: tag,
                          filter: "all",
                        });
                      }
                    )}
                  </p>
                  {settings.showMetaInfo && currentStream.tags.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs text-slate-500 dark:text-slate-400">
                      {currentStream.tags.map((tag, i) => (
                        <React.Fragment key={tag}>
                          {i > 0 && <span aria-hidden="true">·</span>}
                          <button
                            type="button"
                            onClick={() => {
                              setIsPlayerMinimized(true);
                              setRoute({
                                type: "search",
                                query: tag,
                                filter: "all",
                              });
                            }}
                            className="hover:text-blue-600 dark:hover:text-sky-400 hover:underline cursor-pointer"
                          >
                            #{tag}
                          </button>
                        </React.Fragment>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </GlassCard>
          )}

          {/* Comments */}
          {settings.showComments && (
            <GlassCard className="p-5 space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <MessageSquare className="w-4 h-4 text-blue-500" />
                <span>Comments ({currentStream.comments.length})</span>
              </div>

              {currentStream.comments.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No comments yet for this stream.
                </p>
              ) : (
                <div className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
                  {currentStream.comments.map((c) => (
                    <div key={c.id} className="py-3.5 first:pt-0 last:pb-0 space-y-2.5">
                      <div className="flex items-start gap-3">
                        <div
                          className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-white text-xs font-bold"
                          style={{ backgroundColor: c.avatarColor }}
                        >
                          {c.author.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                              {c.author}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{c.publishedAt}</span>
                            {c.isPinned && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-blue-600 dark:text-sky-400 font-medium">
                                  Pinned
                                </span>
                              </>
                            )}
                          </div>
                          <p className="text-sm mt-1 text-slate-700 dark:text-slate-300">
                            {renderDescriptionWithLinks(c.text, seekTo, (tag) => {
                              setIsPlayerMinimized(true);
                              setRoute({
                                type: "search",
                                query: tag,
                                filter: "all",
                              });
                            })}
                          </p>
                          <div className="mt-1.5 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 vdor-mono">
                            <span className="flex items-center gap-1">
                              <ThumbsUp className="w-3 h-3" /> {c.likes}
                            </span>
                            {c.isHearted && (
                              <span className="text-blue-600 dark:text-sky-400">
                                Creator liked
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {c.replies && c.replies.length > 0 && (
                        <div className="ml-11 pt-1 space-y-2">
                          {c.replies.map((r) => (
                            <div key={r.id} className="flex items-start gap-2.5">
                              <div
                                className="w-6 h-6 rounded-full shrink-0 flex items-center justify-center text-white text-[10px] font-bold"
                                style={{ backgroundColor: r.avatarColor }}
                              >
                                {r.author.slice(0, 2).toUpperCase()}
                              </div>
                              <div>
                                <div className="text-xs flex items-center gap-2 text-slate-500 dark:text-slate-400">
                                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                                    {r.author}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span>{r.publishedAt}</span>
                                </div>
                                <p className="text-xs mt-0.5 text-slate-700 dark:text-slate-300">
                                  {r.text}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>
          )}
        </div>

        {/* Right: Related Streams & Queue */}
        <div className="lg:col-span-4 space-y-3">
          <div className="vdor-glass rounded-2xl p-2 flex gap-1.5">
            <GlassTab
              label="Up Next"
              active={detailTab === "related"}
              onClick={() => setDetailTab("related")}
            />
            <GlassTab
              label={`Queue (${queue.length})`}
              active={detailTab === "queue"}
              onClick={() => setDetailTab("queue")}
            />
          </div>

          {detailTab === "queue" ? (
            <div className="space-y-2.5">
              {queue.length > 0 && (
                <div className="flex justify-end">
                  <GlassButton
                    size="sm"
                    variant="danger"
                    onClick={clearQueue}
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Clear queue
                  </GlassButton>
                </div>
              )}
              {queue.map((item, idx) => {
                const active = idx === queueIndex;
                return (
                  <GlassCard
                    key={`${item.id}-${idx}`}
                    onClick={() => playStream(item)}
                    className={`p-2.5 flex items-center gap-3 ${
                      active ? "border-blue-500/60 bg-blue-600/10" : ""
                    }`}
                  >
                    <Thumbnail
                      stream={item}
                      compact
                      className="w-24 aspect-video rounded-xl shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold line-clamp-2">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {item.channelName}
                      </div>
                    </div>
                    <GlassIconButton
                      label="Remove from queue"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFromQueue(idx);
                      }}
                    >
                      <X className="w-3.5 h-3.5" />
                    </GlassIconButton>
                  </GlassCard>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2.5">
              {relatedStreams.map((rel) => (
                <StreamCard key={rel.id} stream={rel} viewMode="list" />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
