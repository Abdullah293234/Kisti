import React, { createContext, useContext, useEffect, useState } from 'react';
import { theme } from './theme';

export type Lang = 'en' | 'bn';
export type Settings = {
  dark: boolean;
  lang: Lang;
  reduceMotion: boolean;
  onboarded: boolean;
};

// Mutable flag readable outside React (e.g. animation components)
export const motionFlags = { reduce: false };

const LIGHT = {
  forest: '#123D2D', forestDeep: '#0B2C21', green: '#08764F', greenSoft: '#0FA36B', green2: '#174B3B',
  mint: '#E6F4EC', mintDeep: '#CDEBDD', background: '#F5F8F5', surface: '#FFFFFF',
  text: '#1D2B25', muted: '#718078', border: '#E2EBE5', hairline: '#EDF2EE',
  orange: '#F39A32', orangeSoft: '#FDEFD9', yellow: '#FDAA02', cream: '#FFF1DD',
  danger: '#B64242', dangerSoft: '#FBE4E4', warning: '#925A17', warningSoft: '#FDF0DC',
  info: '#2F6FED', infoSoft: '#E4EEFD', iosGray: '#D1D1D6'
};

const DARK: Record<keyof typeof LIGHT, string> = {
  forest: '#7FD4AE', forestDeep: '#0B2C21', green: '#3FBF8F', greenSoft: '#4FD1A5', green2: '#2E6B52',
  mint: '#14382A', mintDeep: '#1D4A38', background: '#0C1512', surface: '#15211C',
  text: '#E4EFE9', muted: '#8FA79B', border: '#253830', hairline: '#1D2C25',
  orange: '#F7B25C', orangeSoft: '#3A2A15', yellow: '#FFD166', cream: '#3A2C17',
  danger: '#E8837A', dangerSoft: '#3D1F1C', warning: '#E0B36A', warningSoft: '#33270F',
  info: '#7FA8F5', infoSoft: '#1B2A44', iosGray: '#3A4A44'
};

function applyPalette(dark: boolean) {
  Object.assign(theme.colors, dark ? DARK : LIGHT);
}

const defaults: Settings = { dark: false, lang: 'bn', reduceMotion: false, onboarded: false };

function load(): Settings {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem('kisti-settings') : null;
    return raw ? { ...defaults, ...JSON.parse(raw) } : defaults;
  } catch { return defaults; }
}

type Ctx = Settings & { set: (patch: Partial<Settings>) => void };
const C = createContext<Ctx>({ ...defaults, set: () => {} });
export const useSettings = () => useContext(C);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<Settings>(load);
  const set = (patch: Partial<Settings>) => setS(prev => ({ ...prev, ...patch }));

  useEffect(() => {
    applyPalette(s.dark);
    motionFlags.reduce = s.reduceMotion;
    try { localStorage.setItem('kisti-settings', JSON.stringify(s)); } catch {}
  }, [s]);

  return <C.Provider value={{ ...s, set }}>{children}</C.Provider>;
}
