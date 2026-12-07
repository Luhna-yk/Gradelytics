// components/ui/index.js — Reusable UI Primitives (AUTUMN THEME FIXED)

import React from 'react';

// ── Page Header ───────────────────────────
export const PageHeader = ({ title, subtitle, action }) => (
  <div style={{ marginBottom: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
    <div>
      <h1 style={{
        fontFamily: "'Playfair Display', serif",
        fontWeight: 800,
        fontSize: 28,
        color: 'var(--text-dark)',
        letterSpacing: '-0.5px'
      }}>
        {title}
      </h1>

      {subtitle && (
        <p style={{
          fontSize: 11,
          color: 'var(--text-muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          marginTop: 4
        }}>
          {subtitle}
        </p>
      )}
    </div>

    {action && <div>{action}</div>}
  </div>
);

// ── Card ──────────────────────────────────
export const Card = ({ children, style = {}, glow = false, onClick }) => (
  <div
    onClick={onClick}
    style={{
      background: 'var(--glass-bg)',
      border: '1px solid var(--glass-border)',
      borderRadius: 14,
      padding: 24,
      boxShadow: '0 6px 18px rgba(30,26,22,0.08)',
      cursor: onClick ? 'pointer' : undefined,
      transition: 'all 0.2s ease',
      ...style,
    }}
    onMouseEnter={onClick ? e => {
      e.currentTarget.style.borderColor = 'var(--primary)';
      e.currentTarget.style.transform = 'translateY(-2px)';
    } : undefined}
    onMouseLeave={onClick ? e => {
      e.currentTarget.style.borderColor = 'var(--glass-border)';
      e.currentTarget.style.transform = 'translateY(0)';
    } : undefined}
  >
    {children}
  </div>
);

// ── Panel Title ───────────────────────────
export const PanelTitle = ({ children, accent = 'var(--primary)' }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
    <span style={{ color: accent, fontSize: 14 }}>◈</span>
    <span style={{
      fontFamily: "'Playfair Display', serif",
      fontWeight: 700,
      fontSize: 12,
      color: 'var(--text-dark)',
      textTransform: 'uppercase',
      letterSpacing: '0.1em'
    }}>
      {children}
    </span>
  </div>
);

// ── Badge ───────────────────────────
export const Badge = ({ label, color }) => (
  <span style={{
    display: 'inline-block',
    background: color + '22',
    color: color,
    border: `1px solid ${color}44`,
    fontSize: 10,
    fontWeight: 600,
    padding: '2px 8px',
    borderRadius: 4,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
  }}>
    {label}
  </span>
);

// ── Risk Badge ────────────────────────────
export const RiskBadge = ({ score }) => {
  const color =
    score >= 75 ? '#3A5C3B' :
      score >= 55 ? '#C8502A' :
        '#A03E1F';

  const label =
    score >= 75 ? 'On Track' :
      score >= 55 ? 'Needs Attention' :
        'At Risk';

  return <Badge label={label} color={color} />;
};

// ── Stat ────────────────────────────
export const Stat = ({ label, value, color = 'var(--text-dark)', sub }) => (
  <div style={{ textAlign: 'center' }}>
    <div style={{
      fontFamily: "'Playfair Display', serif",
      fontWeight: 800,
      fontSize: 32,
      color,
      lineHeight: 1
    }}>
      {value}
    </div>

    <div style={{
      fontSize: 10,
      color: 'var(--text-muted)',
      textTransform: 'uppercase',
      letterSpacing: '0.1em',
      marginTop: 4
    }}>
      {label}
    </div>

    {sub && (
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
        {sub}
      </div>
    )}
  </div>
);

// ── Button ────────────────────────────────
export const Button = ({ children, onClick, variant = 'primary', disabled = false, loading = false, style = {} }) => {

  const variants = {
    primary: {
      background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))',
      border: 'none',
      color: '#fff',
      boxShadow: 'var(--glass-shadow)'
    },

    secondary: {
      background: 'var(--glass-bg)',
      border: '1.5px solid var(--glass-border)',
      color: 'var(--text-muted)'
    },

    danger: {
      background: '#FDECEA',
      border: '1px solid #E74C3C',
      color: '#C0392B'
    },

    ghost: {
      background: 'none',
      border: '1px solid var(--glass-border)',
      color: 'var(--text-muted)'
    },
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      style={{
        fontFamily: "'DM Sans', sans-serif",
        fontWeight: 600,
        fontSize: 13,
        padding: '10px 20px',
        borderRadius: 10,
        cursor: (disabled || loading) ? 'not-allowed' : 'pointer',
        opacity: (disabled || loading) ? 0.6 : 1,
        transition: 'all 0.2s',
        letterSpacing: '0.04em',
        ...variants[variant],
        ...style,
      }}
    >
      {loading ? '...' : children}
    </button>
  );
};

// ── Input ─────────────────────────────────
export const Input = ({ label, type = 'text', value, onChange, placeholder, required }) => (
  <div style={{ marginBottom: 16 }}>
    {label && (
      <label style={{
        display: 'block',
        fontSize: 11,
        color: '#7A6E62',
        textTransform: 'uppercase',
        letterSpacing: '0.1em',
        marginBottom: 6
      }}>
        {label}
      </label>
    )}

    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      style={{
        width: '100%',
        background: 'var(--glass-bg)',
        border: '1px solid var(--glass-border)',
        borderRadius: 8,
        padding: '10px 14px',
        color: 'var(--text-dark)',
        fontSize: 13,
        outline: 'none'
      }}
      onFocus={e => e.target.style.borderColor = 'var(--primary)'}
      onBlur={e => e.target.style.borderColor = 'var(--glass-border)'}
    />
  </div>
);

// ── Select ────────────────────────────────
export const Select = ({ label, value, onChange, options, required }) => (
  <div style={{ marginBottom: 16 }}>
    {label && (
      <label style={{
        display: 'block',
        fontSize: 11,
        color: '#7A6E62',
        textTransform: 'uppercase',
        letterSpacing: '0.1em',
        marginBottom: 6
      }}>
        {label}
      </label>
    )}

    <select
      value={value}
      onChange={onChange}
      required={required}
      style={{
        width: '100%',
        background: 'var(--glass-bg)',
        border: '1px solid var(--glass-border)',
        borderRadius: 8,
        padding: '10px 14px',
        color: 'var(--text-dark)',
        fontSize: 13,
        cursor: 'pointer'
      }}
    >
      {options.map(o => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  </div>
);

// ── Spinner ───────────────────────────────
export const Spinner = ({ size = 36 }) => (
  <div style={{
    width: size,
    height: size,
    border: '2px solid var(--glass-border)',
    borderTop: '2px solid var(--primary)',
    borderRadius: '50%',
    animation: 'spin 0.75s linear infinite'
  }} />
);

// ── Empty State ───────────────────────────
export const Empty = ({ message = 'No data found', icon = '◎' }) => (
  <div style={{
    textAlign: 'center',
    padding: '60px 20px',
    color: 'var(--text-muted)'
  }}>
    <div style={{ fontSize: 36, marginBottom: 12, opacity: 0.4 }}>{icon}</div>
    <div style={{ fontSize: 13 }}>{message}</div>
  </div>
);

// ── Loading overlay ───────────────────────
export const LoadingOverlay = ({ message = 'Loading...' }) => (
  <div style={{
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 60,
    gap: 16
  }}>
    <Spinner size={40} />
    <div style={{
      fontSize: 12,
      color: 'var(--primary)',
      letterSpacing: '0.15em'
    }}>
      {message.toUpperCase()}
    </div>
  </div>
);