"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  ListVideo,
  Pause,
  Play,
  Shuffle,
  Trash2,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { StreamCard } from "@/components/StreamCard";
import {
  GlassButton,
  GlassCard,
  GlassChip,
  GlassIconButton,
  GlassSearchBar,
  GlassTab,
} from "@/components/glass/GlassSystem";
import type { ServiceId, ThemeMode, ViewMode } from "@/types/vdor";

export function SearchView({
  query,
  filter,
}: {
  query: string;
  filter: "all" | "videos" | "channels" | "playlists";
}) {
  const {
    streams,
    channels,
    playlists,
    services,
    searchHistory,
    addSearchHistory,
    removeSearchHistory,
    setRoute,
  } = useApp();

  const [inputValue, setInputValue] = useState(query);
  const [searching, setSearching] = useState(false);

  const q = query.trim().toLowerCase();

  const matchedStreams = useMemo(
    () =>
      streams.filter(
        (s) =>
          !q ||
          s.title.toLowerCase().includes(q) ||
          s.channelName.toLowerCase().includes(q) ||
          s.tags.some((t) => t.toLowerCase().includes(q)) ||
          s.description.toLowerCase().includes(q)
      ),
    [streams, q]
  );

  const matchedChannels = useMemo(
    () =>
      channels.filter(
        (c) =>
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q)
      ),
    [channels, q]
  );

  const matchedPlaylists = useMemo(
    () => playlists.filter((p) => !q || p.name.toLowerCase().includes(q)),
    [playlists, q]
  );

  const runSearch = (nextQ: string) => {
    const trimmed = nextQ.trim();
    if (!trimmed) {
      setRoute({ type: "search", query: "", filter });
      return;
    }
    setSearching(true);
    addSearchHistory(trimmed);
    setInputValue(trimmed);
    setRoute({ type: "search", query: trimmed, filter });
    window.setTimeout(() => setSearching(false), 260);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <GlassSearchBar
          autoFocus
          value={inputValue}
          onChange={setInputValue}
          onSubmit={() => runSearch(inputValue)}
          onClear={() => setRoute({ type: "search", query: "", filter })}
        />

        {searchHistory.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Recent:
            </span>
            {searchHistory.slice(0, 6).map((term) => (
              <div
                key={term}
                className="vdor-glass-subtle rounded-xl inline-flex items-center overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => runSearch(term)}
                  className="px-3 py-1.5 text-xs hover:text-blue-600 dark:hover:text-sky-400 cursor-pointer"
                >
                  {term}
                </button>
                <button
                  type="button"
                  aria-label={`Remove ${term}`}
                  onClick={() => removeSearchHistory(term)}
                  className="pr-2 py-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="vdor-display text-lg font-semibold">
          {query ? `Results for "${query}"` : "Search Catalog"}
        </h1>
        <div className="flex gap-1.5 overflow-x-auto">
          {(["all", "videos", "channels", "playlists"] as const).map((f) => (
            <GlassChip
              key={f}
              label={f.charAt(0).toUpperCase() + f.slice(1)}
              active={filter === f}
              onClick={() => setRoute({ type: "search", query, filter: f })}
            />
          ))}
        </div>
      </div>

      {searching ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <GlassCard key={n} className="p-3 flex gap-4 animate-pulse">
              <div className="w-44 aspect-video rounded-xl bg-slate-300/40 dark:bg-slate-800/70" />
              <div className="flex-1 space-y-2 py-1">
                <div className="h-4 w-2/3 rounded bg-slate-300/40 dark:bg-slate-800/70" />
                <div className="h-3 w-1/3 rounded bg-slate-300/40 dark:bg-slate-800/70" />
              </div>
            </GlassCard>
          ))}
        </div>
      ) : (
        <>
          {(filter === "all" || filter === "channels") &&
            matchedChannels.length > 0 && (
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Channels
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {matchedChannels.map((ch) => (
                    <GlassCard
                      key={ch.id}
                      onClick={() =>
                        setRoute({ type: "channel", channelId: ch.id })
                      }
                      className="p-3.5 flex items-center gap-3"
                    >
                      <div
                        className="w-11 h-11 rounded-full shrink-0 flex items-center justify-center text-white font-bold text-sm"
                        style={{ backgroundColor: ch.avatarColor }}
                      >
                        {ch.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold truncate">
                          {ch.name}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {services[ch.serviceId].name} · {ch.subscribersText}
                        </div>
                      </div>
                    </GlassCard>
                  ))}
                </div>
              </div>
            )}

          {(filter === "all" || filter === "playlists") &&
            matchedPlaylists.length > 0 && (
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Playlists
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {matchedPlaylists.map((pl) => (
                    <GlassCard
                      key={pl.id}
                      onClick={() =>
                        setRoute({ type: "playlist", playlistId: pl.id })
                      }
                      className="p-3.5 flex items-center gap-3"
                    >
                      <div className="w-10 h-10 rounded-xl bg-blue-600/15 text-blue-600 dark:text-sky-400 flex items-center justify-center">
                        <ListVideo className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold">{pl.name}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 vdor-mono">
                          {pl.streamIds.length} streams
                        </div>
                      </div>
                    </GlassCard>
                  ))}
                </div>
              </div>
            )}

          {(filter === "all" || filter === "videos") && (
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 vdor-mono">
                Streams ({matchedStreams.length})
              </div>
              {matchedStreams.length === 0 ? (
                <GlassCard className="p-10 text-center space-y-3">
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    No streams matched &quot;{query}&quot;.
                  </p>
                  <GlassButton
                    size="sm"
                    onClick={() => runSearch("")}
                  >
                    Reset search
                  </GlassButton>
                </GlassCard>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                  {matchedStreams.map((s) => (
                    <StreamCard key={s.id} stream={s} viewMode="list" />
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function ChannelView({ channelId }: { channelId: string }) {
  const {
    channels,
    streams,
    services,
    isSubscribed,
    toggleSubscription,
    setRoute,
  } = useApp();

  const [tab, setTab] = useState<"videos" | "about">("videos");
  const channel = channels.find((c) => c.id === channelId);

  if (!channel) {
    return (
      <GlassCard className="p-8 text-center space-y-3">
        <p className="text-sm">Channel not found.</p>
        <GlassButton
          size="sm"
          variant="primary"
          onClick={() => setRoute({ type: "home" })}
        >
          Back to Discover
        </GlassButton>
      </GlassCard>
    );
  }

  const channelStreams = streams.filter((s) => s.channelId === channel.id);
  const subscribed = isSubscribed(channel.id);

  return (
    <div className="space-y-6">
      <GlassButton
        size="sm"
        variant="ghost"
        onClick={() => setRoute({ type: "library", subTab: "subscriptions" })}
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </GlassButton>

      <GlassCard className="overflow-hidden">
        <div
          className="h-32 sm:h-40 w-full"
          style={{
            backgroundImage: `linear-gradient(125deg, ${channel.bannerColors[0]}, ${channel.bannerColors[1]})`,
          }}
        />
        <div className="p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-2xl border-2 border-white/80 dark:border-slate-900 flex items-center justify-center text-white text-xl font-bold -mt-10 shadow-lg"
              style={{ backgroundColor: channel.avatarColor }}
            >
              {channel.name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h1 className="vdor-display text-xl font-bold">{channel.name}</h1>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {services[channel.serviceId].name} · {channel.subscribersText} ·{" "}
                {channel.videoCountText}
              </div>
            </div>
          </div>

          <GlassButton
            size="sm"
            variant={subscribed ? "secondary" : "primary"}
            onClick={() => toggleSubscription(channel.id)}
          >
            {subscribed ? "Subscribed" : "Subscribe"}
          </GlassButton>
        </div>

        <div className="px-5 pb-3 border-t border-slate-200/70 dark:border-slate-800/80 pt-3 flex gap-2">
          <GlassTab
            label={`Videos (${channelStreams.length})`}
            active={tab === "videos"}
            onClick={() => setTab("videos")}
          />
          <GlassTab
            label="About"
            active={tab === "about"}
            onClick={() => setTab("about")}
          />
        </div>
      </GlassCard>

      {tab === "videos" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {channelStreams.map((s) => (
            <StreamCard key={s.id} stream={s} viewMode="grid" />
          ))}
        </div>
      ) : (
        <GlassCard className="p-6 text-sm leading-relaxed whitespace-pre-line text-slate-700 dark:text-slate-300 max-w-[70ch]">
          {channel.description}
        </GlassCard>
      )}
    </div>
  );
}

export function PlaylistDetailView({ playlistId }: { playlistId: string }) {
  const {
    playlists,
    streams,
    playPlaylist,
    removeStreamFromPlaylist,
    setRoute,
  } = useApp();

  const pl = playlists.find((p) => p.id === playlistId);
  if (!pl) {
    return (
      <GlassCard className="p-8 text-center space-y-3">
        <p className="text-sm">Playlist not found.</p>
        <GlassButton
          size="sm"
          variant="primary"
          onClick={() => setRoute({ type: "library", subTab: "playlists" })}
        >
          Back to Playlists
        </GlassButton>
      </GlassCard>
    );
  }

  const plStreams = pl.streamIds
    .map((id) => streams.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  return (
    <div className="space-y-5">
      <GlassButton
        size="sm"
        variant="ghost"
        onClick={() => setRoute({ type: "library", subTab: "playlists" })}
      >
        <ArrowLeft className="w-4 h-4" /> Back to Playlists
      </GlassButton>

      <GlassCard className="p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="vdor-display text-xl font-bold">{pl.name}</h1>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            <span className="vdor-mono">{plStreams.length}</span> streams ·{" "}
            {pl.isRemoteBookmark && pl.uploaderName
              ? `Bookmarked from ${pl.uploaderName}`
              : "Local playlist"}
          </div>
        </div>
        <div className="flex gap-2">
          <GlassButton
            size="sm"
            variant="primary"
            disabled={plStreams.length === 0}
            onClick={() => playPlaylist(pl.streamIds, false)}
          >
            <Play className="w-3.5 h-3.5 fill-white" /> Play all
          </GlassButton>
          <GlassButton
            size="sm"
            disabled={plStreams.length === 0}
            onClick={() => playPlaylist(pl.streamIds, true)}
          >
            <Shuffle className="w-3.5 h-3.5" /> Shuffle
          </GlassButton>
        </div>
      </GlassCard>

      {plStreams.length === 0 ? (
        <GlassCard className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          This playlist is empty. Save streams from any video card to build this
          collection.
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {plStreams.map((s) => (
            <StreamCard
              key={s.id}
              stream={s}
              viewMode="list"
              onRemoveFromPlaylist={
                !pl.isRemoteBookmark
                  ? () => removeStreamFromPlaylist(pl.id, s.id)
                  : undefined
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function DownloadsView() {
  const {
    downloads,
    togglePauseDownload,
    removeDownload,
    clearCompletedDownloads,
  } = useApp();
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");

  const visible = useMemo(() => {
    if (filter === "active") {
      return downloads.filter((d) => d.status !== "completed");
    }
    if (filter === "completed") {
      return downloads.filter((d) => d.status === "completed");
    }
    return downloads;
  }, [downloads, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Download className="w-5 h-5 text-blue-500" />
          <h1 className="vdor-display text-2xl font-bold">Downloads</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <GlassChip
            label="All"
            active={filter === "all"}
            onClick={() => setFilter("all")}
          />
          <GlassChip
            label="Active"
            active={filter === "active"}
            onClick={() => setFilter("active")}
          />
          <GlassChip
            label="Completed"
            active={filter === "completed"}
            onClick={() => setFilter("completed")}
          />
          {downloads.some((d) => d.status === "completed") && (
            <GlassButton size="sm" onClick={clearCompletedDownloads}>
              Clear finished
            </GlassButton>
          )}
        </div>
      </div>

      {visible.length === 0 ? (
        <GlassCard className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          No downloads in this view. Open any stream&apos;s Download sheet to
          save video, audio, or subtitles.
        </GlassCard>
      ) : (
        <div className="space-y-3">
          {visible.map((dl) => (
            <GlassCard key={dl.id} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">
                    {dl.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 vdor-mono">
                    {dl.channelName} · {dl.formatLabel} · {dl.totalMb} MB
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {dl.status !== "completed" ? (
                    <GlassIconButton
                      label={dl.status === "paused" ? "Resume" : "Pause"}
                      onClick={() => togglePauseDownload(dl.id)}
                    >
                      {dl.status === "paused" ? (
                        <Play className="w-4 h-4" />
                      ) : (
                        <Pause className="w-4 h-4" />
                      )}
                    </GlassIconButton>
                  ) : (
                    <CheckCircle2 className="w-5 h-5 text-sky-400 mr-1" />
                  )}
                  <GlassIconButton
                    label="Delete download"
                    onClick={() => removeDownload(dl.id)}
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </GlassIconButton>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="h-2 w-full rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-600 to-sky-400 transition-all duration-300"
                    style={{ width: `${dl.progress}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 vdor-mono">
                  <span className="capitalize">{dl.status}</span>
                  <span>{dl.progress}%</span>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}

export function SettingsView() {
  const {
    settings,
    updateSettings,
    services,
    clearHistory,
    clearSearchHistory,
    wipeMetadataCache,
    setRoute,
  } = useApp();

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="vdor-display text-2xl font-bold">Settings</h1>
        <GlassButton size="sm" onClick={() => setRoute({ type: "about" })}>
          About VDOR
        </GlassButton>
      </div>

      {/* Appearance & Theme */}
      <GlassCard className="p-5 space-y-4">
        <h2 className="vdor-display text-sm font-semibold text-blue-600 dark:text-sky-400">
          Appearance &amp; Theme
        </h2>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium">Theme mode</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Choose Light, Dark, or follow system appearance
            </div>
          </div>
          <div className="vdor-glass-subtle p-1 rounded-xl flex gap-1">
            {(["light", "dark", "system"] as ThemeMode[]).map((mode) => (
              <GlassTab
                key={mode}
                label={
                  mode === "system"
                    ? "System"
                    : mode.charAt(0).toUpperCase() + mode.slice(1)
                }
                active={settings.theme === mode}
                onClick={() => updateSettings({ theme: mode })}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-200/70 dark:border-slate-800/80">
          <div>
            <div className="text-sm font-medium">Default feed layout</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Switch between spacious cards or compact rows
            </div>
          </div>
          <div className="vdor-glass-subtle p-1 rounded-xl flex gap-1">
            {(["grid", "list"] as ViewMode[]).map((m) => (
              <GlassTab
                key={m}
                label={m === "grid" ? "Grid" : "List"}
                active={settings.viewMode === m}
                onClick={() => updateSettings({ viewMode: m })}
              />
            ))}
          </div>
        </div>
      </GlassCard>

      {/* Playback & Video */}
      <GlassCard className="p-5 space-y-4">
        <h2 className="vdor-display text-sm font-semibold text-blue-600 dark:text-sky-400">
          Playback, Video &amp; Audio
        </h2>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium">Default streaming source</div>
          </div>
          <select
            value={settings.defaultService}
            onChange={(e) =>
              updateSettings({ defaultService: e.target.value as ServiceId })
            }
            className="px-3.5 py-2 rounded-xl text-sm border border-slate-200/80 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/80 cursor-pointer"
          >
            {Object.values(services).map((svc) => (
              <option key={svc.id} value={svc.id}>
                {svc.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium">Default video quality</div>
          </div>
          <select
            value={settings.defaultResolution}
            onChange={(e) =>
              updateSettings({ defaultResolution: e.target.value })
            }
            className="px-3.5 py-2 rounded-xl text-sm border border-slate-200/80 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/80 cursor-pointer vdor-mono"
          >
            {["1080p", "720p", "480p", "360p"].map((q) => (
              <option key={q} value={q}>
                {q}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium">Seek step interval</div>
          </div>
          <select
            value={settings.seekDurationSeconds}
            onChange={(e) =>
              updateSettings({ seekDurationSeconds: Number(e.target.value) })
            }
            className="px-3.5 py-2 rounded-xl text-sm border border-slate-200/80 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/80 cursor-pointer vdor-mono"
          >
            {[5, 10, 15, 25, 30].map((s) => (
              <option key={s} value={s}>
                {s}s
              </option>
            ))}
          </select>
        </div>

        {(
          [
            {
              key: "autoEnqueue",
              label: "Auto-enqueue next stream",
              sub: "Queue related streams automatically during playback",
            },
            {
              key: "subtitlesEnabled",
              label: "Show subtitles by default",
              sub: "Display closed captions when available",
            },
            {
              key: "showComments",
              label: "Show comments",
              sub: "Display community comments on video detail pages",
            },
            {
              key: "showDescription",
              label: "Show description & chapters",
              sub: "Display timestamps, links, and chapter markers",
            },
            {
              key: "showMetaInfo",
              label: "Show topic metadata",
              sub: "Show clickable hashtag topics below descriptions",
            },
          ] as const
        ).map((item) => (
          <label
            key={item.key}
            className="flex items-center justify-between gap-4 pt-2 border-t border-slate-200/70 dark:border-slate-800/80 cursor-pointer"
          >
            <div>
              <div className="text-sm font-medium">{item.label}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {item.sub}
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings[item.key]}
              onChange={(e) => updateSettings({ [item.key]: e.target.checked })}
              className="w-4 h-4 accent-blue-600 cursor-pointer"
            />
          </label>
        ))}
      </GlassCard>

      {/* Privacy & Storage */}
      <GlassCard className="p-5 space-y-4">
        <h2 className="vdor-display text-sm font-semibold text-blue-600 dark:text-sky-400">
          Privacy &amp; Storage
        </h2>

        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <div>
            <div className="text-sm font-medium">Record watch history</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Keep local playback progress and history
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.recordWatchHistory}
            onChange={(e) =>
              updateSettings({ recordWatchHistory: e.target.checked })
            }
            className="w-4 h-4 accent-blue-600 cursor-pointer"
          />
        </label>

        <label className="flex items-center justify-between gap-4 pt-2 border-t border-slate-200/70 dark:border-slate-800/80 cursor-pointer">
          <div>
            <div className="text-sm font-medium">Record search history</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Save recent queries locally for quick suggestions
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.recordSearchHistory}
            onChange={(e) =>
              updateSettings({ recordSearchHistory: e.target.checked })
            }
            className="w-4 h-4 accent-blue-600 cursor-pointer"
          />
        </label>

        <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-200/70 dark:border-slate-800/80">
          <GlassButton size="sm" onClick={clearHistory}>
            Clear watch history
          </GlassButton>
          <GlassButton size="sm" onClick={clearSearchHistory}>
            Clear search history
          </GlassButton>
          <GlassButton size="sm" onClick={wipeMetadataCache}>
            Clear metadata cache
          </GlassButton>
        </div>
      </GlassCard>
    </div>
  );
}

export function AboutView() {
  return (
    <GlassCard className="max-w-2xl p-6 space-y-4">
      <div className="flex items-center gap-3.5">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-sky-400 flex items-center justify-center text-white shadow-lg shadow-blue-600/25">
          <svg viewBox="0 0 24 24" className="w-6 h-6 fill-white">
            <path d="M8 5v14l11-7z" />
          </svg>
        </div>
        <div>
          <h1 className="vdor-display text-xl font-bold">VDOR</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Privacy-first streaming experience · GPL-3.0-or-later
          </p>
        </div>
      </div>

      <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
        VDOR is a modern, distraction-free media client featuring a translucent
        Glassmorphism interface, independent Light and Dark themes, chaptered
        video &amp; audio playback, local playlists, subscriptions, and download
        management.
      </p>

      <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400 space-y-1">
        <div>
          Based on the open-source NewPipe project ecosystem. Original
          copyright notices and GPL-3.0-or-later license terms are preserved in{" "}
          <span className="vdor-mono">LICENSE</span>.
        </div>
      </div>
    </GlassCard>
  );
}
