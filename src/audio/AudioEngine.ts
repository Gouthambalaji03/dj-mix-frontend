import * as Tone from 'tone';

type DeckId = 'a' | 'b';

interface Deck {
  id: DeckId;
  player: Tone.Player | null;
  eq: Tone.EQ3;
  highpass: Tone.Filter;
  gain: Tone.Gain;
  trackId: string | null;
}

export type TransitionStyle = 'blend' | 'bass-swap' | 'filter-sweep' | 'cut';

export interface TransitionOptions {
  duration: number;
  style?: TransitionStyle;
  playbackRate?: number;
  incomingStartOffset?: number;
}

const EQUAL_POWER_SAMPLES = 64;

function makeFadeCurves(): { out: number[]; in: number[] } {
  const out: number[] = new Array(EQUAL_POWER_SAMPLES);
  const inC: number[] = new Array(EQUAL_POWER_SAMPLES);
  for (let i = 0; i < EQUAL_POWER_SAMPLES; i++) {
    const t = i / (EQUAL_POWER_SAMPLES - 1);
    out[i] = Math.cos((Math.PI * 0.5) * t);
    inC[i] = Math.sin((Math.PI * 0.5) * t);
  }
  return { out, in: inC };
}

export class AudioEngine {
  private deckA!: Deck;
  private deckB!: Deck;
  private buffers: Map<string, Tone.ToneAudioBuffer> = new Map();
  masterGain: Tone.Gain;
  volume: Tone.Volume;
  analyser: Tone.Analyser;
  isInitialized = false;

  constructor() {
    this.masterGain = new Tone.Gain(1);
    this.volume = new Tone.Volume(Tone.gainToDb(0.8));
    this.analyser = new Tone.Analyser('waveform', 512);
    this.analyser.smoothing = 0.2;

    this.deckA = this.buildDeck('a');
    this.deckB = this.buildDeck('b');

    // Analyser taps the pre-fade master so the waveform stays visible even if
    // the user drops the volume. Signal also goes to the hardware via volume.
    this.masterGain.connect(this.analyser);
    this.masterGain.connect(this.volume);
    this.volume.toDestination();
  }

  get activeDeckId(): DeckId {
    return this.deckA.gain.gain.value >= this.deckB.gain.gain.value ? 'a' : 'b';
  }

