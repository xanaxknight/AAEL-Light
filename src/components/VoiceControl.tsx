import React, { useState } from 'react';
import { LightState } from '../types';
import { cn } from '../lib/utils';

interface VoiceCommand {
  cmd: string;
  platform: string;
  icon: string;
  bg: string;
  action: Partial<LightState> & { name: string };
}

const COMMANDS: VoiceCommand[] = [
  {
    cmd: '"Hey Siri, set lamp to warm"',
    platform: 'Siri · Apple Home',
    icon: '🍎',
    bg: 'rgba(0,0,0,0.3)',
    action: { r: 255, g: 147, b: 41, w: 180, brightness: 204, on: true, name: 'Warm' }
  },
  {
    cmd: '"Alexa, cool white mode"',
    platform: 'Alexa · Amazon Echo',
    icon: '📣',
    bg: 'rgba(0,170,255,0.15)',
    action: { r: 200, g: 230, b: 255, w: 20, brightness: 255, on: true, name: 'Cool' }
  },
  {
    cmd: '"OK Google, daylight mode"',
    platform: 'Google Assistant',
    icon: '🔍',
    bg: 'rgba(66,133,244,0.15)',
    action: { r: 240, g: 255, b: 240, w: 255, brightness: 255, on: true, name: 'Daylight' }
  },
  {
    cmd: '"Алиса, режим отдыха"',
    platform: 'Алиса · Яндекс',
    icon: '🌀',
    bg: 'rgba(255,60,0,0.15)',
    action: { r: 80, g: 0, b: 160, w: 0, brightness: 100, on: true, name: 'Relax' }
  },
  {
    cmd: '"Hey Siri, turn off the lamp"',
    platform: 'Siri · Apple Home',
    icon: '🌙',
    bg: 'rgba(255,255,255,0.07)',
    action: { on: false, name: 'Off' }
  }
];

interface VoiceControlProps {
  onCommand: (action: Partial<LightState> & { name: string }) => void;
}

export const VoiceControl: React.FC<VoiceControlProps> = ({ onCommand }) => {
  const [firingIdx, setFiringIdx] = useState<number | null>(null);

  const handleFire = (idx: number, action: Partial<LightState> & { name: string }) => {
    setFiringIdx(idx);
    onCommand(action);
    setTimeout(() => setFiringIdx(null), 1600);
  };

  return (
    <div className="glass-card p-[18px_20px]">
      <div className="flex items-center gap-2.5 mb-0">
        <div className="w-[30px] h-[30px] rounded-[10px] flex items-center justify-center text-sm backdrop-blur-[4px] bg-ios-green/15">
          🎙️
        </div>
        <div>
          <div className="text-[17px] font-semibold tracking-tight text-white">Voice Control</div>
          <div className="text-[13px] text-white/60 mt-[1px]">Matter · Demo</div>
        </div>
      </div>

      <div className="mt-[14px] flex flex-col">
        {COMMANDS.map((command, idx) => (
          <button
            key={idx}
            onClick={() => handleFire(idx, command.action)}
            className="flex items-center gap-[14px] py-[13px] border-b border-white/10 cursor-pointer transition-opacity active:opacity-50 last:border-none w-full text-left"
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0 backdrop-blur-[6px] shadow-[inset_-0.5px_-0.5px_0.3px_0px_rgba(255,255,255,0.15),inset_0.5px_0.5px_0.3px_0px_rgba(255,255,255,0.15)]"
              style={{ background: command.bg }}
            >
              {command.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className={cn(
                "text-[15px] font-normal tracking-tight whitespace-nowrap overflow-hidden text-ellipsis transition-colors",
                firingIdx === idx ? "text-ios-orange" : "text-white"
              )}>
                {command.cmd}
              </div>
              <div className="text-xs text-white/30 mt-0.5 font-normal">
                {command.platform}
              </div>
            </div>
            <div className="text-white/20 text-sm font-semibold shrink-0">
              ›
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
