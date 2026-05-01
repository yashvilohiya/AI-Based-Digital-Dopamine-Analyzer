hhimport { useState, useEffect } from "react";
import {
  PieChart, Pie, Cell,
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer
} from "recharts";

// ─── THEME ────────────────────────────────────────────────────────────────────
const T = {
  bg: "#0a0a14",
  surface: "#12121f",
  card: "#1a1a2e",
  border: "#2a2a45",
  purple: "#a78bfa",
  purpleDeep: "#7c3aed",
  purpleMid: "#8b5cf6",
  pink: "#f472b6",
  blue: "#60a5fa",
  cyan: "#22d3ee",
  green: "#34d399",
  amber: "#fbbf24",
  red: "#f87171",
  textPrimary: "#f1f0ff",
  textSecondary: "#a8a8c8",
  textMuted: "#5a5a7a",
};

// ─── GLOBAL STYLES ────────────────────────────────────────────────────────────
const globalCSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    background: ${T.bg};
    color: ${T.textPrimary};
    font-family: 'DM Sans', sans-serif;
    overflow-x: hidden;
    min-height: 100vh;
  }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: ${T.bg}; }
  ::-webkit-scrollbar-thumb { background: ${T.border}; border-radius: 2px; }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeIn {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0.4; }
  }
  @keyframes rotate {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }
  @keyframes float {
    0%, 100% { transform: translateY(0px); }
    50%       { transform: translateY(-10px); }
  }
  @keyframes glow {
    0%, 100% { box-shadow: 0 0 20px rgba(139,92,246,0.35); }
    50%       { box-shadow: 0 0 45px rgba(139,92,246,0.65); }
  }

  .btn-primary {
    background: linear-gradient(135deg, ${T.purpleDeep}, ${T.purpleMid}, ${T.pink});
    border: none;
    color: #fff;
    cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    font-weight: 500;
    transition: transform 0.25s ease, box-shadow 0.25s ease;
    position: relative;
    overflow: hidden;
  }
  .btn-primary:hover {
    transform: translateY(-2px);
    box-shadow: 0 12px 36px rgba(139,92,246,0.5);
  }
  .btn-primary:active { transform: translateY(0); }
  .btn-primary:disabled { opacity: 0.35; cursor: not-allowed; transform: none; }

  .btn-ghost {
    background: transparent;
    border: 1px solid ${T.border};
    color: ${T.textSecondary};
    cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    transition: border-color 0.2s, color 0.2s;
  }
  .btn-ghost:hover  { border-color: ${T.purple}; color: ${T.purple}; }
  .btn-ghost:disabled { opacity: 0.3; cursor: not-allowed; }

  input[type=range] {
    -webkit-appearance: none;
    width: 100%;
    height: 6px;
    background: ${T.border};
    border-radius: 3px;
    outline: none;
    cursor: pointer;
  }
  input[type=range]::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 22px; height: 22px;
    border-radius: 50%;
    background: linear-gradient(135deg, ${T.purpleMid}, ${T.pink});
    cursor: pointer;
    box-shadow: 0 0 10px rgba(139,92,246,0.5);
    transition: transform 0.2s;
  }
  input[type=range]::-webkit-slider-thumb:hover { transform: scale(1.2); }

  .card {
    background: ${T.card};
    border: 1px solid ${T.border};
    border-radius: 16px;
    transition: border-color 0.3s;
  }
  .card:hover { border-color: rgba(167,139,250,0.3); }

  .chip {
    padding: 9px 18px;
    border-radius: 100px;
    border: 1px solid ${T.border};
    background: ${T.surface};
    color: ${T.textSecondary};
    cursor: pointer;
    font-size: 14px;
    font-family: 'DM Sans', sans-serif;
    transition: all 0.2s;
    user-select: none;
    display: inline-flex;
    align-items: center;
    gap: 7px;
  }
  .chip.selected {
    border-color: ${T.purple};
    background: rgba(167,139,250,0.12);
    color: ${T.purple};
  }
  .chip:hover:not(.selected) {
    border-color: rgba(167,139,250,0.4);
    color: ${T.textPrimary};
  }
