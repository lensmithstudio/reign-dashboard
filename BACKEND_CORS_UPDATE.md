# Backend CORS Update

## Problem:
Frontend (reign-dashboard.vercel.app) needs to call backend (reignai-backend-clean.vercel.app)
Browser blocks cross-origin requests without CORS headers.

## Solution:
Add CORS middleware to FastAPI backend.

---

## Update main.py:

### 1. Add import (top of file):
```python
from fastapi.middleware.cors import CORSMiddleware
```

### 2. Add CORS middleware (after app = FastAPI()):
```python
app = FastAPI(title="Reign AI Backend")

# Add CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://reign-dashboard.vercel.app",
        "http://localhost:3000",  # For local development
        "http://localhost:3001",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Full Example:
```python
from fastapi import FastAPI, Request, Form
from fastapi.responses import PlainTextResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import anthropic
import os

load_dotenv()

app = FastAPI(title="Reign AI Backend")

# CORS - allow frontend to call backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://reign-dashboard.vercel.app",
        "http://localhost:3000",
        "http://localhost:3001",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Claude client
client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))

# ... rest of your endpoints
```

---

## Deploy:

```bash
cd C:\Users\murli\Desktop\reignai-backend-clean
git add main.py
git commit -m "Add CORS for frontend"
git push origin main
```

Wait 2 min for Vercel redeploy.

---

## Test CORS:

```bash
curl -H "Origin: https://reign-dashboard.vercel.app" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type" \
  -X OPTIONS \
  https://reignai-backend-clean.vercel.app/webhook
```

Should return:
```
access-control-allow-origin: https://reign-dashboard.vercel.app
access-control-allow-methods: *
access-control-allow-headers: *
```

---

## Verify in Browser:

Open browser console on reign-dashboard.vercel.app:
```javascript
fetch('https://reignai-backend-clean.vercel.app/')
  .then(r => r.json())
  .then(console.log)
  .catch(console.error)
```

Should see response, NO CORS error.

---

**Do this BEFORE deploying frontend changes** or API calls will fail!
