import { useCallback } from 'react';
import { useDJStore } from '../store/useDJStore';
import { generateMix as apiGenerateMix } from '../services/api';
import type { Track } from '../types';

export function useMixQueue() {
  const queue = useDJStore((s) => s.queue);
  const storeAdd = useDJStore((s) => s.addToQueue);
  const storeRemove = useDJStore((s) => s.removeFromQueue);
  const storeClear = useDJStore((s) => s.clearQueue);
  const setMixPlan = useDJStore((s) => s.setMixPlan);
  const setMixId = useDJStore((s) => s.setMixId);
  const setIsGenerating = useDJStore((s) => s.setIsGeneratingMix);
  const isGenerating = useDJStore((s) => s.isGeneratingMix);

  const addToQueue = useCallback(
    (track: Track): boolean => {
      const current = useDJStore.getState().queue;
      if (current.some((t) => t.id === track.id)) {
        return false;
      }
      storeAdd(track);
      return true;
    },
    [storeAdd]
  );

  const removeFromQueue = useCallback((trackId: string) => storeRemove(trackId), [storeRemove]);

  const clearQueue = useCallback(() => storeClear(), [storeClear]);

  const generateMix = useCallback(async () => {
    const current = useDJStore.getState().queue;
    if (current.length < 2) {
      throw new Error('Add at least 2 tracks to generate a mix');
    }
    setIsGenerating(true);
    try {
      const { mixPlan, mixId } = await apiGenerateMix(current);
      setMixPlan(mixPlan);
      setMixId(mixId);
      return mixPlan;
    } finally {
      setIsGenerating(false);
    }
  }, [setIsGenerating, setMixPlan, setMixId]);

  return { queue, addToQueue, removeFromQueue, clearQueue, generateMix, isGenerating };
}
