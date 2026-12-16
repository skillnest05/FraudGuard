import React, { useState, useEffect, useRef } from 'react';
import { Sliders, Zap, ArrowRight, AlertTriangle, RefreshCw, CheckCircle2, RotateCcw } from 'lucide-react';
import { scoreTransactionPayload } from '../api/client';
import ShapWaterfallChart from './ShapWaterfallChart';

const PRESETS = {
  NORMAL: {
    tx_id: 'TX-SIM-101',
    name: 'Normal Grocery Purchase ($42.50)',
    Amount: 42.50,
    Time: 129983.0,
    V1: 2.18, V2: -1.84, V3: 0.06, V4: -1.57, V5: -1.95, V6: 0.23, V7: -2.07, V8: 0.16, V9: -0.40, V10: 1.47, V11: -1.40, V12: -0.93, V13: 0.69, V14: -0.20, V15: 0.57, V16: 0.28, V17: 0.01, V18: 0.81, V19: -0.47, V20: -0.30, V21: 0.06, V22: 0.62, V23: 0.24, V24: 0.46, V25: -0.48, V26: -0.11, V27: 0.06, V28: -0.01
  },
  SUSPICIOUS: {
    tx_id: 'TX-SIM-102',
    name: 'Suspicious High-Value E-Commerce ($1,450.00)',
    Amount: 1450.00,
    Time: 50000.0,
    V1: -2.3, V2: 3.1, V3: -4.2, V4: 4.8, V5: -3.1, V6: -1.5, V7: -4.2, V8: 2.1, V9: -2.8, V10: -4.5, V11: 3.2, V12: -6.1, V14: -7.5, V15: -0.2, V16: -4.1, V17: -5.2, V18: -2.8, V19: 0.8, V20: 0.9, V21: 0.8, V22: -0.6, V23: -0.4, V24: 0.1, V25: 0.5, V26: -0.2, V27: 0.6, V28: 0.2
  },
  CRITICAL_FRAUD: {
    tx_id: 'TX-SIM-103',
    name: 'Critical Account Takeover ($3,890.00)',
    Amount: 3890.00,
    Time: 27187.0,
    V1: -24.59, V2: 14.04, V3: -26.27, V4: 6.32, V5: -18.22, V6: -4.60, V7: -17.68, V8: 16.21, V9: -3.79, V10: -8.37, V11: 4.90, V12: -6.87, V13: 0.76, V14: -11.40, V15: -0.05, V16: -6.08, V17: -12.37, V18: -4.81, V19: 0.93, V20: 1.64, V21: 1.77, V22: -1.80, V23: -1.14, V24: 0.15, V25: 1.71, V26: -0.22, V27: 1.43, V28: 0.42
  }
};

