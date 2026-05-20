'use client';

import { useState, useEffect, useRef } from "react";
import { ReignAPI } from '../lib/api';

// ─── BRAND TOKENS ────────────────────────────────────────────────────────────
const T = {
  bg:"#03020A", navy:"#07082B", deep:"#0D0F3A", card:"#0F1240", card2:"#080B30",
  v:"#6C3EF4", vl:"#8B65F7", vd:"rgba(108,62,244,.12)", vb:"rgba(108,62,244,.22)",
  w:"#FFFFFF", si:"#C8CEED", mu:"#6B7299", bd:"rgba(255,255,255,.07)", bd2:"rgba(255,255,255,.04)",
  gr:"#22C55E", am:"#F59E0B", co:"#F87171", bl:"#3B82F6", tl:"#14B8A6", po:"#A855F7",
};

// ─── PACKAGES ─────────────────────────────────────────────────────────────────
const PACKAGES = {
  ec_starter: { label:"EC Starter", color:T.am, price:"₹30K/mo",
    tools:["support_agent","review_response","upsell_agent"] },
  ec_growth:  { label:"EC Growth",  color:T.vl, price:"₹80K/mo",
    tools:["support_agent","review_response","upsell_agent","cart_recovery","wa_broadcast","win_back","ad_copy","product_seo"] },
  hr_starter: { label:"HR Starter", color:T.gr, price:"₹20K/mo",
    tools:["resume_screener","jd_writer"] },
  hr_growth:  { label:"HR Growth",  color:T.bl, price:"₹50K/mo",
    tools:["resume_screener","jd_writer","candidate_outreach","interview_scheduler"] },
  full_suite: { label:"Full Suite", color:T.po, price:"₹1.2L/mo",
    tools:["support_agent","review_response","upsell_agent","cart_recovery","wa_broadcast","win_back",
           "ad_copy","product_seo","resume_screener","jd_writer","candidate_outreach","interview_scheduler",
           "inventory_reorder","supplier_comms","social_media","price_intel","loyalty","returns","influencer","recommender"] },
};

// ─── ALL TOOLS ────────────────────────────────────────────────────────────────
const TOOLS = [
  { id:"support_agent",        icon:"🎧", name:"Customer Support",    area:"EC · Pre",  color:T.bl,  runs:247, saved:"94h",  status:"active",  build:"3–4 days" },
  { id:"cart_recovery",        icon:"🛒", name:"Cart Recovery",       area:"EC · Pre",  color:T.am,  runs:89,  saved:"22h",  status:"active",  build:"4–5 days" },
  { id:"wa_broadcast",         icon:"📱", name:"WA Broadcast",        area:"EC · Pre",  color:T.gr,  runs:34,  saved:"18h",  status:"idle",    build:"3 days"   },
  { id:"ad_copy",              icon:"✍️", name:"Ad Copy Generator",   area:"EC · Pre",  color:T.po,  runs:56,  saved:"31h",  status:"idle",    build:"2 days"   },
  { id:"review_response",      icon:"⭐", name:"Review Response",     area:"EC · Post", color:T.tl,  runs:412, saved:"48h",  status:"active",  build:"2 days"   },
  { id:"upsell_agent",         icon:"📈", name:"Post-Purchase Upsell",area:"EC · Post", color:T.am,  runs:178, saved:"12h",  status:"active",  build:"2 days"   },
  { id:"win_back",             icon:"🔄", name:"Win-Back Agent",      area:"EC · Post", color:T.bl,  runs:67,  saved:"28h",  status:"idle",    build:"3 days"   },
  { id:"product_seo",          icon:"🏷️", name:"Product SEO Listing", area:"EC · Ops",  color:T.gr,  runs:23,  saved:"41h",  status:"idle",    build:"2–3 days" },
  { id:"inventory_reorder",    icon:"📦", name:"Inventory Reorder",   area:"EC · Ops",  color:T.tl,  runs:0,   saved:"0h",   status:"idle",    build:"3 days"   },
  { id:"supplier_comms",       icon:"🏭", name:"Supplier Comms",      area:"EC · Ops",  color:T.am,  runs:0,   saved:"0h",   status:"idle",    build:"4 days"   },
  { id:"social_media",         icon:"📷", name:"Social Media Content",area:"EC · Ops",  color:T.po,  runs:0,   saved:"0h",   status:"idle",    build:"2 days"   },
  { id:"price_intel",          icon:"💸", name:"Price Intelligence",  area:"EC · Pre",  color:T.co,  runs:0,   saved:"0h",   status:"idle",    build:"3 days"   },
  { id:"loyalty",              icon:"♾️", name:"Loyalty Programme",   area:"EC · Post", color:T.vl,  runs:0,   saved:"0h",   status:"idle",    build:"5 days"   },
  { id:"returns",              icon:"↩️", name:"Returns & Refunds",   area:"EC · Post", color:T.tl,  runs:0,   saved:"0h",   status:"idle",    build:"3–4 days" },
  { id:"influencer",           icon:"🌟", name:"Influencer Outreach", area:"EC · Pre",  color:T.am,  runs:0,   saved:"0h",   status:"idle",    build:"4 days"   },
  { id:"recommender",          icon:"🎯", name:"Product Recommender", area:"EC · Pre",  color:T.bl,  runs:0,   saved:"0h",   status:"idle",    build:"5–7 days" },
  { id:"resume_screener",      icon:"📋", name:"Resume Screener",     area:"HR",        color:T.gr,  runs:847, saved:"94h",  status:"active",  build:"5–7 days" },
  { id:"jd_writer",            icon:"📝", name:"JD Writer",           area:"HR",        color:T.tl,  runs:134, saved:"22h",  status:"idle",    build:"1–2 days" },
  { id:"candidate_outreach",   icon:"📧", name:"Candidate Outreach",  area:"HR",        color:T.bl,  runs:289, saved:"67h",  status:"active",  build:"3–4 days" },
  { id:"interview_scheduler",  icon:"📅", name:"Interview Scheduler", area:"HR",        color:T.po,  runs:156, saved:"38h",  status:"active",  build:"2 days"   },
];

// ─── DEMO USERS ───────────────────────────────────────────────────────────────
const DEMO_USERS = [
  { name:"Arjun Shah",    email:"arjun@stylemart.in",    role:"Admin",   pkg:"ec_growth",  company:"StyleMart" },
  { name:"Priya Mehta",   email:"priya@techrecruit.co",  role:"Manager", pkg:"hr_growth",  company:"TechRecruit" },
  { name:"Rohan Gupta",   email:"rohan@freshkart.com",   role:"Admin",   pkg:"ec_starter", company:"FreshKart" },
  { name:"Sneha Joshi",   email:"sneha@hirepro.io",      role:"Admin",   pkg:"full_suite", company:"HirePro" },
];

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const css = (...args) => args.filter(Boolean).join(" ");
const hasAccess = (pkg, toolId) => PACKAGES[pkg]?.tools.includes(toolId);

