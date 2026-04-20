export interface Track {
  id: string;
  name: string;
  artist: string;
  duration: number;
  bpm: number | null;
  genre: string;
  audioUrl: string;
  imageUrl: string;
  key: string | null;
}

export interface MixTransition {
  fromTrackId: string;
  toTrackId: string;
  crossfadeDuration: number;
  eqSuggestion: string;
  bpmStrategy: string;
  targetPlaybackRate?: number;
  incomingStartOffset?: number;
  transitionStyle?: 'blend' | 'bass-swap' | 'filter-sweep' | 'cut';
  harmonicScore?: number;
  bpmDelta?: number;
}

export interface MixPlan {
  orderedTrackIds: string[];
  transitions: MixTransition[];
  energyArc: string;
  totalDuration: number;
  djNotes: string;
}

export type PlaybackState = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export interface SavedMix {
  _id: string;
  name: string;
  tracks: Track[];
  mixPlan: MixPlan;
  createdAt: string;
}
