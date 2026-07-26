import React from 'react';
import Logo from './Logo';
import { Activity, Cpu, BarChart2, Sliders, Radio, UploadCloud, Home, ExternalLink } from 'lucide-react';

export default function HeaderTelemetry({ activeTab, setActiveTab, metrics, isStreaming }) {
  return (
    <header style={{
      background: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border-subtle)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      padding: '12px 24px',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        
        {/* Brand Logo & SKILLNEST Attribution */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ cursor: 'pointer' }} onClick={() => setActiveTab('landing')}>
            <Logo size={28} />
          </div>

          <a
            href="https://skillnest-beige.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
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
              transition: 'all 0.2s ease'
            }}
            title="Visit SKILLNEST Platform"
          >
            Made by SKILLNEST <ExternalLink size={11} />
          </a>
        </div>

        {/* Center Nav Tabs */}
        <div style={{
          display: 'flex',
          background: '#f1f5f9',
          border: '1px solid #e2e8f0',
          borderRadius: '8px',
          padding: '4px',
          gap: '2px'
        }}>
          <button
            onClick={() => setActiveTab('landing')}
            style={{
              background: activeTab === 'landing' ? '#ffffff' : 'transparent',
              color: activeTab === 'landing' ? 'var(--color-cyan)' : 'var(--text-secondary)',
              border: activeTab === 'landing' ? '1px solid #cbd5e1' : 'none',
              boxShadow: activeTab === 'landing' ? '0 1px 2px 0 rgba(0, 0, 0, 0.05)' : 'none',
              padding: '6px 12px',
              borderRadius: '6px',
              fontWeight: 600,
              fontSize: '0.82rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s'
            }}
          >
            <Home size={15} /> Overview
          </button>

          <button
            onClick={() => setActiveTab('operations')}
            style={{
              background: activeTab === 'operations' ? '#ffffff' : 'transparent',
              color: activeTab === 'operations' ? 'var(--color-cyan)' : 'var(--text-secondary)',
              border: activeTab === 'operations' ? '1px solid #cbd5e1' : 'none',
              boxShadow: activeTab === 'operations' ? '0 1px 2px 0 rgba(0, 0, 0, 0.05)' : 'none',
              padding: '6px 12px',
              borderRadius: '6px',
              fontWeight: 600,
              fontSize: '0.82rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s'
            }}
          >
            <Activity size={15} /> Live Operations Stream
          </button>

          <button
            onClick={() => setActiveTab('audit')}
            style={{
              background: activeTab === 'audit' ? '#ffffff' : 'transparent',
              color: activeTab === 'audit' ? 'var(--color-cyan)' : 'var(--text-secondary)',
              border: activeTab === 'audit' ? '1px solid #cbd5e1' : 'none',
              boxShadow: activeTab === 'audit' ? '0 1px 2px 0 rgba(0, 0, 0, 0.05)' : 'none',
              padding: '6px 12px',
              borderRadius: '6px',
              fontWeight: 600,
              fontSize: '0.82rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s'
            }}
          >
            <UploadCloud size={15} /> Company File Audit & PoC
          </button>

          <button
            onClick={() => setActiveTab('diagnostics')}
            style={{
              background: activeTab === 'diagnostics' ? '#ffffff' : 'transparent',
              color: activeTab === 'diagnostics' ? 'var(--color-cyan)' : 'var(--text-secondary)',
              border: activeTab === 'diagnostics' ? '1px solid #cbd5e1' : 'none',
              boxShadow: activeTab === 'diagnostics' ? '0 1px 2px 0 rgba(0, 0, 0, 0.05)' : 'none',
              padding: '6px 12px',
              borderRadius: '6px',
              fontWeight: 600,
              fontSize: '0.82rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s'
            }}
          >
            <BarChart2 size={15} /> Model Analytics & XAI
          </button>

          <button
            onClick={() => setActiveTab('simulator')}
            style={{
              background: activeTab === 'simulator' ? '#ffffff' : 'transparent',
              color: activeTab === 'simulator' ? 'var(--color-cyan)' : 'var(--text-secondary)',
              border: activeTab === 'simulator' ? '1px solid #cbd5e1' : 'none',
              boxShadow: activeTab === 'simulator' ? '0 1px 2px 0 rgba(0, 0, 0, 0.05)' : 'none',
              padding: '6px 12px',
              borderRadius: '6px',
              fontWeight: 600,
              fontSize: '0.82rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s'
            }}
          >
            <Sliders size={15} /> Risk Sandbox
          </button>
        </div>

        {/* Live Telemetry Meters */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', background: '#f8fafc', padding: '5px 10px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
            <Radio size={14} color={isStreaming ? 'var(--color-low)' : 'var(--text-muted)'} />
            <span style={{ color: 'var(--text-muted)' }}>SSE:</span>
            <span className="mono" style={{ color: isStreaming ? 'var(--color-low)' : 'var(--text-muted)', fontWeight: 700 }}>
              {isStreaming ? 'LIVE' : 'PAUSED'}
            </span>
            {isStreaming && <div className="pulse-dot" />}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', background: '#f8fafc', padding: '5px 10px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
            <Cpu size={14} color="var(--color-cyan)" />
            <span style={{ color: 'var(--text-muted)' }}>Latency:</span>
            <span className="mono" style={{ color: 'var(--text-primary)', fontWeight: 700 }}>14.2ms</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', background: '#f8fafc', padding: '5px 10px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
            <span style={{ color: 'var(--text-muted)' }}>PR-AUC:</span>
            <span className="mono" style={{ color: 'var(--color-low)', fontWeight: 700 }}>
              {metrics?.pr_auc ? `${(metrics.pr_auc * 100).toFixed(1)}%` : '86.0%'}
            </span>
          </div>
        </div>

      </div>
    </header>
  );
}
