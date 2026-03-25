import React from 'react';
import { LightState } from '../types';
import { cn } from '../lib/utils';

interface GlowOverlayProps {
  state: LightState;
}

export const GlowOverlay: React.FC<GlowOverlayProps> = ({ state }) => {
  const { r, g, b, w, brightness, on } = state;
  const bNorm = brightness / 255;

  // Derive warm white blend for the white layer
  const wNorm = w / 255;
  const warmR = Math.round(255 * wNorm + r * (1 - wNorm));
  const warmG = Math.round(235 * wNorm + g * (1 - wNorm));
  const warmB = Math.round(204 * wNorm + b * (1 - wNorm));

  const isActive = on && brightness > 0;
  const isHigh = bNorm >= 0.5;

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden rounded-[55px]">
      {/* RGB Layer */}
      <div
        className={cn(
          "absolute inset-0 transition-all duration-1000 ease-in-out noise-overlay",
          isActive ? (isHigh ? "opacity-100" : "opacity-100") : "opacity-0"
        )}
        style={{
          boxShadow: isActive
            ? `inset 0px 0px 50px ${Math.round(bNorm * 8)}px rgba(${r}, ${g}, ${b}, ${bNorm})`
            : 'none',
        }}
      />

      {/* White Layer */}
      <div
        className={cn(
          "absolute inset-0 transition-all duration-1000 ease-in-out mix-blend-plus-lighter",
          isActive ? (isHigh ? "blur-[3px]" : "blur-[2px]") : "blur-0"
        )}
        style={{
          boxShadow: isActive
            ? `inset 0px 0px ${isHigh ? '50px 5px' : '35px 8px'} rgba(${warmR}, ${warmG}, ${warmB}, ${isHigh ? 1 : bNorm})`
            : 'inset 0 0 15px 1px rgba(255, 255, 255, 0.15)',
        }}
      />
    </div>
  );
};
