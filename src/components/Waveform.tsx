import { useEffect, useRef } from 'react';
import { useDJStore } from '../store/useDJStore';
import { AudioEngine } from '../audio/AudioEngine';

interface Props {
  engine: AudioEngine | null;
}

export function Waveform({ engine }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const playbackState = useDJStore((s) => s.playbackState);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, rect.width * dpr);
      canvas.height = Math.max(1, rect.height * dpr);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    };
    resize();

    const render = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      // Grid
      ctx.strokeStyle = 'rgba(143, 136, 123, 0.1)';
      ctx.lineWidth = 1;
      // horizontal midline
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();
      // dashed verticals every 1/12
      ctx.save();
      ctx.setLineDash([2, 4]);
      ctx.strokeStyle = 'rgba(143, 136, 123, 0.08)';
      for (let i = 1; i < 12; i++) {
        const x = (w / 12) * i;
        ctx.beginPath();
        ctx.moveTo(x, 8);
        ctx.lineTo(x, h - 8);
        ctx.stroke();
      }
      ctx.restore();

      // Data
      let data: Float32Array | null = null;
      const playing = playbackState === 'playing';
      if (engine && playing) {
        const v = engine.getWaveform();
        if (v instanceof Float32Array) data = v;
      }

      // Trace
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = playing ? '#FF5C1C' : '#3A3A42';
      ctx.shadowBlur = playing ? 8 : 0;
      ctx.shadowColor = playing ? 'rgba(255, 92, 28, 0.5)' : 'transparent';

      ctx.beginPath();
      const step = 2;
      for (let x = 0; x < w; x += step) {
        let amp: number;
        if (data && data.length > 0) {
          const idx = Math.floor((x / w) * data.length);
          amp = data[idx] || 0;
        } else {
          amp = playing
            ? Math.sin((Date.now() / 120) + x * 0.03) * 0.3 + Math.sin((Date.now() / 73) + x * 0.07) * 0.15
            : Math.sin(x * 0.05) * 0.04;
        }
        const y = h / 2 + amp * (h * 0.38);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Tick marks along bottom
      ctx.fillStyle = 'rgba(143, 136, 123, 0.3)';
      const tickCount = 24;
      for (let i = 0; i < tickCount; i++) {
        const x = (w / tickCount) * i;
        const tall = i % 4 === 0;
        ctx.fillRect(x, h - (tall ? 5 : 3), 1, tall ? 4 : 2);
      }

      rafRef.current = requestAnimationFrame(render);
    };

    render();
    window.addEventListener('resize', resize);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [engine, playbackState]);

  return (
    <div className="relative border border-rule bg-ink-2">
      {/* Header strip */}
      <div className="flex items-baseline justify-between px-3 py-1.5 border-b border-rule bg-ink">
        <div className="flex items-center gap-3">
          <span className="label">CH.1 — MAIN.OUT</span>
          <span
            className={`label ${playbackState === 'playing' ? 'text-flash' : 'text-bone-mute'}`}
          >
            {playbackState === 'playing'
              ? '● SIGNAL LIVE'
              : playbackState === 'paused'
              ? '⏸ HOLD'
              : '○ STANDBY'}
          </span>
        </div>
        <div className="flex items-center gap-3 font-mono text-[10px] text-bone-mute tracking-widest uppercase">
          <span>OSC / PEAK</span>
          <span>−12 dB</span>
        </div>
      </div>
      <div className="relative h-28 bg-[radial-gradient(ellipse_at_center,_#18181c_0%,_#0a0a0b_100%)]">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      </div>
    </div>
  );
}