`;

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function Orb({ size = 300, x, y, color, opacity = 0.15 }) {
  return (
    <div style={{
      position: "absolute", left: x, top: y, width: size, height: size,
      borderRadius: "50%", background: color,
      filter: "blur(80px)", opacity, pointerEvents: "none", zIndex: 0,
    }} />
  );
}

function AnimatedCounter({ target, duration = 1800 }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const tick = () => {
      const p = Math.min((Date.now() - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(ease * target));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [target, duration]);
  return <span>{val}</span>;
}

// ─── SCORING LOGIC ────────────────────────────────────────────────────────────
function computeScore(a) {
  const scrollDepth   = [20, 55, 90][a.scrollFreq] ?? 20;
  const ctr           = a.apps.includes("social") ? 8.5 : a.apps.includes("shopping") ? 5.2 : 2.1;
  const pagesPerSess  = [1.2, 3.5, 8.2][a.shortForm] ?? 1.2;
  const ctScore       = [0, 1, 2][a.shortForm] ?? 0;

  let score = 0;
  score += Math.min(a.screenTime / 10, 1) * 25;
  score += (scrollDepth / 100) * 20;
  score += Math.min(a.sessionDuration / 120, 1) * 15;
  score += Math.min(ctr / 10, 1) * 10;
  score += (pagesPerSess / 8.2) * 10;
  score += (ctScore / 2) * 10;
  score += [0, 5, 10][a.purpose] ?? 0;

  const finalScore = Math.min(Math.round(score), 100);
  const category   = finalScore <= 30 ? "Healthy" : finalScore <= 70 ? "Moderate" : "High";
  return {
    score: finalScore, category,
    analytics: {
      session_duration: a.sessionDuration,
      scroll_depth: scrollDepth,
      ctr: parseFloat(ctr.toFixed(1)),
      pages_per_session: parseFloat(pagesPerSess.toFixed(1)),
    },
  };
}

function getInsights(a, score) {
  const list = [];
  if (a.scrollFreq === 2)
    list.push({ icon: "↓", text: "You show high passive scrolling — a key dopamine loop trigger.", color: T.red });
  if (a.shortForm === 2)
    list.push({ icon: "⚡", text: "Heavy short-form content drives rapid dopamine spikes.", color: T.amber });
  if (a.screenTime >= 7)
    list.push({ icon: "⏱", text: "Daily screen time exceeds healthy thresholds significantly.", color: T.red });
  if (a.apps.includes("social") && a.apps.includes("gaming"))
    list.push({ icon: "↺", text: "Social + gaming creates compounding reward loops.", color: T.pink });
  if (a.purpose === 2)
    list.push({ icon: "◎", text: "Entertainment-first usage deepens dopamine dependency.", color: T.amber });
  if (score <= 30)
    list.push({ icon: "✓", text: "Your digital habits are broadly healthy — keep it up.", color: T.green });
  if (a.apps.includes("education"))
    list.push({ icon: "◈", text: "Education app usage is a positive signal of intent.", color: T.green });
  if (list.length === 0)
    list.push({ icon: "◉", text: "Your habits show moderate digital engagement patterns.", color: T.blue });
  return list;
}

function getRecommendations(a, score) {
  const r = [];
  if (a.screenTime >= 5) r.push("Set a daily screen time goal — aim for under 4 hours.");
  if (a.shortForm >= 1)  r.push("Replace 30 min of Reels/Shorts with a podcast or article.");
  r.push("Take a 5-minute break every 30 minutes of screen use.");
  if (a.scrollFreq >= 1) r.push("Enable grayscale mode in evenings to reduce visual rewards.");
  if (a.apps.includes("social")) r.push("Move social apps off your home screen.");
  if (score >= 70) r.push("Try a 48-hour digital detox this weekend.");
  r.push("Use app timers to cap individual app usage.");
  return r.slice(0, 5);
}

// ─── QUESTIONS ────────────────────────────────────────────────────────────────
const QUESTIONS = [
  {
    id: "screenTime", type: "slider",
    title: "How many hours do you spend on screens daily?",
    subtitle: "Phone, laptop, TV — everything counts.",
    min: 0, max: 12, step: 0.5,
    format: v => `${v}h`,
    marks: ["0h", "3h", "6h", "9h", "12h"],
    defaultVal: 4,
  },
  {
    id: "apps", type: "multi",
    title: "Which apps do you use most?",
    subtitle: "Select all that apply.",
    options: [
      { value: "social",    label: "Social Media", icon: "◈" },
      { value: "gaming",    label: "Gaming",        icon: "◉" },
      { value: "shopping",  label: "Shopping",      icon: "◆" },
      { value: "education", label: "Education",     icon: "◎" },
      { value: "streaming", label: "Streaming",     icon: "▶" },
      { value: "news",      label: "News",          icon: "◌" },
    ],
  },
  {
    id: "scrollFreq", type: "single",
    title: "How often do you scroll without noticing time pass?",
    subtitle: "Be honest — this only helps your results.",
    options: [
      { value: 0, label: "Never",     desc: "I'm always aware of time" },
      { value: 1, label: "Sometimes", desc: "Occasionally lose track" },
      { value: 2, label: "Often",     desc: "Happens regularly" },
    ],
  },
  {
    id: "shortForm", type: "single",
    title: "How much short-form content do you consume?",
    subtitle: "Reels, TikTok, YouTube Shorts, etc.",
    options: [
      { value: 0, label: "Low",    desc: "Rarely watch Reels or Shorts" },
      { value: 1, label: "Medium", desc: "A few times per day" },
      { value: 2, label: "High",   desc: "It's most of my feed" },
    ],
  },
  {
    id: "sessionDuration", type: "slider",
    title: "What's your average session length?",
    subtitle: "How long per phone pickup or browser visit.",
    min: 1, max: 120, step: 1,
    format: v => v < 60 ? `${v}m` : `${(v / 60).toFixed(1)}h`,
    marks: ["1m", "30m", "1h", "1.5h", "2h"],
    defaultVal: 30,
  },
  {
    id: "purpose", type: "single",
    title: "What drives your screen usage primarily?",
    subtitle: "Pick the most honest answer.",
    options: [
      { value: 0, label: "Productive",     desc: "Work, learning, creating" },
      { value: 1, label: "Mixed",          desc: "Both work and leisure" },
      { value: 2, label: "Entertainment",  desc: "Mostly fun and scrolling" },
    ],
  },
];

const DEMO = {
  screenTime: 7.5, apps: ["social", "gaming", "streaming"],
  scrollFreq: 2, shortForm: 2, sessionDuration: 45, purpose: 2,
};

const BLANK = {
  screenTime: 4, apps: [], scrollFreq: undefined,
  shortForm: undefined, sessionDuration: 30, purpose: undefined,
};

// ─── LANDING ──────────────────────────────────────────────────────────────────
function LandingPage({ onStart, onDemo }) {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden", padding: "2rem" }}>
      <Orb size={500} x="-10%" y="-10%" color={T.purpleDeep} opacity={0.22} />
      <Orb size={400} x="55%"  y="50%"  color={T.pink}       opacity={0.12} />
      <Orb size={300} x="20%"  y="70%"  color={T.blue}       opacity={0.10} />

      {/* grid */}
      <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(rgba(167,139,250,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(167,139,250,0.04) 1px, transparent 1px)`, backgroundSize: "60px 60px", pointerEvents: "none" }} />

      <div style={{ position: "relative", zIndex: 1, textAlign: "center", maxWidth: 680, animation: "fadeUp 0.8s ease both" }}>

        {/* badge */}
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 18px", borderRadius: 100, border: `1px solid rgba(167,139,250,0.3)`, background: "rgba(167,139,250,0.08)", marginBottom: 32, fontSize: 12, color: T.purple, letterSpacing: "0.08em", textTransform: "uppercase" }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: T.green, animation: "pulse 2s infinite" }} />
          AI-Powered Analysis
        </div>

        {/* title */}
        <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: "clamp(2.2rem, 6vw, 4rem)", fontWeight: 800, lineHeight: 1.1, marginBottom: 24, letterSpacing: "-0.02em" }}>
          <span style={{ display: "block", color: T.textPrimary }}>Digital Dopamine</span>
          <span style={{ display: "block", background: `linear-gradient(135deg, ${T.purple}, ${T.pink}, ${T.cyan})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Analyzer
          </span>
        </h1>

        <p style={{ fontSize: 17, color: T.textSecondary, lineHeight: 1.75, maxWidth: 460, margin: "0 auto 48px", fontWeight: 300 }}>
          Understand how your screen habits affect your brain's reward system. Get your personalized dopamine score in 60 seconds.
        </p>

        <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
          <button className="btn-primary" onClick={onStart}
            style={{ padding: "15px 40px", borderRadius: 100, fontSize: 16, animation: "glow 3s infinite" }}>
            Start Analysis →
          </button>
          <button className="btn-ghost" onClick={onDemo}
            style={{ padding: "15px 32px", borderRadius: 100, fontSize: 15 }}>
            Try Demo
          </button>
        </div>

        <div style={{ display: "flex", gap: 48, justifyContent: "center", marginTop: 64, flexWrap: "wrap" }}>
          {[["6", "Questions"], ["60s", "To complete"], ["AI", "Scoring"]].map(([v, l]) => (
            <div key={l} style={{ textAlign: "center" }}>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 26, fontWeight: 700, color: T.purple }}>{v}</div>
              <div style={{ fontSize: 12, color: T.textMuted, marginTop: 4 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ position: "absolute", bottom: 48, right: "8%", animation: "float 4s ease-in-out infinite" }}>
        <div style={{ width: 70, height: 70, borderRadius: "50%", border: `1px solid rgba(167,139,250,0.2)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 36, height: 36, borderRadius: "50%", background: `linear-gradient(135deg, ${T.purpleDeep}, ${T.pink})`, opacity: 0.6 }} />
        </div>
      </div>
    </div>
  );
}

