import React, { useState } from 'react';
import { ShieldAlert, CheckCircle, Ban, Lock, ThumbsUp, AlertCircle, RefreshCw } from 'lucide-react';
import ShapWaterfallChart from './ShapWaterfallChart';
import { recordAnalystAction } from '../api/client';

export default function TransactionInspector({ selectedTx, onActionCompleted }) {
  const [actionLoading, setActionLoading] = useState(false);
  const [actionSuccess, setActionSuccess] = useState(null);

  if (!selectedTx) {
    return (
      <div className="telemetry-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '620px', color: 'var(--text-muted)' }}>
        <div style={{ textAlign: 'center' }}>
          <ShieldAlert size={48} color="#cbd5e1" style={{ marginBottom: '12px' }} />
          <p>Select any transaction from the stream to inspect risk vector & SHAP factors.</p>
        </div>
      </div>
    );
  }

  const handleAction = async (actionType) => {
    setActionLoading(true);
    setActionSuccess(null);
    try {
      await recordAnalystAction(selectedTx.tx_id, actionType, `Action triggered via Inspector console`);
      setActionSuccess(`Action '${actionType}' recorded for ${selectedTx.tx_id}`);
      if (onActionCompleted) onActionCompleted(selectedTx.tx_id, actionType);
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const isCritical = selectedTx.risk_level === 'CRITICAL';
  const isHigh = selectedTx.risk_level === 'HIGH';

  return (
    <div className="telemetry-card" style={{ display: 'flex', flexDirection: 'column', height: '100%', maxHeight: '720px', overflowY: 'auto' }}>
      
      {/* Header Info */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px', flexShrink: 0 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 className="mono" style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>
              {selectedTx.tx_id}
            </h2>
            <span className={`badge-risk badge-${selectedTx.risk_level}`}>
              {selectedTx.risk_level}
            </span>
          </div>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            Timestamp: {selectedTx.time.toFixed(1)}s | Ground Truth: {selectedTx.ground_truth === 1 ? 'FRAUD (Class 1)' : 'NORMAL (Class 0)'}
          </p>
        </div>

        {/* Amount */}
        <div style={{ textAlign: 'right' }}>
          <div className="mono" style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-cyan)' }}>
            ${selectedTx.amount.toFixed(2)}
          </div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Transaction Value</span>
        </div>
      </div>

      {/* Risk Meters & Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginTop: '14px', flexShrink: 0 }}>
        
        {/* Fraud Probability */}
        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px' }}>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Fraud Probability</div>
          <div className="mono" style={{ fontSize: '1.2rem', fontWeight: 800, color: isCritical ? 'var(--color-critical)' : isHigh ? 'var(--color-high)' : 'var(--color-low)', marginTop: '2px' }}>
            {(selectedTx.fraud_probability * 100).toFixed(1)}%
          </div>
          <div style={{ background: '#e2e8f0', height: '4px', borderRadius: '2px', marginTop: '4px', overflow: 'hidden' }}>
            <div style={{ width: `${selectedTx.fraud_probability * 100}%`, height: '100%', background: isCritical ? 'var(--color-critical)' : 'var(--color-low)' }} />
          </div>
        </div>

        {/* Anomaly Engine */}
        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px' }}>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Isolation Forest</div>
          <div className="mono" style={{ fontSize: '0.92rem', fontWeight: 700, color: selectedTx.is_anomaly ? 'var(--color-high)' : '#0f172a', marginTop: '2px' }}>
            {selectedTx.is_anomaly ? 'ANOMALY DETECTED' : 'NORMAL RANGE'}
          </div>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            Score: {selectedTx.anomaly_score.toFixed(4)}
          </div>
        </div>

        {/* Risk Score */}
        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px' }}>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Composite Risk Index</div>
          <div className="mono" style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', marginTop: '2px' }}>
            {selectedTx.risk_score} <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>/ 100</span>
          </div>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            Ensemble Decision
          </div>
        </div>

      </div>

      {/* Analyst Action Manager */}
      <div style={{ marginTop: '14px', padding: '12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', flexShrink: 0 }}>
        <h4 style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>
          Analyst Risk Mitigation Actions
        </h4>

        {actionSuccess && (
          <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#047857', padding: '6px 10px', borderRadius: '6px', fontSize: '0.75rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <CheckCircle size={14} /> {actionSuccess}
          </div>
        )}

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            onClick={() => handleAction('BLOCK_CARD')}
            disabled={actionLoading}
            className="btn-action btn-danger"
            style={{ fontSize: '0.75rem', padding: '6px 10px' }}
          >
            <Ban size={14} /> Block Card
          </button>

          <button
            onClick={() => handleAction('FREEZE_ACCOUNT')}
            disabled={actionLoading}
            className="btn-action"
            style={{ borderColor: '#fef08a', color: '#b45309', background: '#fffbe6', fontSize: '0.75rem', padding: '6px 10px' }}
          >
            <Lock size={14} /> Freeze Account
          </button>

          <button
            onClick={() => handleAction('FLAG_FALSE_POSITIVE')}
            disabled={actionLoading}
            className="btn-action"
            style={{ fontSize: '0.75rem', padding: '6px 10px' }}
          >
            <AlertCircle size={14} /> False Positive
          </button>

          <button
            onClick={() => handleAction('APPROVE')}
            disabled={actionLoading}
            className="btn-action btn-success"
            style={{ fontSize: '0.75rem', padding: '6px 10px' }}
          >
            <ThumbsUp size={14} /> Approve
          </button>
        </div>
      </div>

      {/* SHAP Explainability Waterfall Container */}
      <div style={{ flex: 1, overflowY: 'auto', marginTop: '10px' }}>
        <ShapWaterfallChart
          shapFactors={selectedTx.shap_factors}
          baseValue={selectedTx.base_value}
          fraudProbability={selectedTx.fraud_probability}
        />
      </div>

    </div>
  );
}
