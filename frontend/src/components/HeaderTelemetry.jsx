import React from 'react';
import Logo from './Logo';
import { Activity, Cpu, BarChart2, Sliders, Radio, UploadCloud, Home, ExternalLink } from 'lucide-react';

const NAV_TABS = [
  { id: 'landing', label: 'Overview', Icon: Home },
  { id: 'operations', label: 'Live Operations Stream', Icon: Activity },
  { id: 'audit', label: 'Company File Audit & PoC', Icon: UploadCloud },
  { id: 'diagnostics', label: 'Model Analytics & XAI', Icon: BarChart2 },
  { id: 'simulator', label: 'Risk Sandbox', Icon: Sliders },
];

export default function HeaderTelemetry({ activeTab, setActiveTab, metrics, isStreaming }) {
  return (
    <header className="console-header">
      <div className="console-header-inner">
        <div className="console-header-top-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          {/* Brand Logo & SKILLNEST Attribution */}
          <div className="console-brand-group">
            <div style={{ cursor: 'pointer' }} onClick={() => setActiveTab('landing')}>
              <Logo size={28} />
            </div>

            <a
              href="https://skillnest-beige.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="brand-pill-mobile-hide"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                background: '#f0f9ff',
                border: '1px solid #bae6fd',
                color: '#0284c7',
                padding: '3px 10px',
                borderRadius: '14px',
                fontSize: '0.75rem',
                fontWeight: 700,
                textDecoration: 'none',
                transition: 'all 0.2s ease',
                whiteSpace: 'nowrap'
              }}
              title="Visit SKILLNEST Platform"
            >
              Made by SKILLNEST <ExternalLink size={11} />
            </a>
          </div>

          {/* Compact Telemetry on Tablet/Mobile */}
          <div className="console-telemetry-strip">
            <div className="telemetry-pill">
              <Radio size={14} color={isStreaming ? 'var(--color-low)' : 'var(--text-muted)'} />
              <span style={{ color: 'var(--text-muted)' }}>SSE:</span>
              <span className="mono" style={{ color: isStreaming ? 'var(--color-low)' : 'var(--text-muted)', fontWeight: 700 }}>
                {isStreaming ? 'LIVE' : 'PAUSED'}
              </span>
              {isStreaming && <div className="pulse-dot" />}
            </div>

            <div className="telemetry-pill telemetry-hide-mobile">
              <Cpu size={14} color="var(--color-cyan)" />
              <span style={{ color: 'var(--text-muted)' }}>Latency:</span>
              <span className="mono" style={{ color: 'var(--text-primary)', fontWeight: 700 }}>14.2ms</span>
            </div>

            <div className="telemetry-pill">
              <span style={{ color: 'var(--text-muted)' }}>PR-AUC:</span>
              <span className="mono" style={{ color: 'var(--color-low)', fontWeight: 700 }}>
                {metrics?.pr_auc ? `${(metrics.pr_auc * 100).toFixed(1)}%` : '86.0%'}
              </span>
            </div>
          </div>
        </div>

        {/* Center Nav Tabs */}
        <nav className="console-nav-tabs" aria-label="Console Views">
          {NAV_TABS.map(({ id, label, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className="console-nav-btn"
                style={{
                  background: isActive ? '#ffffff' : 'transparent',
                  color: isActive ? 'var(--color-cyan)' : 'var(--text-secondary)',
                  borderColor: isActive ? '#cbd5e1' : 'transparent',
                  boxShadow: isActive ? '0 1px 2px 0 rgba(0, 0, 0, 0.05)' : 'none',
                }}
              >
                <Icon size={15} /> {label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
