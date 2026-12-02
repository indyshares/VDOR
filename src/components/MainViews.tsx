"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import {
  Bookmark,
  BookmarkPlus,
  Check,
  FolderPlus,
  Globe,
  Headphones,
  History,
  LayoutGrid,
  List,
  ListVideo,
  Music,
  Play,
  Plus,
  RefreshCw,
  Rss,
  Shuffle,
  Star,
  Trash2,
  Tv,
} from "lucide-react";
import { formatDuration, formatViewCount } from "@/data/catalog";
import { THUMBNAIL_ASSETS } from "@/data/thumbnails";
import { useApp } from "@/context/AppContext";
import { StreamCard } from "@/components/StreamCard";
import {
  GlassButton,
  GlassCard,
  GlassChip,
  GlassIconButton,
  GlassTab,
} from "@/components/glass/GlassSystem";
import type { FeedGroup, LibrarySubTab, ServiceId } from "@/types/vdor";

function GroupIcon({ icon }: { icon: FeedGroup["icon"] }) {
  switch (icon) {
    case "tv":
      return <Tv className="w-4 h-4" />;
    case "music":
      return <Music className="w-4 h-4" />;
    case "headphones":
      return <Headphones className="w-4 h-4" />;
    case "bookmark":
      return <Bookmark className="w-4 h-4" />;
    case "globe":
      return <Globe className="w-4 h-4" />;
    default:
      return <Star className="w-4 h-4" />;
  }
}