// ─── QUESTIONNAIRE ────────────────────────────────────────────────────────────
function QuestionnairePage({ answers, setAnswers, onComplete }) {
  const [step, setStep]       = useState(0);
  const [animKey, setAnimKey] = useState(0);
  const q = QUESTIONS[step];

  const goNext = () => {
    if (step === QUESTIONS.length - 1) { onComplete(); return; }
    setAnimKey(k => k + 1);
    setStep(s => s + 1);
  };
  const goPrev = () => {
    if (step === 0) return;
    setAnimKey(k => k + 1);
    setStep(s => s - 1);
  };

  const canProceed = () => {
    if (q.type === "slider") return true;
    if (q.type === "multi")  return (answers.apps || []).length > 0;
    return answers[q.id] !== undefined;
  };

  const toggleApp = val => {
    const cur = answers.apps || [];
    setAnswers(a => ({ ...a, apps: cur.includes(val) ? cur.filter(x => x !== val) : [...cur, val] }));
  };

  const sliderVal = answers[q.id] ?? q.defaultVal ?? 0;

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", padding: "2rem 1.5rem", position: "relative", overflow: "hidden" }}>
      <Orb size={400} x="-15%" y="15%"  color={T.purpleDeep} opacity={0.15} />
      <Orb size={300} x="65%"  y="55%"  color={T.pink}       opacity={0.10} />

      {/* progress */}
      <div style={{ width: "100%", maxWidth: 580, marginBottom: 40, marginTop: 12, position: "relative", zIndex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 13, color: T.textMuted }}>
          <span style={{ color: T.purple, fontWeight: 500 }}>Question {step + 1} of {QUESTIONS.length}</span>
          <span>{Math.round(((step + 1) / QUESTIONS.length) * 100)}%</span>
        </div>
        <div style={{ height: 4, background: T.border, borderRadius: 2, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${((step + 1) / QUESTIONS.length) * 100}%`, background: `linear-gradient(90deg, ${T.purpleDeep}, ${T.pink})`, borderRadius: 2, transition: "width 0.5s cubic-bezier(0.4,0,0.2,1)" }} />
        </div>
        <div style={{ display: "flex", gap: 6, marginTop: 10, justifyContent: "center" }}>
          {QUESTIONS.map((_, i) => (
            <div key={i} style={{ width: i === step ? 22 : 7, height: 7, borderRadius: 4, background: i <= step ? T.purple : T.border, transition: "all 0.3s" }} />
          ))}
        </div>
      </div>

      {/* card */}
      <div className="card" key={animKey}
        style={{ width: "100%", maxWidth: 580, padding: "2.5rem", position: "relative", zIndex: 1, animation: "fadeUp 0.35s ease both" }}>

        {/* Q number badge */}
        <div style={{ width: 38, height: 38, borderRadius: 10, background: `linear-gradient(135deg, ${T.purpleDeep}, ${T.pink})`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16, fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 15, color: "#fff" }}>
          {step + 1}
        </div>

        <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 20, fontWeight: 700, marginBottom: 8, color: T.textPrimary, lineHeight: 1.3 }}>
          {q.title}
        </h2>
        <p style={{ fontSize: 14, color: T.textMuted, marginBottom: 28 }}>{q.subtitle}</p>

        {/* SLIDER */}
        {q.type === "slider" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 14 }}>
              <span style={{ fontSize: 13, color: T.textMuted }}>Selected</span>
              <span style={{ fontFamily: "'Syne', sans-serif", fontSize: 36, fontWeight: 800, color: T.purple }}>
                {q.format(sliderVal)}
              </span>
            </div>
            <input type="range" min={q.min} max={q.max} step={q.step} value={sliderVal}
              onChange={e => setAnswers(a => ({ ...a, [q.id]: parseFloat(e.target.value) }))} />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
              {q.marks.map(m => <span key={m} style={{ fontSize: 11, color: T.textMuted }}>{m}</span>)}
            </div>
          </div>
        )}

        {/* MULTI */}
        {q.type === "multi" && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {q.options.map(opt => (
              <span key={opt.value}
                className={`chip${(answers.apps || []).includes(opt.value) ? " selected" : ""}`}
                onClick={() => toggleApp(opt.value)}>
                <span style={{ fontSize: 14 }}>{opt.icon}</span>
                {opt.label}
              </span>
            ))}
          </div>
        )}

        {/* SINGLE */}
        {q.type === "single" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {q.options.map(opt => {
              const sel = answers[q.id] === opt.value;
              return (
                <div key={opt.value}
                  onClick={() => setAnswers(a => ({ ...a, [q.id]: opt.value }))}
                  style={{ padding: "15px 18px", borderRadius: 12, border: `1px solid ${sel ? T.purple : T.border}`, background: sel ? "rgba(167,139,250,0.1)" : T.surface, cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", transition: "all 0.2s" }}>
                  <div>
                    <div style={{ fontWeight: 500, color: sel ? T.purple : T.textPrimary, fontSize: 15 }}>{opt.label}</div>
                    <div style={{ fontSize: 13, color: T.textMuted, marginTop: 2 }}>{opt.desc}</div>
                  </div>
                  <div style={{ width: 18, height: 18, borderRadius: "50%", border: `2px solid ${sel ? T.purple : T.border}`, background: sel ? T.purple : "transparent", transition: "all 0.2s", flexShrink: 0 }} />
                </div>
              );
            })}
          </div>
        )}

        {/* nav buttons */}
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 36 }}>
          <button className="btn-ghost" onClick={goPrev} disabled={step === 0}
            style={{ padding: "11px 24px", borderRadius: 100, fontSize: 14 }}>
            ← Back
          </button>
          <button className="btn-primary" onClick={goNext} disabled={!canProceed()}
            style={{ padding: "11px 30px", borderRadius: 100, fontSize: 14 }}>
            {step === QUESTIONS.length - 1 ? "Analyze →" : "Next →"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── LOADING ──────────────────────────────────────────────────────────────────
function LoadingPage() {
  const msgs = ["Mapping your digital footprint…", "Analyzing scroll behavior…", "Computing dopamine score…", "Generating insights…"];
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const iv = setInterval(() => setIdx(i => (i + 1) % msgs.length), 950);
    return () => clearInterval(iv);
  }, []);
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 28, position: "relative", overflow: "hidden" }}>
      <Orb size={500} x="10%" y="10%" color={T.purpleDeep} opacity={0.18} />
      <div style={{ position: "relative", width: 110, height: 110 }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `2px solid ${T.border}` }} />
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `2px solid transparent`, borderTopColor: T.purple, animation: "rotate 1s linear infinite" }} />
        <div style={{ position: "absolute", inset: 18, borderRadius: "50%", background: `linear-gradient(135deg, ${T.purpleDeep}, ${T.pink})`, opacity: 0.75, animation: "pulse 1.8s infinite" }} />
      </div>
      <p key={idx} style={{ color: T.textSecondary, fontSize: 15, animation: "fadeIn 0.3s ease" }}>{msgs[idx]}</p>
    </div>
  );
}

// ─── SCORE RING ───────────────────────────────────────────────────────────────
function ScoreRing({ score, category }) {
  const color  = score <= 30 ? T.green : score <= 70 ? T.amber : T.red;
  const r      = 78;
  const circ   = 2 * Math.PI * r;
  const [dash, setDash] = useState(circ);
  useEffect(() => { setTimeout(() => setDash(circ - (score / 100) * circ), 300); }, [score, circ]);

  return (
    <div style={{ position: "relative", width: 210, height: 210, margin: "0 auto" }}>
      <svg width="210" height="210" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="105" cy="105" r={r} fill="none" stroke={T.border} strokeWidth="11" />
        <circle cx="105" cy="105" r={r} fill="none" stroke={color} strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={dash}
          style={{ transition: "stroke-dashoffset 1.8s cubic-bezier(0.4,0,0.2,1)", filter: `drop-shadow(0 0 10px ${color})` }}
        />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 50, fontWeight: 800, color, lineHeight: 1 }}>
          <AnimatedCounter target={score} />
        </div>
        <div style={{ fontSize: 12, color: T.textMuted, marginTop: 2 }}>/ 100</div>
        <div style={{ marginTop: 8, padding: "3px 14px", borderRadius: 100, background: `${color}22`, color, fontSize: 12, fontWeight: 500 }}>
          {category}
        </div>
      </div>
    </div>
  );
}

// ─── RESULTS ──────────────────────────────────────────────────────────────────
function ResultsPage({ answers, onReset }) {
  const result   = computeScore(answers);
  const insights = getInsights(answers, result.score);
  const recs     = getRecommendations(answers, result.score);
  const { analytics } = result;
  const scoreColor = result.score <= 30 ? T.green : result.score <= 70 ? T.amber : T.red;

  const pieData = [
    { name: "Social",        value: answers.apps.includes("social")    ? 35 : 5,  color: T.pink   },
    { name: "Entertainment", value: answers.purpose === 2              ? 30 : 15, color: T.purple },
    { name: "Productive",    value: answers.purpose === 0              ? 35 : 15, color: T.green  },
    { name: "Gaming",        value: answers.apps.includes("gaming")    ? 25 : 5,  color: T.blue   },
    { name: "Shopping",      value: answers.apps.includes("shopping")  ? 10 : 3,  color: T.amber  },
  ].filter(d => d.value > 3);

  const barData = [
    { name: "Scroll",  value: analytics.scroll_depth },
    { name: "CTR",     value: analytics.ctr * 10 },
    { name: "Session", value: Math.round((analytics.session_duration / 120) * 100) },
    { name: "Pages",   value: Math.round((analytics.pages_per_session / 8.2) * 100) },
  ];

  const metricCards = [
    { label: "Avg Session",    value: analytics.session_duration < 60 ? `${analytics.session_duration}m` : `${(analytics.session_duration / 60).toFixed(1)}h`, color: T.blue   },
    { label: "Scroll Depth",   value: `${analytics.scroll_depth}%`,                   color: T.purple },
    { label: "Est. CTR",       value: `${analytics.ctr}%`,                            color: T.pink   },
    { label: "Pages/Session",  value: analytics.pages_per_session,                    color: T.green  },
  ];

  return (
    <div style={{ maxWidth: 820, margin: "0 auto", padding: "2rem 1.5rem 5rem", position: "relative" }}>
      <Orb size={500} x="-20%" y="-10%" color={T.purpleDeep}  opacity={0.14} />
      <Orb size={350} x="60%"  y="40%"  color={scoreColor}    opacity={0.07} />

      {/* header */}
      <div style={{ textAlign: "center", marginBottom: 44, animation: "fadeUp 0.5s ease both" }}>
        <div style={{ fontSize: 12, color: T.purple, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10 }}>Analysis Complete</div>
        <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: "clamp(1.7rem, 4vw, 2.6rem)", fontWeight: 800 }}>Your Dopamine Profile</h1>
      </div>

      {/* score hero */}
      <div className="card" style={{ padding: "2.5rem", marginBottom: 20, textAlign: "center", animation: "fadeUp 0.6s ease both" }}>
        <ScoreRing score={result.score} category={result.category} />
        <p style={{ marginTop: 22, color: T.textSecondary, fontSize: 15, maxWidth: 420, margin: "22px auto 0", lineHeight: 1.7 }}>
          {result.score <= 30 && "Your digital habits are largely healthy. Your brain's reward system is not over-activated."}
          {result.score > 30 && result.score <= 70 && "You're in the moderate zone. Some patterns are worth monitoring before they escalate."}
          {result.score > 70 && "Your digital usage shows strong dopamine dependency signals. Structured breaks are recommended."}
        </p>
      </div>

      {/* metric cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12, marginBottom: 20, animation: "fadeUp 0.7s ease both" }}>
        {metricCards.map(m => (
          <div key={m.label} className="card" style={{ padding: "1.2rem", textAlign: "center" }}>
            <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 24, fontWeight: 700, color: m.color }}>{m.value}</div>
            <div style={{ fontSize: 12, color: T.textMuted, marginTop: 5 }}>{m.label}</div>
          </div>
        ))}
      </div>

      {/* charts */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16, marginBottom: 20, animation: "fadeUp 0.8s ease both" }}>
        <div className="card" style={{ padding: "1.5rem" }}>
          <div style={{ fontSize: 12, color: T.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>Time Distribution</div>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={42} outerRadius={66} paddingAngle={3} dataKey="value">
                {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip formatter={v => `${v}%`} contentStyle={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, color: T.textPrimary, fontSize: 13 }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
            {pieData.map(d => (
              <span key={d.name} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: T.textMuted }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: d.color, display: "inline-block" }} />
                {d.name}
              </span>
            ))}
          </div>
        </div>

        <div className="card" style={{ padding: "1.5rem" }}>
          <div style={{ fontSize: 12, color: T.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>Engagement Metrics (%)</div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={barData} barSize={22}>
              <XAxis dataKey="name" tick={{ fill: T.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: T.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip formatter={v => `${v}%`} contentStyle={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, color: T.textPrimary, fontSize: 13 }} />
              <Bar dataKey="value" fill={T.purpleMid} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* insights */}
      <div className="card" style={{ padding: "1.5rem", marginBottom: 16, animation: "fadeUp 0.9s ease both" }}>
        <div style={{ fontSize: 12, color: T.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>AI Insights</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
          {insights.map((ins, i) => (
            <div key={i} style={{ display: "flex", gap: 11, padding: "11px 14px", borderRadius: 10, background: `${ins.color}0e`, border: `1px solid ${ins.color}28` }}>
              <span style={{ color: ins.color, fontSize: 15, flexShrink: 0 }}>{ins.icon}</span>
              <span style={{ fontSize: 14, color: T.textSecondary, lineHeight: 1.55 }}>{ins.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* recommendations */}
      <div className="card" style={{ padding: "1.5rem", marginBottom: 36, animation: "fadeUp 1s ease both" }}>
        <div style={{ fontSize: 12, color: T.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>Recommendations</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
          {recs.map((rec, i) => (
            <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "10px 14px", borderRadius: 10, background: T.surface }}>
              <div style={{ width: 20, height: 20, borderRadius: "50%", background: `linear-gradient(135deg, ${T.purpleDeep}, ${T.pink})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: "#fff", fontWeight: 700, flexShrink: 0, marginTop: 1 }}>
                {i + 1}
              </div>
              <span style={{ fontSize: 14, color: T.textSecondary, lineHeight: 1.55 }}>{rec}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ textAlign: "center" }}>
        <button className="btn-primary" onClick={onReset}
          style={{ padding: "14px 40px", borderRadius: 100, fontSize: 15 }}>
          Retake Analysis
        </button>
      </div>
    </div>
  );
}

// ─── ROOT APP ─────────────────────────────────────────────────────────────────
export default function DigitalDopamineAnalyzer() {
  const [page, setPage]       = useState("landing");
  const [answers, setAnswers] = useState({ ...BLANK });

  const handleStart    = () => setPage("quiz");
  const handleDemo     = () => { setAnswers({ ...DEMO }); setPage("loading"); setTimeout(() => setPage("results"), 3200); };
  const handleComplete = () => { setPage("loading"); setTimeout(() => setPage("results"), 3200); };
  const handleReset    = () => { setAnswers({ ...BLANK }); setPage("landing"); };

  return (
    <>
      <style>{globalCSS}</style>
      {page === "landing" && <LandingPage  onStart={handleStart} onDemo={handleDemo} />}
      {page === "quiz"    && <QuestionnairePage answers={answers} setAnswers={setAnswers} onComplete={handleComplete} />}
      {page === "loading" && <LoadingPage />}
      {page === "results" && <ResultsPage answers={answers} onReset={handleReset} />}
    </>
  );
}
