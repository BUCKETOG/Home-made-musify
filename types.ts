export type RepeatMode = 'off' | 'playlist' | 'song';

export interface Track {
  title: string;
  artist: string;
  album: string;
  duration: string;
  source: 'gemini' | 'local';
  url?: string; // For local audio file playback
  cover?: string; // base64 for local file cover art
  lyrics?: string; // For caching fetched lyrics
}

export interface Playlist {
  name: string;
  description: string;
  coverUrl: string;
  tracks: Track[];
}
