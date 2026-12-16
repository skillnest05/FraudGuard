import React, { useState, useRef } from 'react';
import { UploadCloud, Download, CheckCircle, Search, FileSpreadsheet, Eye } from 'lucide-react';
import { uploadBatchFile, getTemplateUrl } from '../api/client';
import ShapWaterfallChart from './ShapWaterfallChart';

export default function BatchAuditPortal() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [auditResult, setAuditResult] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTx, setSelectedTx] = useState(null);
  const inspectorRef = useRef(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const res = await uploadBatchFile(file);
      setAuditResult(res);
      if (res.transactions && res.transactions.length > 0) {
        setSelectedTx(res.transactions[0]);
      }
    } catch (err) {
      setError(err.message || "Failed to upload and audit batch file.");
    } finally {
      setLoading(false);
    }
  };

  const exportScoredResultsCSV = () => {
    if (!auditResult || !auditResult.transactions) return;

    const rows = auditResult.transactions.map(t => ({
      tx_id: t.tx_id,
      amount: t.amount,
      risk_score: t.risk_score,
      risk_level: t.risk_level,
      fraud_probability: t.fraud_probability,
      is_anomaly: t.is_anomaly,
      ground_truth: t.ground_truth,
      top_shap_reason: t.shap_factors && t.shap_factors[0] ? `${t.shap_factors[0].feature} (${t.shap_factors[0].shap_value})` : ''
    }));

    const headers = Object.keys(rows[0]).join(',');
    const csvContent = [headers, ...rows.map(r => Object.values(r).join(','))].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FraudGuard_Audit_Results_${auditResult.filename}.csv`;
    a.click();
  };

  const filteredTransactions = (auditResult?.transactions || []).filter(t => 
    t.tx_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.risk_level.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Upload Banner & Header */}
      <div className="telemetry-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <UploadCloud color="var(--color-cyan)" size={24} /> Proof-of-Concept (PoC) Company File Audit Portal
          </h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Upload company transaction data (.CSV or .JSON) to benchmark FraudGuard AI scoring & ground truth validation in real-time.
          </p>
        </div>

        {/* Template Download Link */}
        <a
          href={getTemplateUrl()}
          download="fraudguard_company_test_template.csv"
          className="btn-action"
          style={{ textDecoration: 'none', fontSize: '0.82rem', borderColor: '#bae6fd', color: '#0284c7', background: '#f0f9ff' }}
        >
          <Download size={15} /> Download Sample CSV Template
        </a>
      </div>

      {/* File Upload Box */}
      <div className="telemetry-card" style={{ border: '2px dashed #cbd5e1', background: '#f8fafc', padding: '24px', textAlign: 'center' }}>
        
        <input
          type="file"
          accept=".csv,.json"
          id="batch-file-input"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />

        <label htmlFor="batch-file-input" style={{ cursor: 'pointer', display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
          <FileSpreadsheet size={40} color="var(--color-cyan)" />
          <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '1rem' }}>
            {file ? file.name : "Click to select or drag & drop company .CSV / .JSON file"}
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Supports raw features (V1..V28, Amount, Time) and optional ground truth column ('Class' / 'is_fraud')
          </span>
        </label>

        {file && (
          <div style={{ marginTop: '16px' }}>
            <button
              onClick={handleUpload}
              disabled={loading}
              className="btn-action btn-success"
              style={{ padding: '8px 24px', fontWeight: 700, fontSize: '0.9rem' }}
            >
              {loading ? "Evaluating Company Transactions..." : "Execute Proof-of-Concept Model Scoring Audit"}
            </button>
          </div>
        )}

        {error && (
          <div style={{ color: 'var(--color-critical)', marginTop: '12px', fontSize: '0.85rem' }}>
            Error: {error}
          </div>
        )}

      </div>

      {/* Audit Results Dashboard */}
      {auditResult && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Summary Cards */}
          <div className="audit-summary-grid grid-min-zero">
            
            <div className="telemetry-card">
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Audited</span>
              <div className="mono" style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', marginTop: '4px' }}>
                {auditResult.total_scored}
              </div>
              <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>File: {auditResult.filename}</span>
            </div>

            <div className="telemetry-card">
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Critical Fraud Risk</span>
              <div className="mono" style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--color-critical)', marginTop: '4px' }}>
                {auditResult.risk_counts.CRITICAL}
              </div>
              <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Score &ge; 75/100</span>
            </div>

            <div className="telemetry-card">
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>High Risk</span>
              <div className="mono" style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--color-high)', marginTop: '4px' }}>
                {auditResult.risk_counts.HIGH}
              </div>
              <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Score &ge; 40/100</span>
            </div>

            <div className="telemetry-card">
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Anomalies Detected</span>
              <div className="mono" style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--color-high)', marginTop: '4px' }}>
                {auditResult.risk_counts.ANOMALIES}
              </div>
              <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Isolation Forest</span>
            </div>

            <div className="telemetry-card">
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Low Risk / Safe</span>
              <div className="mono" style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--color-low)', marginTop: '4px' }}>
                {auditResult.risk_counts.LOW}
              </div>
              <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Clear Authorization</span>
            </div>

          </div>

          {/* Company Ground Truth Evaluation Panel */}
          {auditResult.audit_metrics && (
            <div className="telemetry-card" style={{ background: '#f0f9ff', border: '1px solid #bae6fd' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle color="var(--color-low)" size={20} style={{ flexShrink: 0 }} /> Company Ground Truth Validation Benchmark
                </h3>
                <span className="badge-risk badge-LOW">Verified Match</span>
              </div>

              <div className="audit-4col-grid grid-min-zero" style={{ marginBottom: '16px' }}>
                
                <div style={{ background: '#ffffff', padding: '12px', borderRadius: '6px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>PoC Accuracy</span>
                  <div className="mono" style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-cyan)', marginTop: '2px' }}>
                    {(auditResult.audit_metrics.accuracy * 100).toFixed(1)}%
                  </div>
                </div>

                <div style={{ background: '#ffffff', padding: '12px', borderRadius: '6px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>PoC Precision</span>
                  <div className="mono" style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-low)', marginTop: '2px' }}>
                    {(auditResult.audit_metrics.precision * 100).toFixed(1)}%
                  </div>
                </div>

                <div style={{ background: '#ffffff', padding: '12px', borderRadius: '6px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>PoC Recall (Fraud Catch Rate)</span>
                  <div className="mono" style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-low)', marginTop: '2px' }}>
                    {(auditResult.audit_metrics.recall * 100).toFixed(1)}%
                  </div>
                </div>

                <div style={{ background: '#ffffff', padding: '12px', borderRadius: '6px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>PoC F1-Score</span>
                  <div className="mono" style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', marginTop: '2px' }}>
                    {(auditResult.audit_metrics.f1_score * 100).toFixed(1)}%
                  </div>
                </div>

              </div>

              {/* Confusion Matrix Breakdown */}
              <div className="audit-cm-grid grid-min-zero">
                <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', padding: '10px', borderRadius: '6px' }}>
                  <span style={{ color: '#047857' }}>True Negatives: </span>
                  <span className="mono" style={{ fontWeight: 700, color: '#0f172a' }}>{auditResult.audit_metrics.confusion_matrix[0][0]}</span>
                </div>
                <div style={{ background: '#fffbe6', border: '1px solid #fef08a', padding: '10px', borderRadius: '6px' }}>
                  <span style={{ color: '#b45309' }}>False Positives: </span>
                  <span className="mono" style={{ fontWeight: 700, color: '#0f172a' }}>{auditResult.audit_metrics.confusion_matrix[0][1]}</span>
                </div>
                <div style={{ background: '#fef2f2', border: '1px solid #fecaca', padding: '10px', borderRadius: '6px' }}>
                  <span style={{ color: '#991b1b' }}>False Negatives: </span>
                  <span className="mono" style={{ fontWeight: 700, color: '#0f172a' }}>{auditResult.audit_metrics.confusion_matrix[1][0]}</span>
                </div>
                <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', padding: '10px', borderRadius: '6px' }}>
                  <span style={{ color: '#0369a1' }}>True Positives: </span>
                  <span className="mono" style={{ fontWeight: 700, color: '#0f172a' }}>{auditResult.audit_metrics.confusion_matrix[1][1]}</span>
                </div>
              </div>
            </div>
          )}

          {/* Itemized Scored Results Table & Inspector */}
          <div className="audit-split-grid grid-min-zero">
            
            {/* Table */}
            <div className="telemetry-card audit-table-card">
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '1 1 200px', minWidth: 0 }}>
                  <Search size={16} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                  <input
                    type="text"
                    placeholder="Search by ID or Risk Level..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                      width: '100%',
                      background: '#f8fafc',
                      border: '1px solid #cbd5e1',
                      color: '#0f172a',
                      padding: '6px 10px',
                      borderRadius: '6px',
                      fontSize: '0.85rem'
                    }}
                  />
                </div>

                <button onClick={exportScoredResultsCSV} className="btn-action" style={{ fontSize: '0.78rem' }}>
                  <Download size={14} /> Export Scored CSV
                </button>
              </div>

              <div className="table-scroll">
                <table style={{ width: '100%', minWidth: '580px', borderCollapse: 'collapse', fontSize: '0.82rem', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #e2e8f0', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      <th style={{ padding: '8px' }}>ID</th>
                      <th style={{ padding: '8px' }}>Amount</th>
                      <th style={{ padding: '8px' }}>Risk Score</th>
                      <th style={{ padding: '8px' }}>Level</th>
                      <th style={{ padding: '8px' }}>Anomaly</th>
                      <th style={{ padding: '8px' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTransactions.map((tx) => (
                      <tr
                        key={tx.tx_id}
                        onClick={() => {
                          setSelectedTx(tx);
                          const rect = inspectorRef.current?.getBoundingClientRect();
                          if (rect && (rect.top < 0 || rect.top > window.innerHeight * 0.75)) {
                            inspectorRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }
                        }}
                        style={{
                          borderBottom: '1px solid #e2e8f0',
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                          background: selectedTx?.tx_id === tx.tx_id ? '#f0f9ff' : 'transparent'
                        }}
                      >
                        <td className="mono" style={{ padding: '8px', fontWeight: 700, color: '#0f172a' }}>{tx.tx_id}</td>
                        <td className="mono" style={{ padding: '8px' }}>${tx.amount.toFixed(2)}</td>
                        <td className="mono" style={{ padding: '8px', fontWeight: 700, color: tx.risk_score > 50 ? 'var(--color-critical)' : 'var(--color-low)' }}>
                          {tx.risk_score}/100
                        </td>
                        <td style={{ padding: '8px' }}>
                          <span className={`badge-risk badge-${tx.risk_level}`}>
                            {tx.risk_level}
                          </span>
                        </td>
                        <td style={{ padding: '8px' }}>
                          {tx.is_anomaly ? <span style={{ color: 'var(--color-high)', fontWeight: 700 }}>YES</span> : 'NO'}
                        </td>
                        <td style={{ padding: '8px' }}>
                          <button className="btn-action" style={{ fontSize: '0.7rem', padding: '2px 6px' }}>
                            <Eye size={12} /> Inspect
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>

            {/* Selected Transaction Inspector & SHAP Breakdown */}
            <div ref={inspectorRef} className="telemetry-card audit-inspector-card">
              {!selectedTx ? (
                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                  Click any transaction in the audit table to view SHAP risk factors.
                </div>
              ) : (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                      <span className="mono" style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>
                        {selectedTx.tx_id}
                      </span>
                      <span className={`badge-risk badge-${selectedTx.risk_level}`}>
                        {selectedTx.risk_level}
                      </span>
                    </div>
                    <div className="mono" style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--color-cyan)' }}>
                      ${selectedTx.amount.toFixed(2)}
                    </div>
                  </div>

                  <div style={{ margin: '14px 0', background: '#f8fafc', border: '1px solid #e2e8f0', padding: '10px', borderRadius: '6px', fontSize: '0.8rem', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                    <span>Fraud Probability: <strong style={{ color: 'var(--color-critical)' }}>{(selectedTx.fraud_probability * 100).toFixed(1)}%</strong></span>
                    <span>Anomaly Score: <strong>{selectedTx.anomaly_score.toFixed(4)}</strong></span>
                  </div>

                  <ShapWaterfallChart
                    shapFactors={selectedTx.shap_factors}
                    baseValue={selectedTx.base_value}
                    fraudProbability={selectedTx.fraud_probability}
                  />
                </div>
              )}
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
