import React from 'react';
import { cn } from '../lib/utils';

interface DeviceStatusProps {
  on: boolean;
  onToggle: () => void;
  deviceName: string;
  isConnected: boolean;
  color: { r: number; g: number; b: number };
}

export const DeviceStatus: React.FC<DeviceStatusProps> = ({ on, onToggle, deviceName, isConnected, color }) => {
  return (
    <div className="relative flex items-center justify-between p-[30px] rounded-3xl overflow-hidden min-h-[97px] glass-card">
      {/* Left: device name + connection status */}
      <div className="flex items-end gap-2 h-[37px] relative z-10 pb-[5px] shrink-0">
        <span className="text-[20px] font-medium text-white leading-[35px] whitespace-nowrap">
          {deviceName}
        </span>
        <span className="text-sm font-medium text-white/30 leading-[26px] tracking-tight whitespace-nowrap">
          {isConnected ? 'Connected' : 'Demo'}
        </span>
      </div>

      {/* Right: custom toggle */}
      <div className="relative z-10 shrink-0">
        <button
          onClick={onToggle}
          className={cn(
            "relative w-[72px] h-9 rounded-3xl border-none transition-all duration-350 ease-in-out cursor-pointer overflow-hidden active:opacity-80",
            on ? "bg-black/24" : "bg-black/10 backdrop-blur-[6.5px]"
          )}
        >
          {/* Green glow blob */}
          <div
            className={cn(
              "absolute w-[52px] h-4 left-2.5 top-2.5 rounded-xl bg-[#79FF95] blur-lg transition-opacity duration-350 ease-in-out pointer-events-none",
              on ? "opacity-100" : "opacity-0"
            )}
          />

          {/* Labels */}
          <div className="absolute inset-0 pointer-events-none z-10">
            <span className={cn(
              "absolute top-0 bottom-0 left-1.5 right-[38px] flex items-center justify-center text-sm font-medium tracking-tight transition-opacity duration-350",
              on ? "text-black/80 opacity-100" : "opacity-0"
            )}>
              On
            </span>
            <span className={cn(
              "absolute top-0 bottom-0 left-[38px] right-1.5 flex items-center justify-center text-sm font-medium tracking-tight transition-opacity duration-350",
              !on ? "text-white opacity-100" : "opacity-0"
            )}>
              Off
            </span>
          </div>

          {/* Tumbler */}
          <div
            className={cn(
              "absolute top-0.5 w-8 h-8 rounded-2xl bg-gradient-to-br from-white to-[#E1E1E1] shadow-[1px_1px_4px_0px_rgba(0,0,0,0.25)] z-30 transition-all duration-350 ease-in-out",
              on ? "left-[38px]" : "left-0.5"
            )}
          >
            <div className="absolute inset-0 rounded-2xl shadow-[inset_-1px_-1px_0.3px_0px_rgba(0,0,0,0.15),inset_1px_1px_0.3px_0px_rgba(255,255,255,1)] pointer-events-none" />
          </div>

          {/* Highlights */}
          <div
            className={cn(
              "absolute inset-0 rounded-[30px] bg-black/20 backdrop-blur-[2px] pointer-events-none transition-all duration-350 ease-in-out",
              on
                ? "shadow-[inset_0px_1.5px_6px_2px_rgba(121,255,149,1),inset_-1px_-1.5px_0.5px_-1px_rgba(255,255,255,1),inset_1px_1.5px_0.5px_-1px_rgba(255,255,255,1)]"
                : "shadow-[inset_0px_1.5px_6px_2px_rgba(121,255,149,0),inset_-1px_-1.5px_0.5px_-1px_rgba(255,255,255,0.8),inset_1px_1.5px_0.5px_-1px_rgba(255,255,255,0.8)]"
            )}
          />

          {/* Inner shadow */}
          <div className="absolute inset-0 rounded-3xl shadow-[inset_0px_0px_6px_0px_rgba(0,0,0,0.15)] z-20 pointer-events-none" />
        </button>
      </div>
    </div>
  );
};
