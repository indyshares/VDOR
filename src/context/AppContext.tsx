"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  INITIAL_CHANNELS,
  INITIAL_FEED_GROUPS,
  INITIAL_PLAYLISTS,
  INITIAL_STREAMS,
  SERVICES,
} from "@/data/catalog";
import type {
  AppSettings,
  ChannelItem,
  DownloadMission,
  FeedGroup,
  HistoryEntry,
  PageRoute,
  Playlist,
  ServiceId,
  StreamFormat,
  StreamItem,
} from "@/types/vdor";

const STORAGE_KEY = "vdor_glass_state_v2";

const DEFAULT_SETTINGS: AppSettings = {
  theme: "dark",
  defaultService: "youtube",
  viewMode: "grid",
  seekDurationSeconds: 10,
  showComments: true,
  showDescription: true,
  showMetaInfo: true,
  autoEnqueue: true,
  recordWatchHistory: true,
  recordSearchHistory: true,
  defaultResolution: "1080p",
  subtitlesEnabled: false,
  reducedMotion: false,
};

interface PersistedState {
  subscribedChannelIds: string[];
  feedGroups: FeedGroup[];
  playlists: Playlist[];
  history: HistoryEntry[];
  searchHistory: string[];
  downloads: DownloadMission[];
  settings: AppSettings;
  feedLastUpdated: number;
}

const DEFAULT_PERSISTED: PersistedState = {
  subscribedChannelIds: ["ch-bbc", "ch-ltt", "ch-mkbhd", "ch-blender"],
  feedGroups: INITIAL_FEED_GROUPS,
  playlists: INITIAL_PLAYLISTS,
  history: [
    {
      streamId: "vid-bbc-ocean",
      watchedAt: Date.now() - 3600 * 1000 * 5,
      watchCount: 2,
      progressSeconds: 310,
    },
    {
      streamId: "vid-big-buck-bunny",
      watchedAt: Date.now() - 3600 * 1000 * 24,
      watchCount: 1,
      progressSeconds: 145,
    },
  ],
  searchHistory: ["Blender", "10GbE server", "Bioluminescent", "PeerTube"],
  downloads: [
    {
      id: "dl-seed-1",
      streamId: "vid-big-buck-bunny",
      title: "Alpine Meadow — 4K Open Cinema & Lighting Breakdown",
      channelName: "Blender Studio",
      kind: "video",
      formatLabel: "720p MP4 (H.264)",
      totalMb: 78.2,
      progress: 100,
      status: "completed",
      createdAt: Date.now() - 3600 * 1000 * 12,
    },
  ],
  settings: DEFAULT_SETTINGS,
  feedLastUpdated: Date.now() - 1000 * 60 * 18,
};

export interface ToastMessage {
  id: string;
  text: string;
}

interface AppContextValue {
  services: typeof SERVICES;
  channels: ChannelItem[];
  streams: StreamItem[];
  activeService: ServiceId;
  setActiveService: (serviceId: ServiceId) => void;
  activeKiosk: string;
  setActiveKiosk: (kiosk: string) => void;
  resolvedTheme: "light" | "dark";

  route: PageRoute;
  setRoute: (route: PageRoute) => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  searchModalOpen: boolean;
  setSearchModalOpen: (open: boolean) => void;

  subscribedChannelIds: string[];
  toggleSubscription: (channelId: string) => void;
  isSubscribed: (channelId: string) => boolean;
  feedGroups: FeedGroup[];
  createFeedGroup: (
    name: string,
    icon: FeedGroup["icon"],
    channelIds: string[]
  ) => void;
  deleteFeedGroup: (groupId: string) => void;
  feedLastUpdated: number;
  refreshFeed: () => void;

  playlists: Playlist[];
  createPlaylist: (name: string, initialStreamId?: string) => string;
  renamePlaylist: (playlistId: string, name: string) => void;
  deletePlaylist: (playlistId: string) => void;
  addStreamToPlaylist: (playlistId: string, streamId: string) => void;
  removeStreamFromPlaylist: (playlistId: string, streamId: string) => void;

