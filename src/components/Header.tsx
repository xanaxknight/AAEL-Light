import React, { useState, useEffect } from 'react';
import { cn } from '../lib/utils';

export const StatusBar: React.FC = () => {
  const [time, setTime] = useState('9:41');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(`${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex justify-between items-center px-6 pt-2 pb-1 text-[15px] font-semibold tracking-tight z-50">
      <div className="text-white">{time}</div>
      <div className="flex gap-1.5 items-center">
        <svg width="17" height="12" viewBox="0 0 17 12">
          <rect x="0" y="3" width="3" height="9" rx="1" opacity="0.3" fill="white" />
          <rect x="4.5" y="2" width="3" height="10" rx="1" opacity="0.5" fill="white" />
          <rect x="9" y="0.5" width="3" height="11.5" rx="1" opacity="0.7" fill="white" />
          <rect x="13.5" y="0" width="3" height="12" rx="1" fill="white" />
        </svg>
        <svg width="16" height="12" viewBox="0 0 16 12">
          <path d="M8 2.4C10.5 2.4 12.7 3.5 14.2 5.2L15.5 3.9C13.6 1.9 11 0.6 8 0.6C5 0.6 2.4 1.9 0.5 3.9L1.8 5.2C3.3 3.5 5.5 2.4 8 2.4Z" opacity="0.4" fill="white" />
          <path d="M8 5.2C9.7 5.2 11.2 5.9 12.3 7L13.6 5.7C12.1 4.3 10.1 3.4 8 3.4C5.9 3.4 3.9 4.3 2.4 5.7L3.7 7C4.8 5.9 6.3 5.2 8 5.2Z" opacity="0.7" fill="white" />
          <path d="M8 8C9 8 9.9 8.4 10.5 9.1L8 12L5.5 9.1C6.1 8.4 7 8 8 8Z" fill="white" />
        </svg>
        <svg width="25" height="12" viewBox="0 0 25 12">
          <rect x="0.5" y="0.5" width="21" height="11" rx="3.5" stroke="white" strokeOpacity="0.35" fill="none" />
          <rect x="22" y="4" width="2.5" height="4" rx="1" fill="white" fillOpacity="0.4" />
          <rect x="2" y="2" width="16" height="8" rx="2" fill="white" />
        </svg>
      </div>
    </div>
  );
};

interface HeaderProps {
  isConnected: boolean;
  onConnect: () => void;
  deviceName?: string;
}

export const Header: React.FC<HeaderProps> = ({ isConnected, onConnect, deviceName }) => {
  return (
    <div className="relative z-50">
      <StatusBar />
      <div className="px-6 h-[58px] flex justify-between items-center">
        <div className="flex items-center gap-2 opacity-90">
          <svg className="w-9 h-9" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36" fill="none">
            <path d="M18.002 0C27.9439 0.000115457 36.0039 8.05994 36.0039 18.002C36.0036 27.9437 27.9438 36.0038 18.002 36.0039C8.06007 36.0039 0.000287088 27.9438 0 18.002C0 8.05988 8.05989 2.65462e-05 18.002 0ZM18.2715 18.6406L10.6094 31.9131C12.814 33.0871 15.33 33.7539 18.002 33.7539C23.5997 33.7538 28.5148 30.8327 31.3086 26.4326L26.8096 18.6406H18.2715ZM9.19141 18.6406L4.69629 26.4346C5.75371 28.0995 7.11505 29.5519 8.70215 30.7148L15.6729 18.6406H9.19141ZM2.26367 18.6406C2.34023 20.5586 2.75907 22.3884 3.46191 24.0703L6.59375 18.6406H2.26367ZM29.4072 18.6406L32.541 24.0684C33.2436 22.3868 33.6637 20.5581 33.7402 18.6406H29.4072ZM15.9736 2.37891C8.7577 3.30658 3.06993 9.11725 2.33105 16.3906H7.8916L15.9736 2.37891ZM10.4893 16.3906H16.9717L21.2412 8.99609L17.9961 3.37598L10.4893 16.3906ZM19.5703 16.3906H25.5098L22.54 11.2471L19.5703 16.3906ZM23.8389 8.99805L28.1074 16.3906H33.6729C33.1695 11.4354 30.3682 7.16036 26.3525 4.64453L23.8389 8.99805ZM22.54 6.74707L24.3633 3.58789C23.0043 2.98724 21.5449 2.57207 20.0166 2.37695L22.54 6.74707Z" fill="white" />
          </svg>
          <span className="text-base font-bold text-white tracking-tight">Glow</span>
        </div>
        <button
          onClick={onConnect}
          className={cn(
            "relative flex items-center gap-0 p-1.5 rounded-3xl transition-opacity active:opacity-70",
            isConnected ? "bg-transparent" : "bg-transparent"
          )}
        >
          {!isConnected && (
            <>
              <div className="absolute inset-0 rounded-3xl bg-white/10 backdrop-blur-[6.5px] z-0" />
              <div className="absolute inset-0 rounded-3xl bg-white/[0.01] shadow-[inset_-1px_-1.5px_0.5px_-1px_rgba(255,255,255,0.8),inset_1px_1.5px_0.5px_-1px_rgba(255,255,255,0.8)] z-10" />
              <div className="absolute inset-0 rounded-3xl shadow-[inset_0px_0px_6px_0px_rgba(0,0,0,0.15)] z-20" />
            </>
          )}
          <span className="relative z-30 px-2.5 text-base font-medium text-white tracking-tight">
            {isConnected ? deviceName || 'Aura' : 'Pair'}
          </span>
          <span className="relative z-30 w-6 h-6 flex items-center justify-center text-white">
            {isConnected ? (
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="opacity-50">
                <circle cx="10" cy="10" r="9" stroke="white" strokeWidth="1.8" />
                <path d="M6 10.5L8.5 13L14 7.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <span className="font-medium">􀅼</span>
            )}
          </span>
        </button>
      </div>
    </div>
  );
};
