import React from 'react';
import { Scene, SCENES } from '../types';
import { cn } from '../lib/utils';

interface ScenesProps {
  activeScene: string | null;
  onApplyScene: (scene: Scene) => void;
}

export const Scenes: React.FC<ScenesProps> = ({ activeScene, onApplyScene }) => {
  return (
    <div className="glass-card p-[18px_20px]">
      <div className="flex items-center justify-between mb-0">
        <div className="flex items-center gap-2.5">
          <div className="w-[30px] h-[30px] rounded-[10px] flex items-center justify-center text-sm backdrop-blur-[4px] bg-ios-teal/15">
            ✦
          </div>
          <div>
            <div className="text-[17px] font-semibold tracking-tight text-white">Scenes</div>
            <div className="text-[13px] text-white/60 mt-[1px]">Tap to activate</div>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-4 gap-2 mt-4">
        {SCENES.map((scene) => (
          <button
            key={scene.name}
            onClick={() => onApplyScene(scene)}
            className={cn(
              "relative flex flex-col items-center gap-2 bg-black/15 backdrop-blur-[6.5px] rounded-[18px] border-none p-[14px_6px_12px] cursor-pointer transition-all duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] overflow-hidden shadow-[inset_0px_0px_4px_0px_rgba(0,0,0,0.1)] active:scale-[0.93]",
              activeScene === scene.name && "before:border-ios-orange before:shadow-[0_0_12px_rgba(255,159,10,0.3)]"
            )}
          >
            {/* Border highlight */}
            <div className={cn(
              "absolute inset-0 rounded-[18px] border-[1.5px] border-transparent transition-colors duration-200 z-10",
              activeScene === scene.name && "border-ios-orange"
            )} />
            
            {/* Glass highlights */}
            <div className="absolute inset-0 rounded-[18px] shadow-[inset_-1px_-1.5px_0.5px_-1px_rgba(255,255,255,0.25),inset_1px_1.5px_0.5px_-1px_rgba(255,255,255,0.25)] pointer-events-none" />
            
            <div
              className="w-8 h-8 rounded-full shadow-[0_2px_8px_rgba(0,0,0,0.35)]"
              style={{ background: `radial-gradient(circle at 35% 35%, ${scene.color}, #000)` }}
            />
            <div className={cn(
              "text-[11px] font-medium tracking-tight transition-colors",
              activeScene === scene.name ? "text-ios-orange" : "text-white/60"
            )}>
              {scene.name}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
