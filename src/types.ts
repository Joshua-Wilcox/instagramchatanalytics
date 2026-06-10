export interface Reaction {
  reaction: string;
  actor: string;
}

export interface Share {
  link?: string;
  share_text?: string;
}

export interface Message {
  sender_name: string;
  timestamp_ms: number;
  content?: string;
  reactions?: Reaction[];
  photos?: { uri: string; creation_timestamp: number }[];
  videos?: { uri: string; creation_timestamp: number }[];
  audio_files?: { uri: string; creation_timestamp: number }[];
  gifs?: { uri: string }[];
  share?: Share;
  call_duration?: number;
  is_geoblocked_for_viewer: boolean;
}

export interface ChatData {
  participants: string[];
  messages: Message[];
  title: string;
}

export interface PersonStats {
  name: string;
  messageCount: number;
  wordCount: number;
  charCount: number;
  avgWordLength: number;
  avgMessageLength: number;
  reactionsReceived: number;
  reactionsSent: number;
  photosShared: number;
  videosShared: number;
  linksShared: number;
  gifsShared: number;
  callsInitiated: number;
  totalCallDuration: number;
  firstMessage: number;
  lastMessage: number;
  activeDays: number;
  longestMessage: number;
  questionsAsked: number;
  exclamations: number;
  emojisUsed: number;
  uniqueEmojis: Set<string>;
  responseTimesMs: number[];
  hourDistribution: number[];
  dayDistribution: number[];
  monthlyActivity: Map<string, number>;
}
