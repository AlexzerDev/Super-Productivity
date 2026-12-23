export const DEFAULT_HOME_GRADIENT_COLOR_1 = '#7c4dff';
export const DEFAULT_HOME_GRADIENT_COLOR_2 = '#00b0ff';
export const DEFAULT_HOME_GRADIENT_INTENSITY = 40;

const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

/** Accepts only plain hex colors so nothing else can reach the stylesheet. */
export const sanitizeHexColor = (
  value: string | null | undefined,
  fallback: string,
): string => {
  const trimmed = (value ?? '').trim();
  return HEX_COLOR.test(trimmed) ? trimmed : fallback;
};

const clampIntensity = (value: number | null | undefined): number => {
  const n = Number(value ?? DEFAULT_HOME_GRADIENT_INTENSITY);
  if (!Number.isFinite(n)) {
    return DEFAULT_HOME_GRADIENT_INTENSITY;
  }
  return Math.min(100, Math.max(0, n));
};

const pct = (intensity: number, factor: number): string =>
  `${Math.round(intensity * factor * 10) / 10}%`;

/**
 * CSS custom properties for the home gradient (see `styles/page.scss`).
 * Light themes get a softer mix than dark ones, so the same intensity setting
 * looks balanced on both.
 */
export const buildHomeGradientVars = (
  color1: string | null | undefined,
  color2: string | null | undefined,
  intensity: number | null | undefined,
): Record<string, string> => {
  const i = clampIntensity(intensity);
  return {
    '--home-gradient-1': sanitizeHexColor(color1, DEFAULT_HOME_GRADIENT_COLOR_1),
    '--home-gradient-2': sanitizeHexColor(color2, DEFAULT_HOME_GRADIENT_COLOR_2),
    '--home-gradient-1-pct': pct(i, 0.9),
    '--home-gradient-2-pct': pct(i, 0.7),
    '--home-gradient-wash-pct': pct(i, 0.2),
    '--home-gradient-1-pct-light': pct(i, 0.55),
    '--home-gradient-2-pct-light': pct(i, 0.4),
    '--home-gradient-wash-pct-light': pct(i, 0.12),
  };
};
