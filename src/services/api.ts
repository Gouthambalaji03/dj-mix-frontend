import axios from 'axios';
import type { MixPlan, SavedMix, Track } from '../types';

const baseURL = (import.meta.env.VITE_API_URL as string) || '/api';

export const api = axios.create({
  baseURL,
  timeout: 30000,
});

export type SongSource = 'jamendo' | 'saavn';

export async function searchSongs(
  query: string,
  limit = 20,
  source: SongSource = 'jamendo'
): Promise<Track[]> {
  const res = await api.get('/songs/search', { params: { q: query, limit, source } });
  return res.data.data as Track[];
}

export async function getFeaturedSongs(source: SongSource = 'jamendo'): Promise<Track[]> {
  const res = await api.get('/songs/featured', { params: { source } });
  return res.data.data as Track[];
}

export async function getSongsByTag(tag: string): Promise<Track[]> {
  const res = await api.get(`/songs/tag/${encodeURIComponent(tag)}`);
  return res.data.data as Track[];
}

export async function generateMix(tracks: Track[]): Promise<{ mixPlan: MixPlan; mixId: string | null }> {
  const res = await api.post('/mix/generate', { tracks });
  return { mixPlan: res.data.data as MixPlan, mixId: res.data.mixId ?? null };
}

export async function getMixHistory(): Promise<SavedMix[]> {
  const res = await api.get('/mix/history');
  return res.data.data as SavedMix[];
}

export async function getMixById(id: string): Promise<SavedMix> {
  const res = await api.get(`/mix/${id}`);
  return res.data.data as SavedMix;
}

export async function deleteMix(id: string): Promise<void> {
  await api.delete(`/mix/${id}`);
}

export function getAudioProxyUrl(originalUrl: string): string {
  return `${baseURL}/songs/proxy?url=${encodeURIComponent(originalUrl)}`;
}
