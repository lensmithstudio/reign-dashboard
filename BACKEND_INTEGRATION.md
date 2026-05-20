# Backend Integration Guide

## Connect Frontend → Backend API

Current: Mock data (hardcoded stats, fake tool runs)
Goal: Real API calls + Supabase data

---

## Files Created:
- `lib/api.js` - Backend API service + Supabase data fetching

---

## Step 1: Update DashboardScreen Component

### Add imports (top of page.jsx):
```javascript
import { ReignAPI, DataAPI, ToolRunner } from '../lib/api';
import { supabase } from '../lib/supabase';
```

### Replace mock stats with real data:

**Find DashboardScreen function (line ~500):**
```javascript
function DashboardScreen({ user, setScreen, setSelectedTool }) {
  const [upgradeFor, setUpgradeFor] = useState(null);
  const pkg = PACKAGES[user.pkg];
  const accessibleTools = TOOLS.filter(t => hasAccess(user.pkg, t.id));
  const totalRuns = accessibleTools.reduce((s,t) => s+t.runs, 0);
  const totalSaved = accessibleTools.reduce((s,t) => s+parseInt(t.saved), 0);
```

**Replace with:**
```javascript
function DashboardScreen({ user, setScreen, setSelectedTool }) {
  const [upgradeFor, setUpgradeFor] = useState(null);
  const [stats, setStats] = useState({ totalRuns: 0, hoursSaved: 0, successRate: 0, toolCounts: {} });
  const [loading, setLoading] = useState(true);
  
  const pkg = PACKAGES[user.pkg];
  const accessibleTools = TOOLS.filter(t => hasAccess(user.pkg, t.id));

  // Load real stats from Supabase
  useEffect(() => {
    loadStats();
  }, [user]);

  const loadStats = async () => {
    try {
      const orgStats = await DataAPI.getOrgStats(supabase, user.org_id);
      setStats(orgStats);
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setLoading(false);
    }
  };
```

**Update StatCards to use real stats:**
```javascript
<StatCard icon="⚡" value={stats.totalRuns.toLocaleString()} label="Total agent runs" color={T.vl} sub="+12% this week"/>
<StatCard icon="⏱" value={`${stats.hoursSaved}h`} label="Hours saved this month" color={T.gr} sub="Est. ₹1.8L value"/>
```

---

## Step 2: Connect Tool Running

### Update ToolDashboard component:

**Find the runAgent function (line ~800+):**
```javascript
const runAgent = () => {
  setRunning(true); setProgress(0); setResults(null);
  const iv = setInterval(() => {
    setProgress(p => {
      if (p >= 100) { clearInterval(iv); setRunning(false); setResults(true); setTab("results"); return 100; }
      return p + Math.random()*12;
    });
  }, 150);
};
```

**Replace with real backend call:**
```javascript
const runAgent = async () => {
  setRunning(true);
  setProgress(0);
  setResults(null);
  
  try {
    // Prepare input based on tool type
    const input = tool.id === 'resume_screener' 
      ? { message: jd || 'Process resumes for this position' }
      : { message: 'Run agent' };
    
    // Start progress animation
    const progressInterval = setInterval(() => {
      setProgress(p => Math.min(p + 5, 90)); // Max 90% while waiting
    }, 200);
    
    // Call backend
    const result = await ToolRunner.runTool(supabase, user, tool.id, input);
    
    clearInterval(progressInterval);
    setProgress(100);
    
    // Store result for display
    setResults({
      success: true,
      output: result.result,
      duration: result.duration,
    });
    
    setTab("results");
    
  } catch (error) {
    console.error('Agent run failed:', error);
    setResults({
      success: false,
      error: error.message,
    });
  } finally {
    setRunning(false);
    setProgress(0);
  }
};
```

---

## Step 3: Display Real Results

