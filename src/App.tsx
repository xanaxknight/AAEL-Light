import React, { useState, useCallback, useEffect } from 'react';
import { LightState, Scene } from './types';
import { GlowOverlay } from './components/GlowOverlay';
import { Header } from './components/Header';
import { DeviceStatus } from './components/DeviceStatus';
import { ColorDashboard } from './components/ColorDashboard';
import { Scenes } from './components/Scenes';
import { VoiceControl } from './components/VoiceControl';
import { BLESpecs, TabBar } from './components/Navigation';
import { cn } from './lib/utils';

const INITIAL_STATE: LightState = {
  on: true,
  brightness: 204,
  r: 255,
  g: 159,
  b: 10,
  w: 100,
};

interface BleChar {
  writeValue(value: BufferSource): Promise<void>;
}
interface BleChars {
  power?: BleChar;
  brightness?: BleChar;
  color?: BleChar;
}

export default function App() {
  const [state, setState] = useState<LightState>(INITIAL_STATE);
  const [isConnected, setIsConnected] = useState(false);
  const [deviceName, setDeviceName] = useState('Aura');
  const [activeScene, setActiveScene] = useState<string | null>('Warm');
  const [toast, setToast] = useState<{ msg: string; show: boolean }>({ msg: '', show: false });
  const [bleChars, setBleChars] = useState<BleChars>({});

  const showToast = useCallback((msg: string) => {
    setToast({ msg, show: true });
    setTimeout(() => setToast((prev) => ({ ...prev, show: false })), 2200);
  }, []);

  const updateState = useCallback((updates: Partial<LightState>) => {
    setState((prev) => {
      const newState = { ...prev, ...updates };
      // If any color/brightness change happens, we might want to clear the active scene
      // unless it's a direct scene apply.
      return newState;
    });
  }, []);

  const handleToggle = useCallback(() => {
    const newOn = !state.on;
    updateState({ on: newOn });
    if (isConnected) {
      sendPower(newOn);
    } else {
      showToast(newOn ? 'Lamp On' : 'Lamp Off');
    }
  }, [state.on, isConnected, updateState, showToast]);

  const handleApplyScene = useCallback((scene: Scene) => {
    setActiveScene(scene.name);
    const updates = {
      r: scene.r,
      g: scene.g,
      b: scene.b,
      w: scene.w,
      brightness: scene.br,
      on: true,
    };
    updateState(updates);
    if (isConnected) {
      sendAll(updates);
    } else {
      showToast(`Scene: ${scene.name}`);
    }
  }, [isConnected, updateState, showToast]);

  const handleVoiceCommand = useCallback((action: Partial<LightState> & { name: string }) => {
    if (action.name === 'Off') {
      updateState({ on: false });
      showToast('🎙 Lamp turned off');
      if (isConnected) sendPower(false);
      return;
    }
    setActiveScene(action.name);
    const { name, ...updates } = action;
    updateState(updates);
    if (isConnected) {
      sendAll(updates);
    }
    showToast(`🎙 "${name}" activated`);
  }, [isConnected, updateState, showToast]);

  // BLE Logic
  const connectBLE = async () => {
    if (!(navigator as any).bluetooth) {
      showToast('WebBluetooth requires Chrome on Android/Mac');
      return;
    }
    
    // If already connected, disconnect (simplified for demo)
    if (isConnected) {
      setIsConnected(false);
      setDeviceName('Aura');
      showToast('Disconnected');
      return;
    }

    try {
      showToast('Scanning for LUMA-LAMP…');
      const device = await (navigator as any).bluetooth.requestDevice({
        filters: [{ name: 'LUMA-LAMP' }],
        optionalServices: [0xFFA0]
      });
      
      const server = await device.gatt.connect();
      const service = await server.getPrimaryService(0xFFA0);
      
      const chars = {
        power: await service.getCharacteristic(0xFFA1),
        brightness: await service.getCharacteristic(0xFFA2),
        color: await service.getCharacteristic(0xFFA3),
      };
      
      setBleChars(chars);
      setIsConnected(true);
      setDeviceName(device.name || 'Aura');
      showToast('✓ Connected to LUMA-LAMP');
      
      // Send initial state
      await chars.power.writeValue(new Uint8Array([state.on ? 1 : 0]));
      await chars.brightness.writeValue(new Uint8Array([state.brightness]));
      await chars.color.writeValue(new Uint8Array([state.r, state.g, state.b, state.w]));
      
    } catch (e: any) {
      if (e.name !== 'NotFoundError') showToast(`Failed: ${e.message}`);
    }
  };

  const sendPower = async (on: boolean) => {
    if (bleChars.power) {
      try { await bleChars.power.writeValue(new Uint8Array([on ? 1 : 0])); } catch (e) {}
    }
  };

  const sendAll = async (s: Partial<LightState>) => {
    const full = { ...state, ...s };
    if (bleChars.power) try { await bleChars.power.writeValue(new Uint8Array([full.on ? 1 : 0])); } catch (e) {}
    if (bleChars.brightness) try { await bleChars.brightness.writeValue(new Uint8Array([full.brightness])); } catch (e) {}
    if (bleChars.color) try { await bleChars.color.writeValue(new Uint8Array([full.r, full.g, full.b, full.w])); } catch (e) {}
  };

  return (
    <div className="relative w-full max-w-[430px] h-[932px] mx-auto bg-black overflow-hidden rounded-[55px] shadow-2xl">
      <GlowOverlay state={state} />
      
      <div className="relative z-10 h-full flex flex-col">
        <Header 
          isConnected={isConnected} 
          onConnect={connectBLE} 
          deviceName={deviceName} 
        />
        
        <div className="flex-1 overflow-y-auto px-5 pt-5 pb-[120px] flex flex-col gap-3 scrollbar-hide">
          <DeviceStatus 
            on={state.on} 
            onToggle={handleToggle} 
            deviceName={deviceName} 
            isConnected={isConnected} 
            color={{ r: state.r, g: state.g, b: state.b }}
          />
          
          <ColorDashboard 
            state={state} 
            onChange={(updates) => {
              updateState(updates);
              setActiveScene(null);
              if (isConnected) {
                // Throttle this in a real app
                sendAll(updates);
              }
            }} 
          />
          
          <Scenes 
            activeScene={activeScene} 
            onApplyScene={handleApplyScene} 
          />
          
          <VoiceControl onCommand={handleVoiceCommand} />
          
          <BLESpecs />
          
          <div className="px-1">
            <button 
              onClick={connectBLE}
              className={cn(
                "w-full p-4 rounded-3xl border-none font-semibold text-[17px] tracking-tight text-white cursor-pointer transition-all active:scale-[0.98] active:opacity-70 shadow-[inset_-1px_-1.5px_0.5px_-1px_rgba(255,255,255,0.3),inset_1px_1.5px_0.5px_-1px_rgba(255,255,255,0.3)] backdrop-blur-[27px]",
                isConnected ? "bg-ios-red/25" : "bg-ios-blue/25"
              )}
            >
              {isConnected ? 'Disconnect' : 'Connect via Bluetooth'}
            </button>
          </div>
        </div>
        
        <TabBar />
      </div>

      {/* Toast Notification */}
      <div
        className={cn(
          "fixed top-[100px] left-1/2 -translate-x-1/2 bg-white/12 backdrop-blur-[27px] rounded-2xl px-5 py-3 text-sm font-medium text-white tracking-tight transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] pointer-events-none z-[200] whitespace-nowrap shadow-[0_8px_32px_rgba(0,0,0,0.3),inset_-1px_-1.5px_0.5px_-1px_rgba(255,255,255,0.3),inset_1px_1.5px_0.5px_-1px_rgba(255,255,255,0.3)]",
          toast.show ? "opacity-100 -translate-y-0" : "opacity-0 -translate-y-[10px]"
        )}
      >
        {toast.msg}
      </div>
    </div>
  );
}
