"use client";

import React from "react";
import {
  Compass,
  Download,
  Home,
  Info,
  Library,
  Settings,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { GlassIconButton } from "@/components/glass/GlassSystem";
import type { ServiceId } from "@/types/vdor";

export function NavigationDrawer() {
  const {
    drawerOpen,
    setDrawerOpen,
    services,
    activeService,
    setActiveService,
    route,
    setRoute,
    downloads,
  } = useApp();

  if (!drawerOpen) return null;

  const activeDownloads = downloads.filter(
    (d) => d.status === "downloading" || d.status === "queued"
  ).length;

  return (
    <div
      className="fixed inset-0 z-50 flex"
      onClick={() => setDrawerOpen(false)}
    >
      <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" />

      <aside
        onClick={(e) => e.stopPropagation()}
        className="vdor-glass-strong relative z-10 w-72 max-w-[85vw] h-full flex flex-col overflow-y-auto text-slate-900 dark:text-slate-100"
      >
        <div className="p-5 border-b border-slate-200/70 dark:border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-sky-400 flex items-center justify-center text-white shadow-md shadow-blue-600/25">
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
            <div>
              <div className="vdor-display text-base font-bold tracking-tight">
                VDOR
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Streaming Client
              </div>
            </div>
          </div>
          <GlassIconButton
            label="Close navigation menu"
            onClick={() => setDrawerOpen(false)}
          >
            <X className="w-4 h-4" />
          </GlassIconButton>
        </div>

        <div className="p-3 space-y-5 flex-1">
          <div className="space-y-1">
            <div className="px-3 pb-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              Navigation
            </div>
            {(
              [
                {
                  id: "home",
                  label: "Discover",
                  icon: Home,
                  active: route.type === "home",
                  action: () => setRoute({ type: "home" }),
                },
                {
                  id: "explore",
                  label: "Explore",
                  icon: Compass,
                  active: route.type === "explore",
                  action: () => setRoute({ type: "explore" }),
                },
                {
                  id: "library",
                  label: "Library",
                  icon: Library,
                  active: route.type === "library",
                  action: () => setRoute({ type: "library", subTab: "feed" }),
                },
                {
                  id: "downloads",
                  label: "Downloads",
                  icon: Download,
                  active: route.type === "downloads",
                  action: () => setRoute({ type: "downloads" }),
                  badge: activeDownloads > 0 ? activeDownloads : undefined,
                },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    item.action();
                    setDrawerOpen(false);
                  }}
                  className={`w-full min-h-[42px] px-3 rounded-xl flex items-center justify-between text-sm font-medium transition-colors cursor-pointer ${
                    item.active
                      ? "bg-blue-600/15 text-blue-600 dark:text-sky-400"
                      : "hover:bg-slate-900/5 dark:hover:bg-white/5"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </span>
                  {"badge" in item && item.badge && (
                    <span className="vdor-mono text-xs font-semibold text-blue-500">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="space-y-1">
            <div className="px-3 pb-1 text-xs font-medium text-slate-500 dark:text-slate-400">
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
                    setDrawerOpen(false);
                  }}
                  className={`w-full min-h-[40px] px-3 rounded-xl flex items-center justify-between text-sm transition-colors cursor-pointer ${
                    selected
                      ? "bg-slate-900/8 dark:bg-white/10 font-semibold"
                      : "hover:bg-slate-900/5 dark:hover:bg-white/5 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  <span>{svc.name}</span>
                  {selected && (
                    <span className="text-xs text-blue-600 dark:text-sky-400">
                      Active
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800/80 space-y-1">
            <button
              type="button"
              onClick={() => {
                setRoute({ type: "settings" });
                setDrawerOpen(false);
              }}
              className={`w-full min-h-[42px] px-3 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer ${
                route.type === "settings"
                  ? "bg-blue-600/15 text-blue-600 dark:text-sky-400"
                  : "hover:bg-slate-900/5 dark:hover:bg-white/5"
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRoute({ type: "about" });
                setDrawerOpen(false);
              }}
              className={`w-full min-h-[42px] px-3 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer ${
                route.type === "about"
                  ? "bg-blue-600/15 text-blue-600 dark:text-sky-400"
                  : "hover:bg-slate-900/5 dark:hover:bg-white/5"
              }`}
            >
              <Info className="w-4 h-4" />
              <span>About VDOR</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
