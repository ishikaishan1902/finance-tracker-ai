import { useState, useEffect, useRef, useCallback } from "react";

// ============================================================
// MOCK DATA & CONSTANTS
// ============================================================
const CATEGORIES = ["Food", "Transport", "Shopping", "Health", "Entertainment", "Utilities", "Salary", "Investment", "Other"];
const CATEGORY_COLORS = {
  Food: "#f97316", Transport: "#3b82f6", Shopping: "#a855f7",
  Health: "#22c55e", Entertainment: "#ec4899", Utilities: "#eab308",
  Salary: "#10b981", Investment: "#6366f1", Other: "#94a3b8"
};

const MOCK_TRANSACTIONS = [
  { id: 1, amount: 4500, category: "Salary", date: "2026-06-01", notes: "Monthly salary", type: "income", merchant: "Employer Inc" },
  { id: 2, amount: 120.50, category: "Food", date: "2026-06-02", notes: "Grocery run", type: "expense", merchant: "Whole Foods" },
  { id: 3, amount: 45.00, category: "Transport", date: "2026-06-02", notes: "Uber rides", type: "expense", merchant: "Uber" },
  { id: 4, amount: 299.99, category: "Shopping", date: "2026-06-03", notes: "New headphones", type: "expense", merchant: "Amazon" },
  { id: 5, amount: 80.00, category: "Health", date: "2026-05-28", notes: "Gym membership", type: "expense", merchant: "FitLife" },
  { id: 6, amount: 15.99, category: "Entertainment", date: "2026-05-27", notes: "Netflix", type: "expense", merchant: "Netflix" },
  { id: 7, amount: 200.00, category: "Utilities", date: "2026-05-25", notes: "Electricity bill", type: "expense", merchant: "City Power" },
  { id: 8, amount: 55.00, category: "Food", date: "2026-05-24", notes: "Restaurant dinner", type: "expense", merchant: "Olive Garden" },
  { id: 9, amount: 1000.00, category: "Investment", date: "2026-05-20", notes: "ETF purchase", type: "expense", merchant: "Fidelity" },
  { id: 10, amount: 4500, category: "Salary", date: "2026-05-01", notes: "Monthly salary", type: "income", merchant: "Employer Inc" },
  { id: 11, amount: 89.00, category: "Food", date: "2026-04-29", notes: "Meal prep", type: "expense", merchant: "Trader Joe's" },
  { id: 12, amount: 350.00, category: "Shopping", date: "2026-04-20", notes: "Clothing", type: "expense", merchant: "H&M" },
];

const MONTHLY_DATA = [
  { month: "Jan", income: 4500, expense: 2800 }, { month: "Feb", income: 4500, expense: 3100 },
  { month: "Mar", income: 4500, expense: 2600 }, { month: "Apr", income: 4500, expense: 3300 },
  { month: "May", income: 4500, expense: 2950 }, { month: "Jun", income: 4500, expense: 561 },
];

const BUDGETS = [
  { category: "Food", limit: 400, spent: 264.5 },
  { category: "Transport", limit: 150, spent: 45 },
  { category: "Shopping", limit: 300, spent: 649.99 },
  { category: "Entertainment", limit: 100, spent: 15.99 },
  { category: "Health", limit: 200, spent: 80 },
];

const ML_INSIGHTS = [
  { icon: "📉", title: "Overspending Alert", desc: "Shopping exceeded budget by 117%. Consider reducing discretionary purchases.", severity: "high" },
  { icon: "📊", title: "Spending Prediction", desc: "Based on patterns, June total spending projected at ~$1,850 (+12% vs May).", severity: "medium" },
  { icon: "💡", title: "Saving Suggestion", desc: "Switching to meal prep 3x/week could save ~$80/month on food expenses.", severity: "low" },
  { icon: "🎯", title: "Goal On Track", desc: "Investment contributions are consistent. On track to hit annual $12K goal.", severity: "low" },
];

// ============================================================
// MINI CHART COMPONENTS (Canvas-based, no external deps)
// ============================================================
function PieChart({ data }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    const cx = W / 2, cy = H / 2, r = Math.min(W, H) / 2 - 10;
    ctx.clearRect(0, 0, W, H);
    const total = data.reduce((s, d) => s + d.value, 0);
    let angle = -Math.PI / 2;
    data.forEach(d => {
      const slice = (d.value / total) * 2 * Math.PI;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, angle, angle + slice);
      ctx.closePath(); ctx.fillStyle = d.color; ctx.fill();
      ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 2; ctx.stroke();
      angle += slice;
    });
    // donut hole
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.55, 0, 2 * Math.PI);
    ctx.fillStyle = "#0f172a"; ctx.fill();
  }, [data]);
  return <canvas ref={canvasRef} width={180} height={180} style={{ display: "block" }} />;
}