  history: HistoryEntry[];
  recordWatch: (streamId: string, progressSeconds?: number) => void;
  markAsWatched: (streamId: string) => void;
  clearHistory: () => void;
  searchHistory: string[];
  addSearchHistory: (query: string) => void;
  removeSearchHistory: (query: string) => void;
  clearSearchHistory: () => void;

  currentStream: StreamItem | null;
  queue: StreamItem[];
  queueIndex: number;
  isPlaying: boolean;
  isPlayerMinimized: boolean;
  isBackgroundAudio: boolean;
  isPopupMini: boolean;
  playbackRate: number;
  selectedQuality: string;
  seekRequestSeconds: number | null;
  playStream: (
    stream: StreamItem,
    options?: { background?: boolean; popup?: boolean; replaceQueue?: boolean }
  ) => void;
  playPlaylist: (streamIds: string[], shuffle?: boolean) => void;
  enqueueStream: (stream: StreamItem) => void;
  playNext: () => void;
  playPrevious: () => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
  setIsPlaying: (playing: boolean) => void;
  setIsPlayerMinimized: (minimized: boolean) => void;
  setIsBackgroundAudio: (bg: boolean) => void;
  setIsPopupMini: (popup: boolean) => void;
  setPlaybackRate: (rate: number) => void;
  setSelectedQuality: (q: string) => void;
  requestSeek: (seconds: number) => void;
  clearSeekRequest: () => void;
  closePlayer: () => void;

  addToPlaylistStream: StreamItem | null;
  setAddToPlaylistStream: (stream: StreamItem | null) => void;
  downloadModalStream: StreamItem | null;
  setDownloadModalStream: (stream: StreamItem | null) => void;

