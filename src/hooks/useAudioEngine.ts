import { useCallback, useEffect, useRef } from 'react';
import { AudioEngine } from '../audio/AudioEngine';
import { MixExecutor } from '../audio/MixExecutor';
import { useDJStore } from '../store/useDJStore';

export function useAudioEngine() {
  const engineRef = useRef<AudioEngine | null>(null);
  const executorRef = useRef<MixExecutor | null>(null);

  const {
    mixPlan,
    queue,
    volume,
    playbackState,
    setPlaybackState,
    setCurrentTrackIndex,
    setCurrentTime,
  } = useDJStore();

  if (!engineRef.current) {
    engineRef.current = new AudioEngine();
  }

  useEffect(() => {
    engineRef.current?.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    return () => {
      executorRef.current?.stop();
      engineRef.current?.dispose();
      engineRef.current = null;
      executorRef.current = null;
    };
  }, []);

  const play = useCallback(async () => {
    if (!mixPlan || !engineRef.current) return;
    try {
      setPlaybackState('loading');

      if (executorRef.current && executorRef.current.isRunning) {
        return;
      }

      if (executorRef.current) {
        await executorRef.current.resume();
        setPlaybackState('playing');
        return;
      }

      const executor = new MixExecutor(engineRef.current, mixPlan, queue, {
        onTrackChange: (index) => setCurrentTrackIndex(index),
        onTimeUpdate: (time) => setCurrentTime(time),
        onComplete: () => setPlaybackState('idle'),
        onError: (err) => {
          console.error('Mix execution error:', err);
          setPlaybackState('error');
        },
      });
      executorRef.current = executor;
      await executor.start();
      setPlaybackState('playing');
    } catch (err) {
      console.error(err);
      setPlaybackState('error');
    }
  }, [mixPlan, queue, setPlaybackState, setCurrentTrackIndex, setCurrentTime]);

  const pause = useCallback(() => {
    executorRef.current?.pause();
    setPlaybackState('paused');
  }, [setPlaybackState]);

  const stop = useCallback(() => {
    executorRef.current?.stop();
    executorRef.current = null;
    setPlaybackState('idle');
    setCurrentTime(0);
    setCurrentTrackIndex(0);
  }, [setPlaybackState, setCurrentTime, setCurrentTrackIndex]);

  const skipNext = useCallback(() => {
    const { currentTrackIndex, mixPlan: plan } = useDJStore.getState();
    if (!plan) return;
    const next = currentTrackIndex + 1;
    if (next < plan.orderedTrackIds.length) {
      executorRef.current?.skipToTrack(next);
    }
  }, []);

  const skipPrev = useCallback(() => {
    const { currentTrackIndex } = useDJStore.getState();
    const prev = currentTrackIndex - 1;
    if (prev >= 0) {
      executorRef.current?.skipToTrack(prev);
    }
  }, []);

  return {
    engine: engineRef.current,
    play,
    pause,
    stop,
    skipNext,
    skipPrev,
    playbackState,
  };
}