function BarChart({ data }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    const pad = { top: 20, bottom: 30, left: 10, right: 10 };
    const cW = W - pad.left - pad.right, cH = H - pad.top - pad.bottom;
    const maxVal = Math.max(...data.map(d => Math.max(d.income, d.expense)));
    const bw = (cW / data.length) * 0.35;
    const gap = (cW / data.length) * 0.1;
    data.forEach((d, i) => {
      const x = pad.left + (cW / data.length) * i + gap;
      const iH = (d.income / maxVal) * cH;
      const eH = (d.expense / maxVal) * cH;
      // Income bar
      const grad1 = ctx.createLinearGradient(0, pad.top + cH - iH, 0, pad.top + cH);
      grad1.addColorStop(0, "#10b981"); grad1.addColorStop(1, "#065f46");
      ctx.fillStyle = grad1;
      ctx.beginPath();
      ctx.roundRect(x, pad.top + cH - iH, bw, iH, [3, 3, 0, 0]);
      ctx.fill();
      // Expense bar
      const grad2 = ctx.createLinearGradient(0, pad.top + cH - eH, 0, pad.top + cH);
      grad2.addColorStop(0, "#f97316"); grad2.addColorStop(1, "#7c2d12");
      ctx.fillStyle = grad2;
      ctx.beginPath();
      ctx.roundRect(x + bw + gap, pad.top + cH - eH, bw, eH, [3, 3, 0, 0]);
      ctx.fill();
      // Label
      ctx.fillStyle = "#64748b"; ctx.font = "10px monospace"; ctx.textAlign = "center";
      ctx.fillText(d.month, x + bw, H - 8);
    });
  }, [data]);
  return <canvas ref={canvasRef} width={340} height={160} style={{ display: "block", width: "100%" }} />;
}

function SparkLine({ values, color = "#10b981" }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const W = canvas.width, H = canvas.height;
    const min = Math.min(...values), max = Math.max(...values);
    const pts = values.map((v, i) => ({ x: (i / (values.length - 1)) * W, y: H - ((v - min) / (max - min || 1)) * (H - 4) - 2 }));
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, color + "44"); grad.addColorStop(1, "transparent");
    ctx.beginPath(); ctx.moveTo(pts[0].x, H);
    pts.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.lineTo(pts[pts.length - 1].x, H); ctx.closePath();
    ctx.fillStyle = grad; ctx.fill();
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
    pts.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
  }, [values, color]);
  return <canvas ref={canvasRef} width={80} height={32} style={{ display: "block" }} />;
}

// ============================================================
// SUB-COMPONENTS
// ============================================================
function StatCard({ label, value, sub, icon, trend, color, spark }) {
  return (
    <div style={{
      background: "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)",
      border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: 16, padding: "20px 22px", position: "relative", overflow: "hidden",
      backdropFilter: "blur(12px)", flex: 1, minWidth: 180
    }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: color, borderRadius: "16px 16px 0 0" }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 11, color: "#64748b", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>{label}</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: "#f8fafc", fontFamily: "'Space Mono', monospace", letterSpacing: "-1px" }}>{value}</div>
          {sub && <div style={{ fontSize: 12, color: trend === "up" ? "#10b981" : trend === "down" ? "#f87171" : "#64748b", marginTop: 4 }}>{sub}</div>}
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
          <div style={{ fontSize: 22 }}>{icon}</div>
          {spark && <SparkLine values={spark} color={color} />}
        </div>
      </div>
    </div>
  );
}

function BudgetBar({ category, limit, spent }) {
  const pct = Math.min((spent / limit) * 100, 100);
  const over = spent > limit;
  const color = over ? "#ef4444" : pct > 75 ? "#f97316" : "#10b981";
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: CATEGORY_COLORS[category] }} />
          <span style={{ fontSize: 13, color: "#cbd5e1" }}>{category}</span>
          {over && <span style={{ fontSize: 10, background: "#7f1d1d", color: "#fca5a5", padding: "1px 6px", borderRadius: 4 }}>OVER</span>}
        </div>
        <span style={{ fontSize: 12, fontFamily: "monospace", color: over ? "#f87171" : "#94a3b8" }}>
          ${spent.toFixed(0)} / ${limit}
        </span>
      </div>
      <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 99, height: 6, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 99, transition: "width 0.8s ease" }} />
      </div>
    </div>
  );
}

function TransactionRow({ tx, onDelete }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12, padding: "10px 14px",
      borderRadius: 10, background: "rgba(255,255,255,0.03)", marginBottom: 4,
      border: "1px solid rgba(255,255,255,0.05)", transition: "background 0.2s"
    }}
      onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.06)"}
      onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.03)"}
    >
      <div style={{ width: 34, height: 34, borderRadius: 10, background: CATEGORY_COLORS[tx.category] + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, flexShrink: 0 }}>
        {tx.type === "income" ? "💰" : { Food: "🍔", Transport: "🚗", Shopping: "🛍", Health: "💊", Entertainment: "🎮", Utilities: "💡", Investment: "📈", Other: "📦" }[tx.category] || "💳"}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, color: "#e2e8f0", fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{tx.merchant}</div>
        <div style={{ fontSize: 11, color: "#475569" }}>{tx.date} · {tx.category}</div>
      </div>
      <div style={{ fontSize: 14, fontWeight: 700, fontFamily: "monospace", color: tx.type === "income" ? "#10b981" : "#f87171", flexShrink: 0 }}>
        {tx.type === "income" ? "+" : "-"}${tx.amount.toFixed(2)}
      </div>
      <button onClick={() => onDelete(tx.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#334155", fontSize: 14, padding: "0 4px" }}>✕</button>
    </div>
  );
}

