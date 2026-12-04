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

const defaults: Settings = { dark: false, lang: 'en', reduceMotion: false, onboarded: false };

function load(): Settings {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem('kisti-settings') : null;
    return raw ? { ...defaults, ...JSON.parse(raw) } : defaults;
  } catch { return defaults; }
}

type Ctx = Settings & { set: (patch: Partial<Settings>) => void; t: (key: string) => string };
const C = createContext<Ctx>({ ...defaults, set: () => {}, t: k => k });
export const useSettings = () => useContext(C);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<Settings>(load);
  const set = (patch: Partial<Settings>) => setS(prev => ({ ...prev, ...patch }));

  useEffect(() => {
    applyPalette(s.dark);
    motionFlags.reduce = s.reduceMotion;
    try { localStorage.setItem('kisti-settings', JSON.stringify(s)); } catch {}
  }, [s]);

  return <C.Provider value={{ ...s, set, t: (k: string) => dict[s.lang]?.[k] ?? k }}>{children}</C.Provider>;
}

// Bangla dictionary — covers navigation, dashboard and common actions.
// Screens not yet translated fall back to the English key.
const dict: Record<Lang, Record<string, string>> = {
  en: {},
  bn: {
    'Dashboard': 'ড্যাশবোর্ড', 'Case Queue': 'কেস কিউ', 'Reports': 'রিপোর্ট', 'Complaints': 'অভিযোগ',
    'Profile': 'প্রোফাইল', 'Home': 'হোম', 'Loan': 'ঋণ', 'Passbook': 'পাসবুক', 'My Cases': 'আমার কেস',
    'Borrowers': 'ঋণগ্রহীতা', 'Voice AI': 'ভয়েস AI',
    'Branch Manager': 'শাখা ব্যবস্থাপক', 'Field Manager': 'ফিল্ড ম্যানেজার', 'Borrower': 'ঋণগ্রহীতা',
    'Quick actions': 'দ্রুত কার্যক্রম', 'Latest cases': 'সাম্প্রতিক কেস', 'See all': 'সব দেখুন',
    'Case queue': 'কেস কিউ', 'No cases yet': 'এখনো কোনো কেস নেই',
    'New hardship case': 'নতুন কষ্টের কেস', 'Submit case': 'কেস জমা দিন', 'Reason': 'কারণ',
    'Details': 'বিস্তারিত', 'Notifications': 'বিজ্ঞপ্তি', 'Mark all read': 'সব পড়া হয়েছে চিহ্নিত করুন',
    'You are all caught up': 'আপনি সব দেখে ফেলেছেন', 'No notifications': 'কোনো বিজ্ঞপ্তি নেই',
    'Payment history': 'পেমেন্ট ইতিহাস', 'Loan details': 'ঋণ বিস্তারিত', 'Sign out': 'সাইন আউট',
    'Switch demo role': 'ডেমো রোল পরিবর্তন', 'Complaints & Support': 'অভিযোগ ও সহায়তা',
    'Help & Support': 'সহায়তা', 'Policy Guide': 'নীতি গাইড', 'Dark mode': 'ডার্ক মোড',
    'Language': 'ভাষা', 'বাংলা': 'বাংলা', 'English': 'English', 'Reduce motion': 'অ্যানিমেশন কমান',
    'Onboarding tour': 'পরিচিতি ট্যুর', 'Text size': 'টেক্সটের আকার'
  }
};
