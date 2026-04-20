import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { MixPlanDisplay } from '../components/MixPlanDisplay';
import { Waveform } from '../components/Waveform';
import { MixQueue } from '../components/MixQueue';
import { PlayerControls } from '../components/PlayerControls';
import { useDJStore } from '../store/useDJStore';
import { useAudioEngine } from '../hooks/useAudioEngine';

export function MixStudio() {
  const mixPlan = useDJStore((s) => s.mixPlan);
  const queue = useDJStore((s) => s.queue);
  const mixId = useDJStore((s) => s.mixId);
  const playbackState = useDJStore((s) => s.playbackState);
  const navigate = useNavigate();
  const { engine } = useAudioEngine();

  useEffect(() => {
    if (!mixPlan) navigate('/');
  }, [mixPlan, navigate]);

  if (!mixPlan) return null;

  return (
    <div className="min-h-screen bg-ink flex flex-col">
      <Navbar />

      {/* Studio bar */}
      <div className="border-b border-rule bg-ink-2">
        <div className="max-w-[1400px] mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] uppercase text-flash">
              <span
                className={`w-2 h-2 rounded-full ${
                  playbackState === 'playing'
                    ? 'bg-flash animate-blink'
                    : playbackState === 'paused'
                    ? 'bg-cool'
                    : 'bg-bone-mute'
                }`}
              />
              {playbackState === 'playing'
                ? 'ON AIR'
                : playbackState === 'paused'
                ? 'HOLD'
                : playbackState === 'loading'
                ? 'BUFFERING'
                : 'STANDBY'}
            </span>
            <span className="text-rule-2 font-mono">//</span>
            <span className="label">STUDIO · CH.01</span>
          </div>
          <div className="hidden md:flex items-center gap-4">
            <span className="label">LAT 18ms</span>
            <span className="text-rule-2 font-mono">//</span>
            <span className="label">SR 44.1kHz</span>
            <span className="text-rule-2 font-mono">//</span>
            <span className="label">BIT 24</span>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-[1400px] w-full mx-auto px-6 py-6 pb-36 grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-5">
          <Waveform engine={engine} />
          <MixPlanDisplay mixPlan={mixPlan} tracks={queue} mixId={mixId} />
        </div>
        <div className="lg:col-span-2 lg:h-[calc(100vh-12rem)] lg:sticky lg:top-20">
          <MixQueue locked />
        </div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 z-30">
        <PlayerControls />
      </div>
    </div>
  );
}
