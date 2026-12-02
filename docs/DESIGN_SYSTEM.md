# VDOR Glassmorphism Design System

## Theme Architecture
VDOR implements two independently crafted themes plus automatic system matching (`Light`, `Dark`, `System`) persisted in `localStorage` and applied via `.dark` class wiring on `<html>`.

### Dark Theme
- **Background**: Midnight Black (`#060911`) with subtle deep-navy ambient gradients
- **Elevated / Surface**: Deep Navy (`#0C1322`) and Graphite (`#121C31`)
- **Frosted Glass**: `rgba(12, 19, 34, 0.68)` with `backdrop-filter: blur(18px)`
- **Primary Accent**: Electric Blue (`#3B82F6`)
- **Secondary Accent**: Subtle Cyan (`#38BDF8`)
- **Typography**: Soft White (`#F1F5F9`) & Slate Secondary (`#94A3B8`)

### Light Theme
- **Background**: Pearl White (`#F4F7FB`) with soft ice-blue ambient washes
- **Elevated / Surface**: Pure White (`#FFFFFF`) and Soft Silver (`#EEF3FA`)
- **Frosted Glass**: `rgba(255, 255, 255, 0.74)` with `backdrop-filter: blur(18px)`
- **Primary Accent**: Cobalt Blue (`#2563EB`)
- **Secondary Accent**: Sky Blue (`#0284C7`)
- **Typography**: Dark Graphite (`#0F172A`) & Slate (`#475569`)

## Typography
- **Display**: `Outfit`
- **Body & UI**: `Plus Jakarta Sans`
- **Tabular Figures / Timestamps**: `JetBrains Mono` (`tabular-nums`)

## Reusable Glass Components (`src/components/glass/GlassSystem.tsx`)
- `GlassCard`
- `GlassButton`
- `GlassIconButton`
- `GlassChip`
- `GlassTab`
- `GlassSearchBar`
- `GlassToolbar`
- `GlassNavigationBar`
- `GlassFloatingPanel`
- `GlassPlayerControl`
- `GlassDialog`
- `GlassBottomSheet`
