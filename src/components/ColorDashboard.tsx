import React, { useRef, useEffect, useState, useCallback } from 'react';
import { LightState } from '../types';
import {
  ARC_KNOB,
  arcKnobGlassShadow,
  COLOR_CURSOR_KNOB,
  colorCursorGlassShadow,
} from './arcKnobTokens';

interface ColorDashboardProps {
  state: LightState;
  onChange: (updates: Partial<LightState>) => void;
}

const CX = 146;
const CY = 146;
const R = 143;
const W_START = 300;
const W_END = 420; // top arc: 300°(top-left)→60°(top-right) clockwise
const B_START = 240;
const B_END = 120; // bottom arc: 240°(bottom-left)→120°(bottom-right) CCW

export const ColorDashboard: React.FC<ColorDashboardProps> = ({ state, onChange }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDraggingWarmth, setIsDraggingWarmth] = useState(false);
  const [isDraggingBrightness, setIsDraggingBrightness] = useState(false);
  const [isDraggingColor, setIsDraggingColor] = useState(false);

  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

  const polarToXY = (angleDeg: number, r: number) => {
    const a = (angleDeg - 90) * (Math.PI / 180);
    return { x: CX + r * Math.cos(a), y: CY + r * Math.sin(a) };
  };

  const arcPath = (s: number, e: number, r: number, sweep = 1) => {
    const sp = polarToXY(((s % 360) + 360) % 360, r);
    const ep = polarToXY(((e % 360) + 360) % 360, r);
    const diff = Math.abs(e - s);
    const large = (diff % 360) > 180 ? 1 : 0;
    return `M ${sp.x} ${sp.y} A ${r} ${r} 0 ${large} ${sweep} ${ep.x} ${ep.y}`;
  };

  const arcProgress = (s: number, e: number, r: number, t: number, sweep = 1) => {
    const mid = s + (e - s) * t;
    return arcPath(s, mid, r, sweep);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 254;
    const H = 254;
    const cx = W / 2;
    const cy = H / 2;
    const r = W / 2;

    for (let a = 0; a < 360; a++) {
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      grad.addColorStop(0, `hsl(${a}, 0%, 100%)`);
      grad.addColorStop(0.5, `hsl(${a}, 100%, 50%)`);
      grad.addColorStop(1, `hsl(${a}, 100%, 8%)`);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, ((a - 1) * Math.PI) / 180, ((a + 1) * Math.PI) / 180);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    }

    const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 0.55);
    cg.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    cg.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = cg;
    ctx.fill();
  }, []);

  const handleWarmthMove = useCallback((clientX: number, clientY: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left - CX;
    const y = clientY - rect.top - CY;
    let angle = (Math.atan2(y, x) * 180) / Math.PI + 90;
    if (angle < 0) angle += 360;

    let normW = angle;
    if (normW < 60) normW += 360;
    let t = (normW - 300) / 120;
    const cdWarmth = Math.max(0, Math.min(1, t));
    onChange({ w: Math.round(cdWarmth * 255) });
  }, [onChange]);

  const handleBrightnessMove = useCallback((clientX: number, clientY: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left - CX;
    const y = clientY - rect.top - CY;
    let angle = (Math.atan2(y, x) * 180) / Math.PI + 90;
    if (angle < 0) angle += 360;

    let t;
    if (angle >= 120 && angle <= 240) {
      t = (240 - angle) / 120;
    } else if (angle > 240) {
      t = 0;
    } else {
      t = 1;
    }
    const cdBrightness = Math.max(0, Math.min(1, t));
    onChange({ brightness: Math.round(cdBrightness * 255) });
  }, [onChange]);

  const [cursorPos, setCursorPos] = useState({ x: 50, y: 50 }); // in %

  const rgbToHue = useCallback((r: number, g: number, b: number) => {
    const rNorm = r / 255;
    const gNorm = g / 255;
    const bNorm = b / 255;
    const max = Math.max(rNorm, gNorm, bNorm);
    const min = Math.min(rNorm, gNorm, bNorm);
    const d = max - min;
    if (d === 0) return 0;
    let h = max === rNorm ? ((gNorm - bNorm) / d % 6) : max === gNorm ? (bNorm - rNorm) / d + 2 : (rNorm - gNorm) / d + 4;
    return Math.round(h * 60 + 360) % 360;
  }, []);

  const updateCursorFromRGB = useCallback((r: number, g: number, b: number) => {
    const hue = rgbToHue(r, g, b);
    const rNorm = r / 255;
    const gNorm = g / 255;
    const bNorm = b / 255;
    const max = Math.max(rNorm, gNorm, bNorm);
    const min = Math.min(rNorm, gNorm, bNorm);
    const l = (max + min) / 2;
    const s = max === 0 ? 0 : (max - min) / max;

    // Estimate radius based on the wheel's gradient logic:
    // 0: white (L=1, S=0)
    // 0.5: color (L=0.5, S=1)
    // 1: black (L=0.08, S=1)
    let radiusFactor = 0.5;
    if (l > 0.5) {
      radiusFactor = (1 - l) / 0.5 * 0.5;
    } else {
      radiusFactor = 0.5 + (0.5 - l) / 0.42 * 0.5;
    }
    // Clamp radiusFactor
    radiusFactor = Math.max(0, Math.min(1, radiusFactor));

    const angleRad = (hue - 90) * (Math.PI / 180);
    const wheelR = 127; // 254 / 2
    const x = wheelR + wheelR * radiusFactor * Math.cos(angleRad);
    const y = wheelR + wheelR * radiusFactor * Math.sin(angleRad);

    // Convert to % of the 292x292 container
    const ccSize = 292;
    const cxPx = ccSize * 0.065 + (x / 254) * (ccSize * 0.87);
    const cyPx = ccSize * 0.065 + (y / 254) * (ccSize * 0.87);
    setCursorPos({ x: (cxPx / ccSize) * 100, y: (cyPx / ccSize) * 100 });
  }, [rgbToHue]);

  // Sync cursor when state changes from outside (e.g. scenes)
  useEffect(() => {
    if (!isDraggingColor) {
      updateCursorFromRGB(state.r, state.g, state.b);
    }
  }, [state.r, state.g, state.b, isDraggingColor, updateCursorFromRGB]);

  const handleColorPick = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || !containerRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = containerRef.current.getBoundingClientRect();
    const wheelRect = {
      left: rect.left + rect.width * 0.065,
      top: rect.top + rect.height * 0.065,
      width: rect.width * 0.87,
      height: rect.height * 0.87,
    };

    let x = clientX - wheelRect.left;
    let y = clientY - wheelRect.top;
    const r2 = wheelRect.width / 2;
    const dx = x - r2;
    const dy = y - r2;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist > r2) {
      x = r2 + (dx / dist) * r2;
      y = r2 + (dy / dist) * r2;
    }

    // Update cursor position in % relative to container
    const ccSize = rect.width;
    const cxPx = rect.width * 0.065 + x;
    const cyPx = rect.height * 0.065 + y;
    setCursorPos({ x: (cxPx / ccSize) * 100, y: (cyPx / ccSize) * 100 });

    const px = Math.round(x * (254 / wheelRect.width));
    const py = Math.round(y * (254 / wheelRect.height));
    const pd = ctx.getImageData(Math.min(px, 253), Math.min(py, 253), 1, 1).data;

    onChange({ r: pd[0], g: pd[1], b: pd[2] });
  }, [onChange]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDraggingWarmth) handleWarmthMove(e.clientX, e.clientY);
      if (isDraggingBrightness) handleBrightnessMove(e.clientX, e.clientY);
      if (isDraggingColor) handleColorPick(e.clientX, e.clientY);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (isDraggingWarmth) handleWarmthMove(e.touches[0].clientX, e.touches[0].clientY);
      if (isDraggingBrightness) handleBrightnessMove(e.touches[0].clientX, e.touches[0].clientY);
      if (isDraggingColor) handleColorPick(e.touches[0].clientX, e.touches[0].clientY);
    };

    const handleUp = () => {
      setIsDraggingWarmth(false);
      setIsDraggingBrightness(false);
      setIsDraggingColor(false);
    };

    if (isDraggingWarmth || isDraggingBrightness || isDraggingColor) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('touchmove', handleTouchMove, { passive: false });
      window.addEventListener('mouseup', handleUp);
      window.addEventListener('touchend', handleUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('touchend', handleUp);
    };
  }, [isDraggingWarmth, isDraggingBrightness, isDraggingColor, handleWarmthMove, handleBrightnessMove, handleColorPick]);

  const cdWarmth = state.w / 255;
  const cdBrightness = state.brightness / 255;

  const wAngle = ((W_START + (W_END - W_START) * cdWarmth) % 360 + 360) % 360;
  const wp2 = polarToXY(wAngle, R);

  const bAngle = ((B_START + (B_END - B_START) * cdBrightness) % 360 + 360) % 360;
  const bp2 = polarToXY(bAngle, R);

  // Warmth influence: blend current lamp color toward warm white (255, 235, 204)
  const wr = Math.round(lerp(state.r, 255, cdWarmth));
  const wg2 = Math.round(lerp(state.g, 235, cdWarmth));
  const wb = Math.round(lerp(state.b, 204, cdWarmth));

  const br = Math.round(lerp(120, 220, cdBrightness));
  const bg2 = Math.round(lerp(80, 160, cdBrightness));
  const bb = Math.round(lerp(180, 255, cdBrightness));

  return (
    <div className="relative glass-card !overflow-visible p-5 w-full box-border">
      <div className="relative z-10 flex flex-col w-full">
        <div className="flex items-end justify-between h-[26px]">
          <span className="text-[13px] font-medium text-white/30 tracking-[0.78px] uppercase leading-[26px]">Warmth</span>
          <span className="font-mono text-xl font-medium text-white leading-[26px] tabular-nums">{Math.round(cdWarmth * 100)}%</span>
        </div>

        <div ref={containerRef} className="relative w-full aspect-square my-6 mx-auto rounded-full overflow-visible">
          <svg className="absolute inset-0 w-full h-full overflow-visible pointer-events-none" viewBox="0 0 292 292">
            <defs>
              <filter id="progress-blur" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="1" />
              </filter>
            </defs>
            {/* Warmth Track - Background Groove */}
            <path d={arcPath(W_START, W_END, R)} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="8" strokeLinecap="round" />
            <path d={arcPath(W_START, W_END, R)} fill="none" stroke="rgba(0,0,0,0.8)" strokeWidth="6" strokeLinecap="round" />
            {/* Warmth Progress */}
            <path d={arcProgress(W_START, W_END, R, cdWarmth)} fill="none" stroke={`rgb(${wr},${wg2},${wb})`} strokeOpacity={cdWarmth} strokeWidth="4" strokeLinecap="round" filter="url(#progress-blur)" />

            {/* Brightness Track - Background Groove */}
            <path d={arcPath(B_START, B_END, R, 0)} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="8" strokeLinecap="round" />
            <path d={arcPath(B_START, B_END, R, 0)} fill="none" stroke="rgba(0,0,0,0.8)" strokeWidth="6" strokeLinecap="round" />
            {/* Brightness Progress */}
            <path d={arcProgress(B_START, B_END, R, cdBrightness, 0)} fill="none" stroke={`rgb(${state.r},${state.g},${state.b})`} strokeOpacity={cdBrightness} strokeWidth="4" strokeLinecap="round" filter="url(#progress-blur)" />
          </svg>

          <div
            className="absolute left-[6.5%] top-[6.5%] w-[87%] aspect-square rounded-full overflow-hidden cursor-crosshair z-10"
            onMouseDown={(e) => { e.preventDefault(); setIsDraggingColor(true); handleColorPick(e.clientX, e.clientY); }}
            onTouchStart={(e) => { e.preventDefault(); setIsDraggingColor(true); handleColorPick(e.touches[0].clientX, e.touches[0].clientY); }}
          >
            <canvas ref={canvasRef} width="254" height="254" className="block w-full h-full blur-[20px] scale-[1.1]" />
          </div>

          {/* Color Cursor — Figma-sized ring + glass (see arcKnobTokens / node 1170:2431) */}
          <div
            className="absolute rounded-full -translate-x-1/2 -translate-y-1/2 pointer-events-none z-30"
            style={{
              width: COLOR_CURSOR_KNOB.outerPx,
              height: COLOR_CURSOR_KNOB.outerPx,
              left: `${cursorPos.x}%`,
              top: `${cursorPos.y}%`,
              background: `rgb(${state.r},${state.g},${state.b})`,
              boxShadow: COLOR_CURSOR_KNOB.outerDropShadow,
            }}
          >
            <div
              className="absolute inset-0 rounded-full overflow-hidden transition-shadow duration-300 pointer-events-none"
              style={{
                backgroundColor: COLOR_CURSOR_KNOB.glassBg,
                backdropFilter: `blur(${COLOR_CURSOR_KNOB.glassBlur})`,
                WebkitBackdropFilter: `blur(${COLOR_CURSOR_KNOB.glassBlur})`,
                boxShadow: colorCursorGlassShadow({ r: state.r, g: state.g, b: state.b }),
              }}
            />
            <div className="absolute inset-0 rounded-full noise-overlay pointer-events-none" aria-hidden />
          </div>

          {/* Warmth Handle */}
          <div
            className="absolute rounded-full overflow-hidden -translate-x-1/2 -translate-y-1/2 cursor-grab z-40 touch-none active:cursor-grabbing"
            style={{
              width: ARC_KNOB.outerPx,
              height: ARC_KNOB.outerPx,
              left: `${(wp2.x / 292) * 100}%`,
              top: `${(wp2.y / 292) * 100}%`,
              background: [
                'radial-gradient(circle at 36% 30%, rgba(255,255,255,0.62) 0%, rgba(255,255,255,0) 52%)',
                `radial-gradient(circle, rgba(${wr},${wg2},${wb},0.28) 0%, rgba(${wr},${wg2},${wb},0) 100%)`,
                'rgba(255,255,255,0.13)',
              ].join(', '),
              boxShadow: [
                ARC_KNOB.outerDropShadow,
                '0px 0px 4px 0px rgba(0,0,0,0.5)',
                `inset 0px 0px 6px -2px rgba(${wr},${wg2},${wb},0.4)`,
                'inset 1px 1.5px 0.5px 0px rgba(255,255,255,0.28)',
                'inset -1px -1.5px 0.5px 0px rgba(255,255,255,0.14)',
              ].join(', '),
            }}
            onMouseDown={(e) => { e.preventDefault(); setIsDraggingWarmth(true); }}
            onTouchStart={(e) => { e.preventDefault(); setIsDraggingWarmth(true); }}
          >
            <div
              className="absolute rounded-full top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transition-colors duration-300"
              style={{
                width: ARC_KNOB.innerPx,
                height: ARC_KNOB.innerPx,
                background: `radial-gradient(circle, rgba(${wr},${wg2},${wb},0.75) 0%, transparent 100%)`,
              }}
            />
            <div className="absolute inset-0 rounded-full noise-overlay pointer-events-none" aria-hidden />
          </div>

          {/* Brightness Handle */}
          <div
            className="absolute rounded-full overflow-hidden -translate-x-1/2 -translate-y-1/2 cursor-grab z-40 touch-none active:cursor-grabbing"
            style={{
              width: ARC_KNOB.outerPx,
              height: ARC_KNOB.outerPx,
              left: `${(bp2.x / 292) * 100}%`,
              top: `${(bp2.y / 292) * 100}%`,
              background: [
                'radial-gradient(circle at 36% 30%, rgba(255,255,255,0.62) 0%, rgba(255,255,255,0) 52%)',
                `radial-gradient(circle, rgba(${state.r},${state.g},${state.b},0.28) 0%, rgba(${state.r},${state.g},${state.b},0) 100%)`,
                'rgba(255,255,255,0.13)',
              ].join(', '),
              boxShadow: [
                ARC_KNOB.outerDropShadow,
                '0px 0px 4px 0px rgba(0,0,0,0.5)',
                `inset 0px 0px 6px -2px rgba(${state.r},${state.g},${state.b},0.4)`,
                'inset 1px 1.5px 0.5px 0px rgba(255,255,255,0.28)',
                'inset -1px -1.5px 0.5px 0px rgba(255,255,255,0.14)',
              ].join(', '),
            }}
            onMouseDown={(e) => { e.preventDefault(); setIsDraggingBrightness(true); }}
            onTouchStart={(e) => { e.preventDefault(); setIsDraggingBrightness(true); }}
          >
            <div
              className="absolute rounded-full top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transition-colors duration-300"
              style={{
                width: ARC_KNOB.innerPx,
                height: ARC_KNOB.innerPx,
                background: `radial-gradient(circle, rgba(${state.r},${state.g},${state.b},0.75) 0%, transparent 100%)`,
              }}
            />
            <div className="absolute inset-0 rounded-full noise-overlay pointer-events-none" aria-hidden />
          </div>
        </div>

        <div className="flex items-end justify-between h-[26px]">
          <span className="text-[13px] font-medium text-white/30 tracking-[0.78px] uppercase leading-[26px]">Brightness</span>
          <span className="font-mono text-xl font-medium text-white leading-[26px] tabular-nums">{Math.round(cdBrightness * 100)}%</span>
        </div>
      </div>
    </div>
  );
};