// ============================================================
// PANELS
// ============================================================
function AddExpensePanel({ onAdd, onClose }) {
  const [form, setForm] = useState({ amount: "", category: "Food", date: new Date().toISOString().slice(0, 10), notes: "", merchant: "", type: "expense" });
  const [errors, setErrors] = useState({});
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const validate = () => {
    const e = {};
    if (!form.amount || isNaN(form.amount) || +form.amount <= 0) e.amount = "Enter a valid amount";
    if (!form.merchant.trim()) e.merchant = "Merchant name required";
    if (!form.date) e.date = "Date required";
    return e;
  };
  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    onAdd({ ...form, amount: parseFloat(form.amount), id: Date.now() });
    onClose();
  };
  const inputStyle = { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "10px 14px", color: "#f1f5f9", fontSize: 14, width: "100%", outline: "none", fontFamily: "inherit", boxSizing: "border-box" };
  const labelStyle = { fontSize: 11, color: "#64748b", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 5, display: "block" };
  const Field = ({ label, err, children }) => (
    <div style={{ marginBottom: 14 }}>
      <label style={labelStyle}>{label}</label>
      {children}
      {err && <div style={{ fontSize: 11, color: "#f87171", marginTop: 4 }}>{err}</div>}
    </div>
  );
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, backdropFilter: "blur(4px)" }}>
      <div style={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 20, padding: 28, width: 400, maxWidth: "95vw", maxHeight: "90vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
          <h3 style={{ color: "#f8fafc", fontSize: 18, fontWeight: 700, margin: 0 }}>Add Transaction</h3>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.06)", border: "none", color: "#94a3b8", borderRadius: 8, padding: "6px 10px", cursor: "pointer", fontSize: 16 }}>✕</button>
        </div>
        <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
          {["expense", "income"].map(t => (
            <button key={t} onClick={() => set("type", t)} style={{ flex: 1, padding: "9px", borderRadius: 10, border: "1px solid", borderColor: form.type === t ? (t === "income" ? "#10b981" : "#f97316") : "rgba(255,255,255,0.08)", background: form.type === t ? (t === "income" ? "rgba(16,185,129,0.15)" : "rgba(249,115,22,0.15)") : "transparent", color: form.type === t ? (t === "income" ? "#10b981" : "#f97316") : "#64748b", cursor: "pointer", fontSize: 13, fontWeight: 600, textTransform: "capitalize" }}>
              {t === "income" ? "💰 Income" : "💸 Expense"}
            </button>
          ))}
        </div>
        <Field label="Amount ($)" err={errors.amount}>
          <input style={inputStyle} type="number" placeholder="0.00" value={form.amount} onChange={e => set("amount", e.target.value)} />
        </Field>
        <Field label="Merchant / Source" err={errors.merchant}>
          <input style={inputStyle} placeholder="e.g. Walmart, Employer Inc" value={form.merchant} onChange={e => set("merchant", e.target.value)} />
        </Field>
        <Field label="Category">
          <select style={{ ...inputStyle, cursor: "pointer" }} value={form.category} onChange={e => set("category", e.target.value)}>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>
        <div style={{ display: "flex", gap: 12 }}>
          <Field label="Date" err={errors.date}>
            <input style={inputStyle} type="date" value={form.date} onChange={e => set("date", e.target.value)} />
          </Field>
        </div>
        <Field label="Notes">
          <input style={inputStyle} placeholder="Optional notes..." value={form.notes} onChange={e => set("notes", e.target.value)} />
        </Field>
        <button onClick={handleSubmit} style={{ width: "100%", padding: "12px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "white", fontSize: 15, fontWeight: 700, cursor: "pointer", marginTop: 4 }}>
          Add Transaction
        </button>
      </div>
    </div>
  );
}

