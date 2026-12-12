import { createContext, useContext } from 'react';

/**
 * Series colours, in a fixed order: a series keeps its slot whatever the theme. The dark set has the same
 * hue families (plum, carmine, petrol, ochre, forest, violet, blue), lighter and checked against the dark
 * surfaces (#2d1832, #262626, #4a0828): lightness band, chroma, contrast ≥ 3:1, and neighbouring slots
 * apart for normal and colour-blind vision (dataviz palette validator).
 */
export const SERIES_COLORS = [
  '#4d2857', // NB Plomme / Aubergine
  '#c0392b', // Varm karminrød
  '#1f6f78', // Dyp petrol
  '#c86d25', // Oker / rav
  '#2e6f40', // Skoggrønn
  '#5b4b8a', // Dyp fiolett
  '#2b5ea8', // Dyp blå
];

export const SERIES_COLORS_DARK = ['#c673e5', '#b4685c', '#0f9392', '#e37d18', '#61a473', '#936de9', '#57a5d1'];

/** True when the results area has a dark surface (the dark volumes; mix-night keeps a light workspace). */
export const DarkChartsContext = createContext(false);

export function isDarkVolume(volume: string): boolean {
  return volume === 'dark' || volume === 'dark-neutral' || volume === 'dark-loud';
}

/** The colour to draw a series in: its slot's colour in the current theme. Unknown colours pass through. */
export function themedColor(color: string, dark: boolean): string {
  if (!dark) return color;
  const i = SERIES_COLORS.indexOf(color.toLowerCase());
  return i >= 0 ? SERIES_COLORS_DARK[i] : color;
}

export function useSeriesPalette(): string[] {
  return useContext(DarkChartsContext) ? SERIES_COLORS_DARK : SERIES_COLORS;
}

export function useThemedColor(): (color: string) => string {
  const dark = useContext(DarkChartsContext);
  return (color: string) => themedColor(color, dark);
}
