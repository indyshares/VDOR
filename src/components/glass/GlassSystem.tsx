"use client";

import React from "react";
import { Search, X } from "lucide-react";

export function GlassCard({
  children,
  className = "",
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`vdor-glass-subtle rounded-2xl transition-all duration-200 ${
        onClick ? "cursor-pointer hover:border-blue-500/35" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function GlassButton({
  children,
  variant = "secondary",
  size = "md",
  className = "",
  onClick,
  type = "button",
  disabled = false,
}: {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
}) {
  const sizeClass =
    size === "sm" ? "min-h-[38px] px-3.5 py-1.5 text-xs" : "min-h-[42px] px-5 py-2.5 text-sm";

  const variantClass =
    variant === "primary"
      ? "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20 border border-blue-400/30"
      : variant === "danger"
      ? "bg-red-600/15 hover:bg-red-600/25 text-red-600 dark:text-red-400 border border-red-500/25"
      : variant === "ghost"
      ? "hover:bg-slate-900/5 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 border border-transparent"
      : "vdor-glass-subtle hover:bg-white/90 dark:hover:bg-slate-800/80 text-slate-900 dark:text-slate-100";

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-medium whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-blue-500 disabled:opacity-40 cursor-pointer ${sizeClass} ${variantClass} ${className}`}
    >
      {children}
    </button>
  );
}

export function GlassIconButton({
  children,
  label,
  onClick,
  active = false,
  className = "",
}: {
  children: React.ReactNode;
  label: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  active?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-blue-500 cursor-pointer ${
        active
          ? "bg-blue-600 text-white"
          : "hover:bg-slate-900/8 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200"
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function GlassChip({
  label,
  active = false,
  onClick,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-blue-500 cursor-pointer ${
        active
          ? "bg-blue-600 text-white shadow-sm shadow-blue-600/25 border border-blue-400/40"
          : "vdor-glass-subtle text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
      }`}
    >
      {label}
    </button>
  );
}

export function GlassTab({
  label,
  icon,
  active = false,
  onClick,
}: {
  label: string;
  icon?: React.ReactNode;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-2 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-blue-500 cursor-pointer ${
        active
          ? "bg-white dark:bg-slate-800 text-blue-600 dark:text-sky-400 shadow-sm border border-slate-200/80 dark:border-slate-700/80"
          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

export function GlassSearchBar({
  value,
  onChange,
  onSubmit,
  onClear,
  placeholder = "Search streams, channels, or playlists...",
  autoFocus = false,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onClear?: () => void;
  placeholder?: string;
  autoFocus?: boolean;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="vdor-glass flex items-center gap-2 px-3.5 py-2 rounded-2xl w-full"
    >
      <Search className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
      <input
        type="text"
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1 bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 outline-none min-w-0"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            onChange("");
            onClear?.();
          }}
          className="p-1.5 rounded-lg hover:bg-slate-900/8 dark:hover:bg-white/10 text-slate-500 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      )}
      <GlassButton type="submit" variant="primary" size="sm">
        Search
      </GlassButton>
    </form>
  );
}

export function GlassToolbar({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`vdor-glass rounded-2xl px-4 py-3 ${className}`}>
      {children}
    </div>
  );
}

export function GlassNavigationBar({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <nav
      className={`vdor-glass-strong border-t border-slate-200/70 dark:border-slate-800/80 ${className}`}
    >
      {children}
    </nav>
  );
}

export function GlassFloatingPanel({
  children,
  className = "",
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`vdor-glass-strong rounded-2xl ${
        onClick ? "cursor-pointer" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function GlassPlayerControl({
  children,
  label,
  primary = false,
  onClick,
}: {
  children: React.ReactNode;
  label: string;
  primary?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full transition-transform duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-sky-400 cursor-pointer ${
        primary
          ? "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/30"
          : "bg-white/10 hover:bg-white/20 text-white border border-white/15 backdrop-blur-md"
      }`}
    >
      {children}
    </button>
  );
}

export function GlassDialog({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="vdor-glass-strong w-full max-w-md rounded-2xl overflow-hidden text-slate-900 dark:text-slate-100"
      >
        <div className="px-5 py-4 border-b border-slate-200/70 dark:border-slate-800/80 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="vdor-display font-semibold text-base truncate">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          <GlassIconButton label="Close dialog" onClick={onClose}>
            <X className="w-4 h-4" />
          </GlassIconButton>
        </div>
        {children}
      </div>
    </div>
  );
}

export function GlassBottomSheet({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="vdor-glass-strong w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl overflow-hidden text-slate-900 dark:text-slate-100"
      >
        <div className="sm:hidden w-10 h-1 rounded-full bg-slate-400/50 mx-auto mt-3" />
        <div className="px-5 py-4 border-b border-slate-200/70 dark:border-slate-800/80 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="vdor-display font-semibold text-base truncate">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          <GlassIconButton label="Close sheet" onClick={onClose}>
            <X className="w-4 h-4" />
          </GlassIconButton>
        </div>
        {children}
      </div>
    </div>
  );
}