function OCRPanel({ onClose, onExtract }) {
  const [status, setStatus] = useState("idle"); // idle | scanning | done
  const [result, setResult] = useState(null);
  const fileRef = useRef();

  const simulateScan = (file) => {
    setStatus("scanning");
    setTimeout(() => {
      const extracted = { amount: (Math.random() * 200 + 10).toFixed(2), merchant: ["Walmart", "Target", "CVS Pharmacy", "Whole Foods"][Math.floor(Math.random() * 4)], date: new Date().toISOString().slice(0, 10), category: "Shopping", notes: "Scanned via OCR" };
      setResult(extracted); setStatus("done");
    }, 2200);
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, backdropFilter: "blur(4px)" }}>
      <div style={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 20, padding: 28, width: 400, maxWidth: "95vw" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
          <h3 style={{ color: "#f8fafc", margin: 0, fontSize: 18 }}>📄 OCR Receipt Scanner</h3>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.06)", border: "none", color: "#94a3b8", borderRadius: 8, padding: "6px 10px", cursor: "pointer" }}>✕</button>
        </div>
        <div style={{ border: "2px dashed rgba(255,255,255,0.1)", borderRadius: 14, padding: 30, textAlign: "center", marginBottom: 16, cursor: "pointer", background: "rgba(255,255,255,0.02)" }}
          onClick={() => fileRef.current?.click()}>
          <div style={{ fontSize: 36, marginBottom: 10 }}>🧾</div>
          <div style={{ color: "#94a3b8", fontSize: 14 }}>Click to upload receipt image</div>
          <div style={{ color: "#475569", fontSize: 12, marginTop: 4 }}>Supports JPG, PNG, PDF</div>
          <input ref={fileRef} type="file" accept="image/*,application/pdf" style={{ display: "none" }} onChange={e => e.target.files[0] && simulateScan(e.target.files[0])} />
        </div>
        {status === "scanning" && (
          <div style={{ textAlign: "center", padding: 20 }}>
            <div style={{ fontSize: 28, marginBottom: 10, animation: "spin 1s linear infinite", display: "inline-block" }}>⚙️</div>
            <div style={{ color: "#94a3b8", fontSize: 14 }}>Running Tesseract.js OCR...</div>
            <div style={{ color: "#475569", fontSize: 12, marginTop: 4 }}>Extracting amount, merchant, date</div>
          </div>
        )}
        {status === "done" && result && (
          <div style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: 12, padding: 16 }}>
            <div style={{ color: "#10b981", fontSize: 13, fontWeight: 700, marginBottom: 10 }}>✅ Extracted Successfully</div>
            {Object.entries(result).map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#94a3b8", marginBottom: 5 }}>
                <span style={{ textTransform: "capitalize", color: "#64748b" }}>{k}</span>
                <span style={{ color: "#e2e8f0", fontFamily: "monospace" }}>{v}</span>
              </div>
            ))}
            <button onClick={() => { onExtract(result); onClose(); }} style={{ width: "100%", marginTop: 12, padding: "10px", borderRadius: 10, border: "none", background: "linear-gradient(135deg, #10b981, #059669)", color: "white", fontWeight: 700, cursor: "pointer", fontSize: 14 }}>
              Import to Tracker
            </button>
          </div>
        )}
        <div style={{ background: "rgba(99,102,241,0.08)", borderRadius: 10, padding: 12, marginTop: 12 }}>
          <div style={{ fontSize: 11, color: "#6366f1", fontWeight: 600, marginBottom: 4 }}>BACKEND: Tesseract.js (Node.js)</div>
          <div style={{ fontSize: 11, color: "#475569", lineHeight: 1.5 }}>
            Uses <code style={{ color: "#94a3b8" }}>tesseract.js</code> for OCR processing. Regex patterns extract: <code style={{ color: "#94a3b8" }}>/\$[\d,.]+/</code> for amounts, date patterns, and merchant name from receipt headers.
          </div>
        </div>
      </div>
    </div>
  );
}