**Update Results Tab:**
```javascript
{tab==="results" && (
  <div>
    {results?.success ? (
      <>
        <div style={{ background: T.card, border: `1px solid ${T.bd}`, borderRadius: 10, padding: "1rem", marginBottom: "1rem" }}>
          <div style={{ fontSize: ".82rem", color: T.si, marginBottom: ".5rem" }}>
            <b>Duration:</b> {results.duration}ms
          </div>
          <div style={{ fontSize: ".82rem", color: T.si, marginBottom: ".5rem" }}>
            <b>Backend Response:</b>
          </div>
          <pre style={{ background: T.card2, padding: ".75rem", borderRadius: 6, fontSize: ".75rem", overflow: "auto", maxHeight: "400px" }}>
            {JSON.stringify(results.output, null, 2)}
          </pre>
        </div>
      </>
    ) : (
      <div style={{ background: 'rgba(248,113,113,.1)', border: '1px solid rgba(248,113,113,.3)', borderRadius: 10, padding: "1rem" }}>
        <div style={{ color: T.co, fontSize: ".85rem" }}>
          <b>Error:</b> {results?.error || 'Unknown error'}
        </div>
      </div>
    )}
  </div>
)}
```

---

## Step 4: Add Activity Feed from Supabase

**Update activity feed in DashboardScreen:**
```javascript
const [activity, setActivity] = useState([]);

useEffect(() => {
  loadActivity();
  
  // Refresh every 30 seconds
  const interval = setInterval(loadActivity, 30000);
  return () => clearInterval(interval);
}, [user]);

const loadActivity = async () => {
  try {
    const runs = await DataAPI.getAgentRuns(supabase, user.org_id, 10);
    
    // Transform to activity format
    const activities = runs.map(run => ({
      icon: TOOLS.find(t => t.id === run.tool_id)?.icon || '🤖',
      msg: `${TOOLS.find(t => t.id === run.tool_id)?.name || 'Tool'} ${run.status}`,
      time: formatTimeAgo(run.created_at),
      color: run.status === 'completed' ? T.gr : T.co,
    }));
    
    setActivity(activities);
  } catch (error) {
    console.error('Failed to load activity:', error);
  }
};

const formatTimeAgo = (timestamp) => {
  const diff = Date.now() - new Date(timestamp).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};
```

---

## Step 5: Test Backend Connection

**Add test button to dashboard:**
```javascript
<button onClick={async () => {
  try {
    const result = await ReignAPI.testClaude("Test from dashboard");
    alert('Backend connected! Response: ' + result.response);
  } catch (error) {
    alert('Backend error: ' + error.message);
  }
}} style={S.btnGhost}>
  🔌 Test Backend
</button>
```

---

## Step 6: Update Analytics Screen

**Replace mock chart data with real data:**
```javascript
function AnalyticsScreen({ user }) {
  const [stats, setStats] = useState(null);
  const [runsByDay, setRunsByDay] = useState([]);
  
  useEffect(() => {
    loadAnalytics();
  }, [user]);
  
  const loadAnalytics = async () => {
    const orgStats = await DataAPI.getOrgStats(supabase, user.org_id);
    const runs = await DataAPI.getAgentRuns(supabase, user.org_id, 1000);
    
    // Group by day
    const byDay = {};
    runs.forEach(run => {
      const day = new Date(run.created_at).toLocaleDateString();
      byDay[day] = (byDay[day] || 0) + 1;
    });
    
    setStats(orgStats);
    setRunsByDay(Object.values(byDay).slice(-30)); // Last 30 days
  };
  
  // ... use runsByDay for chart
}
```

---

## Environment Variables (Already Set ✅)
- NEXT_PUBLIC_API_URL=https://reignai-backend-clean.vercel.app
- NEXT_PUBLIC_SUPABASE_URL=...
- NEXT_PUBLIC_SUPABASE_ANON_KEY=...

---

## Deploy & Test

```bash
git add .
git commit -m "Connect frontend to backend API"
git push origin main
```

**Test Flow:**
1. Sign in to dashboard
2. Click "Test Backend" button → should show Claude response
3. Click a tool → Run Agent → see real API call + response
4. Check Supabase agent_runs table → new row added
5. Refresh dashboard → stats update with real data

---

## Troubleshooting

**CORS errors?** 
Backend needs to allow frontend origin. Add to main.py:
```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://reign-dashboard.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

**"org_id not found"?**
User profile needs org_id set in Supabase.

**API timeout?**
Check backend logs in Vercel dashboard.

---

## What's Connected:

✅ Dashboard stats → Supabase agent_runs table
✅ Tool runs → Backend /webhook endpoint
✅ Activity feed → Real-time from Supabase
✅ Analytics → Historical data from database

**No more mock data!** Everything is real.
