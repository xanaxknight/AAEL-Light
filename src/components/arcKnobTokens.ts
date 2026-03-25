/**
 * Arc handle (warmth / brightness) — align with Figma AAEL C24, node 1170:2431.
 * Figma is not readable from this environment; replace with exact Dev Mode CSS when you paste from Figma.
 */
export const ARC_KNOB = {
  outerPx: 30,
  innerPx: 18,
  /** Background blur — small controls often use 16–24px in Dev Mode */
  glassBlur: '20px',
  glassBg: 'rgba(255, 255, 255, 0.14)',
  /** Lifts the knob off the track (drop shadow on the 30×30 frame) */
  outerDropShadow: '0px 4px 14px rgba(0, 0, 0, 0.55), 0px 2px 6px rgba(0, 0, 0, 0.38)',
} as const;

export function arcKnobGlassShadow(t: { r: number; g: number; b: number }): string {
  return [
    '0px 0px 4px 0px rgba(0, 0, 0, 0.5)',
    `inset 0px 0px 5px -2px rgba(${t.r}, ${t.g}, ${t.b}, 0.32)`,
    'inset 1px 1.5px 0.5px 0px rgba(255, 255, 255, 0.2)',
    'inset -1px -1.5px 0.5px 0px rgba(255, 255, 255, 0.14)',
  ].join(', ');
}

/** Color picker cursor — slightly larger ring in Figma */
export const COLOR_CURSOR_KNOB = {
  outerPx: 32,
  glassBlur: '20px',
  glassBg: 'rgba(255, 255, 255, 0.14)',
  outerDropShadow: '0px 4px 12px rgba(0, 0, 0, 0.5), 0px 2px 5px rgba(0, 0, 0, 0.35)',
} as const;

export function colorCursorGlassShadow(t: { r: number; g: number; b: number }): string {
  return [
    '0px 0px 4px 0px rgba(0, 0, 0, 0.5)',
    `inset 0px 0px 5px -2px rgba(${t.r}, ${t.g}, ${t.b}, 0.32)`,
    'inset 1px 1.5px 0.5px 0px rgba(255, 255, 255, 0.2)',
    'inset -1px -1.5px 0.5px 0px rgba(255, 255, 255, 0.14)',
  ].join(', ');
}
