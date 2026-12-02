export type ServiceId =
  | "youtube"
  | "soundcloud"
  | "peertube"
  | "media_ccc"
  | "bandcamp";

export interface StreamingServiceInfo {
  id: ServiceId;
  name: string;
  accentColor: string;
  kiosks: string[];
  badge: string;
}

export type StreamType = "VIDEO_STREAM" | "AUDIO_STREAM" | "LIVE_STREAM";

export interface StreamChapter {
  title: string;
  startSeconds: number;
}

export interface StreamComment {
  id: string;
  author: string;
  avatarColor: string;
  text: string;
  publishedAt: string;
  likes: number;
  isPinned?: boolean;
  isHearted?: boolean;
  replies?: StreamComment[];
}

export interface StreamFormat {
  id: string;
  label: string;
  mimeType: string;
  quality: string;
  sizeMb: number;
  kind: "video" | "audio" | "subtitle";
}

export interface StreamItem {
  id: string;
  serviceId: ServiceId;
  kiosk: string;
  title: string;
  channelId: string;
  channelName: string;
  channelAvatarColor: string;
  viewCount: number;
  uploadDate: string;
  uploadTimestamp: number;
  durationSeconds: number;
  streamType: StreamType;
  thumbnailColors: [string, string];
  thumbnailTag: string;
  thumbnailImageKey?: "cinema" | "studio" | "homelab" | "ocean" | "synth";
  videoUrl?: string;
  audioOnly?: boolean;
  description: string;
  tags: string[];
  likes: number;
  dislikes: number;
  chapters: StreamChapter[];
  comments: StreamComment[];
  formats: StreamFormat[];
}

export interface ChannelItem {
  id: string;
  serviceId: ServiceId;
  name: string;
  subscribersText: string;
  videoCountText: string;
  description: string;
  bannerColors: [string, string];
  avatarColor: string;
  verified?: boolean;
}

export interface FeedGroup {
  id: string;
  name: string;
  icon: "star" | "tv" | "music" | "bookmark" | "globe" | "headphones";
  channelIds: string[];
}

export interface Playlist {
  id: string;
  name: string;
  streamIds: string[];
  createdAt: number;
  isRemoteBookmark?: boolean;
  uploaderName?: string;
}

export interface HistoryEntry {
  streamId: string;
  watchedAt: number;
  watchCount: number;
  progressSeconds: number;
}

export interface DownloadMission {
  id: string;
  streamId: string;
  title: string;
  channelName: string;
  kind: "video" | "audio" | "subtitle";
  formatLabel: string;
  totalMb: number;
  progress: number;
  status: "queued" | "downloading" | "paused" | "completed";
  createdAt: number;
}

export type ThemeMode = "light" | "dark" | "system";

export type ViewMode = "list" | "grid";

export type LibrarySubTab = "feed" | "subscriptions" | "playlists" | "history";

export type PageRoute =
  | { type: "home" }
  | { type: "explore" }
  | { type: "library"; subTab: LibrarySubTab }
  | { type: "search"; query: string; filter: "all" | "videos" | "channels" | "playlists" }
  | { type: "channel"; channelId: string }
  | { type: "playlist"; playlistId: string }
  | { type: "downloads" }
  | { type: "settings" }
  | { type: "about" };

export interface AppSettings {
  theme: ThemeMode;
  defaultService: ServiceId;
  viewMode: ViewMode;
  seekDurationSeconds: number;
  showComments: boolean;
  showDescription: boolean;
  showMetaInfo: boolean;
  autoEnqueue: boolean;
  recordWatchHistory: boolean;
  recordSearchHistory: boolean;
  defaultResolution: string;
  subtitlesEnabled: boolean;
  reducedMotion: boolean;
}
