import React from 'react';
import { Play, Pause, AlertTriangle, ShieldCheck, Zap } from 'lucide-react';

export default function LiveStreamTicker({
  transactions,
  selectedTx,
  setSelectedTx,
  isStreaming,
  setIsStreaming,
  riskFilter,
  setRiskFilter
}) {
  return (
    <div className="telemetry-card" style={{ display: 'flex', flexDirection: 'column', height: '100%', maxHeight: '720px' }}>
      
      {/* Ticker Control Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '10px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Zap size={18} color="var(--color-cyan)" />
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            Live Transaction Stream
          </h2>
          <span className="mono" style={{ fontSize: '0.75rem', background: '#f1f5f9', color: 'var(--text-secondary)', padding: '2px 8px', borderRadius: '12px', border: '1px solid #e2e8f0', fontWeight: 600 }}>
            {transactions.length} Received
          </span>
        </div>

        {/* Action Controls & Filters */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          
          {/* Risk Filter Pills */}
          <div style={{ display: 'flex', background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '2px' }}>
            {['ALL', 'CRITICAL', 'HIGH', 'LOW'].map((filter) => (
              <button
                key={filter}
                onClick={() => setRiskFilter(filter)}
                style={{
                  background: riskFilter === filter ? '#ffffff' : 'transparent',
                  color: riskFilter === filter ? '#0f172a' : 'var(--text-muted)',
                  border: riskFilter === filter ? '1px solid #cbd5e1' : 'none',
                  boxShadow: riskFilter === filter ? '0 1px 2px 0 rgba(0, 0, 0, 0.05)' : 'none',
                  padding: '3px 8px',
                  borderRadius: '4px',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {filter}
              </button>
            ))}
          </div>

          {/* Pause / Play Streaming Toggle */}
          <button
            onClick={() => setIsStreaming(!isStreaming)}
            className="btn-action"
            style={{ fontSize: '0.78rem', padding: '5px 10px' }}
          >
            {isStreaming ? (
              <> <Pause size={14} color="var(--color-high)" /> Pause Feed </>
            ) : (
              <> <Play size={14} color="var(--color-low)" /> Resume Feed </>
            )}
          </button>
        </div>
      </div>

      {/* Transaction List Feed */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', paddingRight: '4px' }}>
        {transactions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            Waiting for live credit card transactions...
          </div>
        ) : (
          transactions.map((tx) => {
            const isSelected = selectedTx?.tx_id === tx.tx_id;
            const isCritical = tx.risk_level === 'CRITICAL';
            const isHigh = tx.risk_level === 'HIGH';

            return (
              <div
                key={tx.tx_id}
                onClick={() => setSelectedTx(tx)}
                style={{
                  background: isSelected ? '#f0f9ff' : '#ffffff',
                  border: `1px solid ${isSelected ? '#0284c7' : isCritical ? '#fecaca' : isHigh ? '#fef08a' : '#e2e8f0'}`,
                  borderRadius: '8px',
                  padding: '12px 14px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  transition: 'all 0.15s ease'
                }}
              >
                {/* Left side */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {isCritical ? (
                    <AlertTriangle size={18} color="var(--color-critical)" />
                  ) : (
                    <ShieldCheck size={18} color="var(--color-low)" />
                  )}

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span className="mono" style={{ fontSize: '0.88rem', fontWeight: 800, color: '#0f172a' }}>
                        {tx.tx_id}
                      </span>
                      <span className={`badge-risk badge-${tx.risk_level}`}>
                        {tx.risk_level}
                      </span>
                      {tx.is_anomaly && (
                        <span className="badge-risk badge-HIGH">ANOMALY</span>
                      )}
                      {tx.ground_truth === 1 && (
                        <span className="badge-risk badge-CRITICAL" style={{ fontSize: '0.65rem' }}>REAL FRAUD GROUND TRUTH</span>
                      )}
                    </div>
                    <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      Timestamp: {tx.time.toFixed(1)}s | Anomaly Score: {tx.anomaly_score.toFixed(4)}
                    </div>
                  </div>
                </div>

                {/* Right side */}
                <div style={{ textAlign: 'right' }}>
                  <div className="mono" style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>
                    ${tx.amount.toFixed(2)}
                  </div>
                  <div className="mono" style={{ fontSize: '0.72rem', fontWeight: 700, color: isCritical ? 'var(--color-critical)' : 'var(--color-low)' }}>
                    Risk Score: {tx.risk_score}/100
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