  downloads: DownloadMission[];
  startDownload: (stream: StreamItem, format: StreamFormat) => void;
  togglePauseDownload: (id: string) => void;
  removeDownload: (id: string) => void;
  clearCompletedDownloads: () => void;

  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  wipeMetadataCache: () => void;
  toasts: ToastMessage[];
  showToast: (text: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [persisted, setPersisted] = useState<PersistedState>(DEFAULT_PERSISTED);
  const [hydrated, setHydrated] = useState(false);

  const [activeService, setActiveServiceState] = useState<ServiceId>("youtube");
  const [activeKiosk, setActiveKiosk] = useState<string>("Trending");
  const [route, setRoute] = useState<PageRoute>({ type: "home" });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [systemPrefersDark, setSystemPrefersDark] = useState(true);

  const [queue, setQueue] = useState<StreamItem[]>([]);
  const [queueIndex, setQueueIndex] = useState<number>(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPlayerMinimized, setIsPlayerMinimized] = useState(false);
  const [isBackgroundAudio, setIsBackgroundAudio] = useState(false);
  const [isPopupMini, setIsPopupMini] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [selectedQuality, setSelectedQuality] = useState("1080p");
  const [seekRequestSeconds, setSeekRequestSeconds] = useState<number | null>(
    null
  );

  const [addToPlaylistStream, setAddToPlaylistStream] =
    useState<StreamItem | null>(null);
  const [downloadModalStream, setDownloadModalStream] =
    useState<StreamItem | null>(null);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((text: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  }, []);

  // Watch system prefers-color-scheme
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setSystemPrefersDark(mq.matches);
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Load persisted state
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        const mergedSettings: AppSettings = {
          ...DEFAULT_SETTINGS,
          ...(parsed.settings ?? {}),
        };
        setPersisted({
          ...DEFAULT_PERSISTED,
          ...parsed,
          settings: mergedSettings,
        });
        setActiveServiceState(mergedSettings.defaultService);
        setActiveKiosk(SERVICES[mergedSettings.defaultService].kiosks[0]);
      }
    } catch {
      // ignore storage read error
    }
    setHydrated(true);
  }, []);

  // Save persisted state
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // ignore storage write error
    }
  }, [persisted, hydrated]);

  const resolvedTheme: "light" | "dark" =
    persisted.settings.theme === "system"
      ? systemPrefersDark
        ? "dark"
        : "light"
      : persisted.settings.theme;

  // Apply .dark class to <html> cleanly (no !important inversion hacks)
  useEffect(() => {
    const root = document.documentElement;
    if (resolvedTheme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [resolvedTheme]);

  // Simulate active download progress
  useEffect(() => {
    const hasActive = persisted.downloads.some(
      (d) => d.status === "downloading" || d.status === "queued"
    );
    if (!hasActive) return;

    const timer = window.setInterval(() => {
      setPersisted((prev) => ({
        ...prev,
        downloads: prev.downloads.map((d) => {
          if (d.status === "queued") {
            return { ...d, status: "downloading", progress: 8 };
          }
          if (d.status === "downloading") {
            const nextProgress = Math.min(100, d.progress + 14);
            return {
              ...d,
              progress: nextProgress,
              status: nextProgress >= 100 ? "completed" : "downloading",
            };
          }
          return d;
        }),
      }));
    }, 650);

    return () => window.clearInterval(timer);
  }, [persisted.downloads]);

  const setActiveService = useCallback((serviceId: ServiceId) => {
    setActiveServiceState(serviceId);
    setActiveKiosk(SERVICES[serviceId].kiosks[0]);
  }, []);

  const toggleSubscription = useCallback(
    (channelId: string) => {
      const ch = INITIAL_CHANNELS.find((c) => c.id === channelId);
      const already = persisted.subscribedChannelIds.includes(channelId);
      setPersisted((prev) => {
        const exists = prev.subscribedChannelIds.includes(channelId);
        const nextIds = exists
          ? prev.subscribedChannelIds.filter((id) => id !== channelId)
          : [...prev.subscribedChannelIds, channelId];
        return { ...prev, subscribedChannelIds: nextIds };
      });
      showToast(
        already
          ? `Unsubscribed from ${ch?.name ?? "channel"}`
          : `Subscribed to ${ch?.name ?? "channel"}`
      );
    },
    [persisted.subscribedChannelIds, showToast]
  );

  const isSubscribed = useCallback(
    (channelId: string) => persisted.subscribedChannelIds.includes(channelId),
    [persisted.subscribedChannelIds]
  );

  const createFeedGroup = useCallback(
    (name: string, icon: FeedGroup["icon"], channelIds: string[]) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const newGroup: FeedGroup = {
        id: `fg-${Date.now()}`,
        name: trimmed,
        icon,
        channelIds,
      };
      setPersisted((prev) => ({
        ...prev,
        feedGroups: [...prev.feedGroups, newGroup],
      }));
      showToast(`Created group "${trimmed}"`);
    },
    [showToast]
  );

  const deleteFeedGroup = useCallback(
    (groupId: string) => {
      setPersisted((prev) => ({
        ...prev,
        feedGroups: prev.feedGroups.filter((g) => g.id !== groupId),
      }));
      showToast("Feed group deleted");
    },
    [showToast]
  );

  const refreshFeed = useCallback(() => {
    setPersisted((prev) => ({ ...prev, feedLastUpdated: Date.now() }));
    showToast("Feed updated");
  }, [showToast]);

  const createPlaylist = useCallback(
    (name: string, initialStreamId?: string) => {
      const trimmed = name.trim() || "New Playlist";
      const id = `pl-${Date.now()}`;
      const newPl: Playlist = {
        id,
        name: trimmed,
        streamIds: initialStreamId ? [initialStreamId] : [],
        createdAt: Date.now(),
      };
      setPersisted((prev) => ({
        ...prev,
        playlists: [newPl, ...prev.playlists],
      }));
      showToast(`Created playlist "${trimmed}"`);
      return id;
    },
    [showToast]
  );

  const renamePlaylist = useCallback((playlistId: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setPersisted((prev) => ({
      ...prev,
      playlists: prev.playlists.map((p) =>
        p.id === playlistId ? { ...p, name: trimmed } : p
      ),
    }));
  }, []);

  const deletePlaylist = useCallback(
    (playlistId: string) => {
      setPersisted((prev) => ({
        ...prev,
        playlists: prev.playlists.filter((p) => p.id !== playlistId),
      }));
      showToast("Playlist deleted");
    },
    [showToast]
  );

  const addStreamToPlaylist = useCallback(
    (playlistId: string, streamId: string) => {
      const pl = persisted.playlists.find((p) => p.id === playlistId);
      setPersisted((prev) => ({
        ...prev,
        playlists: prev.playlists.map((p) => {
          if (p.id !== playlistId) return p;
          if (p.streamIds.includes(streamId)) return p;
          return { ...p, streamIds: [...p.streamIds, streamId] };
        }),
      }));
      showToast(`Saved to ${pl?.name ?? "playlist"}`);
    },
    [persisted.playlists, showToast]
  );

  const removeStreamFromPlaylist = useCallback(
    (playlistId: string, streamId: string) => {
      setPersisted((prev) => ({
        ...prev,
        playlists: prev.playlists.map((p) =>
          p.id === playlistId
            ? { ...p, streamIds: p.streamIds.filter((id) => id !== streamId) }
            : p
        ),
      }));
    },
    []
  );

  const recordWatch = useCallback(
    (streamId: string, progressSeconds = 0) => {
      if (!persisted.settings.recordWatchHistory) return;
      setPersisted((prev) => {
        const existing = prev.history.find((h) => h.streamId === streamId);
        const others = prev.history.filter((h) => h.streamId !== streamId);
        const nextEntry: HistoryEntry = {
          streamId,
          watchedAt: Date.now(),
          watchCount: existing ? existing.watchCount + 1 : 1,
          progressSeconds:
            progressSeconds > 0
              ? progressSeconds
              : existing?.progressSeconds ?? 0,
        };
        return { ...prev, history: [nextEntry, ...others] };
      });
    },
    [persisted.settings.recordWatchHistory]
  );

  const markAsWatched = useCallback(
    (streamId: string) => {
      const stream = INITIAL_STREAMS.find((s) => s.id === streamId);
      if (!stream) return;
      recordWatch(streamId, stream.durationSeconds || 1);
      showToast("Marked as watched");
    },
    [recordWatch, showToast]
  );

  const clearHistory = useCallback(() => {
    setPersisted((prev) => ({ ...prev, history: [] }));
    showToast("Watch history cleared");
  }, [showToast]);

  const addSearchHistory = useCallback(
    (query: string) => {
      const trimmed = query.trim();
      if (!trimmed || !persisted.settings.recordSearchHistory) return;
      setPersisted((prev) => ({
        ...prev,
        searchHistory: [
          trimmed,
          ...prev.searchHistory.filter(
            (q) => q.toLowerCase() !== trimmed.toLowerCase()
          ),
        ].slice(0, 15),
      }));
    },
    [persisted.settings.recordSearchHistory]
  );

  const removeSearchHistory = useCallback((query: string) => {
    setPersisted((prev) => ({
      ...prev,
      searchHistory: prev.searchHistory.filter((q) => q !== query),
    }));
  }, []);

  const clearSearchHistory = useCallback(() => {
    setPersisted((prev) => ({ ...prev, searchHistory: [] }));
    showToast("Search history cleared");
  }, [showToast]);

  const playStream = useCallback(
    (
      stream: StreamItem,
      options?: { background?: boolean; popup?: boolean; replaceQueue?: boolean }
    ) => {
      setQueue((prev) => {
        if (options?.replaceQueue || prev.length === 0) {
          const related = persisted.settings.autoEnqueue
            ? INITIAL_STREAMS.filter(
                (s) => s.id !== stream.id && s.serviceId === stream.serviceId
              ).slice(0, 3)
            : [];
          setQueueIndex(0);
          return [stream, ...related];
        }
        const existingIdx = prev.findIndex((s) => s.id === stream.id);
        if (existingIdx !== -1) {
          setQueueIndex(existingIdx);
          return prev;
        }
        const next = [stream, ...prev];
        setQueueIndex(0);
        return next;
      });
      setIsPlaying(true);
      setIsBackgroundAudio(Boolean(options?.background));
      setIsPopupMini(Boolean(options?.popup));
      setIsPlayerMinimized(Boolean(options?.background || options?.popup));
      setSelectedQuality(persisted.settings.defaultResolution);
      recordWatch(stream.id, 0);
    },
    [
      persisted.settings.autoEnqueue,
      persisted.settings.defaultResolution,
      recordWatch,
    ]
  );

  const playPlaylist = useCallback(
    (streamIds: string[], shuffle = false) => {
      const items = streamIds
        .map((id) => INITIAL_STREAMS.find((s) => s.id === id))
        .filter((s): s is StreamItem => Boolean(s));
      if (items.length === 0) return;
      const ordered = shuffle
        ? [...items].sort(() => Math.random() - 0.5)
        : items;
      setQueue(ordered);
      setQueueIndex(0);
      setIsPlaying(true);
      setIsBackgroundAudio(false);
      setIsPopupMini(false);
      setIsPlayerMinimized(false);
      recordWatch(ordered[0].id, 0);
    },
    [recordWatch]
  );

  const enqueueStream = useCallback(
    (stream: StreamItem) => {
      setQueue((prev) => {
        if (prev.some((s) => s.id === stream.id)) {
          return prev;
        }
        if (prev.length === 0) {
          setQueueIndex(0);
          setIsPlaying(true);
          setIsPlayerMinimized(true);
        }
        return [...prev, stream];
      });
      showToast(`Added "${stream.title}" to queue`);
    },
    [showToast]
  );

  const playNext = useCallback(() => {
    setQueueIndex((idx) => {
      if (idx + 1 < queue.length) {
        const nextStream = queue[idx + 1];
        if (nextStream) recordWatch(nextStream.id, 0);
        setIsPlaying(true);
        return idx + 1;
      }
      setIsPlaying(false);
      return idx;
    });
  }, [queue, recordWatch]);

  const playPrevious = useCallback(() => {
    setQueueIndex((idx) => {
      if (idx - 1 >= 0) {
        const prevStream = queue[idx - 1];
        if (prevStream) recordWatch(prevStream.id, 0);
        setIsPlaying(true);
        return idx - 1;
      }
      return idx;
    });
  }, [queue, recordWatch]);

  const removeFromQueue = useCallback(
    (index: number) => {
      setQueue((prev) => prev.filter((_, i) => i !== index));
      if (index < queueIndex) {
        setQueueIndex((i) => Math.max(0, i - 1));
      } else if (index === queueIndex && queue.length <= 1) {
        setQueueIndex(-1);
        setIsPlaying(false);
      }
    },
    [queue.length, queueIndex]
  );

  const clearQueue = useCallback(() => {
    setQueue([]);
    setQueueIndex(-1);
    setIsPlaying(false);
    setIsPlayerMinimized(false);
    setIsBackgroundAudio(false);
    setIsPopupMini(false);
  }, []);

  const closePlayer = useCallback(() => {
    setQueue([]);
    setQueueIndex(-1);
    setIsPlaying(false);
    setIsPlayerMinimized(false);
    setIsBackgroundAudio(false);
    setIsPopupMini(false);
  }, []);

  const requestSeek = useCallback((seconds: number) => {
    setSeekRequestSeconds(seconds);
  }, []);

  const clearSeekRequest = useCallback(() => {
    setSeekRequestSeconds(null);
  }, []);

  const startDownload = useCallback(
    (stream: StreamItem, format: StreamFormat) => {
      const mission: DownloadMission = {
        id: `dl-${Date.now()}`,
        streamId: stream.id,
        title: stream.title,
        channelName: stream.channelName,
        kind: format.kind,
        formatLabel: format.label,
        totalMb: format.sizeMb,
        progress: 0,
        status: "queued",
        createdAt: Date.now(),
      };
      setPersisted((prev) => ({
        ...prev,
        downloads: [mission, ...prev.downloads],
      }));
      showToast(`Download queued: ${format.label}`);
    },
    [showToast]
  );

  const togglePauseDownload = useCallback((id: string) => {
    setPersisted((prev) => ({
      ...prev,
      downloads: prev.downloads.map((d) => {
        if (d.id !== id || d.status === "completed") return d;
        return {
          ...d,
          status: d.status === "paused" ? "downloading" : "paused",
        };
      }),
    }));
  }, []);

  const removeDownload = useCallback((id: string) => {
    setPersisted((prev) => ({
      ...prev,
      downloads: prev.downloads.filter((d) => d.id !== id),
    }));
  }, []);

  const clearCompletedDownloads = useCallback(() => {
    setPersisted((prev) => ({
      ...prev,
      downloads: prev.downloads.filter((d) => d.status !== "completed"),
    }));
    showToast("Cleared completed downloads");
  }, [showToast]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setPersisted((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const wipeMetadataCache = useCallback(() => {
    showToast("Metadata & thumbnail cache cleared");
  }, [showToast]);

  const currentStream = useMemo(
    () => (queueIndex >= 0 && queueIndex < queue.length ? queue[queueIndex] : null),
    [queue, queueIndex]
  );

  const value: AppContextValue = {
    services: SERVICES,
    channels: INITIAL_CHANNELS,
    streams: INITIAL_STREAMS,
    activeService,
    setActiveService,
    activeKiosk,
    setActiveKiosk,
    resolvedTheme,
    route,
    setRoute,
    drawerOpen,
    setDrawerOpen,
    searchModalOpen,
    setSearchModalOpen,
    subscribedChannelIds: persisted.subscribedChannelIds,
    toggleSubscription,
    isSubscribed,
    feedGroups: persisted.feedGroups,
    createFeedGroup,
    deleteFeedGroup,
    feedLastUpdated: persisted.feedLastUpdated,
    refreshFeed,
    playlists: persisted.playlists,
    createPlaylist,
    renamePlaylist,
    deletePlaylist,
    addStreamToPlaylist,
    removeStreamFromPlaylist,
    history: persisted.history,
    recordWatch,
    markAsWatched,
    clearHistory,
    searchHistory: persisted.searchHistory,
    addSearchHistory,
    removeSearchHistory,
    clearSearchHistory,
    currentStream,
    queue,
    queueIndex,
    isPlaying,
    isPlayerMinimized,
    isBackgroundAudio,
    isPopupMini,
    playbackRate,
    selectedQuality,
    seekRequestSeconds,
    playStream,
    playPlaylist,
    enqueueStream,
    playNext,
    playPrevious,
    removeFromQueue,
    clearQueue,
    setIsPlaying,
    setIsPlayerMinimized,
    setIsBackgroundAudio,
    setIsPopupMini,
    setPlaybackRate,
    setSelectedQuality,
    requestSeek,
    clearSeekRequest,
    closePlayer,
    addToPlaylistStream,
    setAddToPlaylistStream,
    downloadModalStream,
    setDownloadModalStream,
    downloads: persisted.downloads,
    startDownload,
    togglePauseDownload,
    removeDownload,
    clearCompletedDownloads,
    settings: persisted.settings,
    updateSettings,
    wipeMetadataCache,
    toasts,
    showToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
