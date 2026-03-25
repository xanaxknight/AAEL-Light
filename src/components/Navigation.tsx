import React, { useState } from 'react';

export const BLESpecs: React.FC = () => {
  const specs = [
    { key: 'Power', val: '0xFFA1 · uint8' },
    { key: 'Brightness', val: '0xFFA2 · uint8' },
    { key: 'Color RGBW', val: '0xFFA3 · uint8[4]' },
    { key: 'Device name', val: 'LUMA-LAMP' },
  ];

  return (
    <div className="glass-card p-[18px_20px]">
      <div className="flex items-center gap-2.5 mb-0">
        <div className="w-[30px] h-[30px] rounded-[10px] flex items-center justify-center text-sm backdrop-blur-[4px] bg-ios-blue/15">
          ⚡
        </div>
        <div>
          <div className="text-[17px] font-semibold tracking-tight text-white">BLE Interface</div>
          <div className="text-[13px] text-white/60 mt-[1px]">GATT Service · 0xFFA0</div>
        </div>
      </div>

      <div className="mt-[14px] flex flex-col">
        {specs.map((spec, idx) => (
          <div key={idx} className="flex justify-between items-center py-[11px] border-b border-white/10 last:border-none">
            <span className="text-[15px] font-normal text-white tracking-tight">{spec.key}</span>
            <span className="text-[13px] font-normal text-white/60 font-mono tracking-tight">{spec.val}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const SpinnerIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    {Array.from({ length: 8 }).map((_, i) => {
      const angle = (i * 45 * Math.PI) / 180;
      const x1 = 12 + Math.cos(angle) * 6;
      const y1 = 12 + Math.sin(angle) * 6;
      const x2 = 12 + Math.cos(angle) * 9.5;
      const y2 = 12 + Math.sin(angle) * 9.5;
      return (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="white" strokeWidth="2" strokeLinecap="round" />
      );
    })}
  </svg>
);

export const TabBar: React.FC = () => {
  const [active, setActive] = useState(1);

  const tabs = [
    { key: 'scenes',   glyph: '􀆿' },
    { key: 'home',     glyph: 'spinner' },
    { key: 'settings', glyph: '􀣋' },
  ];

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50">
      <div className="relative flex items-center justify-between gap-4 px-3 py-3 rounded-[28px]">
        {/* Glass pill */}
        <div className="absolute inset-0 rounded-[28px] backdrop-blur-[27px] bg-[rgba(142,142,142,0.10)]" />
        <div className="absolute inset-0 rounded-[28px] shadow-[inset_-1px_-1.5px_0.5px_-1px_rgba(255,255,255,0.4),inset_1px_1.5px_0.5px_-1px_rgba(255,255,255,0.4)] pointer-events-none" />

        {tabs.map((tab, i) => (
          <button
            key={tab.key}
            onClick={() => setActive(i)}
            className={`relative z-10 w-8 h-8 flex items-center justify-center cursor-pointer transition-opacity duration-200 active:scale-90 ${i === active ? 'opacity-100' : 'opacity-50'}`}
          >
            {tab.glyph === 'spinner'
              ? <SpinnerIcon />
              : <span className="text-[21px] text-white leading-none">{tab.glyph}</span>
            }
          </button>
        ))}
      </div>
    </div>
  );
};