function VoicePanel({ onClose, onCapture }) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [parsed, setParsed] = useState(null);
  const recognitionRef = useRef(null);

  const parseTranscript = (text) => {
    const amountMatch = text.match(/(\d+(?:\.\d{1,2})?)/);
    const catMap = { food: "Food", transport: "Transport", shopping: "Shopping", health: "Health", entertainment: "Entertainment", utility: "Utilities" };
    let category = "Other";
    for (const [key, val] of Object.entries(catMap)) { if (text.toLowerCase().includes(key)) { category = val; break; } }
    const merchantMatch = text.match(/(?:at|from|on)\s+([A-Za-z\s]+?)(?:\s|$)/i);
    return { amount: amountMatch ? amountMatch[1] : "0.00", category, merchant: merchantMatch ? merchantMatch[1].trim() : "Voice Entry", date: new Date().toISOString().slice(0, 10), notes: text, type: "expense" };
  };

  const toggleListen = () => {
    if (listening) { recognitionRef.current?.stop(); setListening(false); return; }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      const demo = "Spent 45 dollars on food at Subway today";
      setTranscript(demo); setParsed(parseTranscript(demo)); return;
    }
    const rec = new SpeechRecognition();
    recognitionRef.current = rec;
    rec.continuous = false; rec.interimResults = true; rec.lang = "en-US";
    rec.onresult = e => { const t = Array.from(e.results).map(r => r[0].transcript).join(""); setTranscript(t); if (e.results[0].isFinal) setParsed(parseTranscript(t)); };
    rec.onend = () => setListening(false);
    rec.start(); setListening(true);
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, backdropFilter: "blur(4px)" }}>
      <div style={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 20, padding: 28, width: 420, maxWidth: "95vw" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
          <h3 style={{ color: "#f8fafc", margin: 0, fontSize: 18 }}>🎙️ Voice Expense Input</h3>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.06)", border: "none", color: "#94a3b8", borderRadius: 8, padding: "6px 10px", cursor: "pointer" }}>✕</button>
        </div>
        <div style={{ textAlign: "center", margin: "24px 0" }}>
          <button onClick={toggleListen} style={{
            width: 80, height: 80, borderRadius: "50%", border: "none", cursor: "pointer",
            background: listening ? "rgba(239,68,68,0.2)" : "rgba(99,102,241,0.2)",
            boxShadow: listening ? "0 0 0 20px rgba(239,68,68,0.08), 0 0 0 40px rgba(239,68,68,0.04)" : "0 0 0 8px rgba(99,102,241,0.1)",
            transition: "all 0.3s", fontSize: 30, display: "inline-flex", alignItems: "center", justifyContent: "center"
          }}>{listening ? "🔴" : "🎤"}</button>
          <div style={{ color: listening ? "#ef4444" : "#94a3b8", fontSize: 14, marginTop: 16, fontWeight: listening ? 600 : 400 }}>
            {listening ? "Listening... speak now" : "Tap to start recording"}
          </div>
          <div style={{ color: "#475569", fontSize: 12, marginTop: 6 }}>
            Try: "Spent $45 on food at Subway"
          </div>
        </div>
        {transcript && (
          <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: 10, padding: 14, marginBottom: 14 }}>
            <div style={{ fontSize: 11, color: "#64748b", marginBottom: 6 }}>TRANSCRIPT</div>
            <div style={{ fontSize: 14, color: "#e2e8f0", fontStyle: "italic" }}>"{transcript}"</div>
          </div>
        )}
        {parsed && (
          <div style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: 12, padding: 16 }}>
            <div style={{ color: "#10b981", fontSize: 13, fontWeight: 700, marginBottom: 10 }}>✅ Parsed Expense</div>
            {Object.entries(parsed).filter(([k]) => k !== "notes" && k !== "type").map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 5 }}>
                <span style={{ textTransform: "capitalize", color: "#64748b" }}>{k}</span>
                <span style={{ color: "#e2e8f0", fontFamily: "monospace" }}>{v}</span>
              </div>
            ))}
            <button onClick={() => { onCapture(parsed); onClose(); }} style={{ width: "100%", marginTop: 12, padding: "10px", borderRadius: 10, border: "none", background: "linear-gradient(135deg, #10b981, #059669)", color: "white", fontWeight: 700, cursor: "pointer" }}>
              Add to Tracker
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function MLInsightsPanel({ transactions }) {
  const categoryTotals = transactions.filter(t => t.type === "expense").reduce((acc, t) => { acc[t.category] = (acc[t.category] || 0) + t.amount; return acc; }, {});
  const topCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];
  return (
    <div>
      <div style={{ display: "grid", gap: 12 }}>
        {ML_INSIGHTS.map((ins, i) => (
          <div key={i} style={{ background: `rgba(${ins.severity === "high" ? "239,68,68" : ins.severity === "medium" ? "249,115,22" : "16,185,129"},0.06)`, border: `1px solid rgba(${ins.severity === "high" ? "239,68,68" : ins.severity === "medium" ? "249,115,22" : "16,185,129"},0.2)`, borderRadius: 12, padding: 14, display: "flex", gap: 12, alignItems: "flex-start" }}>
            <div style={{ fontSize: 22, flexShrink: 0 }}>{ins.icon}</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#e2e8f0", marginBottom: 4 }}>{ins.title}</div>
              <div style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.5 }}>{ins.desc}</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 18, background: "rgba(99,102,241,0.06)", border: "1px solid rgba(99,102,241,0.15)", borderRadius: 12, padding: 16 }}>
        <div style={{ fontSize: 12, color: "#6366f1", fontWeight: 700, marginBottom: 8 }}>🐍 PYTHON ML MODULE</div>
        <div style={{ fontFamily: "monospace", fontSize: 11, color: "#64748b", lineHeight: 1.8 }}>
          <div style={{ color: "#475569" }}># spending_analyzer.py</div>
          <div><span style={{ color: "#818cf8" }}>import</span> pandas <span style={{ color: "#818cf8" }}>as</span> pd</div>
          <div><span style={{ color: "#818cf8" }}>from</span> sklearn.linear_model <span style={{ color: "#818cf8" }}>import</span> LinearRegression</div>
          <div style={{ marginTop: 6 }}><span style={{ color: "#34d399" }}>def</span> <span style={{ color: "#fbbf24" }}>predict_next_month</span>(df):</div>
          <div>&nbsp;&nbsp;X = df[<span style={{ color: "#f87171" }}>'month_num'</span>].values.reshape(-1,1)</div>
          <div>&nbsp;&nbsp;y = df[<span style={{ color: "#f87171" }}>'total_expense'</span>].values</div>
          <div>&nbsp;&nbsp;model = LinearRegression().fit(X, y)</div>
          <div>&nbsp;&nbsp;<span style={{ color: "#818cf8" }}>return</span> model.predict([[len(X)+1]])[0]</div>
        </div>
      </div>
    </div>
  );
}

