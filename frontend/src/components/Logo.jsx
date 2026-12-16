import React from 'react';

export default function Logo({ size = 32, showText = true, className = "" }) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', flexShrink: 0 }} className={className}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ filter: 'drop-shadow(0 2px 6px rgba(2, 132, 199, 0.2))', flexShrink: 0 }}
      >
        {/* Outer Shield Geometry */}
        <path
          d="M24 4L6 11V22C6 32.5 13.6 42.1 24 45C34.4 42.1 42 32.5 42 22V11L24 4Z"
          fill="url(#shield_grad_light)"
          stroke="#0284c7"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        
        {/* Core Lock / Radar Mesh */}
        <path
          d="M24 14C19.6 14 16 17.6 16 22V25H15C13.9 25 13 25.9 13 27V36C13 37.1 13.9 38 15 38H33C34.1 38 35 37.1 35 36V27C35 25.9 34.1 25 33 25H32V22C32 17.6 28.4 14 24 14ZM28 25H20V22C20 19.8 21.8 18 24 18C26.2 18 28 19.8 28 22V25Z"
          fill="url(#lock_grad_light)"
        />

        {/* Pulse Ring */}
        <circle cx="24" cy="31.5" r="2.5" fill="#059669" />

        <defs>
          <linearGradient id="shield_grad_light" x1="6" y1="4" x2="42" y2="45" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ffffff" />
            <stop offset="0.5" stopColor="#f8fafc" />
            <stop offset="1" stopColor="#f1f5f9" />
          </linearGradient>
          <linearGradient id="lock_grad_light" x1="13" y1="14" x2="35" y2="38" gradientUnits="userSpaceOnUse">
            <stop stopColor="#0284c7" />
            <stop offset="1" stopColor="#2563eb" />
          </linearGradient>
        </defs>
      </svg>

      {showText && (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{
            fontSize: size > 30 ? '1.4rem' : '1.15rem',
            fontWeight: 800,
            letterSpacing: '-0.03em',
            lineHeight: 1,
            color: '#0f172a'
          }}>
            FRAUD<span style={{ color: '#0284c7' }}>GUARD</span>
          </div>
          <span className="mono" style={{ fontSize: '0.62rem', letterSpacing: '0.12em', color: '#64748b', marginTop: '2px', textTransform: 'uppercase', fontWeight: 600 }}>
            Risk Intelligence OS
          </span>
        </div>
      )}
    </div>
  );
}
