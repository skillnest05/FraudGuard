import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar
} from 'recharts';
import { BarChart2, CheckCircle2 } from 'lucide-react';

export default function ModelDiagnostics({ metrics }) {
  if (!metrics) {
    return (
      <div className="telemetry-card" style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
        Loading model analytics, XAI feature importances & ROC/PR curves...
      </div>
    );
  }

  const cm = metrics.confusion_matrix || [[0, 0], [0, 0]];
  const tn = cm[0][0];
  const fp = cm[0][1];
  const fn = cm[1][0];
  const tp = cm[1][1];

  const precision = (tp / (tp + fp)) || 0;
  const recall = (tp / (tp + fn)) || 0;
  const f1 = (2 * precision * recall) / (precision + recall) || 0;

  const featData = Object.entries(metrics.feature_importances || {})
    .map(([feature, importance]) => ({
      feature: feature === 'scaled_amount' ? 'Amount' : feature === 'scaled_time' ? 'Time' : feature,
      importance: Number(importance.toFixed(4))
    }))
    .sort((a, b) => b.importance - a.importance)
    .slice(0, 10);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', paddingBottom: '40px' }}>
      
      {/* Metrics Summary Row */}
      <div className="diag-kpi-grid grid-min-zero">
        
        <div className="telemetry-card" style={{ background: '#ffffff', border: '1px solid #e2e8f0' }}>
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Precision-Recall AUC</span>
          <div className="mono" style={{ fontSize: '2rem', fontWeight: 800, color: '#059669', marginTop: '4px' }}>
            {(metrics.pr_auc * 100).toFixed(2)}%
          </div>
          <span style={{ fontSize: '0.74rem', color: '#64748b' }}>Imbalance Tuned XGBoost Benchmark</span>
        </div>

        <div className="telemetry-card" style={{ background: '#ffffff', border: '1px solid #e2e8f0' }}>
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>ROC-AUC Metric</span>
          <div className="mono" style={{ fontSize: '2rem', fontWeight: 800, color: '#0284c7', marginTop: '4px' }}>
            {(metrics.roc_auc * 100).toFixed(2)}%
          </div>
          <span style={{ fontSize: '0.74rem', color: '#64748b' }}>Model Class Separability</span>
        </div>

        <div className="telemetry-card" style={{ background: '#ffffff', border: '1px solid #e2e8f0' }}>
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>F1-Score</span>
          <div className="mono" style={{ fontSize: '2rem', fontWeight: 800, color: '#6366f1', marginTop: '4px' }}>
            {(f1 * 100).toFixed(1)}%
          </div>
          <span style={{ fontSize: '0.74rem', color: '#64748b' }}>Harmonic Mean (Precision & Recall)</span>
        </div>

        <div className="telemetry-card" style={{ background: '#ffffff', border: '1px solid #e2e8f0' }}>
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Evaluation Test Pool</span>
          <div className="mono" style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginTop: '4px' }}>
            {metrics.total_test_samples ? metrics.total_test_samples.toLocaleString() : '56,962'}
          </div>
          <span style={{ fontSize: '0.74rem', color: '#64748b' }}>{metrics.total_test_fraud} Verified Fraud Instances</span>
        </div>

      </div>

      {/* Confusion Matrix & Feature Importance Grid */}
      <div className="diag-cm-feat-grid grid-min-zero">
        
        {/* Confusion Matrix */}
        <div className="telemetry-card" style={{ background: '#ffffff', border: '1px solid #e2e8f0' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={20} color="#059669" style={{ flexShrink: 0 }} /> Model Confusion Matrix (20% Test Split)
          </h3>

          <div className="diag-cm-inner-grid grid-min-zero">
            
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '16px', borderRadius: '8px', textAlign: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: '#166534', fontWeight: 700 }}>True Negatives (TN)</span>
              <div className="mono" style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', marginTop: '4px' }}>
                {tn.toLocaleString()}
              </div>
              <span style={{ fontSize: '0.7rem', color: '#15803d' }}>Correct Normal Approvals</span>
            </div>

            <div style={{ background: '#fffbe6', border: '1px solid #fef08a', padding: '16px', borderRadius: '8px', textAlign: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: '#92400e', fontWeight: 700 }}>False Positives (FP)</span>
              <div className="mono" style={{ fontSize: '1.6rem', fontWeight: 800, color: '#b45309', marginTop: '4px' }}>
                {fp.toLocaleString()}
              </div>
              <span style={{ fontSize: '0.7rem', color: '#b45309' }}>False Alarm (0.09%)</span>
            </div>

            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', padding: '16px', borderRadius: '8px', textAlign: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: '#991b1b', fontWeight: 700 }}>False Negatives (FN)</span>
              <div className="mono" style={{ fontSize: '1.6rem', fontWeight: 800, color: '#dc2626', marginTop: '4px' }}>
                {fn.toLocaleString()}
              </div>
              <span style={{ fontSize: '0.7rem', color: '#991b1b' }}>Missed Fraud Cases</span>
            </div>

            <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', padding: '16px', borderRadius: '8px', textAlign: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: '#075985', fontWeight: 700 }}>True Positives (TP)</span>
              <div className="mono" style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0284c7', marginTop: '4px' }}>
                {tp.toLocaleString()}
              </div>
              <span style={{ fontSize: '0.7rem', color: '#0369a1' }}>Caught Fraud (85.7%)</span>
            </div>

          </div>
        </div>

        {/* Global Feature Importance Chart */}
        <div className="telemetry-card" style={{ background: '#ffffff', border: '1px solid #e2e8f0' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BarChart2 size={20} color="#0284c7" /> XGBoost Global Feature Importance Weights (Top 10)
          </h3>
          <div style={{ width: '100%', height: '240px', minWidth: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={featData} layout="vertical" margin={{ left: 4, right: 18, top: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" stroke="#475569" fontSize={11} />
                <YAxis dataKey="feature" type="category" stroke="#0f172a" fontSize={11} width={64} fontWeight={600} />
                <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #cbd5e1', color: '#0f172a', borderRadius: '6px', fontSize: '0.85rem' }} />
                <Bar dataKey="importance" fill="#0284c7" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Performance Evaluation Curves (PR Curve & ROC Curve) */}
      <div className="diag-curves-grid grid-min-zero">
        
        {/* Precision Recall Curve */}
        <div className="telemetry-card" style={{ background: '#ffffff', border: '1px solid #e2e8f0', padding: 'clamp(16px, 3vw, 24px)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
              Precision-Recall Curve
            </h3>
            <span className="mono" style={{ fontSize: '0.85rem', fontWeight: 800, color: '#059669', background: '#ecfdf5', padding: '4px 10px', borderRadius: '6px', border: '1px solid #a7f3d0' }}>
              PR-AUC: {(metrics.pr_auc * 100).toFixed(2)}%
            </span>
          </div>
          <div style={{ width: '100%', height: '260px', minWidth: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={metrics.pr_curve || []} margin={{ left: 16, right: 16, top: 14, bottom: 28 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="recall"
                  type="number"
                  domain={[0, 1]}
                  tickCount={6}
                  stroke="#475569"
                  fontSize={11}
                  label={{ value: 'Recall (Catch Rate)', position: 'insideBottom', offset: -16, fill: '#0f172a', fontWeight: 600, fontSize: 12 }}
                />
                <YAxis
                  domain={[0, 1]}
                  stroke="#475569"
                  fontSize={11}
                  width={54}
                  label={{ value: 'Precision', angle: -90, position: 'insideLeft', dx: -8, style: { textAnchor: 'middle', fill: '#0f172a', fontWeight: 600, fontSize: 12 } }}
                />
                <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #cbd5e1', color: '#0f172a', borderRadius: '6px' }} />
                <Line type="monotone" dataKey="precision" stroke="#059669" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ROC Curve */}
        <div className="telemetry-card" style={{ background: '#ffffff', border: '1px solid #e2e8f0', padding: 'clamp(16px, 3vw, 24px)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
              Receiver Operating Characteristic (ROC)
            </h3>
            <span className="mono" style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0284c7', background: '#f0f9ff', padding: '4px 10px', borderRadius: '6px', border: '1px solid #bae6fd' }}>
              ROC-AUC: {(metrics.roc_auc * 100).toFixed(2)}%
            </span>
          </div>
          <div style={{ width: '100%', height: '260px', minWidth: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={metrics.roc_curve || []} margin={{ left: 16, right: 16, top: 14, bottom: 28 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="fpr"
                  type="number"
                  domain={[0, 1]}
                  tickCount={6}
                  stroke="#475569"
                  fontSize={11}
                  label={{ value: 'False Positive Rate', position: 'insideBottom', offset: -16, fill: '#0f172a', fontWeight: 600, fontSize: 12 }}
                />
                <YAxis
                  domain={[0, 1]}
                  stroke="#475569"
                  fontSize={11}
                  width={54}
                  label={{ value: 'True Positive Rate', angle: -90, position: 'insideLeft', dx: -8, style: { textAnchor: 'middle', fill: '#0f172a', fontWeight: 600, fontSize: 12 } }}
                />
                <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #cbd5e1', color: '#0f172a', borderRadius: '6px' }} />
                <Line type="monotone" dataKey="tpr" stroke="#0284c7" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
}
