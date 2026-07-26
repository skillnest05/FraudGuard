import React from 'react';
import { HelpCircle, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function ShapWaterfallChart({ shapFactors, baseValue, fraudProbability }) {
  if (!shapFactors || shapFactors.length === 0) return null;

  return (
    <div style={{ marginTop: '16px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '14px' }}>
      
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <h4 style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0f172a' }}>
            SHAP Explainable AI (XAI) Risk Factors
          </h4>
          <HelpCircle size={14} color="var(--text-muted)" title="SHAP values quantify how much each transaction feature pushed the fraud probability higher (+) or lower (-)." />
        </div>
        <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
          Base Value: {baseValue.toFixed(4)}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {shapFactors.map((factor, index) => {
          const isPositive = factor.shap_value >= 0;
          const absVal = Math.abs(factor.shap_value);
          const maxShap = 3.5;
          const barPercent = Math.min(100, (absVal / maxShap) * 100);

          return (
            <div key={index} className="shap-item" style={{ background: '#ffffff', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '130px' }}>
                {isPositive ? (
                  <ArrowUpRight size={16} color="var(--color-critical)" />
                ) : (
                  <ArrowDownRight size={16} color="var(--color-low)" />
                )}
                <div>
                  <div className="mono" style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a' }}>
                    {factor.feature}
                  </div>
                  <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    Val: {factor.value.toFixed(3)}
                  </div>
                </div>
              </div>

              {/* Bar visualization */}
              <div style={{ flex: 1, margin: '0 12px', background: '#e2e8f0', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{
                  width: `${barPercent}%`,
                  height: '100%',
                  background: isPositive ? 'var(--color-critical)' : 'var(--color-low)',
                  borderRadius: '4px',
                  transition: 'width 0.3s ease'
                }} />
              </div>

              <div className="mono" style={{
                fontSize: '0.8rem',
                fontWeight: 700,
                color: isPositive ? 'var(--color-critical)' : 'var(--color-low)',
                minWidth: '60px',
                textAlign: 'right'
              }}>
                {isPositive ? `+${factor.shap_value.toFixed(3)}` : factor.shap_value.toFixed(3)}
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}