  private buildDeck(id: DeckId): Deck {
    const eq = new Tone.EQ3();
    const highpass = new Tone.Filter({ type: 'highpass', frequency: 20, Q: 0.7 });
    const gain = new Tone.Gain(id === 'a' ? 1 : 0);
    eq.connect(highpass);
    highpass.connect(gain);
    gain.connect(this.masterGain);
    return { id, player: null, eq, highpass, gain, trackId: null };
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) return;
    await Tone.start();
    this.isInitialized = true;
  }

  async loadTrack(trackId: string, audioUrl: string): Promise<void> {
    if (this.buffers.has(trackId)) return;
    const buffer = new Tone.ToneAudioBuffer();
    await buffer.load(audioUrl);
    this.buffers.set(trackId, buffer);
  }

  private mountOnDeck(deck: Deck, trackId: string): Tone.Player {
    if (deck.player) {
      try { deck.player.stop(); } catch { /* ignore */ }
      deck.player.dispose();
      deck.player = null;
    }
    const buffer = this.buffers.get(trackId);
    if (!buffer) throw new Error(`Track ${trackId} not loaded`);
    const player = new Tone.Player(buffer);
    player.fadeIn = 0.02;
    player.fadeOut = 0.02;
    player.connect(deck.eq);
    this.resetDeckEffects(deck);
    deck.player = player;
    deck.trackId = trackId;
    return player;
  }

  private resetDeckEffects(deck: Deck): void {
    const now = Tone.now();
    deck.eq.low.cancelScheduledValues(now);
    deck.eq.mid.cancelScheduledValues(now);
    deck.eq.high.cancelScheduledValues(now);
    deck.eq.low.value = 0;
    deck.eq.mid.value = 0;
    deck.eq.high.value = 0;
    deck.highpass.frequency.cancelScheduledValues(now);
    deck.highpass.frequency.value = 20;
  }

  private findDeckFor(trackId: string): Deck | null {
    if (this.deckA.trackId === trackId) return this.deckA;
    if (this.deckB.trackId === trackId) return this.deckB;
    return null;
  }

  get currentTrackId(): string | null {
    return this.deckA.gain.gain.value >= this.deckB.gain.gain.value
      ? this.deckA.trackId
      : this.deckB.trackId;
  }

  async playTrack(trackId: string): Promise<void> {
    if (this.deckB.player) { try { this.deckB.player.stop(); } catch { /* ignore */ } }
    this.deckB.trackId = null;

    const now = Tone.now();
    this.deckA.gain.gain.cancelScheduledValues(now);
    this.deckB.gain.gain.cancelScheduledValues(now);
    this.deckA.gain.gain.setValueAtTime(1, now);
    this.deckB.gain.gain.setValueAtTime(0, now);

    const player = this.mountOnDeck(this.deckA, trackId);
    player.playbackRate = 1;
    player.start();
  }

  /**
   * DJ-style transition. Applies equal-power gain curves,
   * bass-swap EQ, optional high-pass sweep, and tempo matching.
   */
  async transitionTo(
    fromTrackId: string,
    toTrackId: string,
    opts: TransitionOptions
  ): Promise<void> {
    const style = opts.style ?? 'bass-swap';
    const duration = Math.max(2, opts.duration);
    const now = Tone.now();

    let fromDeck = this.findDeckFor(fromTrackId);
    if (!fromDeck) {
      fromDeck = this.deckA.gain.gain.value >= this.deckB.gain.gain.value ? this.deckA : this.deckB;
    }
    const toDeck = fromDeck.id === 'a' ? this.deckB : this.deckA;

    const toPlayer = this.mountOnDeck(toDeck, toTrackId);
    if (opts.playbackRate && opts.playbackRate > 0.5 && opts.playbackRate < 2) {
      toPlayer.playbackRate = opts.playbackRate;
    }

    if (style !== 'cut') {
      this.scheduleEqCurves(fromDeck, toDeck, duration, style, now);
    }

    const startOffset = Math.max(0, Math.min(opts.incomingStartOffset ?? 0, 20));
    if (style === 'cut') {
      toPlayer.start(now, startOffset);
      const cutAt = now + 0.05;
      this.deckA.gain.gain.cancelScheduledValues(now);
      this.deckB.gain.gain.cancelScheduledValues(now);
      this.deckA.gain.gain.setValueAtTime(toDeck.id === 'a' ? 0 : 1, now);
      this.deckA.gain.gain.linearRampToValueAtTime(toDeck.id === 'a' ? 1 : 0, cutAt);
      this.deckB.gain.gain.setValueAtTime(toDeck.id === 'b' ? 0 : 1, now);
      this.deckB.gain.gain.linearRampToValueAtTime(toDeck.id === 'b' ? 1 : 0, cutAt);
      await new Promise((r) => setTimeout(r, 100));
    } else {
      toPlayer.start(now, startOffset);
      const { out, in: inC } = makeFadeCurves();
      fromDeck.gain.gain.cancelScheduledValues(now);
      toDeck.gain.gain.cancelScheduledValues(now);
      fromDeck.gain.gain.setValueCurveAtTime(out, now, duration);
      toDeck.gain.gain.setValueCurveAtTime(inC, now, duration);
      await new Promise((r) => setTimeout(r, duration * 1000));
    }

    if (fromDeck.player) {
      try { fromDeck.player.stop(); } catch { /* ignore */ }
      fromDeck.player.dispose();
      fromDeck.player = null;
    }
    this.resetDeckEffects(fromDeck);
    fromDeck.trackId = null;

    const endNow = Tone.now();
    const activeGain = fromDeck.id === 'a' ? 0 : 1;
    const idleGain = fromDeck.id === 'a' ? 1 : 0;
    this.deckA.gain.gain.cancelScheduledValues(endNow);
    this.deckB.gain.gain.cancelScheduledValues(endNow);
    this.deckA.gain.gain.setValueAtTime(fromDeck.id === 'a' ? activeGain : idleGain, endNow);
    this.deckB.gain.gain.setValueAtTime(fromDeck.id === 'b' ? activeGain : idleGain, endNow);
  }

  /** Backwards-compatible alias (older MixExecutor API) */
  async crossfadeTo(fromTrackId: string, toTrackId: string, duration: number): Promise<void> {
    return this.transitionTo(fromTrackId, toTrackId, { duration, style: 'bass-swap' });
  }

  private scheduleEqCurves(
    fromDeck: Deck,
    toDeck: Deck,
    duration: number,
    style: TransitionStyle,
    now: number
  ): void {
    // Phase timing — relative to transition start
    const quarter = now + duration * 0.25;
    const half = now + duration * 0.5;
    const threeQ = now + duration * 0.75;
    const endAt = now + duration;

    // ---- Incoming deck: bass-cut lead-in, comes back fat at halfway
    toDeck.eq.low.cancelScheduledValues(now);
    toDeck.eq.mid.cancelScheduledValues(now);
    toDeck.eq.high.cancelScheduledValues(now);
    toDeck.eq.low.setValueAtTime(-24, now);
    toDeck.eq.mid.setValueAtTime(-4, now);
    toDeck.eq.high.setValueAtTime(-3, now);
    toDeck.eq.low.linearRampToValueAtTime(-24, quarter);   // stay cut through first quarter
    toDeck.eq.low.linearRampToValueAtTime(0, half);        // bass kicks in at the swap point
    toDeck.eq.mid.linearRampToValueAtTime(0, threeQ);
    toDeck.eq.high.linearRampToValueAtTime(1, endAt);      // slight boost, makes new track feel "fresh"

    // ---- Outgoing deck: keeps bass for first quarter, gets hollowed out
    fromDeck.eq.low.cancelScheduledValues(now);
    fromDeck.eq.mid.cancelScheduledValues(now);
    fromDeck.eq.high.cancelScheduledValues(now);
    fromDeck.eq.low.setValueAtTime(fromDeck.eq.low.value, now);
    fromDeck.eq.low.linearRampToValueAtTime(0, quarter);
    fromDeck.eq.low.linearRampToValueAtTime(-30, half);    // aggressive bass kill at swap
    fromDeck.eq.mid.linearRampToValueAtTime(-8, threeQ);
    fromDeck.eq.high.linearRampToValueAtTime(-12, endAt);  // pulls outgoing into the "ceiling"

    // ---- Always sweep the outgoing high-pass for DJ-style "lift" effect
    // Every transition gets some filter movement so you can actually hear the mix
    fromDeck.highpass.frequency.cancelScheduledValues(now);
    fromDeck.highpass.frequency.setValueAtTime(20, now);

    if (style === 'filter-sweep') {
      // Dramatic sweep — 20Hz → 2kHz for heavy disguise
      fromDeck.highpass.frequency.exponentialRampToValueAtTime(2000, endAt);
    } else if (style === 'bass-swap' || style === 'blend') {
      // Subtle rise — 20Hz → ~250Hz so outgoing starts sounding "thin" near the end
      fromDeck.highpass.frequency.exponentialRampToValueAtTime(250, threeQ);
      fromDeck.highpass.frequency.exponentialRampToValueAtTime(600, endAt);
    }

    if (style === 'blend') {
      // Blend: the soft, radio-friendly version — less aggressive bass kill
      toDeck.eq.low.cancelScheduledValues(now);
      toDeck.eq.low.setValueAtTime(-12, now);
      toDeck.eq.low.linearRampToValueAtTime(0, half);
      fromDeck.eq.low.cancelScheduledValues(now);
      fromDeck.eq.low.setValueAtTime(fromDeck.eq.low.value, now);
      fromDeck.eq.low.linearRampToValueAtTime(-18, half);
    }
  }

  setVolume(vol: number): void {
    this.volume.volume.value = Tone.gainToDb(Math.max(0.0001, Math.min(1, vol)));
  }

  pause(): void {
    Tone.Transport.pause();
    for (const deck of [this.deckA, this.deckB]) {
      if (deck.player) { try { deck.player.stop(); } catch { /* ignore */ } }
    }
  }

  stop(): void {
    Tone.Transport.stop();
    Tone.Transport.cancel();
    const now = Tone.now();
    for (const deck of [this.deckA, this.deckB]) {
      if (deck.player) {
        try { deck.player.stop(); } catch { /* ignore */ }
        deck.player.dispose();
        deck.player = null;
      }
      deck.trackId = null;
      this.resetDeckEffects(deck);
      deck.gain.gain.cancelScheduledValues(now);
      deck.gain.gain.setValueAtTime(deck.id === 'a' ? 1 : 0, now);
    }
  }

  getWaveform(): Float32Array | Float32Array[] {
    return this.analyser.getValue() as Float32Array;
  }

  dispose(): void {
    this.stop();
    for (const buffer of this.buffers.values()) buffer.dispose();
    this.buffers.clear();
    for (const deck of [this.deckA, this.deckB]) {
      deck.eq.dispose();
      deck.highpass.dispose();
      deck.gain.dispose();
    }
    this.masterGain.dispose();
    this.volume.dispose();
    this.analyser.dispose();
    this.isInitialized = false;
  }
}
