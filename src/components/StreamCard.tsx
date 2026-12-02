"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Download,
  Headphones,
  ListPlus,
  MoreVertical,
  PictureInPicture2,
  Play,
  PlusSquare,
  Share2,
  User,
} from "lucide-react";
import { formatViewCount } from "@/data/catalog";
import { useApp } from "@/context/AppContext";
import { Thumbnail } from "@/components/Thumbnail";
import { GlassCard } from "@/components/glass/GlassSystem";
import type { StreamItem, ViewMode } from "@/types/vdor";

interface StreamCardProps {
  stream: StreamItem;
  viewMode?: ViewMode;
  onRemoveFromPlaylist?: () => void;
}

export function StreamCard({
  stream,
  viewMode,
  onRemoveFromPlaylist,
}: StreamCardProps) {
  const {
    settings,
    services,
    playStream,
    enqueueStream,
    setAddToPlaylistStream,
    setDownloadModalStream,
    markAsWatched,
    setRoute,
    showToast,
  } = useApp();

  const mode = viewMode ?? settings.viewMode;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("mousedown", onDown);
    return () => window.removeEventListener("mousedown", onDown);
  }, [menuOpen]);

  const handleShare = () => {
    const shareText = `${stream.title} — ${stream.channelName} (VDOR)`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText).catch(() => {});
    }
    showToast("Stream link copied to clipboard");
    setMenuOpen(false);
  };

  const contextMenu = (
    <div className="relative shrink-0" ref={menuRef}>
      <button
        type="button"
        aria-label="Stream actions"
        onClick={(e) => {
          e.stopPropagation();
          setMenuOpen((o) => !o);
        }}
        className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl hover:bg-slate-900/8 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
      >
        <MoreVertical className="w-4 h-4" />
      </button>

      {menuOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="vdor-glass-strong absolute right-0 top-11 z-40 w-56 rounded-2xl p-1.5 text-sm text-slate-900 dark:text-slate-100"
        >
          <button
            type="button"
            onClick={() => {
              playStream(stream);
              setMenuOpen(false);
            }}
            className="w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 hover:bg-slate-900/8 dark:hover:bg-white/10 cursor-pointer"
          >
            <Play className="w-4 h-4 text-blue-500" /> Play now
          </button>
          <button
            type="button"
            onClick={() => {
              enqueueStream(stream);
              setMenuOpen(false);
            }}
            className="w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 hover:bg-slate-900/8 dark:hover:bg-white/10 cursor-pointer"
          >
            <ListPlus className="w-4 h-4" /> Add to queue
          </button>
          <button
            type="button"
            onClick={() => {
              playStream(stream, { background: true });
              setMenuOpen(false);
            }}
            className="w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 hover:bg-slate-900/8 dark:hover:bg-white/10 cursor-pointer"
          >
            <Headphones className="w-4 h-4" /> Background audio
          </button>
          <button
            type="button"
            onClick={() => {
              playStream(stream, { popup: true });
              setMenuOpen(false);
            }}
            className="w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 hover:bg-slate-900/8 dark:hover:bg-white/10 cursor-pointer"
          >
            <PictureInPicture2 className="w-4 h-4" /> Floating mini player
          </button>
          <div className="my-1 border-t border-slate-200/70 dark:border-slate-800/80" />
          <button
            type="button"
            onClick={() => {
              setAddToPlaylistStream(stream);
              setMenuOpen(false);
            }}
            className="w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 hover:bg-slate-900/8 dark:hover:bg-white/10 cursor-pointer"
          >
            <PlusSquare className="w-4 h-4" /> Save to playlist
          </button>
          <button
            type="button"
            onClick={() => {
              setDownloadModalStream(stream);
              setMenuOpen(false);
            }}
            className="w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 hover:bg-slate-900/8 dark:hover:bg-white/10 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Download
          </button>
          <button
            type="button"
            onClick={() => {
              markAsWatched(stream.id);
              setMenuOpen(false);
            }}
            className="w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 hover:bg-slate-900/8 dark:hover:bg-white/10 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" /> Mark as watched
          </button>
          <button
            type="button"
            onClick={() => {
              setRoute({ type: "channel", channelId: stream.channelId });
              setMenuOpen(false);
            }}
            className="w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 hover:bg-slate-900/8 dark:hover:bg-white/10 cursor-pointer"
          >
            <User className="w-4 h-4" /> Open channel
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 hover:bg-slate-900/8 dark:hover:bg-white/10 cursor-pointer"
          >
            <Share2 className="w-4 h-4" /> Share
          </button>
          {onRemoveFromPlaylist && (
            <button
              type="button"
              onClick={() => {
                onRemoveFromPlaylist();
                setMenuOpen(false);
              }}
              className="w-full px-3 py-2 rounded-xl text-left text-red-500 hover:bg-red-500/10 cursor-pointer"
            >
              Remove from playlist
            </button>
          )}
        </div>
      )}
    </div>
  );

  const serviceName = services[stream.serviceId].name;

  if (mode === "list") {
    return (
      <GlassCard
        onClick={() => playStream(stream)}
        className="group p-3 flex items-start gap-4"
      >
        <Thumbnail
          stream={stream}
          compact
          className="w-40 sm:w-48 aspect-video rounded-xl shrink-0"
        />
        <div className="flex-1 min-w-0 py-0.5">
          <h3 className="text-sm sm:text-base font-semibold leading-snug line-clamp-2 text-slate-900 dark:text-slate-100">
            {stream.title}
          </h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 dark:text-slate-400">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setRoute({ type: "channel", channelId: stream.channelId });
              }}
              className="font-medium hover:text-blue-600 dark:hover:text-sky-400 hover:underline cursor-pointer"
            >
              {stream.channelName}
            </button>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {formatViewCount(stream.viewCount)} views
            </span>
            <span aria-hidden="true">·</span>
            <span>{stream.uploadDate}</span>
            <span aria-hidden="true">·</span>
            <span>{serviceName}</span>
          </div>
        </div>
        {contextMenu}
      </GlassCard>
    );
  }

  return (
    <GlassCard
      onClick={() => playStream(stream)}
      className="group flex flex-col overflow-visible"
    >
      <div className="p-2 pb-0">
        <Thumbnail
          stream={stream}
          className="w-full aspect-video rounded-xl"
        />
      </div>
      <div className="p-3.5 flex items-start gap-3">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setRoute({ type: "channel", channelId: stream.channelId });
          }}
          className="w-9 h-9 rounded-full shrink-0 flex items-center justify-center text-white text-xs font-bold cursor-pointer mt-0.5 shadow-sm"
          style={{ backgroundColor: stream.channelAvatarColor }}
          title={stream.channelName}
        >
          {stream.channelName.slice(0, 2).toUpperCase()}
        </button>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold leading-snug line-clamp-2 text-slate-900 dark:text-slate-100">
            {stream.title}
          </h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-600 dark:text-slate-400">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setRoute({ type: "channel", channelId: stream.channelId });
              }}
              className="hover:text-blue-600 dark:hover:text-sky-400 hover:underline truncate cursor-pointer"
            >
              {stream.channelName}
            </button>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {formatViewCount(stream.viewCount)} views
            </span>
            <span aria-hidden="true">·</span>
            <span>{stream.uploadDate}</span>
          </div>
        </div>
        {contextMenu}
      </div>
    </GlassCard>
  );
}
