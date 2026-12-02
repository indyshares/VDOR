"use client";

import React, { useState } from "react";
import { Check, Download, Film, Music, Plus, Subtitles } from "lucide-react";
import { useApp } from "@/context/AppContext";
import {
  GlassBottomSheet,
  GlassButton,
  GlassDialog,
  GlassTab,
} from "@/components/glass/GlassSystem";

export function Modals() {
  const {
    addToPlaylistStream,
    setAddToPlaylistStream,
    playlists,
    addStreamToPlaylist,
    createPlaylist,
    downloadModalStream,
    setDownloadModalStream,
    startDownload,
    toasts,
  } = useApp();

  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [downloadTab, setDownloadTab] = useState<
    "video" | "audio" | "subtitle"
  >("video");

  return (
    <>
      <GlassDialog
        open={Boolean(addToPlaylistStream)}
        onClose={() => setAddToPlaylistStream(null)}
        title="Save to playlist"
        subtitle={addToPlaylistStream?.title}
      >
        {addToPlaylistStream && (
          <>
            <div className="p-4 space-y-2 max-h-64 overflow-y-auto">
              {playlists
                .filter((p) => !p.isRemoteBookmark)
                .map((pl) => {
                  const has = pl.streamIds.includes(addToPlaylistStream.id);
                  return (
                    <button
                      key={pl.id}
                      type="button"
                      onClick={() => {
                        addStreamToPlaylist(pl.id, addToPlaylistStream.id);
                        setAddToPlaylistStream(null);
                      }}
                      className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-slate-200/70 dark:border-slate-800/80 hover:bg-slate-900/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                    >
                      <div className="text-left">
                        <div className="text-sm font-medium">{pl.name}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {pl.streamIds.length} streams
                        </div>
                      </div>
                      {has && <Check className="w-4 h-4 text-blue-500" />}
                    </button>
                  );
                })}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newPlaylistName.trim()) return;
                createPlaylist(newPlaylistName, addToPlaylistStream.id);
                setNewPlaylistName("");
                setAddToPlaylistStream(null);
              }}
              className="p-4 border-t border-slate-200/70 dark:border-slate-800/80 flex gap-2"
            >
              <input
                type="text"
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                placeholder="New playlist name..."
                className="flex-1 px-3.5 py-2 rounded-xl text-sm border border-slate-200/80 dark:border-slate-700/80 bg-white/50 dark:bg-slate-900/50 outline-none focus:border-blue-500"
              />
              <GlassButton type="submit" variant="primary" size="sm">
                <Plus className="w-4 h-4" /> Create
              </GlassButton>
            </form>
          </>
        )}
      </GlassDialog>

      <GlassBottomSheet
        open={Boolean(downloadModalStream)}
        onClose={() => setDownloadModalStream(null)}
        title="Download stream"
        subtitle={downloadModalStream?.title}
      >
        {downloadModalStream && (
          <>
            <div className="px-4 py-2.5 border-b border-slate-200/70 dark:border-slate-800/80 flex gap-1.5">
              <GlassTab
                label="Video"
                icon={<Film className="w-3.5 h-3.5" />}
                active={downloadTab === "video"}
                onClick={() => setDownloadTab("video")}
              />
              <GlassTab
                label="Audio"
                icon={<Music className="w-3.5 h-3.5" />}
                active={downloadTab === "audio"}
                onClick={() => setDownloadTab("audio")}
              />
              <GlassTab
                label="Subtitles"
                icon={<Subtitles className="w-3.5 h-3.5" />}
                active={downloadTab === "subtitle"}
                onClick={() => setDownloadTab("subtitle")}
              />
            </div>

            <div className="p-4 space-y-2 max-h-72 overflow-y-auto">
              {downloadModalStream.formats.filter((f) => f.kind === downloadTab)
                .length === 0 ? (
                <p className="text-sm text-center py-8 text-slate-500 dark:text-slate-400">
                  No {downloadTab} formats available for this stream.
                </p>
              ) : (
                downloadModalStream.formats
                  .filter((f) => f.kind === downloadTab)
                  .map((fmt) => (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => {
                        startDownload(downloadModalStream, fmt);
                        setDownloadModalStream(null);
                      }}
                      className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl border border-slate-200/70 dark:border-slate-800/80 hover:bg-slate-900/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                    >
                      <div className="text-left">
                        <div className="text-sm font-medium">{fmt.label}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 vdor-mono">
                          {fmt.mimeType} · {fmt.sizeMb} MB
                        </div>
                      </div>
                      <Download className="w-4 h-4 text-blue-500" />
                    </button>
                  ))
              )}
            </div>
          </>
        )}
      </GlassBottomSheet>

      <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[60] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="vdor-glass-strong px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 shadow-xl"
          >
            {t.text}
          </div>
        ))}
      </div>
    </>
  );
}
