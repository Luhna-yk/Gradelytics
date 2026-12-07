// components/layout/Layout.js — App Shell with Top Navbar, Dark Mode, i18n, Theme Gallery — Warm Pink Theme
import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import Assistant from '../ai/Assistant';

const NAV_BY_ROLE = {
  student: [
    { to: '/dashboard', label: 'dashboard', icon: '⬡' },
    { to: '/my-profile', label: 'myProfile', icon: '◎' },
    { to: '/analytics', label: 'analytics', icon: '◈' },
    { to: '/feedback/inbox', label: 'feedback', icon: '💬' },
    { to: '/connect', label: 'connect', icon: '🔗' },
  ],
  teacher: [
    { to: '/dashboard', label: 'dashboard', icon: '⬡' },
    { to: '/students', label: 'students', icon: '◎' },
    { to: '/feedback', label: 'feedback', icon: '💬' },
    { to: '/analytics', label: 'analytics', icon: '◈' },
    { to: '/connect', label: 'connect', icon: '🔗' },
  ],
  admin: [
    { to: '/admin', label: 'adminPanel', icon: '⊞' },
  ],
};

export default function Layout() {
  const { user, logout, darkMode, toggleDarkMode, language, setLanguage, t, SUPPORTED_LANGUAGES, themeAccent, setThemeAccent, THEME_ACCENTS } = useAuth();
  const navigate = useNavigate();
  const [showTheme, setShowTheme] = useState(false);
  const [showLang, setShowLang] = useState(false);

  const navItems = NAV_BY_ROLE[user?.role] || NAV_BY_ROLE.student;
  const isStudent = user?.role === 'student';

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/login');
  };

  const currentLang = SUPPORTED_LANGUAGES.find(l => l.code === language) || SUPPORTED_LANGUAGES[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--bg-gradient)' }}>
      {/* Decorative blobs */}
      <div className="bg-shape bg-shape-1" style={{ opacity: darkMode ? 0.15 : 0.25 }}></div>
      <div className="bg-shape bg-shape-2" style={{ opacity: darkMode ? 0.15 : 0.25 }}></div>

      {/* ── Floating Top Navbar ── */}
      <div style={{ padding: '20px 24px 0', position: 'sticky', top: 0, zIndex: 100 }}>
        <nav style={{
          height: 70,
          background: 'var(--glass-bg)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid var(--glass-border)',
          borderRadius: 24,
          boxShadow: 'var(--glass-shadow-hover)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          transition: 'all 0.3s ease',
        }}>
        {/* LEFT: Branding + Navigation */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
          
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, userSelect: 'none' }}>
            <span style={{ fontSize: 24, color: 'var(--primary)', lineHeight: 1 }}>⬡</span>
            <span className="navbar-brand" style={{ fontSize: '1.25rem', whiteSpace: 'nowrap', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
              gradelytics
              <span style={{
                padding: '4px 10px',
                borderRadius: 20,
                background: 'var(--primary-light)',
                color: 'var(--primary-dark)',
                fontSize: 10,
                fontFamily: "'Outfit', sans-serif",
                letterSpacing: '0.1em',
                fontWeight: 700,
                textTransform: 'uppercase'
              }}>
                {user?.role}
              </span>
            </span>
          </div>

          {/* Main Links */}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {navItems.map(({ to, label, icon }) => (
              <NavLink key={to} to={to} style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 14px',
                borderRadius: 50,
                color: isActive ? 'var(--primary-dark)' : 'var(--text-muted)',
                fontFamily: "'Outfit', sans-serif",
                fontSize: 13,
                fontWeight: isActive ? 700 : 600,
                textDecoration: 'none',
                transition: 'all 0.2s ease',
                background: isActive ? 'var(--primary-light)' : 'transparent',
              })}>
                <span style={{ fontSize: 16 }}>{icon}</span>
                <span>{t(label)}</span>
              </NavLink>
            ))}
          </div>
        </div>

        {/* RIGHT: Toggles & Profile */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          
          {/* Language selector */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => { setShowLang(v => !v); setShowTheme(false); }}
              style={iconBtn}
              title={t('language')}
            >
              <span style={{ fontSize: 16 }}>{currentLang.flag}</span>
            </button>
            {showLang && (
              <div style={dropdownMenu}>
                {SUPPORTED_LANGUAGES.map(lang => (
                  <button key={lang.code} onClick={() => { setLanguage(lang.code); setShowLang(false); toast.success(`Language: ${lang.label}`); }}
                    style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '7px 10px', borderRadius: 8, border: 'none', background: language === lang.code ? 'var(--primary-light)' : 'none', cursor: 'pointer', color: language === lang.code ? 'var(--primary-dark)' : 'var(--text-dark)', fontFamily: "'Outfit', sans-serif", fontSize: 12, transition: 'all 0.15s' }}>
                    <span style={{ fontSize: 14 }}>{lang.flag}</span>
                    <span>{lang.label}</span>
                    {language === lang.code && <span style={{ marginLeft: 'auto', fontSize: 11 }}>✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Theme Gallery (students only) */}
          {isStudent && (
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => { setShowTheme(v => !v); setShowLang(false); }}
                style={iconBtn}
                title={t('themeGallery')}
              >
                <span style={{ fontSize: 16, color: 'var(--primary)' }}>◉</span>
              </button>
              {showTheme && (
                <div style={{...dropdownMenu, width: 220, right: -40}}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8, paddingLeft: 4 }}>{t('themeGallery')}</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
                    {THEME_ACCENTS.map(acc => (
                      <button key={acc.id} onClick={() => { setThemeAccent(acc.id); toast.success(`Theme: ${acc.label}`); }}
                        style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 8px', borderRadius: 8, border: `1px solid ${themeAccent === acc.id ? 'var(--primary)' : 'transparent'}`, background: themeAccent === acc.id ? `var(--primary-light)` : 'rgba(255,255,255,0.1)', cursor: 'pointer', transition: 'all 0.15s' }}>
                        <span style={{ width: 12, height: 12, borderRadius: '50%', background: acc.primary, flexShrink: 0, boxShadow: themeAccent === acc.id ? `0 0 6px ${acc.primary}80` : 'none' }} />
                        <div style={{ textAlign: 'left' }}>
                          <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 600, fontSize: 11, color: themeAccent === acc.id ? 'var(--primary-dark)' : 'var(--text-dark)', lineHeight: 1 }}>{acc.label}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Dark mode toggle */}
          <button onClick={toggleDarkMode} style={iconBtn} title={darkMode ? t('lightMode') : t('darkMode')}>
            <span style={{ fontSize: 16 }}>{darkMode ? '☀' : '◑'}</span>
          </button>

          {/* Divider */}
          <div style={{ width: 1, height: 32, background: 'var(--glass-border)', margin: '0 4px' }}></div>

          {/* User profile */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 14px 4px 6px', background: 'var(--primary-light)', borderRadius: 50 }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 14, flexShrink: 0 }}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 12, color: 'var(--primary-dark)', lineHeight: 1.1 }}>{user?.name}</div>
              <div style={{ fontSize: 10, color: 'var(--primary)', fontWeight: 600 }}>{user?.uniqueId || user?.role}</div>
            </div>
          </div>

          <button style={{ ...iconBtn, color: '#e53935' }} onClick={handleLogout} title={t('logout')}>
            <span style={{ fontSize: 16 }}>⏻</span>
          </button>
        </div>
      </nav>
      </div>

      {/* ── Main Content ── */}

      <main
        style={{ flex: 1, padding: '36px 40px', overflowY: 'auto', position: 'relative', zIndex: 1 }}
        onClick={() => { setShowTheme(false); setShowLang(false); }}
      >
        <div style={{ maxWidth: 1400, margin: '0 auto', width: '100%' }}>
          <Outlet />
        </div>
      </main>

      {/* ── AI Assistant ── */}
      <Assistant />
    </div>
  );
}

const iconBtn = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 40,
  height: 40,
  background: 'var(--glass-bg)',
  border: '1px solid var(--glass-border)',
  borderRadius: '50%',
  color: 'var(--text-dark)',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
};

const dropdownMenu = {
  position: 'absolute',
  top: 'calc(100% + 8px)',
  right: 0,
  width: 140,
  background: 'var(--glass-bg)',
  backdropFilter: 'blur(16px)',
  border: '1px solid var(--glass-border)',
  borderRadius: 16,
  padding: 8,
  zIndex: 100,
  boxShadow: 'var(--glass-shadow-hover)'
};
