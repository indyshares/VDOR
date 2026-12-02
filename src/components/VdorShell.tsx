"use client";

import React from "react";
import {
  Compass,
  Download,
  Home,
  Info,
  Library,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { NavigationDrawer } from "@/components/NavigationDrawer";
import { PlayerOverlay } from "@/components/PlayerOverlay";
import { Modals } from "@/components/Modals";
import { ExploreView, HomeView, LibraryView } from "@/components/MainViews";
import {
  AboutView,
  ChannelView,
  DownloadsView,
  PlaylistDetailView,
  SearchView,
  SettingsView,
} from "@/components/SecondaryViews";
import {
  GlassButton,
  GlassNavigationBar,
} from "@/components/glass/GlassSystem";
import type { ServiceId } from "@/types/vdor";

export function VdorShell() {
  const {
    services,
    activeService,
    setActiveService,
    route,
    setRoute,
    setDrawerOpen,
    resolvedTheme,
    updateSettings,
    currentStream,
    isPlayerMinimized,
  } = useApp();

  const toggleTheme = () => {
    updateSettings({ theme: resolvedTheme === "dark" ? "light" : "dark" });
  };

  return (
    <div
      className={`min-h-screen flex flex-col ${
        currentStream && isPlayerMinimized ? "pb-32 lg:pb-24" : "pb-20 lg:pb-8"
      }`}
    >
      {/* Top Bar (3-zone contract: Wordmark — 4 Nav Links — 1 Primary Action) */}
      <header className="vdor-glass-strong sticky top-0 z-30 border-b border-slate-200/70 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl hover:bg-slate-900/8 dark:hover:bg-white/10 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setRoute({ type: "home" })}
              className="vdor-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              VDOR
            </button>
          </div>

          {/* Zone 2: 4 single-line navigation links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            <button
              type="button"
              onClick={() => setRoute({ type: "home" })}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                route.type === "home"
                  ? "text-blue-600 dark:text-sky-400 font-semibold"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:underline"
              }`}
            >
              Discover
            </button>
            <button
              type="button"
              onClick={() => setRoute({ type: "explore" })}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                route.type === "explore"
                  ? "text-blue-600 dark:text-sky-400 font-semibold"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:underline"
              }`}
            >
              Explore
            </button>
            <button
              type="button"
              onClick={() => setRoute({ type: "library", subTab: "feed" })}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                route.type === "library"
                  ? "text-blue-600 dark:text-sky-400 font-semibold"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:underline"
              }`}
            >
              Library
            </button>
            <button
              type="button"
              onClick={() => setRoute({ type: "downloads" })}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                route.type === "downloads"
                  ? "text-blue-600 dark:text-sky-400 font-semibold"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:underline"
              }`}
            >
              Downloads
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <GlassButton
              size="sm"
              variant="primary"
              onClick={() =>
                setRoute({ type: "search", query: "", filter: "all" })
              }
            >
              <Search className="w-4 h-4" />
              <span>Search</span>
            </GlassButton>
          </div>
        </div>
      </header>

      {/* Main Layout: Desktop Glass Sidebar + Content Viewport */}
      <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-6 flex gap-6">
        <aside className="hidden lg:flex flex-col w-60 shrink-0 gap-5">
          <div className="vdor-glass-subtle rounded-2xl p-3 space-y-1">
            <div className="px-3 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
              Library
            </div>
            {(
              [
                {
                  label: "Discover",
                  icon: Home,
                  active: route.type === "home",
                  onClick: () => setRoute({ type: "home" }),
                },
                {
                  label: "Explore",
                  icon: Compass,
                  active: route.type === "explore",
                  onClick: () => setRoute({ type: "explore" }),
                },
                {
                  label: "Library",
                  icon: Library,
                  active: route.type === "library",
                  onClick: () => setRoute({ type: "library", subTab: "feed" }),
                },
                {
                  label: "Downloads",
                  icon: Download,
                  active: route.type === "downloads",
                  onClick: () => setRoute({ type: "downloads" }),
                },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  className={`w-full min-h-[40px] px-3 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer ${
                    item.active
                      ? "bg-blue-600 text-white shadow-sm shadow-blue-600/20"
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-white/5"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="vdor-glass-subtle rounded-2xl p-3 space-y-1">
            <div className="px-3 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
              Sources
            </div>
            {(Object.keys(services) as ServiceId[]).map((sId) => {
              const svc = services[sId];
              const selected = sId === activeService;
              return (
                <button
                  key={sId}
                  type="button"
                  onClick={() => {
                    setActiveService(sId);
                    setRoute({ type: "home" });
                  }}
                  className={`w-full min-h-[38px] px-3 rounded-xl flex items-center justify-between text-xs font-medium transition-colors cursor-pointer ${
                    selected
                      ? "bg-blue-600/15 text-blue-600 dark:text-sky-400 font-semibold"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-white/5"
                  }`}
                >
                  <span className="truncate">{svc.name}</span>
                </button>
              );
            })}
          </div>

          <div className="vdor-glass-subtle rounded-2xl p-3 space-y-1">
            <button
              type="button"
              onClick={toggleTheme}
              className="w-full min-h-[40px] px-3 rounded-xl flex items-center justify-between text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-white/5 cursor-pointer"
            >
              <span className="flex items-center gap-3">
                {resolvedTheme === "dark" ? (
                  <Sun className="w-4 h-4 text-sky-400" />
                ) : (
                  <Moon className="w-4 h-4 text-blue-600" />
                )}
                <span>
                  {resolvedTheme === "dark" ? "Light theme" : "Dark theme"}
                </span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => setRoute({ type: "settings" })}
              className={`w-full min-h-[40px] px-3 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer ${
                route.type === "settings"
                  ? "bg-blue-600/15 text-blue-600 dark:text-sky-400"
                  : "text-slate-700 dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-white/5"
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </button>
            <button
              type="button"
              onClick={() => setRoute({ type: "about" })}
              className={`w-full min-h-[40px] px-3 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer ${
                route.type === "about"
                  ? "bg-blue-600/15 text-blue-600 dark:text-sky-400"
                  : "text-slate-700 dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-white/5"
              }`}
            >
              <Info className="w-4 h-4" />
              <span>About VDOR</span>
            </button>
          </div>
        </aside>

        <main className="flex-1 min-w-0">
          {route.type === "home" && <HomeView />}
          {route.type === "explore" && <ExploreView />}
          {route.type === "library" && <LibraryView subTab={route.subTab} />}
          {route.type === "search" && (
            <SearchView query={route.query} filter={route.filter} />
          )}
          {route.type === "channel" && (
            <ChannelView channelId={route.channelId} />
          )}
          {route.type === "playlist" && (
            <PlaylistDetailView playlistId={route.playlistId} />
          )}
          {route.type === "downloads" && <DownloadsView />}
          {route.type === "settings" && <SettingsView />}
          {route.type === "about" && <AboutView />}
        </main>
      </div>

      {/* Mobile Bottom Glass Navigation Bar */}
      <GlassNavigationBar className="lg:hidden fixed bottom-0 left-0 right-0 z-30">
        <div className="grid grid-cols-4 h-14 items-center">
          {(
            [
              {
                label: "Discover",
                icon: Home,
                active: route.type === "home",
                onClick: () => setRoute({ type: "home" }),
              },
              {
                label: "Explore",
                icon: Compass,
                active: route.type === "explore",
                onClick: () => setRoute({ type: "explore" }),
              },
              {
                label: "Library",
                icon: Library,
                active: route.type === "library",
                onClick: () => setRoute({ type: "library", subTab: "feed" }),
              },
              {
                label: "Settings",
                icon: Settings,
                active: route.type === "settings",
                onClick: () => setRoute({ type: "settings" }),
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className={`h-full flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                  item.active
                    ? "text-blue-600 dark:text-sky-400 font-semibold"
                    : "text-slate-600 dark:text-slate-400"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] tracking-tight">{item.label}</span>
              </button>
            );
          })}
        </div>
      </GlassNavigationBar>

      <NavigationDrawer />
      <PlayerOverlay />
      <Modals />
    </div>
  );
}
