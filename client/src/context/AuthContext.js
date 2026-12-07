// context/AuthContext.js — AUTUMN THEME FIXED (UI ONLY)

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';
import TRANSLATIONS, { SUPPORTED_LANGUAGES } from '../i18n/translations';

const AuthContext = createContext(null);

// ── Updated Dynamic Theme Palette ──────────────
export const THEME_ACCENTS = [
  { id: 'pink', label: 'Warm Pink', 
    light: { p: '#F06292', pd: '#D81B60', pl: '#FCE4EC' },
    dark:  { p: '#F48FB1', pd: '#F06292', pl: 'rgba(240, 98, 146, 0.15)' },
    desc: 'Default Warm' 
  },
  { id: 'rust', label: 'Rust Orange', 
    light: { p: '#C8502A', pd: '#A03E1F', pl: 'rgba(200, 80, 42, 0.15)' },
    dark:  { p: '#E27653', pd: '#C8502A', pl: 'rgba(200, 80, 42, 0.2)' },
    desc: 'Autumn Glow' 
  },
  { id: 'olive', label: 'Olive Green', 
    light: { p: '#3A5C3B', pd: '#2F4A30', pl: 'rgba(58, 92, 59, 0.15)' },
    dark:  { p: '#558256', pd: '#3A5C3B', pl: 'rgba(58, 92, 59, 0.2)' },
    desc: 'Nature Deep' 
  },
  { id: 'indigo', label: 'Deep Indigo', 
    light: { p: '#5C6BC0', pd: '#3949AB', pl: 'rgba(92, 107, 192, 0.15)' },
    dark:  { p: '#7986CB', pd: '#5C6BC0', pl: 'rgba(92, 107, 192, 0.2)' },
    desc: 'Cool Night' 
  },
];

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ✅ Default LIGHT (matches your UI now)
  const [darkMode, setDarkMode] = useState(false);

  const [language, setLanguage] = useState('en');

  // ✅ Default PINK accent
  const [themeAccent, setThemeAccent] = useState('pink');

  // ── Restore session ────────────────────────
  useEffect(() => {
    const stored = localStorage.getItem('gl_user');
    const token = localStorage.getItem('gl_token');
    const theme = localStorage.getItem('gl_theme');
    const lang = localStorage.getItem('gl_lang');
    const accent = localStorage.getItem('gl_accent');

    if (stored && token) setUser(JSON.parse(stored));
    if (theme) setDarkMode(theme === 'dark');
    if (lang) setLanguage(lang);
    if (accent) setThemeAccent(accent);

    setLoading(false);
  }, []);

  // ── Theme Mode (light/dark) ────────────────
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    localStorage.setItem('gl_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  // ── Language (RTL support) ─────────────────
  useEffect(() => {
    document.documentElement.setAttribute('dir', language === 'ar' ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', language);
    localStorage.setItem('gl_lang', language);
  }, [language]);

  // ── Apply Theme Accent dynamically ─────────────────────
  useEffect(() => {
    const accent = THEME_ACCENTS.find(a => a.id === themeAccent) || THEME_ACCENTS[0];
    const vars = darkMode ? accent.dark : accent.light;

    const contrast = getContrastColor(vars.p);

    const root = document.documentElement.style;
    root.setProperty('--primary', vars.p);
    root.setProperty('--primary-dark', vars.pd);
    root.setProperty('--primary-light', vars.pl);
    
    // Legacy support
    root.setProperty('--student-accent', vars.p);
    root.setProperty('--student-accent2', vars.pd);
    
    root.setProperty('--accent-soft', `${vars.p}22`);
    root.setProperty('--accent-glow', `${vars.p}55`);
    root.setProperty('--accent-contrast', contrast);

    localStorage.setItem('gl_accent', themeAccent);
  }, [themeAccent, darkMode]);

  const toggleDarkMode = () => setDarkMode(d => !d);

  // ── Translation helper ─────────────────────
  const t = useCallback((key) => {
    return TRANSLATIONS[language]?.[key] || TRANSLATIONS['en'][key] || key;
  }, [language]);

  // ── Auth actions ───────────────────────────
  const login = async (email, password, role) => {
    const { data } = await authAPI.login({ email, password, role });
    localStorage.setItem('gl_token', data.token);
    localStorage.setItem('gl_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await authAPI.register(payload);
    localStorage.setItem('gl_token', data.token);
    localStorage.setItem('gl_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('gl_token');
    localStorage.removeItem('gl_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{
      user, loading, login, register, logout,
      darkMode, toggleDarkMode,
      language, setLanguage, t, SUPPORTED_LANGUAGES,
      themeAccent, setThemeAccent, THEME_ACCENTS,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};

function getContrastColor(hex) {
  if (!hex) return '#fff';

  const c = hex.substring(1); // remove #
  const rgb = parseInt(c, 16);
  const r = (rgb >> 16) & 255;
  const g = (rgb >> 8) & 255;
  const b = rgb & 255;

  // luminance formula
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;

  return brightness > 150 ? '#1E1A16' : '#ffffff';
}