// ─── STYLES ───────────────────────────────────────────────────────────────────
const S = {
  app:    { background:T.bg, minHeight:"100vh", color:T.w, fontFamily:"'DM Sans',system-ui,sans-serif", fontSize:15 },
  layout: { display:"grid", gridTemplateColumns:"220px 1fr", minHeight:"100vh" },

  // sidebar
  sb:     { background:T.card2, borderRight:`1px solid ${T.bd}`, display:"flex", flexDirection:"column", position:"sticky", top:0, height:"100vh", overflow:"hidden" },
  sbHead: { padding:"1.25rem 1rem", borderBottom:`1px solid ${T.bd}`, display:"flex", alignItems:"center", gap:".625rem" },
  sbLogo: { fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.1rem", letterSpacing:".06em", background:`linear-gradient(135deg,#fff 40%,${T.vl})`, WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" },
  sbPkg:  { fontSize:".62rem", fontWeight:700, padding:".18rem .6rem", borderRadius:100, border:`1px solid ${T.vb}`, background:T.vd, color:T.vl, letterSpacing:".06em", textTransform:"uppercase" },
  sbNav:  { flex:1, overflowY:"auto", padding:".75rem .625rem" },
  sbSec:  { marginBottom:"1rem" },
  sbLbl:  { fontSize:".58rem", fontWeight:700, letterSpacing:".12em", textTransform:"uppercase", color:T.mu, padding:".2rem .4rem", display:"block", marginBottom:".25rem" },
  sbLink: { display:"flex", alignItems:"center", gap:".625rem", padding:".42rem .6rem", borderRadius:6, fontSize:".8rem", color:T.mu, cursor:"pointer", transition:"all .15s", marginBottom:1, borderLeft:`2px solid transparent`, textDecoration:"none" },
  sbFoot: { padding:".875rem 1rem", borderTop:`1px solid ${T.bd}` },

  // topbar
  top:    { background:T.card2, borderBottom:`1px solid ${T.bd}`, padding:".75rem 1.5rem", display:"flex", alignItems:"center", justifyContent:"space-between" },
  topTitle:{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:"1rem" },

  // cards
  card:   { background:T.card, border:`1px solid ${T.bd}`, borderRadius:12, padding:"1.1rem 1.35rem" },
  cardV:  { background:T.card, border:`1px solid ${T.vb}`, borderRadius:12, padding:"1.1rem 1.35rem" },

  // stats
  statRow:{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"1rem", marginBottom:"1.5rem" },
  stat:   { background:T.card, border:`1px solid ${T.bd}`, borderRadius:12, padding:"1rem 1.25rem" },
  statV:  { fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.5rem", lineHeight:1 },
  statL:  { fontSize:".72rem", color:T.mu, marginTop:".3rem" },

  // buttons
  btnPrimary: { background:T.v, color:"#fff", border:"none", borderRadius:7, padding:".55rem 1.25rem", fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:".82rem", cursor:"pointer", letterSpacing:".03em" },
  btnGhost:   { background:"transparent", color:T.mu, border:`1px solid ${T.bd}`, borderRadius:7, padding:".5rem 1.1rem", fontSize:".8rem", cursor:"pointer" },
  btnSm:      { background:T.vd, color:T.vl, border:`1px solid ${T.vb}`, borderRadius:6, padding:".3rem .75rem", fontSize:".72rem", fontWeight:600, cursor:"pointer" },

  // badge
  badge:  { display:"inline-block", fontSize:".62rem", fontWeight:700, padding:".2rem .65rem", borderRadius:100, letterSpacing:".06em", textTransform:"uppercase" },
};

// ─── ICON ─────────────────────────────────────────────────────────────────────
function Crown({ size=20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M12 3L15 9L21 5L19 15H5L3 5L9 9L12 3Z" fill={T.v}/>
      <rect x="5" y="16" width="14" height="2.5" rx="1.25" fill={T.v} opacity=".6"/>
      <rect x="6.5" y="19" width="11" height="2" rx="1" fill={T.v} opacity=".35"/>
    </svg>
  );
}

// ─── LOGIN SCREEN ─────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }) {
  const [sel, setSel] = useState(0);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("arjun@stylemart.in");
  const [pwd, setPwd] = useState("demo1234");

  const handleLogin = () => {
    setLoading(true);
    setTimeout(() => { onLogin(DEMO_USERS[sel]); setLoading(false); }, 1200);
  };

  return (
    <div style={{ minHeight:"100vh", background:T.bg, display:"flex", alignItems:"center", justifyContent:"center", padding:"2rem", position:"relative", overflow:"hidden" }}>
      {/* bg orbs */}
      <div style={{ position:"absolute", top:"-15%", right:"-10%", width:500, height:500, borderRadius:"50%", background:"rgba(108,62,244,.12)", filter:"blur(90px)", pointerEvents:"none" }}/>
      <div style={{ position:"absolute", bottom:"-10%", left:"5%", width:350, height:350, borderRadius:"50%", background:"rgba(108,62,244,.07)", filter:"blur(70px)", pointerEvents:"none" }}/>

      <div style={{ width:"100%", maxWidth:440, position:"relative", zIndex:1 }}>
        {/* logo */}
        <div style={{ display:"flex", alignItems:"center", gap:".75rem", marginBottom:"2.5rem", justifyContent:"center" }}>
          <Crown size={36}/>
          <span style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.6rem", letterSpacing:".08em", background:`linear-gradient(135deg,#fff 40%,${T.vl})`, WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>REIGN AI</span>
        </div>

        {/* card */}
        <div style={{ background:T.card, border:`1px solid ${T.vb}`, borderRadius:16, padding:"2rem 2rem 1.75rem", boxShadow:"0 24px 80px rgba(0,0,0,.5)" }}>
          <h2 style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.35rem", marginBottom:".4rem" }}>Welcome back</h2>
          <p style={{ fontSize:".85rem", color:T.mu, marginBottom:"1.75rem", fontWeight:300 }}>Sign in to your Reign AI workspace</p>

          {/* demo picker */}
          <div style={{ marginBottom:"1.25rem" }}>
            <label style={{ fontSize:".68rem", fontWeight:700, letterSpacing:".1em", textTransform:"uppercase", color:T.mu, display:"block", marginBottom:".5rem" }}>Try as</label>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:".5rem" }}>
              {DEMO_USERS.map((u, i) => (
                <button key={i} onClick={() => { setSel(i); setEmail(u.email); }} style={{ background: sel===i ? T.vd : "rgba(255,255,255,.03)", border: sel===i ? `1px solid ${T.vb}` : `1px solid ${T.bd}`, borderRadius:8, padding:".6rem .75rem", cursor:"pointer", textAlign:"left", transition:"all .15s" }}>
                  <div style={{ fontSize:".8rem", fontWeight:600, color: sel===i ? T.vl : T.w, marginBottom:".15rem" }}>{u.name}</div>
                  <div style={{ fontSize:".65rem", color:T.mu }}>{PACKAGES[u.pkg].label}</div>
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom:"1rem" }}>
            <label style={{ fontSize:".72rem", fontWeight:600, color:T.mu, display:"block", marginBottom:".4rem" }}>Email</label>
            <input value={email} onChange={e=>setEmail(e.target.value)} style={{ width:"100%", background:"rgba(255,255,255,.04)", border:`1px solid ${T.bd}`, borderRadius:7, padding:".65rem .875rem", fontSize:".875rem", color:T.w, outline:"none", fontFamily:"'DM Sans',sans-serif" }}/>
          </div>
          <div style={{ marginBottom:"1.5rem" }}>
            <label style={{ fontSize:".72rem", fontWeight:600, color:T.mu, display:"block", marginBottom:".4rem" }}>Password</label>
            <input type="password" value={pwd} onChange={e=>setPwd(e.target.value)} style={{ width:"100%", background:"rgba(255,255,255,.04)", border:`1px solid ${T.bd}`, borderRadius:7, padding:".65rem .875rem", fontSize:".875rem", color:T.w, outline:"none", fontFamily:"'DM Sans',sans-serif" }}/>
          </div>

          <button onClick={handleLogin} style={{ ...S.btnPrimary, width:"100%", padding:".8rem", fontSize:".9rem", opacity: loading ? .7 : 1 }}>
            {loading ? "Signing in..." : "Sign in →"}
          </button>

          <p style={{ textAlign:"center", fontSize:".72rem", color:T.mu, marginTop:"1rem" }}>
            Continue with Google · Forgot password
          </p>
        </div>

        <p style={{ textAlign:"center", fontSize:".72rem", color:T.mu, marginTop:"1.25rem" }}>
          Reign AI · goreign.io · Lensmith Studios Pvt Ltd
        </p>
      </div>
    </div>
  );
}

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
function Sidebar({ user, screen, setScreen, setSelectedTool }) {
  const pkg = PACKAGES[user.pkg];
  const navItems = [
    { id:"dashboard", icon:"⚡", label:"Dashboard" },
    { id:"tools",     icon:"🛠️", label:"All Tools" },
    { id:"analytics", icon:"📊", label:"Analytics" },
    { id:"agents",    icon:"🤖", label:"Live Agents" },
    { id:"team",      icon:"👥", label:"Team" },
    { id:"billing",   icon:"💳", label:"Billing" },
    { id:"settings",  icon:"⚙️", label:"Settings" },
  ];

  const activeTools = TOOLS.filter(t => hasAccess(user.pkg, t.id) && t.status === "active");

  return (
    <div style={S.sb}>
      <div style={S.sbHead}>
        <Crown size={24}/>
        <div>
          <div style={S.sbLogo}>REIGN AI</div>
          <div style={{ fontSize:".62rem", color:T.mu }}>{user.company}</div>
        </div>
      </div>

      <div style={S.sbNav}>
        <div style={S.sbSec}>
          {navItems.map(item => (
            <div key={item.id} onClick={() => { setScreen(item.id); setSelectedTool(null); }}
              style={{ ...S.sbLink, ...(screen===item.id ? { background:T.vd, color:T.w, borderColor:T.v } : {}) }}>
              <span style={{ fontSize:".9rem" }}>{item.icon}</span>
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        {activeTools.length > 0 && (
          <div style={S.sbSec}>
            <span style={S.sbLbl}>Active Agents</span>
            {activeTools.map(t => (
              <div key={t.id} onClick={() => { setSelectedTool(t); setScreen("tool"); }}
                style={{ ...S.sbLink, fontSize:".75rem" }}>
                <span style={{ width:6, height:6, borderRadius:"50%", background:T.gr, display:"inline-block", flexShrink:0 }}/>
                <span style={{ overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{t.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={S.sbFoot}>
        <div style={{ display:"flex", alignItems:"center", gap:".625rem" }}>
          <div style={{ width:30, height:30, borderRadius:"50%", background:T.vd, border:`1px solid ${T.vb}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:".8rem", fontWeight:700, color:T.vl, flexShrink:0 }}>
            {user.name[0]}
          </div>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ fontSize:".78rem", fontWeight:500, color:T.w, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{user.name}</div>
            <div style={{ fontSize:".65rem", color:T.mu }}>{user.role}</div>
          </div>
          <span style={{ ...S.badge, background:T.vd, color:T.vl, border:`1px solid ${T.vb}`, fontSize:".58rem" }}>{pkg.label}</span>
        </div>
      </div>
    </div>
  );
}

// ─── STAT CARD ────────────────────────────────────────────────────────────────
function StatCard({ icon, value, label, color, sub }) {
  return (
    <div style={S.stat}>
      <div style={{ fontSize:"1.2rem", marginBottom:".5rem" }}>{icon}</div>
      <div style={{ ...S.statV, color: color || T.w }}>{value}</div>
      <div style={S.statL}>{label}</div>
      {sub && <div style={{ fontSize:".68rem", color:T.gr, marginTop:".25rem" }}>{sub}</div>}
    </div>
  );
}

// ─── TOOL CARD ────────────────────────────────────────────────────────────────
function ToolCard({ tool, unlocked, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <div onClick={onClick} onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{ background: hov ? (unlocked ? "rgba(108,62,244,.14)" : "rgba(255,255,255,.025)") : T.card, border:`1px solid ${unlocked ? (hov ? T.vb : T.bd) : T.bd}`, borderRadius:12, padding:"1rem 1.1rem", cursor:"pointer", transition:"all .2s", opacity: unlocked ? 1 : 0.55, position:"relative", overflow:"hidden" }}>
      {!unlocked && (
        <div style={{ position:"absolute", top:8, right:8, fontSize:".65rem", fontWeight:700, background:"rgba(248,113,113,.12)", color:T.co, border:`1px solid rgba(248,113,113,.25)`, padding:".18rem .6rem", borderRadius:100 }}>
          🔒 Upgrade
        </div>
      )}
      {unlocked && tool.status==="active" && (
        <div style={{ position:"absolute", top:8, right:8, display:"flex", alignItems:"center", gap:4 }}>
          <span style={{ width:6, height:6, borderRadius:"50%", background:T.gr, display:"inline-block", animation:"pulse 2s infinite" }}/>
          <span style={{ fontSize:".62rem", color:T.gr, fontWeight:600 }}>Active</span>
        </div>
      )}
      <div style={{ fontSize:"1.5rem", marginBottom:".625rem" }}>{tool.icon}</div>
      <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:".875rem", color:T.w, marginBottom:".25rem" }}>{tool.name}</div>
      <div style={{ fontSize:".68rem", color:T.mu, marginBottom:".625rem" }}>{tool.area}</div>
      {unlocked && (
        <div style={{ display:"flex", gap:"1rem" }}>
          <div style={{ fontSize:".72rem", color:T.si }}><span style={{ fontWeight:600, color:tool.color }}>{tool.runs}</span> runs</div>
          <div style={{ fontSize:".72rem", color:T.si }}><span style={{ fontWeight:600, color:T.gr }}>{tool.saved}</span> saved</div>
        </div>
      )}
    </div>
  );
}

// ─── UPGRADE MODAL ────────────────────────────────────────────────────────────
function UpgradeModal({ tool, onClose }) {
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.7)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, padding:"1rem" }} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{ background:T.card, border:`1px solid ${T.vb}`, borderRadius:16, padding:"2rem", maxWidth:400, width:"100%" }}>
        <div style={{ fontSize:"2rem", marginBottom:".75rem" }}>{tool.icon}</div>
        <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.1rem", marginBottom:".5rem" }}>{tool.name}</div>
        <div style={{ fontSize:".85rem", color:T.si, marginBottom:"1.5rem", fontWeight:300, lineHeight:1.65 }}>
          This tool is not included in your current plan. Upgrade to access {tool.name} and {tool.runs > 0 ? `save up to ${tool.saved}/month` : "automate this workflow"}.
        </div>
        <div style={{ background:T.vd, border:`1px solid ${T.vb}`, borderRadius:10, padding:"1rem 1.25rem", marginBottom:"1.25rem" }}>
          <div style={{ fontSize:".72rem", fontWeight:700, letterSpacing:".08em", textTransform:"uppercase", color:T.vl, marginBottom:".5rem" }}>Upgrade to Full Suite</div>
          <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.4rem", color:T.w, marginBottom:".25rem" }}>₹1.2L/month</div>
          <div style={{ fontSize:".75rem", color:T.mu }}>All 20 tools · Unlimited runs · SLA support</div>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:".75rem" }}>
          <button style={{ ...S.btnPrimary, width:"100%" }}>Upgrade Now →</button>
          <button onClick={onClose} style={{ ...S.btnGhost, width:"100%" }}>Maybe later</button>
        </div>
      </div>
    </div>
  );
}

// ─── DASHBOARD SCREEN ─────────────────────────────────────────────────────────
function DashboardScreen({ user, setScreen, setSelectedTool }) {
  const [upgradeFor, setUpgradeFor] = useState(null);
  const pkg = PACKAGES[user.pkg];
  const accessibleTools = TOOLS.filter(t => hasAccess(user.pkg, t.id));
  const totalRuns = accessibleTools.reduce((s,t) => s+t.runs, 0);
  const totalSaved = accessibleTools.reduce((s,t) => s+parseInt(t.saved), 0);

  const activity = [
    { icon:"✅", msg:"Resume Screener processed 24 resumes for Senior Dev role", time:"2 min ago", color:T.gr },
    { icon:"💬", msg:"Support Agent resolved 12 tickets for StyleMart", time:"8 min ago", color:T.bl },
    { icon:"⚠️", msg:"Cart Recovery: 3 escalations flagged for manual review", time:"15 min ago", color:T.am },
    { icon:"📧", msg:"Candidate Outreach sent 47 personalised emails", time:"1 hr ago", color:T.vl },
    { icon:"⭐", msg:"Review Response posted 8 replies on Amazon & Flipkart", time:"2 hr ago", color:T.tl },
    { icon:"📊", msg:"Monthly report ready: 38 hours saved this month", time:"3 hr ago", color:T.gr },
  ];

  const handleToolClick = (tool) => {
    if (hasAccess(user.pkg, tool.id)) { setSelectedTool(tool); setScreen("tool"); }
    else setUpgradeFor(tool);
  };

  return (
    <div style={{ padding:"1.75rem 2rem" }}>
      {upgradeFor && <UpgradeModal tool={upgradeFor} onClose={()=>setUpgradeFor(null)}/>}

      {/* welcome */}
      <div style={{ marginBottom:"1.75rem", display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:"1rem" }}>
        <div>
          <h1 style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.5rem", marginBottom:".3rem" }}>
            Good morning, {user.name.split(" ")[0]} 👋
          </h1>
          <p style={{ fontSize:".875rem", color:T.mu, fontWeight:300 }}>{user.company} · {pkg.label} · {accessibleTools.length} tools active</p>
        </div>
        <button style={S.btnPrimary} onClick={()=>setScreen("tools")}>View All Tools →</button>
      </div>

      {/* stats */}
      <div style={S.statRow}>
        <StatCard icon="⚡" value={totalRuns.toLocaleString()} label="Total agent runs" color={T.vl} sub="+12% this week"/>
        <StatCard icon="⏱" value={`${totalSaved}h`} label="Hours saved this month" color={T.gr} sub="Est. ₹1.8L value"/>
        <StatCard icon="🤖" value={accessibleTools.filter(t=>t.status==="active").length} label="Agents running now" color={T.am}/>
        <StatCard icon="💰" value="₹2.4L" label="Revenue impact" color={T.tl} sub="This month"/>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 340px", gap:"1.5rem" }}>
        {/* tools grid */}
        <div>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"1rem" }}>
            <h2 style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:"1rem" }}>Your Tools</h2>
            <button onClick={()=>setScreen("tools")} style={{ ...S.btnSm }}>View all 20 →</button>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(170px,1fr))", gap:".75rem" }}>
            {TOOLS.slice(0,8).map(t => (
              <ToolCard key={t.id} tool={t} unlocked={hasAccess(user.pkg,t.id)} onClick={()=>handleToolClick(t)}/>
            ))}
          </div>
        </div>

        {/* activity feed */}
        <div>
          <h2 style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:"1rem", marginBottom:"1rem" }}>Live Activity</h2>
          <div style={{ background:T.card, border:`1px solid ${T.bd}`, borderRadius:12, overflow:"hidden" }}>
            {activity.map((a,i) => (
              <div key={i} style={{ display:"flex", gap:".75rem", padding:".875rem 1rem", borderBottom: i<activity.length-1 ? `1px solid ${T.bd2}` : "none" }}>
                <div style={{ width:28, height:28, borderRadius:8, background:`${a.color}15`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:".85rem", flexShrink:0 }}>{a.icon}</div>
                <div>
                  <div style={{ fontSize:".78rem", color:T.si, lineHeight:1.5, fontWeight:300 }}>{a.msg}</div>
                  <div style={{ fontSize:".65rem", color:T.mu, marginTop:".2rem" }}>{a.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── TOOLS SCREEN ─────────────────────────────────────────────────────────────
function ToolsScreen({ user, setScreen, setSelectedTool }) {
  const [upgradeFor, setUpgradeFor] = useState(null);
  const [filter, setFilter] = useState("all");
  const areas = ["all","EC · Pre","EC · Post","EC · Ops","HR"];
  const filtered = filter==="all" ? TOOLS : TOOLS.filter(t=>t.area===filter);

  const handleClick = (tool) => {
    if (hasAccess(user.pkg, tool.id)) { setSelectedTool(tool); setScreen("tool"); }
    else setUpgradeFor(tool);
  };

  return (
    <div style={{ padding:"1.75rem 2rem" }}>
      {upgradeFor && <UpgradeModal tool={upgradeFor} onClose={()=>setUpgradeFor(null)}/>}
      <div style={{ marginBottom:"1.5rem" }}>
        <h1 style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.4rem", marginBottom:".5rem" }}>All Tools</h1>
        <p style={{ fontSize:".875rem", color:T.mu, fontWeight:300 }}>20 AI agent tools across E-commerce and HR. Click any tool to launch its dashboard.</p>
      </div>
      <div style={{ display:"flex", gap:".5rem", marginBottom:"1.5rem", flexWrap:"wrap" }}>
        {areas.map(a => (
          <button key={a} onClick={()=>setFilter(a)} style={{ ...S.btnGhost, ...(filter===a ? { background:T.vd, color:T.vl, borderColor:T.vb } : {}), fontSize:".75rem", padding:".35rem .875rem" }}>
            {a==="all" ? "All 20" : a}
          </button>
        ))}
        <div style={{ marginLeft:"auto", fontSize:".8rem", color:T.mu, display:"flex", alignItems:"center" }}>
          <span style={{ color:T.gr, fontWeight:600 }}>{PACKAGES[user.pkg].tools.length}</span>&nbsp;unlocked · <span style={{ color:T.co, fontWeight:600, marginLeft:4 }}>{20-PACKAGES[user.pkg].tools.length}</span>&nbsp;locked
        </div>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))", gap:"1rem" }}>
        {filtered.map(t => (
          <ToolCard key={t.id} tool={t} unlocked={hasAccess(user.pkg,t.id)} onClick={()=>handleClick(t)}/>
        ))}
      </div>
    </div>
  );
}

// ─── TOOL DASHBOARD ───────────────────────────────────────────────────────────
function ToolDashboard({ tool, user, onBack }) {
  const [tab, setTab] = useState("overview");
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [jd, setJd] = useState("");
  const [results, setResults] = useState(null);
  const tabs = ["overview","run","results","insights","automation","integrations","settings"];

  const runAgent = async () => {
    setRunning(true);
    setProgress(0);
    setResults(null);
    
    try {
      const progressInterval = setInterval(() => {
        setProgress(p => Math.min(p + 5, 90));
      }, 200);
      
      const result = await ReignAPI.runAgent({
        message: jd || 'Test agent run',
        org_id: user.org_id || 'default',
        tool_id: tool.id
      });
      
      clearInterval(progressInterval);
      setProgress(100);
      setResults({ success: true, output: result });
      setTab("results");
      
    } catch (error) {
      console.error('Agent run failed:', error);
      setResults({ success: false, error: error.message });
    } finally {
      setRunning(false);
    }
  };

  const mockResults = tool.id === "resume_screener" ? [
    { rank:1, name:"Rahul Sharma", role:"React · 5yr · Mumbai",   score:9.2, color:T.gr },
    { rank:2, name:"Priya Patel",  role:"Node.js · 4yr · Pune",   score:8.7, color:T.vl },
    { rank:3, name:"Arjun Mehta",  role:"Python · 3yr · Remote",  score:7.4, color:T.am },
    { rank:4, name:"Sneha Roy",    role:"Full Stack · 2yr · Delhi",score:5.1, color:T.mu },
  ] : [
    { rank:1, name:"Order #1234 — Rahul", role:"Order tracking resolved",      score:9.8, color:T.gr },
    { rank:2, name:"Return Request",       role:"Policy explained + steps sent",score:9.2, color:T.vl },
    { rank:3, name:"Wrong product",        role:"Complaint filed — escalated",  score:7.0, color:T.am },
  ];

  return (
    <div style={{ padding:"1.75rem 2rem" }}>
      {/* header */}
      <div style={{ display:"flex", alignItems:"center", gap:"1rem", marginBottom:"1.5rem" }}>
        <button onClick={onBack} style={{ ...S.btnGhost, fontSize:".75rem", padding:".3rem .75rem" }}>← Back</button>
        <div style={{ width:40, height:40, borderRadius:10, background:`${tool.color}18`, border:`1px solid ${tool.color}40`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.3rem", flexShrink:0 }}>{tool.icon}</div>
        <div>
          <h1 style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.2rem" }}>{tool.name}</h1>
          <div style={{ fontSize:".75rem", color:T.mu }}>{tool.area} · Build time: {tool.build}</div>
        </div>
        <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:".5rem" }}>
          <span style={{ width:7, height:7, borderRadius:"50%", background:T.gr, display:"inline-block" }}/>
          <span style={{ fontSize:".78rem", color:T.gr, fontWeight:600 }}>Active</span>
        </div>
      </div>

      {/* stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:".875rem", marginBottom:"1.5rem" }}>
        {[
          { v: tool.runs.toLocaleString(), l:"Total runs",    c:T.vl },
          { v: tool.saved,                 l:"Hours saved",   c:T.gr },
          { v: "96.8%",                    l:"Success rate",  c:T.tl },
          { v: "₹" + (tool.runs * 120).toLocaleString(), l:"Value created", c:T.am },
        ].map((s,i) => (
          <div key={i} style={{ background:T.card, border:`1px solid ${T.bd}`, borderRadius:10, padding:".875rem 1rem" }}>
            <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.35rem", color:s.c, lineHeight:1 }}>{s.v}</div>
            <div style={{ fontSize:".68rem", color:T.mu, marginTop:".28rem" }}>{s.l}</div>
          </div>
        ))}
      </div>

      {/* tabs */}
      <div style={{ display:"flex", gap:".35rem", marginBottom:"1.5rem", borderBottom:`1px solid ${T.bd}`, paddingBottom:".75rem", overflowX:"auto" }}>
        {tabs.map(t => (
          <button key={t} onClick={()=>setTab(t)} style={{ ...S.btnGhost, ...(tab===t ? { background:T.v, color:"#fff", border:"none" } : {}), fontSize:".75rem", padding:".38rem .9rem", whiteSpace:"nowrap", textTransform:"capitalize" }}>
            {t}
          </button>
        ))}
      </div>

      {/* tab content */}
      {tab==="overview" && (
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1.25rem" }}>
          <div style={{ ...S.card }}>
            <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:".95rem", marginBottom:".75rem" }}>📊 Performance This Month</div>
            <div style={{ display:"flex", flexDirection:"column", gap:".875rem" }}>
              {[
                { l:"Auto-resolve rate", v:97, c:T.gr },
                { l:"Avg response time",  v:88, c:T.bl },
                { l:"Customer CSAT",      v:96, c:T.tl },
                { l:"Escalation rate",    v:3,  c:T.co, inv:true },
              ].map((bar,i) => (
                <div key={i}>
                  <div style={{ display:"flex", justifyContent:"space-between", fontSize:".78rem", color:T.si, marginBottom:".3rem" }}>
                    <span>{bar.l}</span><span style={{ color:bar.c, fontWeight:600 }}>{bar.v}%</span>
                  </div>
                  <div style={{ height:5, background:T.bd, borderRadius:3, overflow:"hidden" }}>
                    <div style={{ height:"100%", width:`${bar.v}%`, background:bar.c, borderRadius:3, transition:"width 1s" }}/>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ ...S.card }}>
            <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:".95rem", marginBottom:".75rem" }}>📋 Recent Activity</div>
            <div style={{ display:"flex", flexDirection:"column", gap:".6rem" }}>
              {["Processed 24 items", "3 escalations sent", "Auto-reply sent ×12", "Knowledge base updated", "New integration synced"].map((a,i) => (
                <div key={i} style={{ display:"flex", alignItems:"center", gap:".6rem", fontSize:".8rem", color:T.si }}>
                  <span style={{ width:6, height:6, borderRadius:"50%", background:[T.gr,T.am,T.vl,T.tl,T.bl][i], flexShrink:0 }}/>
                  {a}
                  <span style={{ marginLeft:"auto", fontSize:".68rem", color:T.mu }}>{i+1}h ago</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ ...S.card }}>
            <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:".95rem", marginBottom:".75rem" }}>⚡ Quick Actions</div>
            <div style={{ display:"flex", flexDirection:"column", gap:".5rem" }}>
              <button onClick={()=>setTab("run")} style={{ ...S.btnPrimary, textAlign:"left" }}>▶ Run Agent Now</button>
              <button onClick={()=>setTab("results")} style={{ ...S.btnGhost, textAlign:"left" }}>📋 View Last Results</button>
              <button onClick={()=>setTab("settings")} style={{ ...S.btnGhost, textAlign:"left" }}>⚙️ Edit Configuration</button>
            </div>
          </div>
          <div style={{ ...S.card }}>
            <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:".95rem", marginBottom:".75rem" }}>🔗 Connected</div>
            <div style={{ display:"flex", flexDirection:"column", gap:".5rem" }}>
              {[
                { name:"Shopify Store", status:"Connected", color:T.gr },
                { name:"Twilio WhatsApp", status:"Active", color:T.gr },
                { name:"Pinecone RAG", status:"1,240 vectors", color:T.vl },
                { name:"Supabase DB", status:"247 logs", color:T.bl },
              ].map((c,i) => (
                <div key={i} style={{ display:"flex", justifyContent:"space-between", fontSize:".8rem" }}>
                  <span style={{ color:T.si }}>{c.name}</span>
                  <span style={{ color:c.color, fontWeight:600, fontSize:".72rem" }}>{c.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab==="run" && (
        <div style={{ maxWidth:580 }}>
          <div style={{ ...S.card, marginBottom:"1rem" }}>
            <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:".95rem", marginBottom:".875rem" }}>
              {tool.id==="resume_screener" ? "Upload Job Description + Resumes" : "Configure & Run Agent"}
            </div>
            {tool.id==="resume_screener" ? (
              <>
                <label style={{ fontSize:".72rem", fontWeight:600, color:T.mu, display:"block", marginBottom:".4rem" }}>Job Description</label>
                <textarea value={jd} onChange={e=>setJd(e.target.value)} placeholder="Paste the full job description here..." rows={5}
                  style={{ width:"100%", background:"rgba(255,255,255,.04)", border:`1px solid ${T.bd}`, borderRadius:7, padding:".75rem", fontSize:".82rem", color:T.w, outline:"none", fontFamily:"'DM Sans',sans-serif", resize:"vertical", marginBottom:"1rem" }}/>
                <div style={{ background:"rgba(255,255,255,.03)", border:`1px dashed rgba(255,255,255,.15)`, borderRadius:8, padding:"1.5rem", textAlign:"center", marginBottom:"1rem", cursor:"pointer" }}>
                  <div style={{ fontSize:"1.5rem", marginBottom:".5rem" }}>📁</div>
                  <div style={{ fontSize:".85rem", color:T.si }}>Drop resume PDFs or ZIP here</div>
                  <div style={{ fontSize:".72rem", color:T.mu, marginTop:".25rem" }}>Supports PDF, DOCX, ZIP up to 50MB</div>
                </div>
              </>
            ) : (
              <>
                <label style={{ fontSize:".72rem", fontWeight:600, color:T.mu, display:"block", marginBottom:".4rem" }}>Brand Voice</label>
                <input defaultValue="Friendly, warm, and helpful" style={{ width:"100%", background:"rgba(255,255,255,.04)", border:`1px solid ${T.bd}`, borderRadius:7, padding:".65rem .875rem", fontSize:".82rem", color:T.w, outline:"none", fontFamily:"'DM Sans',sans-serif", marginBottom:"1rem" }}/>
                <label style={{ fontSize:".72rem", fontWeight:600, color:T.mu, display:"block", marginBottom:".4rem" }}>Max Response Length</label>
                <input defaultValue="3-4 sentences" style={{ width:"100%", background:"rgba(255,255,255,.04)", border:`1px solid ${T.bd}`, borderRadius:7, padding:".65rem .875rem", fontSize:".82rem", color:T.w, outline:"none", fontFamily:"'DM Sans',sans-serif", marginBottom:"1rem" }}/>
              </>
            )}
            {running && (
              <div style={{ marginBottom:"1rem" }}>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:".75rem", color:T.si, marginBottom:".4rem" }}>
                  <span>Agent running... {Math.round(progress)}%</span>
                  <span style={{ color:T.am }}>~{Math.round((100-progress)/10)}s remaining</span>
                </div>
                <div style={{ height:5, background:T.bd, borderRadius:3, overflow:"hidden" }}>
                  <div style={{ height:"100%", width:`${Math.min(progress,100)}%`, background:`linear-gradient(90deg,${T.v},${T.vl})`, borderRadius:3, transition:"width .15s" }}/>
                </div>
              </div>
            )}
            <button onClick={runAgent} disabled={running} style={{ ...S.btnPrimary, width:"100%", opacity:running?0.7:1 }}>
              {running ? "⚡ Agent Running..." : `▶ Run ${tool.name}`}
            </button>
          </div>
          <div style={{ ...S.card, background:"rgba(34,197,94,.04)", border:`1px solid rgba(34,197,94,.18)` }}>
            <div style={{ fontSize:".82rem", color:T.si, lineHeight:1.65 }}>
              💡 <b style={{ color:T.w }}>Tip:</b> For best results, use the client's actual data. Demo with real JDs and resumes for IT staffing clients, real FAQ docs for e-commerce clients. Your close rate goes from 30% → 80%+.
            </div>
          </div>
        </div>
      )}

      {tab==="results" && (
        <div>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"1rem" }}>
            <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:"1rem" }}>
              {tool.id==="resume_screener" ? "Shortlist — 50 resumes processed" : "Resolved Tickets — Last 24h"}
            </div>
            <div style={{ display:"flex", gap:".5rem" }}>
              <button style={S.btnGhost}>⬇ Export CSV</button>
              <button style={S.btnSm}>Send All →</button>
            </div>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:".5rem" }}>
            {mockResults.map((r,i) => (
              <div key={i} style={{ background:T.card, border:`1px solid ${T.bd}`, borderRadius:10, padding:".875rem 1.1rem", display:"flex", alignItems:"center", gap:"1rem" }}>
                <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:".8rem", color:T.mu, minWidth:24 }}>#{r.rank}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:500, fontSize:".9rem", marginBottom:".2rem" }}>{r.name}</div>
                  <div style={{ fontSize:".75rem", color:T.mu }}>{r.role}</div>
                </div>
                <div style={{ background:`${r.color}15`, border:`1px solid ${r.color}40`, borderRadius:100, padding:".22rem .75rem", fontSize:".75rem", fontWeight:700, color:r.color }}>
                  {r.score} / 10
                </div>
                <div style={{ display:"flex", gap:".4rem" }}>
                  <button style={{ ...S.btnSm, fontSize:".68rem" }}>📧 Outreach</button>
                  <button style={{ ...S.btnGhost, fontSize:".68rem", padding:".28rem .65rem" }}>View</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab==="insights" && (
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1.25rem" }}>
          {[
            { title:"📈 Top Query Categories", items:[{l:"Order tracking",v:38,c:T.bl},{l:"Return requests",v:24,c:T.vl},{l:"Product queries",v:21,c:T.gr},{l:"Refunds",v:17,c:T.am}] },
            { title:"🌍 Language Distribution", items:[{l:"English",v:62,c:T.bl},{l:"Hindi",v:28,c:T.am},{l:"Hinglish",v:8,c:T.vl},{l:"Other",v:2,c:T.mu}] },
            { title:"⏱ Response Time Trend",   items:[{l:"< 2 seconds",v:78,c:T.gr},{l:"2–5 seconds",v:18,c:T.am},{l:"5–10 seconds",v:3,c:T.co},{l:"> 10 seconds",v:1,c:T.co}] },
            { title:"🚩 Escalation Reasons",   items:[{l:"Complex refund",v:45,c:T.co},{l:"Wrong product",v:30,c:T.am},{l:"Policy edge case",v:15,c:T.vl},{l:"Other",v:10,c:T.mu}] },
          ].map((panel,pi) => (
            <div key={pi} style={S.card}>
              <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:".92rem", marginBottom:".875rem" }}>{panel.title}</div>
              {panel.items.map((item,i) => (
                <div key={i} style={{ marginBottom:".75rem" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", fontSize:".78rem", color:T.si, marginBottom:".3rem" }}>
                    <span>{item.l}</span><span style={{ color:item.c, fontWeight:600 }}>{item.v}%</span>
                  </div>
                  <div style={{ height:4, background:T.bd, borderRadius:2, overflow:"hidden" }}>
                    <div style={{ height:"100%", width:`${item.v}%`, background:item.c, borderRadius:2 }}/>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {tab==="automation" && (
        <div style={{ maxWidth:600 }}>
          <div style={{ ...S.card, marginBottom:".875rem" }}>
            <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, marginBottom:".875rem" }}>🤖 Workflow Triggers</div>
            {[
              { icon:"📱", label:"WhatsApp message received", status:true,  desc:"Trigger agent on every incoming WhatsApp message" },
              { icon:"🔔", label:"New Shopify order",         status:false, desc:"Run follow-up sequence after order placed" },
              { icon:"⏰", label:"Daily 9 AM digest",         status:true,  desc:"Send summary of overnight tickets to manager" },
              { icon:"📧", label:"Email ticket received",     status:false, desc:"Process incoming support emails automatically" },
            ].map((trigger,i) => (
              <div key={i} style={{ display:"flex", alignItems:"center", gap:"1rem", padding:".75rem 0", borderBottom: i<3 ? `1px solid ${T.bd2}` : "none" }}>
                <div style={{ width:34, height:34, borderRadius:8, background:T.vd, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1rem", flexShrink:0 }}>{trigger.icon}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:".85rem", fontWeight:500, marginBottom:".2rem" }}>{trigger.label}</div>
                  <div style={{ fontSize:".72rem", color:T.mu }}>{trigger.desc}</div>
                </div>
                <div onClick={()=>{}} style={{ width:36, height:20, borderRadius:10, background:trigger.status ? T.gr : T.bd, cursor:"pointer", position:"relative", flexShrink:0, transition:"background .2s" }}>
                  <div style={{ width:16, height:16, borderRadius:"50%", background:"#fff", position:"absolute", top:2, left: trigger.status ? 18 : 2, transition:"left .2s" }}/>
                </div>
              </div>
            ))}
          </div>
          <div style={{ ...S.card }}>
            <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, marginBottom:".875rem" }}>🔗 Workflow Chain</div>
            <div style={{ display:"flex", flexWrap:"wrap", gap:".4rem", alignItems:"center" }}>
              {["💬 Receive", "→", "🔍 Classify", "→", "📦 Fetch data", "→", "🧠 Generate reply", "→", "✅ Check confidence", "→", "📤 Send"].map((s,i) => (
                <span key={i} style={s==="→" ? { color:T.mu } : { background:T.vd, border:`1px solid ${T.vb}`, borderRadius:6, padding:".25rem .7rem", fontSize:".75rem", color:T.vl, fontWeight:600 }}>{s}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab==="integrations" && (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))", gap:"1rem" }}>
          {[
            { name:"Shopify",          icon:"🛍️", status:"Connected",     color:T.gr,  desc:"Orders, inventory, products" },
            { name:"Twilio WhatsApp",  icon:"📱", status:"Active",        color:T.gr,  desc:"WhatsApp messaging & webhooks" },
            { name:"Pinecone",         icon:"🧠", status:"1,240 vectors", color:T.vl,  desc:"FAQ knowledge base (RAG)" },
            { name:"Supabase",         icon:"🗄️", status:"247 logs",      color:T.bl,  desc:"Conversation logs & analytics" },
            { name:"SendGrid",         icon:"📧", status:"Ready",         color:T.tl,  desc:"Email outreach & notifications" },
            { name:"Cal.com",          icon:"📅", status:"Not connected", color:T.mu,  desc:"Interview & meeting scheduling" },
            { name:"Razorpay",         icon:"💳", status:"Not connected", color:T.mu,  desc:"Refund processing" },
            { name:"Google Sheets",    icon:"📊", status:"Not connected", color:T.mu,  desc:"Export results to Sheets" },
          ].map((int,i) => (
            <div key={i} style={{ ...S.card, opacity: int.status==="Not connected" ? 0.6 : 1 }}>
              <div style={{ fontSize:"1.5rem", marginBottom:".625rem" }}>{int.icon}</div>
              <div style={{ fontWeight:600, fontSize:".88rem", marginBottom:".25rem" }}>{int.name}</div>
              <div style={{ fontSize:".72rem", color:T.mu, marginBottom:".625rem" }}>{int.desc}</div>
              <div style={{ fontSize:".7rem", fontWeight:600, color:int.color }}>{int.status}</div>
            </div>
          ))}
        </div>
      )}

      {tab==="settings" && (
        <div style={{ maxWidth:540 }}>
          {[
            { label:"Brand Name", val:user.company },
            { label:"Brand Tone", val:"Friendly, warm, and professional" },
            { label:"Reply Language", val:"Match customer language (Hindi / English)" },
            { label:"Max Reply Length", val:"3–4 sentences" },
            { label:"Escalation Number", val:"+91 98765 43210" },
            { label:"Confidence Threshold", val:"0.7 (escalate if below)" },
          ].map((field,i) => (
            <div key={i} style={{ marginBottom:"1rem" }}>
              <label style={{ fontSize:".72rem", fontWeight:600, color:T.mu, display:"block", marginBottom:".4rem" }}>{field.label}</label>
              <input defaultValue={field.val} style={{ width:"100%", background:"rgba(255,255,255,.04)", border:`1px solid ${T.bd}`, borderRadius:7, padding:".65rem .875rem", fontSize:".85rem", color:T.w, outline:"none", fontFamily:"'DM Sans',sans-serif" }}/>
            </div>
          ))}
          <button style={{ ...S.btnPrimary, marginTop:".5rem" }}>Save Changes</button>
        </div>
      )}
    </div>
  );
}

// ─── ANALYTICS SCREEN ─────────────────────────────────────────────────────────
function AnalyticsScreen({ user }) {
  const accessibleTools = TOOLS.filter(t => hasAccess(user.pkg, t.id));
  return (
    <div style={{ padding:"1.75rem 2rem" }}>
      <div style={{ marginBottom:"1.75rem" }}>
        <h1 style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.4rem", marginBottom:".4rem" }}>Analytics</h1>
        <p style={{ fontSize:".875rem", color:T.mu, fontWeight:300 }}>Performance across all active agents — last 30 days</p>
      </div>
      <div style={S.statRow}>
        <StatCard icon="⚡" value="1,647"  label="Total runs"        color={T.vl} sub="+23% vs last month"/>
        <StatCard icon="⏱" value="312h"   label="Hours saved"       color={T.gr} sub="Est. ₹18.7L value"/>
        <StatCard icon="💰" value="₹2.4L" label="Revenue impact"     color={T.am}/>
        <StatCard icon="📈" value="96.8%" label="Avg success rate"   color={T.tl}/>
      </div>
      <div style={{ ...S.card, marginBottom:"1.25rem" }}>
        <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:"1rem", marginBottom:"1.25rem" }}>📊 Agent Runs — Last 30 Days</div>
        <div style={{ display:"flex", alignItems:"flex-end", gap:4, height:80 }}>
          {[40,65,45,80,60,90,55,70,85,45,95,75,60,88,70,92,65,78,84,50,76,88,62,94,70,85,90,78,96,100].map((v,i) => (
            <div key={i} style={{ flex:1, height:`${v}%`, background:`linear-gradient(180deg,${T.vl},${T.v})`, borderRadius:"2px 2px 0 0", opacity:.7+v/300 }}/>
          ))}
        </div>
        <div style={{ display:"flex", justifyContent:"space-between", fontSize:".65rem", color:T.mu, marginTop:".5rem" }}>
          <span>1 Jun</span><span>10 Jun</span><span>20 Jun</span><span>30 Jun</span>
        </div>
      </div>
      <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:"1rem", marginBottom:"1rem" }}>Tool Performance</div>
      <div style={{ ...S.card }}>
        {accessibleTools.filter(t=>t.runs>0).map((t,i,arr) => (
          <div key={t.id} style={{ display:"flex", alignItems:"center", gap:"1rem", padding:".75rem 0", borderBottom: i<arr.length-1 ? `1px solid ${T.bd2}` : "none" }}>
            <div style={{ fontSize:"1.1rem", width:32, textAlign:"center" }}>{t.icon}</div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:".85rem", fontWeight:500, marginBottom:".2rem" }}>{t.name}</div>
              <div style={{ height:4, background:T.bd, borderRadius:2, overflow:"hidden" }}>
                <div style={{ height:"100%", width:`${Math.min(t.runs/10, 100)}%`, background:t.color, borderRadius:2 }}/>
              </div>
            </div>
            <div style={{ textAlign:"right", minWidth:80 }}>
              <div style={{ fontSize:".82rem", fontWeight:600, color:t.color }}>{t.runs} runs</div>
              <div style={{ fontSize:".68rem", color:T.mu }}>{t.saved} saved</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── BILLING SCREEN ───────────────────────────────────────────────────────────
function BillingScreen({ user }) {
  const currentPkg = PACKAGES[user.pkg];
  return (
    <div style={{ padding:"1.75rem 2rem" }}>
      <div style={{ marginBottom:"1.75rem" }}>
        <h1 style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.4rem", marginBottom:".4rem" }}>Billing & Plans</h1>
        <p style={{ fontSize:".875rem", color:T.mu, fontWeight:300 }}>Manage your subscription and upgrade your package</p>
      </div>
      <div style={{ ...S.cardV, marginBottom:"1.5rem", display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:"1rem" }}>
        <div>
          <div style={{ fontSize:".68rem", fontWeight:700, letterSpacing:".1em", textTransform:"uppercase", color:T.mu, marginBottom:".4rem" }}>Current Plan</div>
          <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.35rem", marginBottom:".3rem" }}>{currentPkg.label}</div>
          <div style={{ fontFamily:"'Syne',sans-serif", fontSize:"1.6rem", fontWeight:800, color:currentPkg.color }}>{currentPkg.price}</div>
          <div style={{ fontSize:".75rem", color:T.mu, marginTop:".3rem" }}>{currentPkg.tools.length} tools · Active since June 2025</div>
        </div>
        <div style={{ textAlign:"right" }}>
          <div style={{ fontSize:".82rem", color:T.si, marginBottom:".5rem" }}>Next billing: July 15, 2025</div>
          <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:"1.2rem", color:T.w }}>{currentPkg.price}</div>
          <button style={{ ...S.btnGhost, marginTop:".75rem", fontSize:".75rem" }}>Download Invoice</button>
        </div>
      </div>

      <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:"1rem", marginBottom:"1rem" }}>Upgrade Your Plan</div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))", gap:"1rem" }}>
        {Object.entries(PACKAGES).map(([key,pkg]) => (
          <div key={key} style={{ background: key===user.pkg ? T.vd : T.card, border:`1px solid ${key===user.pkg ? T.vb : T.bd}`, borderRadius:14, padding:"1.25rem", position:"relative" }}>
            {key===user.pkg && <div style={{ position:"absolute", top:-1, left:"50%", transform:"translateX(-50%)", background:T.v, borderRadius:"0 0 8px 8px", padding:".18rem .75rem", fontSize:".6rem", fontWeight:700, letterSpacing:".08em", textTransform:"uppercase", color:"#fff", whiteSpace:"nowrap" }}>Current</div>}
            <div style={{ fontSize:".62rem", fontWeight:700, letterSpacing:".09em", textTransform:"uppercase", color:pkg.color, marginBottom:".5rem", marginTop:".5rem" }}>{pkg.label}</div>
            <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.4rem", color:T.w, marginBottom:".2rem" }}>{pkg.price}</div>
            <div style={{ fontSize:".72rem", color:T.mu, marginBottom:".875rem" }}>{pkg.tools.length} tools included</div>
            <button style={{ ...(key===user.pkg ? S.btnGhost : S.btnPrimary), width:"100%", fontSize:".78rem" }}>
              {key===user.pkg ? "Current plan" : "Upgrade →"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── TEAM SCREEN ──────────────────────────────────────────────────────────────
function TeamScreen({ user }) {
  const members = [
    { name:user.name,      email:user.email,          role:"Admin",   status:"online" },
    { name:"Kavya Reddy",  email:"kavya@company.com", role:"Manager", status:"online" },
    { name:"Rohan Das",    email:"rohan@company.com", role:"Agent",   status:"offline" },
  ];
  const roleColor = { Admin:T.vl, Manager:T.bl, Agent:T.gr };
  return (
    <div style={{ padding:"1.75rem 2rem" }}>
      <div style={{ marginBottom:"1.75rem", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div>
          <h1 style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.4rem", marginBottom:".4rem" }}>Team</h1>
          <p style={{ fontSize:".875rem", color:T.mu, fontWeight:300 }}>{user.company} workspace · {members.length} members</p>
        </div>
        <button style={S.btnPrimary}>+ Invite Member</button>
      </div>
      <div style={{ ...S.card, marginBottom:"1.25rem" }}>
        {members.map((m,i) => (
          <div key={i} style={{ display:"flex", alignItems:"center", gap:"1rem", padding:".875rem 0", borderBottom: i<members.length-1 ? `1px solid ${T.bd2}` : "none" }}>
            <div style={{ width:36, height:36, borderRadius:"50%", background:T.vd, border:`1px solid ${T.vb}`, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, color:T.vl, fontSize:".9rem", flexShrink:0 }}>
              {m.name[0]}
            </div>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:500, fontSize:".9rem" }}>{m.name}</div>
              <div style={{ fontSize:".72rem", color:T.mu }}>{m.email}</div>
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:.5, marginRight:".5rem" }}>
              <span style={{ width:6, height:6, borderRadius:"50%", background: m.status==="online" ? T.gr : T.mu }}/>
              <span style={{ fontSize:".72rem", color:T.mu }}>{m.status}</span>
            </div>
            <span style={{ ...S.badge, background:`${roleColor[m.role]}15`, color:roleColor[m.role], border:`1px solid ${roleColor[m.role]}40` }}>{m.role}</span>
          </div>
        ))}
      </div>
      <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:"1rem", marginBottom:"1rem" }}>Roles & Permissions</div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"1rem" }}>
        {[
          { role:"Admin", color:T.vl, perms:["All tools","Billing","Team management","API access","All analytics"] },
          { role:"Manager", color:T.bl, perms:["Run all tools","View analytics","Configure settings","Export results"] },
          { role:"Agent", color:T.gr, perms:["Use assigned tools","View own results","Download exports"] },
        ].map((r,i) => (
          <div key={i} style={S.card}>
            <div style={{ fontWeight:700, color:r.color, marginBottom:".75rem", fontSize:".9rem" }}>{r.role}</div>
            {r.perms.map((p,j) => (
              <div key={j} style={{ display:"flex", alignItems:"center", gap:".5rem", fontSize:".78rem", color:T.si, marginBottom:".4rem" }}>
                <span style={{ color:T.gr }}>✓</span>{p}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── SETTINGS SCREEN ──────────────────────────────────────────────────────────
function SettingsScreen({ user, onLogout }) {
  return (
    <div style={{ padding:"1.75rem 2rem", maxWidth:620 }}>
      <div style={{ marginBottom:"1.75rem" }}>
        <h1 style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.4rem", marginBottom:".4rem" }}>Settings</h1>
      </div>
      <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:".9rem", color:T.mu, marginBottom:".75rem", letterSpacing:".04em", textTransform:"uppercase", fontSize:".68rem" }}>Profile</div>
      <div style={{ ...S.card, marginBottom:"1.25rem" }}>
        {[["Full Name",user.name],["Email",user.email],["Company",user.company],["Role",user.role]].map(([l,v],i) => (
          <div key={i} style={{ marginBottom: i<3 ? "1rem" : 0 }}>
            <label style={{ fontSize:".72rem", fontWeight:600, color:T.mu, display:"block", marginBottom:".4rem" }}>{l}</label>
            <input defaultValue={v} style={{ width:"100%", background:"rgba(255,255,255,.04)", border:`1px solid ${T.bd}`, borderRadius:7, padding:".65rem .875rem", fontSize:".85rem", color:T.w, outline:"none", fontFamily:"'DM Sans',sans-serif" }}/>
          </div>
        ))}
        <button style={{ ...S.btnPrimary, marginTop:"1rem" }}>Save Profile</button>
      </div>

      <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:".68rem", color:T.mu, marginBottom:".75rem", letterSpacing:".04em", textTransform:"uppercase" }}>Notifications</div>
      <div style={{ ...S.card, marginBottom:"1.25rem" }}>
        {[["Agent run completed","Email + WhatsApp",true],["Escalation alert","WhatsApp only",true],["Weekly summary","Email only",true],["Usage limit warning","Email + In-app",false]].map(([l,ch,on],i) => (
          <div key={i} style={{ display:"flex", alignItems:"center", padding:".625rem 0", borderBottom: i<3 ? `1px solid ${T.bd2}` : "none" }}>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:".85rem", fontWeight:500 }}>{l}</div>
              <div style={{ fontSize:".72rem", color:T.mu }}>{ch}</div>
            </div>
            <div style={{ width:36, height:20, borderRadius:10, background:on ? T.gr : T.bd, cursor:"pointer", position:"relative", flexShrink:0 }}>
              <div style={{ width:16, height:16, borderRadius:"50%", background:"#fff", position:"absolute", top:2, left: on ? 18 : 2 }}/>
            </div>
          </div>
        ))}
      </div>

      <button onClick={onLogout} style={{ ...S.btnGhost, color:T.co, borderColor:"rgba(248,113,113,.25)", width:"100%" }}>
        Sign Out
      </button>
    </div>
  );
}

// ─── TOPBAR ───────────────────────────────────────────────────────────────────
function TopBar({ screen, user, selectedTool }) {
  const titles = { dashboard:"Dashboard", tools:"All Tools", analytics:"Analytics", agents:"Live Agents", team:"Team", billing:"Billing", settings:"Settings", tool: selectedTool?.name || "Tool" };
  return (
    <div style={S.top}>
      <div style={S.topTitle}>{titles[screen] || "Dashboard"}</div>
      <div style={{ display:"flex", alignItems:"center", gap:".875rem" }}>
        <div style={{ position:"relative" }}>
          <button style={{ ...S.btnGhost, fontSize:".78rem", position:"relative" }}>🔔 <span style={{ position:"absolute", top:-4, right:-4, width:8, height:8, borderRadius:"50%", background:T.co }}></span></button>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:".5rem" }}>
          <div style={{ width:28, height:28, borderRadius:"50%", background:T.vd, border:`1px solid ${T.vb}`, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, color:T.vl, fontSize:".78rem" }}>{user.name[0]}</div>
          <span style={{ fontSize:".82rem", color:T.si }}>{user.name}</span>
        </div>
      </div>
    </div>
  );
}

// ─── ROOT APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [screen, setScreen] = useState("dashboard");
  const [selectedTool, setSelectedTool] = useState(null);

  if (!user) return <LoginScreen onLogin={(u) => { setUser(u); setScreen("dashboard"); }}/>;

  const mainContent = () => {
    if (screen==="tool" && selectedTool) return <ToolDashboard tool={selectedTool} user={user} onBack={()=>{ setScreen("tools"); setSelectedTool(null); }}/>;
    if (screen==="tools")     return <ToolsScreen user={user} setScreen={setScreen} setSelectedTool={setSelectedTool}/>;
    if (screen==="analytics") return <AnalyticsScreen user={user}/>;
    if (screen==="billing")   return <BillingScreen user={user}/>;
    if (screen==="team")      return <TeamScreen user={user}/>;
    if (screen==="settings")  return <SettingsScreen user={user} onLogout={()=>setUser(null)}/>;
    return <DashboardScreen user={user} setScreen={setScreen} setSelectedTool={setSelectedTool}/>;
  };

  return (
    <div style={S.app}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }
        ::-webkit-scrollbar { width:4px; height:4px; }
        ::-webkit-scrollbar-track { background:transparent; }
        ::-webkit-scrollbar-thumb { background:rgba(108,62,244,.3); border-radius:2px; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
        input::placeholder { color:#6B7299; }
        textarea::placeholder { color:#6B7299; }
      `}</style>
      <div style={S.layout}>
        <Sidebar user={user} screen={screen} setScreen={setScreen} setSelectedTool={setSelectedTool}/>
        <div style={{ display:"flex", flexDirection:"column", overflow:"auto" }}>
          <TopBar screen={screen} user={user} selectedTool={selectedTool}/>
          <div style={{ flex:1, overflowY:"auto" }}>{mainContent()}</div>
        </div>
      </div>
    </div>
  );
}