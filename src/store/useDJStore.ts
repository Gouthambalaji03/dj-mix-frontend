import { create } from 'zustand';
import type { MixPlan, PlaybackState, Track } from '../types';

interface DJState {
  queue: Track[];
  mixPlan: MixPlan | null;
  playbackState: PlaybackState;
  currentTrackIndex: number;
  currentTime: number;
  volume: number;
  isGeneratingMix: boolean;
  searchResults: Track[];
  searchQuery: string;
  mixId: string | null;

  addToQueue: (track: Track) => void;
  removeFromQueue: (trackId: string) => void;
  clearQueue: () => void;
  reorderQueue: (fromIndex: number, toIndex: number) => void;
  setMixPlan: (plan: MixPlan | null) => void;
  setPlaybackState: (state: PlaybackState) => void;
  setCurrentTrackIndex: (index: number) => void;
  setCurrentTime: (time: number) => void;
  setVolume: (volume: number) => void;
  setIsGeneratingMix: (loading: boolean) => void;
  setSearchResults: (tracks: Track[]) => void;
  setSearchQuery: (query: string) => void;
  setMixId: (id: string | null) => void;
  resetMix: () => void;
}

export const useDJStore = create<DJState>((set, get) => ({
  queue: [],
  mixPlan: null,
  playbackState: 'idle',
  currentTrackIndex: 0,
  currentTime: 0,
  volume: 0.8,
  isGeneratingMix: false,
  searchResults: [],
  searchQuery: '',
  mixId: null,

  addToQueue: (track) => {
    const { queue } = get();
    if (queue.some((t) => t.id === track.id)) return;
    set({ queue: [...queue, track] });
  },
  removeFromQueue: (trackId) =>
    set((s) => ({ queue: s.queue.filter((t) => t.id !== trackId) })),
  clearQueue: () => set({ queue: [], mixPlan: null, mixId: null, currentTrackIndex: 0, currentTime: 0 }),
  reorderQueue: (fromIndex, toIndex) =>
    set((s) => {
      const next = [...s.queue];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return { queue: next };
    }),
  setMixPlan: (plan) => set({ mixPlan: plan }),
  setPlaybackState: (state) => set({ playbackState: state }),
  setCurrentTrackIndex: (index) => set({ currentTrackIndex: index }),
  setCurrentTime: (time) => set({ currentTime: time }),
  setVolume: (volume) => set({ volume: Math.max(0, Math.min(1, volume)) }),
  setIsGeneratingMix: (loading) => set({ isGeneratingMix: loading }),
  setSearchResults: (tracks) => set({ searchResults: tracks }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setMixId: (id) => set({ mixId: id }),
  resetMix: () =>
    set({
      mixPlan: null,
      mixId: null,
      playbackState: 'idle',
      currentTrackIndex: 0,
      currentTime: 0,
    }),
}));