export default function TransactionSimulator() {
  const [formData, setFormData] = useState(PRESETS.SUSPICIOUS);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastEvaluatedAt, setLastEvaluatedAt] = useState(null);

  // Ref tracking the latest active request ID to prevent race conditions
  const activeRequestIdRef = useRef(0);

  // Run inference whenever formData changes
  useEffect(() => {
    runInference(formData);
  }, [formData]);

  const runInference = async (payload) => {
    const requestId = ++activeRequestIdRef.current;
    setLoading(true);
    setError(null);

    try {
      const activePayload = {
        tx_id: payload.tx_id || `TX-SIM-${Date.now().toString().slice(-4)}`,
        ...payload
      };

      const res = await scoreTransactionPayload(activePayload);

      // Discard response if a newer request was initiated while waiting
      if (requestId !== activeRequestIdRef.current) {
        return;
      }

      if (res && res.risk_level) {
        setResult(res);
        setLastEvaluatedAt(new Date().toLocaleTimeString());
      }
    } catch (err) {
      if (requestId !== activeRequestIdRef.current) return;
      console.error("Simulation error:", err);
      setError(err.message || "Failed to contact scoring backend.");
    } finally {
      if (requestId === activeRequestIdRef.current) {
        setLoading(false);
      }
    }
  };

  const handleSimulateClick = () => {
    runInference(formData);
  };

  const loadPreset = (presetKey) => {
    const preset = PRESETS[presetKey];
    setFormData(preset);
  };

  return (
    <div className="sim-split-grid grid-min-zero">
      
      {/* Form Controls */}
      <div className="telemetry-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sliders size={18} color="var(--color-cyan)" /> Transaction Risk Sandbox
          </h3>
          <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            ID: {formData.tx_id || 'TX-SIM-CUSTOM'}
          </span>
        </div>

        {/* Presets & Reset Row */}
        <div style={{ marginBottom: '18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
            <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              Quick Scenario Presets:
            </label>
            <button
              onClick={() => loadPreset('SUSPICIOUS')}
              className="btn-action"
              style={{ fontSize: '0.72rem', padding: '3px 8px', borderColor: '#cbd5e1', color: '#475569' }}
            >
              <RotateCcw size={12} /> Reset Parameters
            </button>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button onClick={() => loadPreset('NORMAL')} className="btn-action btn-success" style={{ fontSize: '0.78rem' }}>
              Normal ($42.50)
            </button>
            <button onClick={() => loadPreset('SUSPICIOUS')} className="btn-action" style={{ fontSize: '0.78rem', color: '#b45309', borderColor: '#fef08a', background: '#fffbe6' }}>
              Suspicious ($1,450)
            </button>
            <button onClick={() => loadPreset('CRITICAL_FRAUD')} className="btn-action btn-danger" style={{ fontSize: '0.78rem' }}>
              Takeover ($3,890)
            </button>
          </div>
        </div>

        {/* Fields */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          <div>
            <label style={{ fontSize: '0.78rem', color: '#475569', display: 'block', marginBottom: '4px', fontWeight: 600 }}>
              Transaction Amount ($ USD):
            </label>
            <input
              type="number"
              value={formData.Amount}
              onChange={(e) => setFormData({ ...formData, Amount: parseFloat(e.target.value) || 0 })}
              style={{
                width: '100%',
                background: '#ffffff',
                border: '1px solid #cbd5e1',
                color: '#0f172a',
                padding: '10px 12px',
                borderRadius: '6px',
                fontFamily: 'var(--font-mono)',
                fontSize: '1rem',
                fontWeight: 700
              }}
            />
          </div>

          <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ fontSize: '0.78rem', color: '#475569', fontWeight: 700 }}>
                PCA Feature V14 (Primary Fraud Impact Vector):
              </label>
              <span className="mono" style={{ fontSize: '0.85rem', color: 'var(--color-cyan)', fontWeight: 800 }}>
                V14: {formData.V14}
              </span>
            </div>
            <input
              type="range"
              min="-15"
              max="5"
              step="0.1"
              value={formData.V14}
              onChange={(e) => setFormData({ ...formData, V14: parseFloat(e.target.value) })}
              style={{ width: '100%', cursor: 'pointer', margin: '8px 0' }}
            />
            <span style={{ fontSize: '0.68rem', color: '#64748b' }}>
              Lower negative values (-15.0) strongly increase fraud likelihood.
            </span>
          </div>

          <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ fontSize: '0.78rem', color: '#475569', fontWeight: 700 }}>
                PCA Feature V12 (Behavior Anomaly Factor):
              </label>
              <span className="mono" style={{ fontSize: '0.85rem', color: 'var(--color-cyan)', fontWeight: 800 }}>
                V12: {formData.V12}
              </span>
            </div>
            <input
              type="range"
              min="-15"
              max="5"
              step="0.1"
              value={formData.V12}
              onChange={(e) => setFormData({ ...formData, V12: parseFloat(e.target.value) })}
              style={{ width: '100%', cursor: 'pointer', margin: '8px 0' }}
            />
            <span style={{ fontSize: '0.68rem', color: '#64748b' }}>
              Isolation Forest anomaly vector.
            </span>
          </div>

          <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ fontSize: '0.78rem', color: '#475569', fontWeight: 700 }}>
                PCA Feature V17 (Account Risk Vector):
              </label>
              <span className="mono" style={{ fontSize: '0.85rem', color: 'var(--color-cyan)', fontWeight: 800 }}>
                V17: {formData.V17}
              </span>
            </div>
            <input
              type="range"
              min="-15"
              max="5"
              step="0.1"
              value={formData.V17}
              onChange={(e) => setFormData({ ...formData, V17: parseFloat(e.target.value) })}
              style={{ width: '100%', cursor: 'pointer', margin: '8px 0' }}
            />
            <span style={{ fontSize: '0.68rem', color: '#64748b' }}>
              Account takeover risk multiplier.
            </span>
          </div>

          <div className="sim-btn-row">
            <button
              onClick={handleSimulateClick}
              disabled={loading}
              className="btn-action"
              style={{
                background: '#0284c7',
                border: '1px solid #0369a1',
                color: '#ffffff',
                padding: '12px',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.92rem'
              }}
            >
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <RefreshCw size={16} className="spin" /> Scoring Model...
                </span>
              ) : (
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Zap size={16} color="#ffffff" /> Evaluate Risk Score <ArrowRight size={16} />
                </span>
              )}
            </button>

            <button
              onClick={() => loadPreset('SUSPICIOUS')}
              className="btn-action"
              style={{
                background: '#ffffff',
                border: '1px solid #cbd5e1',
                color: '#475569',
                padding: '12px',
                justifyContent: 'center',
                fontWeight: 600,
                fontSize: '0.85rem'
              }}
            >
              <RotateCcw size={15} /> Reset Default
            </button>
          </div>

        </div>
      </div>

      {/* Output Results */}
      <div className="telemetry-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
              Live Model Scoring Results
            </h3>
            {lastEvaluatedAt && (
              <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                Evaluated at {lastEvaluatedAt}
              </span>
            )}
          </div>

          {loading ? (
            <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--color-cyan)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
              <RefreshCw size={12} className="spin" /> Computing...
            </span>
          ) : (
            <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--color-low)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
              <CheckCircle2 size={13} /> Active Match
            </span>
          )}
        </div>

        {error && (
          <div style={{ background: '#fffbe6', border: '1px solid #fef08a', color: '#b45309', padding: '8px 12px', borderRadius: '6px', fontSize: '0.78rem', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <AlertTriangle size={14} /> {error}
          </div>
        )}

        {result && (
          <div>
            
            {/* Risk Banner */}
            <div style={{
              background: result.risk_level === 'CRITICAL' ? '#fef2f2' : result.risk_level === 'HIGH' ? '#fffbe6' : result.risk_level === 'MEDIUM' ? '#fffbe6' : '#ecfdf5',
              border: `1px solid ${result.risk_level === 'CRITICAL' ? '#fecaca' : result.risk_level === 'HIGH' ? '#fef08a' : result.risk_level === 'MEDIUM' ? '#fef08a' : '#a7f3d0'}`,
              borderRadius: '8px',
              padding: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '16px'
            }}>
              <div>
                <span className={`badge-risk badge-${result.risk_level}`}>
                  {result.risk_level} RISK
                </span>
                <h4 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', marginTop: '6px' }}>
                  Fraud Probability: {(result.fraud_probability * 100).toFixed(1)}%
                </h4>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div className="mono" style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a' }}>
                  {result.risk_score}<span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/100</span>
                </div>
              </div>
            </div>

            {/* Anomaly Indicator */}
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '10px 14px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', fontSize: '0.82rem', marginBottom: '16px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Unsupervised Anomaly Detector:</span>
              <span className="mono" style={{ fontWeight: 700, color: result.is_anomaly ? 'var(--color-high)' : 'var(--color-low)' }}>
                {result.is_anomaly ? 'OUT-OF-DISTRIBUTION ANOMALY' : 'NORMAL IN-DISTRIBUTION'}
              </span>
            </div>

            {/* SHAP Waterfall Chart */}
            <ShapWaterfallChart
              shapFactors={result.shap_factors}
              baseValue={result.base_value}
              fraudProbability={result.fraud_probability}
            />

          </div>
        )}

      </div>

    </div>
  );
}