function ArchitecturePanel({ onClose }) {
  const sections = [
    {
      title: "📁 Project Structure", color: "#6366f1", content: `finance-tracker/
├── client/                    # React Frontend
│   ├── src/
│   │   ├── components/        # UI Components
│   │   │   ├── Dashboard.jsx
│   │   │   ├── ExpenseForm.jsx
│   │   │   ├── Charts.jsx
│   │   │   ├── OCRScanner.jsx
│   │   │   └── VoiceInput.jsx
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   └── useExpenses.js
│   │   ├── services/
│   │   │   ├── api.js         # Axios instance
│   │   │   └── auth.js
│   │   └── App.jsx
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/                    # Node.js + Express
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── expenseController.js
│   │   └── budgetController.js
│   ├── models/                # Mongoose Models
│   │   ├── User.js
│   │   ├── Transaction.js
│   │   ├── Budget.js
│   │   └── Notification.js
│   ├── middleware/
│   │   ├── auth.js            # JWT middleware
│   │   └── errorHandler.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── expenses.js
│   │   └── budgets.js
│   ├── utils/
│   │   ├── ocr.js             # Tesseract.js
│   │   └── emailAlert.js      # node-cron alerts
│   └── server.js
│
└── ml/                        # Python ML Module
    ├── spending_analyzer.py
    ├── prediction_model.py
    └── requirements.txt`
    },
    {
      title: "🗄️ Mongoose Models", color: "#10b981", content: `// models/Transaction.js
const TransactionSchema = new Schema({
  user: { type: ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  type: { type: String, enum: ['income','expense'] },
  category: { type: String, enum: CATEGORIES },
  merchant: String,
  date: { type: Date, default: Date.now },
  notes: String,
  receipt: String,       // OCR image URL
  source: { type: String, enum: ['manual','ocr','voice'] }
}, { timestamps: true });

// models/Budget.js
const BudgetSchema = new Schema({
  user: { type: ObjectId, ref: 'User' },
  category: String,
  limit: Number,
  period: { type: String, enum: ['monthly','weekly'] },
  alertThreshold: { type: Number, default: 80 }, // % before alert
  notifications: [{ sentAt: Date, percentage: Number }]
});

// models/User.js
const UserSchema = new Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,          // bcrypt hashed
  currency: { default: 'USD' },
  emailAlerts: { type: Boolean, default: true }
});`
    },
    {
      title: "🔐 JWT Auth", color: "#f97316", content: `// middleware/auth.js
const protect = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ msg: 'No token' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    next();
  } catch (err) {
    res.status(401).json({ msg: 'Token invalid' });
  }
};

// controllers/authController.js
exports.signup = async (req, res) => {
  const { name, email, password } = req.body;
  const hashed = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, password: hashed });
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.status(201).json({ token, user: { id: user._id, name, email } });
};`
    },
    {
      title: "⏰ Budget Alerts (node-cron)", color: "#eab308", content: `// utils/emailAlert.js
const cron = require('node-cron');
const nodemailer = require('nodemailer');

// Run every day at 8 AM
cron.schedule('0 8 * * *', async () => {
  const budgets = await Budget.find().populate('user');
  for (const budget of budgets) {
    const spent = await getMonthlySpend(budget.user._id, budget.category);
    const pct = (spent / budget.limit) * 100;
    if (pct >= budget.alertThreshold && !alertSentToday(budget)) {
      await sendAlert(budget.user.email, {
        category: budget.category,
        spent, limit: budget.limit, percentage: pct
      });
    }
  }
});

const sendAlert = async (email, data) => {
  await transporter.sendMail({
    to: email,
    subject: \`⚠️ Budget Alert: \${data.category} at \${data.percentage.toFixed(0)}%\`,
    html: \`You've spent $\${data.spent} of $\${data.limit} in \${data.category}\`
  });
};`
    }
  ];

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, backdropFilter: "blur(4px)" }}>
      <div style={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 20, padding: 28, width: 700, maxWidth: "95vw", maxHeight: "90vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 22 }}>
          <h3 style={{ color: "#f8fafc", margin: 0, fontSize: 18 }}>🏗️ Production Architecture</h3>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.06)", border: "none", color: "#94a3b8", borderRadius: 8, padding: "6px 10px", cursor: "pointer" }}>✕</button>
        </div>
        {sections.map((s, i) => (
          <div key={i} style={{ marginBottom: 18 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: s.color, marginBottom: 8 }}>{s.title}</div>
            <pre style={{ background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 10, padding: 14, fontSize: 11, color: "#94a3b8", overflowX: "auto", lineHeight: 1.7, margin: 0, whiteSpace: "pre-wrap" }}>
              {s.content}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// MAIN APP
// ============================================================
export default function FinanceTracker() {
  const [transactions, setTransactions] = useState(MOCK_TRANSACTIONS);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [showAdd, setShowAdd] = useState(false);
  const [showOCR, setShowOCR] = useState(false);
  const [showVoice, setShowVoice] = useState(false);
  const [showArch, setShowArch] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const expenses = transactions.filter(t => t.type === "expense");
  const income = transactions.filter(t => t.type === "income");
  const totalExpense = expenses.reduce((s, t) => s + t.amount, 0);
  const totalIncome = income.reduce((s, t) => s + t.amount, 0);
  const balance = totalIncome - totalExpense;
  const savings = totalIncome > 0 ? ((balance / totalIncome) * 100).toFixed(1) : 0;

  const catData = Object.entries(expenses.reduce((acc, t) => { acc[t.category] = (acc[t.category] || 0) + t.amount; return acc; }, {}))
    .sort((a, b) => b[1] - a[1]).map(([name, value]) => ({ name, value, color: CATEGORY_COLORS[name] || "#94a3b8" }));

  const addTransaction = (tx) => setTransactions(prev => [tx, ...prev]);
  const deleteTransaction = (id) => setTransactions(prev => prev.filter(t => t.id !== id));

  const navItems = [
    { id: "dashboard", icon: "⬛", label: "Dashboard" },
    { id: "transactions", icon: "📋", label: "Transactions" },
    { id: "budgets", icon: "🎯", label: "Budgets" },
    { id: "analytics", icon: "📊", label: "Analytics" },
    { id: "ml", icon: "🤖", label: "AI Insights" },
  ];

  const sectionTitle = { fontSize: 13, color: "#64748b", letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: 700, marginBottom: 14, marginTop: 24 };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#070d1a", fontFamily: "'DM Sans', system-ui, sans-serif", color: "#e2e8f0" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: transparent; } ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 2px; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.5; } }
        input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(0.5); }
        option { background: #1e293b; color: #e2e8f0; }
      `}</style>

      {/* Sidebar */}
      <div style={{ width: sidebarOpen ? 220 : 64, background: "rgba(255,255,255,0.02)", borderRight: "1px solid rgba(255,255,255,0.06)", padding: sidebarOpen ? "24px 16px" : "24px 12px", display: "flex", flexDirection: "column", gap: 4, transition: "width 0.3s", flexShrink: 0, position: "sticky", top: 0, height: "100vh", overflowY: "auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 28, paddingLeft: 4 }}>
          <div style={{ width: 32, height: 32, borderRadius: 10, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>💎</div>
          {sidebarOpen && <span style={{ fontWeight: 800, fontSize: 16, background: "linear-gradient(90deg, #818cf8, #c084fc)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>FinanceAI</span>}
        </div>
        {navItems.map(nav => (
          <button key={nav.id} onClick={() => setActiveTab(nav.id)} style={{ display: "flex", alignItems: "center", gap: 10, padding: sidebarOpen ? "10px 12px" : "10px", borderRadius: 10, border: "none", cursor: "pointer", background: activeTab === nav.id ? "rgba(99,102,241,0.15)" : "transparent", color: activeTab === nav.id ? "#818cf8" : "#475569", fontWeight: activeTab === nav.id ? 700 : 500, fontSize: 14, textAlign: "left", transition: "all 0.15s", width: "100%" }}>
            <span style={{ fontSize: 16, flexShrink: 0 }}>{nav.icon}</span>
            {sidebarOpen && nav.label}
          </button>
        ))}
        <div style={{ flex: 1 }} />
        <button onClick={() => setShowArch(true)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 10, border: "none", cursor: "pointer", background: "rgba(99,102,241,0.1)", color: "#6366f1", fontSize: 13, fontWeight: 600, width: "100%" }}>
          <span>🏗️</span>{sidebarOpen && "Architecture"}
        </button>
        <button onClick={() => setSidebarOpen(v => !v)} style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "10px", borderRadius: 10, border: "none", cursor: "pointer", background: "rgba(255,255,255,0.04)", color: "#475569", marginTop: 6 }}>
          {sidebarOpen ? "◀" : "▶"}
        </button>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, padding: "28px 24px", overflowY: "auto", maxWidth: "100%", minWidth: 0 }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28, flexWrap: "wrap", gap: 12 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#f8fafc" }}>
              {{ dashboard: "Dashboard", transactions: "Transactions", budgets: "Budgets", analytics: "Analytics", ml: "AI Insights" }[activeTab]}
            </h1>
            <div style={{ fontSize: 13, color: "#475569", marginTop: 2 }}>June 2026 · Live Overview</div>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button onClick={() => setShowOCR(true)} style={{ padding: "9px 14px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.04)", color: "#94a3b8", cursor: "pointer", fontSize: 13, fontWeight: 500 }}>📄 Scan Receipt</button>
            <button onClick={() => setShowVoice(true)} style={{ padding: "9px 14px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.04)", color: "#94a3b8", cursor: "pointer", fontSize: 13, fontWeight: 500 }}>🎙️ Voice</button>
            <button onClick={() => setShowAdd(true)} style={{ padding: "9px 16px", borderRadius: 10, border: "none", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "white", cursor: "pointer", fontSize: 13, fontWeight: 700 }}>+ Add</button>
          </div>
        </div>

        {/* DASHBOARD TAB */}
        {activeTab === "dashboard" && (
          <>
            <div style={{ display: "flex", gap: 14, marginBottom: 24, flexWrap: "wrap" }}>
              <StatCard label="Total Balance" value={`$${balance.toFixed(0)}`} sub={`${savings}% savings rate`} icon="💎" trend="up" color="#6366f1" spark={MONTHLY_DATA.map(d => d.income - d.expense)} />
              <StatCard label="Monthly Income" value={`$${totalIncome.toFixed(0)}`} sub="+0% vs last month" icon="📈" trend="up" color="#10b981" spark={MONTHLY_DATA.map(d => d.income)} />
              <StatCard label="Monthly Expenses" value={`$${totalExpense.toFixed(0)}`} sub={`${catData[0]?.name || "N/A"} is highest`} icon="💸" trend="down" color="#f97316" spark={MONTHLY_DATA.map(d => d.expense)} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, marginBottom: 20 }}>
              {/* Pie Chart */}
              <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, padding: 20 }}>
                <div style={sectionTitle}>Spending by Category</div>
                <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                  <PieChart data={catData} />
                  <div style={{ flex: 1 }}>
                    {catData.slice(0, 5).map(d => (
                      <div key={d.name} style={{ display: "flex", justifyContent: "space-between", marginBottom: 7, alignItems: "center" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                          <div style={{ width: 8, height: 8, borderRadius: 2, background: d.color, flexShrink: 0 }} />
                          <span style={{ fontSize: 12, color: "#94a3b8" }}>{d.name}</span>
                        </div>
                        <span style={{ fontSize: 12, fontFamily: "monospace", color: "#e2e8f0" }}>${d.value.toFixed(0)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bar Chart */}
              <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, padding: 20 }}>
                <div style={sectionTitle}>Monthly Overview</div>
                <BarChart data={MONTHLY_DATA} />
                <div style={{ display: "flex", gap: 16, marginTop: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}><div style={{ width: 10, height: 10, borderRadius: 2, background: "#10b981" }} /><span style={{ fontSize: 11, color: "#64748b" }}>Income</span></div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}><div style={{ width: 10, height: 10, borderRadius: 2, background: "#f97316" }} /><span style={{ fontSize: 11, color: "#64748b" }}>Expenses</span></div>
                </div>
              </div>
            </div>

            {/* Recent Transactions */}
            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, padding: 20 }}>
              <div style={sectionTitle}>Recent Transactions</div>
              {transactions.slice(0, 6).map(tx => <TransactionRow key={tx.id} tx={tx} onDelete={deleteTransaction} />)}
            </div>
          </>
        )}

        {/* TRANSACTIONS TAB */}
        {activeTab === "transactions" && (
          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, padding: 20 }}>
            <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
              {["All", "Income", "Expense"].map(f => (
                <button key={f} style={{ padding: "6px 14px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)", color: "#94a3b8", cursor: "pointer", fontSize: 12 }}>{f}</button>
              ))}
              <div style={{ flex: 1 }} />
              <div style={{ fontSize: 13, color: "#475569", alignSelf: "center" }}>{transactions.length} transactions</div>
            </div>
            {transactions.map(tx => <TransactionRow key={tx.id} tx={tx} onDelete={deleteTransaction} />)}
          </div>
        )}

        {/* BUDGETS TAB */}
        {activeTab === "budgets" && (
          <div style={{ display: "grid", gap: 18 }}>
            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, padding: 24 }}>
              <div style={sectionTitle}>Budget Tracking</div>
              {BUDGETS.map(b => <BudgetBar key={b.category} {...b} />)}
            </div>
            <div style={{ background: "rgba(239,68,68,0.05)", border: "1px solid rgba(239,68,68,0.15)", borderRadius: 16, padding: 20 }}>
              <div style={{ fontSize: 13, color: "#ef4444", fontWeight: 700, marginBottom: 10 }}>⏰ Budget Alert System (node-cron)</div>
              <div style={{ fontSize: 12, color: "#64748b", lineHeight: 1.8, fontFamily: "monospace" }}>
                Cron: <span style={{ color: "#fbbf24" }}>'0 8 * * *'</span> — Daily check at 8AM<br />
                Threshold: Alert when spending reaches <span style={{ color: "#f87171" }}>80%</span> of budget<br />
                Channel: <span style={{ color: "#94a3b8" }}>Email via Nodemailer + SMTP</span><br />
                Shopping category: <span style={{ color: "#ef4444" }}>117% — ALERT SENT ⚠️</span>
              </div>
            </div>
          </div>
        )}

        {/* ANALYTICS TAB */}
        {activeTab === "analytics" && (
          <div style={{ display: "grid", gap: 18 }}>
            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, padding: 24 }}>
              <div style={sectionTitle}>6-Month Income vs Expense</div>
              <BarChart data={MONTHLY_DATA} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
              <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, padding: 20 }}>
                <div style={sectionTitle}>Category Breakdown</div>
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <PieChart data={catData} />
                </div>
              </div>
              <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, padding: 20 }}>
                <div style={sectionTitle}>Monthly Summary</div>
                {MONTHLY_DATA.map(m => (
                  <div key={m.month} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    <span style={{ fontSize: 13, color: "#94a3b8", width: 32 }}>{m.month}</span>
                    <span style={{ fontSize: 12, color: "#10b981", fontFamily: "monospace" }}>+${m.income}</span>
                    <span style={{ fontSize: 12, color: "#f87171", fontFamily: "monospace" }}>-${m.expense}</span>
                    <span style={{ fontSize: 12, color: m.income - m.expense > 0 ? "#10b981" : "#f87171", fontFamily: "monospace" }}>
                      ${m.income - m.expense}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ML INSIGHTS TAB */}
        {activeTab === "ml" && (
          <div style={{ display: "grid", gap: 18 }}>
            <MLInsightsPanel transactions={transactions} />
          </div>
        )}
      </div>

      {/* Modals */}
      {showAdd && <AddExpensePanel onAdd={addTransaction} onClose={() => setShowAdd(false)} />}
      {showOCR && <OCRPanel onClose={() => setShowOCR(false)} onExtract={data => addTransaction({ ...data, id: Date.now(), type: "expense", amount: parseFloat(data.amount) })} />}
      {showVoice && <VoicePanel onClose={() => setShowVoice(false)} onCapture={data => addTransaction({ ...data, id: Date.now(), amount: parseFloat(data.amount) })} />}
      {showArch && <ArchitecturePanel onClose={() => setShowArch(false)} />}
    </div>
  );
}