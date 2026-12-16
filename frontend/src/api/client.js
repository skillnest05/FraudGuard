const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api")
  .trim()
  .replace(/\/+$/, "");
const API_BASE_URL = rawBaseUrl.endsWith("/api") ? rawBaseUrl : `${rawBaseUrl}/api`;

export async function fetchHealth() {
  const res = await fetch(`${API_BASE_URL}/health`);
  if (!res.ok) throw new Error(`Health check failed: ${res.status}`);
  return res.json();
}

export async function fetchTransactions(page = 1, limit = 30, riskFilter = null) {
  let url = `${API_BASE_URL}/transactions?page=${encodeURIComponent(page)}&limit=${encodeURIComponent(limit)}`;
  if (riskFilter && riskFilter !== 'ALL') {
    url += `&risk_filter=${encodeURIComponent(riskFilter)}`;
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Transactions fetch failed: ${res.status}`);
  return res.json();
}

export async function scoreTransactionPayload(payload) {
  const res = await fetch(`${API_BASE_URL}/score`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({ detail: "Scoring failed" }));
    throw new Error(errData.detail || "Model scoring failed");
  }
  return res.json();
}

export async function fetchAnalytics() {
  const res = await fetch(`${API_BASE_URL}/analytics`);
  if (!res.ok) throw new Error(`Analytics fetch failed: ${res.status}`);
  return res.json();
}

export async function recordAnalystAction(txId, action, notes = "") {
  const res = await fetch(`${API_BASE_URL}/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tx_id: txId, action, notes })
  });
  if (!res.ok) throw new Error(`Action recording failed: ${res.status}`);
  return res.json();
}

export async function uploadBatchFile(file) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE_URL}/upload-batch`, {
    method: "POST",
    body: formData
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ detail: "Failed to process batch file." }));
    throw new Error(errorData.detail || "Failed to process batch file.");
  }

  return res.json();
}

export function getTemplateUrl() {
  return `${API_BASE_URL}/download-template`;
}

export function subscribeTransactionStream(onMessage, onError) {
  const eventSource = new EventSource(`${API_BASE_URL}/stream`);

  eventSource.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      onMessage(data);
    } catch (err) {
      console.error("SSE JSON parse error:", err);
    }
  };

  eventSource.onerror = (err) => {
    console.error("SSE stream error:", err);
    if (onError) onError(err);
  };

  return () => {
    eventSource.close();
  };
}
