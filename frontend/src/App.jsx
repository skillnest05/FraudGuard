import React, { useState, useEffect, useRef } from 'react';
import HeaderTelemetry from './components/HeaderTelemetry';
import LiveStreamTicker from './components/LiveStreamTicker';
import TransactionInspector from './components/TransactionInspector';
import ModelDiagnostics from './components/ModelDiagnostics';
import TransactionSimulator from './components/TransactionSimulator';
import BatchAuditPortal from './components/BatchAuditPortal';
import LandingPage from './components/LandingPage';
import { subscribeTransactionStream, fetchAnalytics, fetchTransactions } from './api/client';

export default function App() {
  const [activeTab, setActiveTab] = useState('landing'); // 'landing' | 'operations' | 'audit' | 'diagnostics' | 'simulator'
  const [transactions, setTransactions] = useState([]);
  const [selectedTx, setSelectedTx] = useState(null);
  const [isStreaming, setIsStreaming] = useState(true);
  const [riskFilter, setRiskFilter] = useState('ALL');
  const [metrics, setMetrics] = useState(null);
  const inspectorRef = useRef(null);

  useEffect(() => {
    fetchTransactions(1, 30)
      .then(res => {
        if (res.transactions && res.transactions.length > 0) {
          setTransactions(res.transactions);
          setSelectedTx(res.transactions[0]);
        }
      })
      .catch(err => console.error("Error loading initial transactions:", err));

    fetchAnalytics()
      .then(data => setMetrics(data))
      .catch(err => console.error("Error loading analytics:", err));
  }, []);

  useEffect(() => {
    if (!isStreaming || activeTab === 'landing') return;

    const unsubscribe = subscribeTransactionStream(
      (newTx) => {
        setTransactions(prev => {
          const exists = prev.some(t => t.tx_id === newTx.tx_id);
          if (exists) return prev;
          const updated = [newTx, ...prev.slice(0, 49)];
          return updated;
        });

        if (newTx.risk_level === 'CRITICAL') {
          setSelectedTx(newTx);
        }
      },
      (err) => console.error("SSE stream error", err)
    );

    return () => unsubscribe();
  }, [isStreaming, activeTab]);

  const handleActionCompleted = (txId, actionType) => {
    setTransactions(prev => prev.map(t => {
      if (t.tx_id === txId) {
        return { ...t, analyst_action: { action: actionType } };
      }
      return t;
    }));
    if (selectedTx?.tx_id === txId) {
      setSelectedTx(prev => ({ ...prev, analyst_action: { action: actionType } }));
    }
  };

  const handleSelectTransaction = (tx) => {
    setSelectedTx(tx);
    const rect = inspectorRef.current?.getBoundingClientRect();
    if (rect && (rect.top < 0 || rect.top > window.innerHeight * 0.75)) {
      inspectorRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (activeTab === 'landing') {
    return (
      <LandingPage
        onLaunchConsole={() => setActiveTab('operations')}
        onLaunchAudit={() => setActiveTab('audit')}
      />
    );
  }

  return (
    <div className="app-shell">
      
      {/* Top Header Telemetry */}
      <HeaderTelemetry
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        metrics={metrics}
        isStreaming={isStreaming}
      />

      {/* Main Content Area */}
      <main className="app-main">
        
        {activeTab === 'operations' && (
          <div className="ops-split-grid grid-min-zero">
            <LiveStreamTicker
              transactions={transactions}
              selectedTx={selectedTx}
              setSelectedTx={handleSelectTransaction}
              isStreaming={isStreaming}
              setIsStreaming={setIsStreaming}
              riskFilter={riskFilter}
              setRiskFilter={setRiskFilter}
            />

            <div ref={inspectorRef} style={{ minWidth: 0 }}>
              <TransactionInspector
                selectedTx={selectedTx}
                onActionCompleted={handleActionCompleted}
              />
            </div>
          </div>
        )}

        {activeTab === 'audit' && (
          <BatchAuditPortal />
        )}

        {activeTab === 'diagnostics' && (
          <ModelDiagnostics metrics={metrics} />
        )}

        {activeTab === 'simulator' && (
          <TransactionSimulator />
        )}

      </main>
    </div>
  );
}
