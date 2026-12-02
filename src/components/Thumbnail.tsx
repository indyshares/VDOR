"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Headphones, Play } from "lucide-react";
import { formatDuration } from "@/data/catalog";
import { THUMBNAIL_ASSETS } from "@/data/thumbnails";
import { useApp } from "@/context/AppContext";
import type { StreamItem } from "@/types/vdor";

interface ThumbnailProps {
  stream: StreamItem;
  className?: string;
  compact?: boolean;
}

export function Thumbnail({
  stream,
  className = "",
  compact = false,
}: ThumbnailProps) {
  const { history } = useApp();
  const [imgFailed, setImgFailed] = useState(false);

  const entry = history.find((h) => h.streamId === stream.id);
  const progressPct =
    entry && stream.durationSeconds > 0
      ? Math.min(
          100,
          Math.round((entry.progressSeconds / stream.durationSeconds) * 100)
        )
      : 0;

  const isLive = stream.streamType === "LIVE_STREAM";
  const imageSrc =
    stream.thumbnailImageKey && !imgFailed
      ? THUMBNAIL_ASSETS[stream.thumbnailImageKey]
      : null;

  return (
    <div
      className={`relative overflow-hidden select-none bg-slate-900 ${className}`}
      style={{
        backgroundImage: `linear-gradient(135deg, ${stream.thumbnailColors[0]}, ${stream.thumbnailColors[1]})`,
      }}
    >
      {imageSrc ? (
        <Image
          src={imageSrc}
          alt={stream.title}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      ) : (
        <svg
          viewBox="0 0 320 180"
          className="w-full h-full opacity-35 pointer-events-none"
          preserveAspectRatio="xMidYMid slice"
        >
          <circle cx="265" cy="40" r="68" fill="#38bdf8" fillOpacity="0.24" />
          <circle cx="48" cy="150" r="52" fill="#0f172a" fillOpacity="0.4" />
          <polygon points="0,180 140,85 320,180" fill="#020617" fillOpacity="0.3" />
        </svg>
      )}

      {/* Measured contrast scrim */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent pointer-events-none" />

      {/* Center play / audio affordance */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <div
          className={`${
            compact ? "w-8 h-8" : "w-11 h-11"
          } rounded-full bg-slate-950/55 backdrop-blur-md flex items-center justify-center text-white border border-white/25 transition-transform duration-200 group-hover:scale-105`}
        >
          {stream.audioOnly ? (
            <Headphones className={compact ? "w-4 h-4" : "w-5 h-5"} />
          ) : (
            <Play
              className={`${compact ? "w-4 h-4" : "w-5 h-5"} fill-white ml-0.5`}
            />
          )}
        </div>
      </div>

      {/* Duration / Live indicator */}
      <span
        className={`vdor-mono absolute bottom-2 right-2 text-[11px] font-medium px-2 py-0.5 rounded-md text-white backdrop-blur-md ${
          isLive ? "bg-blue-600/90" : "bg-slate-950/75 border border-white/15"
        }`}
      >
        {isLive ? "Live" : formatDuration(stream.durationSeconds)}
      </span>

      {/* Watch progress bar */}
      {progressPct > 0 && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-950/50">
          <div
            className="h-full bg-sky-400"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}
    </div>
  );
}
