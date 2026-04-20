import * as Tone from 'tone';
import type { MixPlan, Track } from '../types';
import type { AudioEngine } from './AudioEngine';
import { getAudioProxyUrl } from '../services/api';

export interface MixExecutorCallbacks {
  onTrackChange?: (index: number, trackId: string) => void;
  onTimeUpdate?: (time: number) => void;
  onComplete?: () => void;
  onError?: (err: Error) => void;
}

export class MixExecutor {
  private engine: AudioEngine;
  private mixPlan: MixPlan;
  private orderedTracks: Track[];
  private callbacks: MixExecutorCallbacks;

  private currentTransitionIndex = 0;
  isRunning = false;
  private timeInterval: ReturnType<typeof setInterval> | null = null;
  private scheduledIds: number[] = [];

  constructor(
    engine: AudioEngine,
    mixPlan: MixPlan,
    tracks: Track[],
    callbacks: MixExecutorCallbacks = {}
  ) {
    this.engine = engine;
    this.mixPlan = mixPlan;
    this.callbacks = callbacks;

    const map = new Map(tracks.map((t) => [t.id, t]));
    this.orderedTracks = mixPlan.orderedTrackIds
      .map((id) => map.get(id))
      .filter((t): t is Track => !!t);
  }

  async start(): Promise<void> {
    try {
      await this.engine.initialize();

      await Promise.all(
        this.orderedTracks.map((t) =>
          this.engine.loadTrack(t.id, getAudioProxyUrl(t.audioUrl))
        )
      );

      if (this.orderedTracks.length === 0) return;

      Tone.Transport.stop();
      Tone.Transport.cancel();
      Tone.Transport.position = 0;

      await this.engine.playTrack(this.orderedTracks[0].id);
      this.callbacks.onTrackChange?.(0, this.orderedTracks[0].id);

      this.scheduleTransitions();

      Tone.Transport.start();
      this.isRunning = true;
      this.startTimeUpdates();
    } catch (err) {
      this.callbacks.onError?.(err as Error);
    }
  }

  private scheduleTransitions(): void {
    if (this.orderedTracks.length === 0) return;
    let currentTrackEnd = this.orderedTracks[0].duration;

    for (let i = 0; i < this.mixPlan.transitions.length; i++) {
      const transition = this.mixPlan.transitions[i];
      const nextTrack = this.orderedTracks[i + 1];
      if (!nextTrack) continue;

      const xfade = Math.max(2, transition.crossfadeDuration);
      const crossfadeStart = Math.max(0, currentTrackEnd - xfade);
      const style = transition.transitionStyle ?? 'bass-swap';

      const id = Tone.Transport.schedule(() => {
        this.engine
          .transitionTo(transition.fromTrackId, transition.toTrackId, {
            duration: xfade,
            style,
            playbackRate: transition.targetPlaybackRate,
            incomingStartOffset: transition.incomingStartOffset,
          })
          .catch((err) => this.callbacks.onError?.(err));
        const nextIndex = i + 1;
        this.currentTransitionIndex = nextIndex;
        this.callbacks.onTrackChange?.(nextIndex, transition.toTrackId);
      }, crossfadeStart);
      this.scheduledIds.push(id);

      const incomingStart = transition.incomingStartOffset ?? 0;
      const effectiveNextDuration = Math.max(0, nextTrack.duration - incomingStart);
      currentTrackEnd = crossfadeStart + effectiveNextDuration;
    }

    const completeId = Tone.Transport.schedule(() => {
      if (this.isRunning) this.callbacks.onComplete?.();
    }, currentTrackEnd);
    this.scheduledIds.push(completeId);
  }

  private startTimeUpdates(): void {
    this.stopTimeUpdates();
    this.timeInterval = setInterval(() => {
      if (!this.isRunning) return;
      const elapsed = Tone.Transport.seconds;
      this.callbacks.onTimeUpdate?.(elapsed);
    }, 250);
  }

  private stopTimeUpdates(): void {
    if (this.timeInterval) {
      clearInterval(this.timeInterval);
      this.timeInterval = null;
    }
  }

  pause(): void {
    Tone.Transport.pause();
    this.engine.pause();
    this.isRunning = false;
    this.stopTimeUpdates();
  }

  async resume(): Promise<void> {
    if (this.orderedTracks[this.currentTransitionIndex]) {
      await this.engine.playTrack(this.orderedTracks[this.currentTransitionIndex].id);
    }
    Tone.Transport.start();
    this.isRunning = true;
    this.startTimeUpdates();
  }

  stop(): void {
    for (const id of this.scheduledIds) Tone.Transport.clear(id);
    this.scheduledIds = [];
    Tone.Transport.stop();
    Tone.Transport.cancel();
    this.engine.stop();
    this.isRunning = false;
    this.stopTimeUpdates();
  }

  skipToTrack(index: number): void {
    if (index < 0 || index >= this.orderedTracks.length) return;
    this.currentTransitionIndex = index;
    this.engine.playTrack(this.orderedTracks[index].id);
    this.callbacks.onTrackChange?.(index, this.orderedTracks[index].id);
  }
}
