export interface LightState {
  on: boolean;
  brightness: number; // 0-255
  r: number;
  g: number;
  b: number;
  w: number; // Warm white channel 0-255
}

export interface Scene {
  name: string;
  r: number;
  g: number;
  b: number;
  w: number;
  br: number;
  color: string;
}

export const SCENES: Scene[] = [
  { name: 'Warm', r: 255, g: 147, b: 41, w: 180, br: 200, color: '#FF9300' },
  { name: 'Cool', r: 200, g: 230, b: 255, w: 20, br: 255, color: '#C8E6FF' },
  { name: 'Day', r: 240, g: 255, b: 240, w: 255, br: 255, color: '#F0FFF0' },
  { name: 'Relax', r: 80, g: 0, b: 160, w: 0, br: 100, color: '#500090' },
];
