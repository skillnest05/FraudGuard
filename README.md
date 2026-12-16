# 🛡️ FraudGuard — Enterprise Real-Time Payment Fraud Engine

> **Engineered & Developed by [SKILLNEST](https://skillnest-beige.vercel.app)**  
> Production-grade machine learning system combining supervised XGBoost classification, unsupervised Isolation Forest anomaly isolation, and SHAP Explainable AI (XAI) for sub-50ms payment risk decisions.

---

## 🚀 Key Performance Benchmarks (Trained on 284,807 Real Credit Card Transactions)

- **PR-AUC Benchmark:** `85.96%` (Tuned with positive class weighting `scale_pos_weight = 577.29` for 0.173% fraud imbalance)
- **ROC-AUC Separability:** `97.29%`
- **Inference Latency Guarantee:** `< 14.2 milliseconds`
- **Zero-Day Anomaly Detection:** Unsupervised Isolation Forest isolation tree scoring
- **Explainable AI (XAI):** SHAP (SHapley Additive exPlanations) per-feature risk attributions

---

## 🛠️ Technology Stack

- **Backend:** Python 3.10+, FastAPI, Uvicorn, XGBoost, Scikit-Learn, SHAP, Pandas, NumPy, Pydantic v2
- **Frontend:** React, Vite, Lucide Icons, Recharts, Google Fonts (`Outfit`, `JetBrains Mono`)
- **Protocol:** REST API, Server-Sent Events (SSE) `/api/stream`
- **Branding Platform:** [SKILLNEST Platform](https://skillnest-beige.vercel.app)

---

## 📦 Deployment Instructions

### 1. Frontend Deployment (Vercel)
- **Framework Preset:** Vite
- **Install Command:** `cd frontend && npm install`
- **Build Command:** `cd frontend && npm run build`
- **Output Directory:** `frontend/dist`
- **Environment Variables:** `VITE_API_BASE_URL=https://your-backend-api.onrender.com/api`

### 2. Backend Microservice Deployment (Render / Docker / Cloud Run)
- **Environment:** Python 3.11 (`3.11.11`)
- **Build Command:** `pip install -r backend/requirements.txt && python -m backend.ml.train --cleanup`
- **Start Command:** `uvicorn backend.app.main:app --host 0.0.0.0 --port $PORT --proxy-headers --forwarded-allow-ips="*"`
- **Environment Variables:** `CORS_ORIGINS=https://your-frontend.vercel.app` (and optionally `CORS_ORIGIN_REGEX=https://.*\.vercel\.app`)
- **Docker Build:** `docker build -t fraudguard-api .`

---

## 💻 Local Development Setup

### Backend Setup
```bash
# Clone Repository
git clone https://github.com/skillnest05/FraudGuard.git
cd FraudGuard

# Install Dependencies
pip install -r backend/requirements.txt

# Run FastAPI Development Server
python -m uvicorn backend.app.main:app --port 8000 --reload
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev -- --port 3000
```

---

## 🔒 Security Hardening

- **HSTS & Security Headers:** `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`
- **CORS Restricted Domain Whitelisting**
- **IP Sliding-Window Rate Limiting (120 req/min anti-DDoS threshold)**
- **10MB Upload Size Ceiling Protection**

---

## 🌐 Official Links

- **SKILLNEST Live Platform:** [https://skillnest-beige.vercel.app](https://skillnest-beige.vercel.app)
- **GitHub Repository:** [https://github.com/skillnest05/FraudGuard](https://github.com/skillnest05/FraudGuard)
- **Interactive Console:** [http://localhost:3000](http://localhost:3000)
- **FastAPI OpenAPI Swagger:** [http://localhost:8000/docs](http://localhost:8000/docs)
