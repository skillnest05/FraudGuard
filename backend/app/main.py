import os
import time
from collections import defaultdict
from fastapi import FastAPI, Request, Response, status
from fastapi.middleware.cors import CORSMiddleware
from backend.app.routes import router

app = FastAPI(
    title="FraudGuard — Real-Time Transaction Fraud & Anomaly Risk Engine",
    description="Production-grade AI fraud detection microservice with XGBoost, Isolation Forest & SHAP Explainable AI. Built & Engineered by SKILLNEST (https://skillnest-beige.vercel.app)",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# 1. Secure CORS Configuration
DEFAULT_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:8000",
    "http://127.0.0.1:8000",
]


def _load_allowed_origins():
    origins = list(DEFAULT_ORIGINS)
    raw = ",".join(
        filter(
            None,
            [os.getenv("CORS_ORIGINS", ""), os.getenv("FRONTEND_URL", "")],
        )
    )
    for item in raw.split(","):
        origin = item.strip().rstrip("/")
        if origin and origin not in origins:
            origins.append(origin)
    return origins


ALLOWED_ORIGINS = _load_allowed_origins()
CORS_ORIGIN_REGEX = os.getenv("CORS_ORIGIN_REGEX", "").strip() or None

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_origin_regex=CORS_ORIGIN_REGEX,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

# 2. Rate Limiting & Anti-DDoS Storage (In-Memory IP Tracker)
IP_REQUEST_LOGS = defaultdict(list)
RATE_LIMIT_WINDOW_SECONDS = 60
MAX_REQUESTS_PER_WINDOW = 120

def _get_client_ip(request: Request) -> str:
    forwarded_for = request.headers.get("x-forwarded-for")
    if forwarded_for:
        return forwarded_for.split(",")[0].strip()
    return request.client.host if request.client else "127.0.0.1"


@app.middleware("http")
async def security_and_rate_limit_middleware(request: Request, call_next):
    client_ip = _get_client_ip(request)
    now = time.time()

    # Clean old timestamp entries outside the rate limit window
    IP_REQUEST_LOGS[client_ip] = [
        t for t in IP_REQUEST_LOGS[client_ip] if now - t < RATE_LIMIT_WINDOW_SECONDS
    ]

    # Enforce Rate Limit (Max 120 requests per minute per IP)
    if len(IP_REQUEST_LOGS[client_ip]) >= MAX_REQUESTS_PER_WINDOW:
        return Response(
            content='{"detail": "Rate limit exceeded. Too many requests. Please wait before retrying."}',
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            media_type="application/json"
        )

    IP_REQUEST_LOGS[client_ip].append(now)

    # Process Request
    response: Response = await call_next(request)

    # 3. Security Headers Injection (HSTS, Anti-Clickjacking, XSS Protection, CSP)
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains; preload"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
    response.headers["X-Security-Policy"] = "FraudGuard-Encrypted-v1.0"
    response.headers["X-Powered-By"] = "SKILLNEST (https://skillnest-beige.vercel.app)"

    return response

@app.get("/")
def root_status():
    return {"status": "ok", "service": "FraudGuard Risk Engine", "docs": "/docs"}


app.include_router(router)

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", "8000"))
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=port)