export function HomeView() {
  const {
    services,
    activeService,
    setActiveService,
    activeKiosk,
    setActiveKiosk,
    streams,
    settings,
    updateSettings,
    playStream,
    setAddToPlaylistStream,
    playlists,
    setRoute,
  } = useApp();

  const [refreshing, setRefreshing] = useState(false);

  const currentService = services[activeService];
  const serviceStreams = useMemo(
    () => streams.filter((s) => s.serviceId === activeService),
    [streams, activeService]
  );

  const kioskStreams = useMemo(() => {
    const byKiosk = serviceStreams.filter((s) => s.kiosk === activeKiosk);
    return byKiosk.length > 0 ? byKiosk : serviceStreams;
  }, [serviceStreams, activeKiosk]);

  const heroStream = kioskStreams[0] ?? streams[0];
  const heroImg = heroStream?.thumbnailImageKey
    ? THUMBNAIL_ASSETS[heroStream.thumbnailImageKey]
    : null;

  const gridClass =
    settings.viewMode === "list"
      ? "grid grid-cols-1 gap-3"
      : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4";

  const triggerRefresh = () => {
    setRefreshing(true);
    window.setTimeout(() => setRefreshing(false), 320);
  };

  return (
    <div className="space-y-8">
      {/* Hero Spotlight (Single Focal Anchor) */}
      {heroStream && (
        <GlassCard className="overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div
              onClick={() => playStream(heroStream)}
              className="lg:col-span-7 relative min-h-[220px] sm:min-h-[280px] lg:min-h-[320px] bg-slate-950 cursor-pointer group overflow-hidden"
            >
              {heroImg ? (
                <Image
                  src={heroImg}
                  alt={heroStream.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  priority
                  referrerPolicy="no-referrer"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
              ) : (
                <div
                  className="w-full h-full"
                  style={{
                    backgroundImage: `linear-gradient(135deg, ${heroStream.thumbnailColors[0]}, ${heroStream.thumbnailColors[1]})`,
                  }}
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
              <span className="vdor-mono absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-slate-950/75 border border-white/15 text-white text-xs">
                {heroStream.streamType === "LIVE_STREAM"
                  ? "Live"
                  : formatDuration(heroStream.durationSeconds)}
              </span>
            </div>

            <div className="lg:col-span-5 p-6 sm:p-7 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="text-xs font-medium text-blue-600 dark:text-sky-400">
                  Featured in {currentService.name} · {activeKiosk}
                </div>
                <h1 className="vdor-display text-xl sm:text-2xl font-bold leading-snug text-balance text-slate-900 dark:text-slate-100">
                  {heroStream.title}
                </h1>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                  <button
                    type="button"
                    onClick={() =>
                      setRoute({
                        type: "channel",
                        channelId: heroStream.channelId,
                      })
                    }
                    className="font-semibold text-slate-800 dark:text-slate-200 hover:underline cursor-pointer"
                  >
                    {heroStream.channelName}
                  </button>
                  <span aria-hidden="true">·</span>
                  <span className="vdor-mono">
                    {formatViewCount(heroStream.viewCount)} views
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{heroStream.uploadDate}</span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                  {heroStream.description.split("\n")[0]}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <GlassButton
                  variant="primary"
                  onClick={() => playStream(heroStream)}
                >
                  <Play className="w-4 h-4 fill-white" />
                  Watch now
                </GlassButton>
                <GlassButton
                  variant="secondary"
                  onClick={() => setAddToPlaylistStream(heroStream)}
                >
                  <BookmarkPlus className="w-4 h-4" />
                  Save to playlist
                </GlassButton>
              </div>
            </div>
          </div>
        </GlassCard>
      )}

      {/* Workspace Filter Bar: Source + Kiosks + View Mode */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(Object.keys(services) as ServiceId[]).map((sId) => (
              <GlassChip
                key={sId}
                label={services[sId].name}
                active={sId === activeService}
                onClick={() => {
                  setActiveService(sId);
                  triggerRefresh();
                }}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <GlassIconButton
              label="Refresh feed"
              onClick={triggerRefresh}
            >
              <RefreshCw
                className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
              />
            </GlassIconButton>
            <GlassIconButton
              label="Grid layout"
              active={settings.viewMode === "grid"}
              onClick={() => updateSettings({ viewMode: "grid" })}
            >
              <LayoutGrid className="w-4 h-4" />
            </GlassIconButton>
            <GlassIconButton
              label="List layout"
              active={settings.viewMode === "list"}
              onClick={() => updateSettings({ viewMode: "list" })}
            >
              <List className="w-4 h-4" />
            </GlassIconButton>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {currentService.kiosks.map((kiosk) => (
            <GlassTab
              key={kiosk}
              label={kiosk}
              active={kiosk === activeKiosk}
              onClick={() => setActiveKiosk(kiosk)}
            />
          ))}
        </div>
      </div>

      {/* Streams Grid / Loading Skeleton */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="vdor-display text-lg font-semibold">
            {activeKiosk} on {currentService.name}
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400 vdor-mono">
            {kioskStreams.length} streams
          </span>
        </div>

        {refreshing ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((n) => (
              <GlassCard key={n} className="p-3 space-y-3 animate-pulse">
                <div className="w-full aspect-video rounded-xl bg-slate-300/40 dark:bg-slate-800/70" />
                <div className="h-4 w-3/4 rounded bg-slate-300/40 dark:bg-slate-800/70" />
                <div className="h-3 w-1/2 rounded bg-slate-300/40 dark:bg-slate-800/70" />
              </GlassCard>
            ))}
          </div>
        ) : kioskStreams.length === 0 ? (
          <GlassCard className="p-8 text-center space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No streams available in {currentService.name} · {activeKiosk}.
            </p>
            <GlassButton
              size="sm"
              onClick={() => setActiveService("youtube")}
            >
              Switch to YouTube
            </GlassButton>
          </GlassCard>
        ) : (
          <div className={gridClass}>
            {kioskStreams.map((stream) => (
              <StreamCard key={stream.id} stream={stream} />
            ))}
          </div>
        )}
      </section>

      {/* Saved Collections Quick Strip */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="vdor-display text-lg font-semibold">
            Curated Collections
          </h2>
          <button
            type="button"
            onClick={() => setRoute({ type: "library", subTab: "playlists" })}
            className="text-xs font-medium text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
          >
            View all playlists
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {playlists.slice(0, 3).map((pl) => (
            <GlassCard
              key={pl.id}
              onClick={() => setRoute({ type: "playlist", playlistId: pl.id })}
              className="p-4 flex items-center gap-3.5"
            >
              <div className="w-11 h-11 rounded-xl bg-blue-600/15 text-blue-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                <ListVideo className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold truncate">{pl.name}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 vdor-mono">
                  {pl.streamIds.length} items
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </section>
    </div>
  );
}

export function ExploreView() {
  const { services, channels, streams, setActiveService, setRoute } = useApp();
  const [selectedService, setSelectedService] = useState<ServiceId | "all">(
    "all"
  );

  const visibleStreams = useMemo(
    () =>
      selectedService === "all"
        ? streams
        : streams.filter((s) => s.serviceId === selectedService),
    [streams, selectedService]
  );

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="vdor-display text-2xl font-bold">Explore</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Browse streams and independent creators across supported networks.
        </p>
      </div>

      {/* Category & Network Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <GlassChip
          label="All Networks"
          active={selectedService === "all"}
          onClick={() => setSelectedService("all")}
        />
        {(Object.keys(services) as ServiceId[]).map((sId) => (
          <GlassChip
            key={sId}
            label={services[sId].name}
            active={selectedService === sId}
            onClick={() => setSelectedService(sId)}
          />
        ))}
      </div>

      {/* Featured Creators */}
      <section className="space-y-3">
        <h2 className="vdor-display text-lg font-semibold">Featured Channels</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {channels
            .filter(
              (c) => selectedService === "all" || c.serviceId === selectedService
            )
            .slice(0, 4)
            .map((ch) => (
              <GlassCard
                key={ch.id}
                onClick={() => setRoute({ type: "channel", channelId: ch.id })}
                className="p-4 flex items-center gap-3"
              >
                <div
                  className="w-11 h-11 rounded-full shrink-0 flex items-center justify-center text-white text-sm font-bold"
                  style={{ backgroundColor: ch.avatarColor }}
                >
                  {ch.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">{ch.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {services[ch.serviceId].name} · {ch.subscribersText}
                  </div>
                </div>
              </GlassCard>
            ))}
        </div>
      </section>

      {/* All Streams */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="vdor-display text-lg font-semibold">
            Catalog Highlights
          </h2>
          {selectedService !== "all" && (
            <button
              type="button"
              onClick={() => {
                setActiveService(selectedService);
                setRoute({ type: "home" });
              }}
              className="text-xs font-medium text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
            >
              Open in Discover
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleStreams.map((stream) => (
            <StreamCard key={stream.id} stream={stream} viewMode="grid" />
          ))}
        </div>
      </section>
    </div>
  );
}

export function LibraryView({ subTab }: { subTab: LibrarySubTab }) {
  const { setRoute } = useApp();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="vdor-display text-2xl font-bold">Library</h1>
        <div className="vdor-glass-subtle p-1.5 rounded-2xl flex items-center gap-1 overflow-x-auto max-w-full">
          <GlassTab
            label="Feed"
            icon={<Rss className="w-3.5 h-3.5" />}
            active={subTab === "feed"}
            onClick={() => setRoute({ type: "library", subTab: "feed" })}
          />
          <GlassTab
            label="Subscriptions"
            icon={<Tv className="w-3.5 h-3.5" />}
            active={subTab === "subscriptions"}
            onClick={() =>
              setRoute({ type: "library", subTab: "subscriptions" })
            }
          />
          <GlassTab
            label="Playlists"
            icon={<Bookmark className="w-3.5 h-3.5" />}
            active={subTab === "playlists"}
            onClick={() => setRoute({ type: "library", subTab: "playlists" })}
          />
          <GlassTab
            label="History"
            icon={<History className="w-3.5 h-3.5" />}
            active={subTab === "history"}
            onClick={() => setRoute({ type: "library", subTab: "history" })}
          />
        </div>
      </div>

      {subTab === "feed" && <FeedSection />}
      {subTab === "subscriptions" && <SubscriptionsSection />}
      {subTab === "playlists" && <PlaylistsSection />}
      {subTab === "history" && <HistorySection />}
    </div>
  );
}

function FeedSection() {
  const {
    streams,
    subscribedChannelIds,
    feedGroups,
    feedLastUpdated,
    refreshFeed,
    setRoute,
  } = useApp();
  const [selectedGroupId, setSelectedGroupId] = useState<string>("all");

  const feedStreams = useMemo(() => {
    const allowedChannels =
      selectedGroupId === "all"
        ? subscribedChannelIds
        : feedGroups.find((g) => g.id === selectedGroupId)?.channelIds ?? [];

    return streams
      .filter((s) => allowedChannels.includes(s.channelId))
      .sort((a, b) => b.uploadTimestamp - a.uploadTimestamp);
  }, [streams, subscribedChannelIds, feedGroups, selectedGroupId]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <GlassChip
            label="All Subscriptions"
            active={selectedGroupId === "all"}
            onClick={() => setSelectedGroupId("all")}
          />
          {feedGroups.map((g) => (
            <GlassChip
              key={g.id}
              label={g.name}
              active={selectedGroupId === g.id}
              onClick={() => setSelectedGroupId(g.id)}
            />
          ))}
        </div>

        <GlassButton size="sm" onClick={refreshFeed}>
          <RefreshCw className="w-3.5 h-3.5" />
          <span className="vdor-mono">
            {new Date(feedLastUpdated).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </GlassButton>
      </div>

      {feedStreams.length === 0 ? (
        <GlassCard className="p-10 text-center space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No streams in this feed yet. Subscribe to channels to see new
            uploads here.
          </p>
          <GlassButton
            size="sm"
            variant="primary"
            onClick={() =>
              setRoute({ type: "library", subTab: "subscriptions" })
            }
          >
            Browse Subscriptions
          </GlassButton>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {feedStreams.map((stream) => (
            <StreamCard key={stream.id} stream={stream} viewMode="grid" />
          ))}
        </div>
      )}
    </div>
  );
}

function SubscriptionsSection() {
  const {
    channels,
    services,
    subscribedChannelIds,
    toggleSubscription,
    feedGroups,
    createFeedGroup,
    deleteFeedGroup,
    setRoute,
  } = useApp();

  const [showNewGroup, setShowNewGroup] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [groupIcon, setGroupIcon] = useState<FeedGroup["icon"]>("tv");
  const [selectedChannels, setSelectedChannels] = useState<string[]>([]);

  const subscribedChannels = channels.filter((c) =>
    subscribedChannelIds.includes(c.id)
  );
  const discoverChannels = channels.filter(
    (c) => !subscribedChannelIds.includes(c.id)
  );

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) return;
    createFeedGroup(groupName, groupIcon, selectedChannels);
    setGroupName("");
    setSelectedChannels([]);
    setShowNewGroup(false);
  };

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="vdor-display text-base font-semibold">Feed Groups</h2>
          <GlassButton
            size="sm"
            variant="primary"
            onClick={() => setShowNewGroup((s) => !s)}
          >
            <FolderPlus className="w-3.5 h-3.5" /> New group
          </GlassButton>
        </div>

        {showNewGroup && (
          <GlassCard className="p-4">
            <form onSubmit={handleCreateGroup} className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="Group name (e.g. Science, Audio)..."
                  className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl text-sm border border-slate-200/80 dark:border-slate-700/80 bg-white/60 dark:bg-slate-900/60 outline-none focus:border-blue-500"
                />
                <select
                  value={groupIcon}
                  onChange={(e) =>
                    setGroupIcon(e.target.value as FeedGroup["icon"])
                  }
                  className="px-3 py-2 rounded-xl text-sm border border-slate-200/80 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/80 cursor-pointer"
                >
                  <option value="tv">Video</option>
                  <option value="star">Featured</option>
                  <option value="music">Music</option>
                  <option value="headphones">Audio</option>
                  <option value="bookmark">Saved</option>
                  <option value="globe">World</option>
                </select>
              </div>
              <div className="flex flex-wrap gap-2">
                {channels.map((ch) => {
                  const picked = selectedChannels.includes(ch.id);
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() =>
                        setSelectedChannels((prev) =>
                          picked
                            ? prev.filter((id) => id !== ch.id)
                            : [...prev, ch.id]
                        )
                      }
                      className={`px-3 py-1.5 rounded-xl text-xs border flex items-center gap-1.5 cursor-pointer ${
                        picked
                          ? "bg-blue-600 text-white border-blue-500"
                          : "border-slate-200/80 dark:border-slate-700/80"
                      }`}
                    >
                      {picked && <Check className="w-3 h-3" />}
                      {ch.name}
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-end gap-2">
                <GlassButton
                  size="sm"
                  onClick={() => setShowNewGroup(false)}
                >
                  Cancel
                </GlassButton>
                <GlassButton type="submit" size="sm" variant="primary">
                  Save group
                </GlassButton>
              </div>
            </form>
          </GlassCard>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {feedGroups.map((grp) => (
            <GlassCard
              key={grp.id}
              onClick={() => setRoute({ type: "library", subTab: "feed" })}
              className="p-3.5 flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-blue-600/15 text-blue-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                  <GroupIcon icon={grp.icon} />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">
                    {grp.name}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 vdor-mono">
                    {grp.channelIds.length} channels
                  </div>
                </div>
              </div>
              <GlassIconButton
                label="Delete group"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteFeedGroup(grp.id);
                }}
              >
                <Trash2 className="w-3.5 h-3.5 text-red-500" />
              </GlassIconButton>
            </GlassCard>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="vdor-display text-base font-semibold">
          Subscribed ({subscribedChannels.length})
        </h2>
        {subscribedChannels.length === 0 ? (
          <GlassCard className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No channel subscriptions yet.
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {subscribedChannels.map((ch) => (
              <GlassCard
                key={ch.id}
                onClick={() => setRoute({ type: "channel", channelId: ch.id })}
                className="p-3.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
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
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {services[ch.serviceId].name} · {ch.subscribersText}
                    </div>
                  </div>
                </div>
                <GlassButton
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleSubscription(ch.id);
                  }}
                >
                  Subscribed
                </GlassButton>
              </GlassCard>
            ))}
          </div>
        )}
      </section>

      {discoverChannels.length > 0 && (
        <section className="space-y-3">
          <h2 className="vdor-display text-base font-semibold">
            Suggested Channels
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {discoverChannels.map((ch) => (
              <GlassCard
                key={ch.id}
                onClick={() => setRoute({ type: "channel", channelId: ch.id })}
                className="p-3.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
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
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {services[ch.serviceId].name} · {ch.subscribersText}
                    </div>
                  </div>
                </div>
                <GlassButton
                  size="sm"
                  variant="primary"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleSubscription(ch.id);
                  }}
                >
                  Subscribe
                </GlassButton>
              </GlassCard>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function PlaylistsSection() {
  const {
    playlists,
    createPlaylist,
    deletePlaylist,
    playPlaylist,
    setRoute,
  } = useApp();
  const [newName, setNewName] = useState("");

  return (
    <div className="space-y-5">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!newName.trim()) return;
          createPlaylist(newName);
          setNewName("");
        }}
        className="flex flex-wrap gap-2"
      >
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Create local playlist..."
          className="flex-1 max-w-sm px-3.5 py-2 rounded-xl text-sm border border-slate-200/80 dark:border-slate-700/80 bg-white/60 dark:bg-slate-900/60 outline-none focus:border-blue-500"
        />
        <GlassButton type="submit" variant="primary" size="sm">
          <Plus className="w-4 h-4" /> New playlist
        </GlassButton>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {playlists.map((pl) => (
          <GlassCard
            key={pl.id}
            onClick={() => setRoute({ type: "playlist", playlistId: pl.id })}
            className="p-4 flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-blue-600/15 text-blue-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                  <ListVideo className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-sm truncate">
                    {pl.name}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    <span className="vdor-mono">{pl.streamIds.length}</span>{" "}
                    streams ·{" "}
                    {pl.isRemoteBookmark && pl.uploaderName
                      ? pl.uploaderName
                      : "Local"}
                  </div>
                </div>
              </div>
              {!pl.isRemoteBookmark && (
                <GlassIconButton
                  label="Delete playlist"
                  onClick={(e) => {
                    e.stopPropagation();
                    deletePlaylist(pl.id);
                  }}
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                </GlassIconButton>
              )}
            </div>

            <div
              className="flex items-center gap-2 pt-3 border-t border-slate-200/70 dark:border-slate-800/80"
              onClick={(e) => e.stopPropagation()}
            >
              <GlassButton
                size="sm"
                variant="primary"
                disabled={pl.streamIds.length === 0}
                onClick={() => playPlaylist(pl.streamIds, false)}
                className="flex-1"
              >
                <Play className="w-3.5 h-3.5 fill-white" /> Play all
              </GlassButton>
              <GlassButton
                size="sm"
                disabled={pl.streamIds.length === 0}
                onClick={() => playPlaylist(pl.streamIds, true)}
                className="flex-1"
              >
                <Shuffle className="w-3.5 h-3.5" /> Shuffle
              </GlassButton>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}

function HistorySection() {
  const { history, streams, clearHistory, playPlaylist } = useApp();
  const [sortBy, setSortBy] = useState<"recent" | "most_played">("recent");

  const entries = useMemo(() => {
    const mapped = history
      .map((h) => ({
        entry: h,
        stream: streams.find((s) => s.id === h.streamId),
      }))
      .filter(
        (
          item
        ): item is {
          entry: typeof item.entry;
          stream: NonNullable<typeof item.stream>;
        } => Boolean(item.stream)
      );

    if (sortBy === "most_played") {
      return [...mapped].sort(
        (a, b) => b.entry.watchCount - a.entry.watchCount
      );
    }
    return [...mapped].sort((a, b) => b.entry.watchedAt - a.entry.watchedAt);
  }, [history, streams, sortBy]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <GlassChip
            label="Recently Watched"
            active={sortBy === "recent"}
            onClick={() => setSortBy("recent")}
          />
          <GlassChip
            label="Most Played"
            active={sortBy === "most_played"}
            onClick={() => setSortBy("most_played")}
          />
        </div>

        {entries.length > 0 && (
          <div className="flex items-center gap-2">
            <GlassButton
              size="sm"
              onClick={() =>
                playPlaylist(
                  entries.map((e) => e.stream.id),
                  false
                )
              }
            >
              <Play className="w-3.5 h-3.5" /> Play all
            </GlassButton>
            <GlassButton size="sm" variant="danger" onClick={clearHistory}>
              <Trash2 className="w-3.5 h-3.5" /> Clear history
            </GlassButton>
          </div>
        )}
      </div>

      {entries.length === 0 ? (
        <GlassCard className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          Your watch history is empty.
        </GlassCard>
      ) : (
        <div className="space-y-3">
          {entries.map(({ entry, stream }) => (
            <div key={stream.id} className="space-y-1">
              <StreamCard stream={stream} viewMode="list" />
              {sortBy === "most_played" && (
                <div className="text-xs px-2 text-slate-500 dark:text-slate-400 vdor-mono">
                  Played {entry.watchCount}{" "}
                  {entry.watchCount === 1 ? "time" : "times"}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
