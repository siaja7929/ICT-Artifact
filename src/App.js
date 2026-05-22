import { useState, useEffect } from "react";

// ============================================================
// DATA
// ============================================================
const FLASHCARDS = [
  { term: "Order Block (OB)", def: "พื้นที่ที่ institutional traders เข้า order จำนวนมาก — ราคาวิ่งออกจากโซนนี้แรง\n• Bullish OB: last down candle ก่อน strong up move\n• Bearish OB: last up candle ก่อน strong down move\n• Invalidation: ราคา close ผ่าน OB = OB ล้มเหลว", tag: "PD Arrays" },
  { term: "Fair Value Gap (FVG)", def: "ช่องว่างระหว่าง candle จาก aggressive move — มี orders ที่ยัง unfilled\n• BISI = Bullish FVG (ราคาวิ่งขึ้นแรง ทิ้ง gap ด้านล่าง)\n• SIBI = Bearish FVG (ราคาวิ่งลงแรง ทิ้ง gap ด้านบน)\n• CE (Consequent Encroachment) = 50% ของ FVG — level สำคัญ", tag: "PD Arrays" },
  { term: "IFVG", def: "Inverse Fair Value Gap — FVG เก่าที่ fail แล้วกลายเป็น resistance/support ตรงข้าม\nเช่น Bullish FVG ที่ถูก break ลงมา → กลายเป็น Bearish IFVG", tag: "PD Arrays" },
  { term: "Breaker Block", def: "OB ที่ 'failed' — ราคา sweep liquidity แล้ว reverse กลับ level เดิมกลายเป็น S/R ใหม่\n• Bullish Breaker: Low→High→Lower Low sweep SSL → reverse ผ่าน High เดิม\n• Sweet spot: IFVG overlap กับ Breaker = entry ที่ดีที่สุด", tag: "PD Arrays" },
  { term: "BOS vs ChoCH", def: "BOS (Break of Structure): ราคา break high/low ล่าสุดในทิศทาง trend\nChoCH / MSS (Market Structure Shift): ราคา break กลับทิศ = สัญญาณ reversal\n• ต้องมี Displacement ยืนยันทั้งคู่", tag: "Market Structure" },
  { term: "CISD", def: "Change in State of Delivery — เมื่อ delivery เปลี่ยนจาก bearish เป็น bullish หรือกลับกัน\n• ยืนยันด้วย FVG ใน expansion leg\n• CISD OB = แรงกว่า OB ปกติ", tag: "Market Structure" },
  { term: "DOL (Draw on Liquidity)", def: "เป้าหมายที่ราคากำลังวิ่งไปหา — ต้องระบุให้ชัดก่อนเทรดทุกครั้ง\n• External: BSL/SSL นอก Dealing Range\n• Internal: FVG, OB, Swing ใน range\n• ถ้าไม่รู้ DOL = ไม่เทรด", tag: "Liquidity" },
  { term: "BSL & SSL", def: "BSL (Buy-Side Liquidity): stop loss กลุ่มของ short sellers อยู่เหนือ swing high\nSSL (Sell-Side Liquidity): stop loss กลุ่มของ long traders อยู่ใต้ swing low\n• ราคามักวิ่งไปล้าง liquidity ก่อน reverse", tag: "Liquidity" },
  { term: "Inducement (IDM)", def: "Liquidity trap ที่ market สร้างขึ้นเพื่อดึง retail traders เข้า position ผิดทิศ\n• IDM sweep → ราคา reverse แล้ว BOS จริง\n• มี IDM = setup แน่น, เพิ่ม confluence ให้ Model 2 & 4", tag: "Liquidity" },
  { term: "OTE (Optimal Trade Entry)", def: "Fibonacci 61.8%–78.6% ของ expansion range — zone entry ที่ดีที่สุด\n• Fib: 1.0 = swing start, 0.79 = OTE top, 0.62 = OTE bottom, 0.5 = CE\n• FVG overlap กับ OTE = ideal entry zone", tag: "Execution" },
  { term: "AMD / PO3", def: "Accumulation → Manipulation → Distribution\n= Power of Three\n• Accumulation: สะสม position\n• Manipulation: sweep liquidity (Judas Swing)\n• Distribution: ราคาวิ่งไป DOL จริง\n• ใช้อ่าน intraday bias ตาม session", tag: "Model" },
  { term: "SMT Divergence", def: "Smart Money Tool — correlated pairs วิ่งไม่ตาม\nเช่น ES ทำ new high แต่ NQ ไม่ทำ new high = bearish SMT\n• ใช้แทน LTF Liq Grab ใน Model 1 variation\n• ยืนยัน bias ได้แรงมาก", tag: "Liquidity" },
  { term: "Dealing Range", def: "Price range หลัง market take out ทั้ง BSL และ SSL แล้ว\n• Premium zone (>50%): หา short setup\n• Equilibrium (50%): CE ของ range\n• Discount zone (<50%): หา long setup\n• ต้องรวมกับ Market Structure เสมอ", tag: "PD Arrays" },
  { term: "BPR (Balanced Price Range)", def: "2 FVG จาก 2 Displacement ทิศตรงข้ามในช่วงเวลาสั้น\n• ราคา fill ทั้ง 2 ฝั่ง แล้ว break ออก → resume trend\n• ใช้หา SL ที่แม่นยำ: วาง SL ใต้ BPR low (bullish)", tag: "PD Arrays" },
  { term: "Killzone", def: "ช่วงเวลาที่ institutional order flow มีสูง\n• London KZ: 02:00–05:00 NY time\n• NY AM KZ: 07:00–10:00 NY time\n• NY PM KZ: 13:30–16:00 NY time\n• อย่า entry นอก killzone ถ้าไม่มี reason ชัด", tag: "Timing" },
  { term: "NDOG / NWOG", def: "New Day Opening Gap / New Week Opening Gap\n= ช่องว่างระหว่าง close ของวัน/สัปดาห์ก่อนกับ open ใหม่\n• CE ของ gap = level สำคัญ ราคามักมา fill\n• ใช้เป็น confluence เพิ่ม", tag: "Timing" },
  { term: "Entry Model 1", def: "HTF + BOS + FVG (พื้นฐาน)\n1. HTF POI โดน\n2. LTF: Liquidity Grab\n3. LTF: BOS + Displacement + FVG\n4. Entry ที่ FVG ใน discount/premium", tag: "Model" },
  { term: "Entry Model 2", def: "HTF + BOS + IDM + FVG\nเพิ่ม Inducement จาก Model 1\n1. HTF POI โดน\n2. LTF: Liq Grab → BOS + Displacement\n3. FVG + IDM below/above FVG\n4. Entry FVG + double confirmation", tag: "Model" },
  { term: "Entry Model 3", def: "HTF + BOS + FVG + OTE\n= Model 1 + Fibonacci OTE\n• หลัง BOS + FVG: รอ retracement เข้า 61.8–78.6%\n• FVG อยู่ใน OTE = confluence สูงมาก", tag: "Model" },
  { term: "Entry Model 4", def: "HTF + BOS + IDM + FVG + OTE (Highest Confluence)\n= Model 2 + OTE\n• ต้องการทุกเงื่อนไข: HTF POI + Liq Grab + BOS + IDM + FVG + OTE\n• เหมาะสำหรับ high-value setups เท่านั้น", tag: "Model" },
  { term: "Entry Model 5", def: "Box Setup (Consolidation Breakout)\nBearish: Consolidation → Aggressive down → Retest low = entry short\nBullish: Consolidation → Aggressive up → Retest high = entry long", tag: "Model" },
  { term: "IFVG (Inverse FVG)", def: "FVG เดิมที่ถูก break ผ่าน → กลับทิศเป็น S/R ใหม่\n• Bullish FVG โดน break ลง → กลายเป็น Bearish IFVG (resistance)\n• Bearish FVG โดน break ขึ้น → กลายเป็น Bullish IFVG (support)\n• ใช้เป็น entry zone: ราคา retrace กลับมา tap IFVG → entry ทิศใหม่\n• แรงกว่า FVG ปกติ เพราะ sentiment เปลี่ยนแล้ว", tag: "PD Arrays" },
  { term: "Breaker Block (รายละเอียด)", def: "OB ที่ fail กลายเป็น S/R ใหม่ตรงข้าม\nBullish Breaker:\n1. Low → High → Lower Low (sweep SSL)\n2. Reverse + Break ผ่าน High เดิม\n3. Last up candle ก่อน lower low = Bullish Breaker zone\n4. ราคากลับมา test → entry long\nBearish Breaker:\n1. High → Low → Higher High (sweep BSL)\n2. Reverse + Break ผ่าน Low เดิม\n3. Last down candle ก่อน higher high = Bearish Breaker zone\n• Sweet spot: IFVG overlap กับ Breaker = confluence สูงสุด", tag: "PD Arrays" },
  { term: "Rejection Block", def: "Reversal pattern ที่ swing high/low — ใช้ highest body เป็น level\n• เกิดจาก candle ที่มี wick ยาวผิดปกติ = market ปฏิเสธราคานั้น\n• Bearish: highest body ของ candle ที่ sweep BSL = resistance\n• Bullish: lowest body ของ candle ที่ sweep SSL = support\n• Rejection Block + CISD OB → ราคาต้องไม่กลับมา tap Rejection Block", tag: "PD Arrays" },
  { term: "Displacement", def: "การเคลื่อนที่ของราคาแบบ aggressive ที่มี momentum สูง\n• ต้องมี candle body ใหญ่ ทิ้ง FVG ไว้\n• ยืนยัน BOS/ChoCH ได้จริง (BOS ที่ไม่มี displacement = weak)\n• Displacement + FVG = CISD confirmation\n• ไม่มี displacement = structure break ไม่นับ", tag: "Market Structure" },
  { term: "Liquidity Void", def: "ช่วงที่ราคาวิ่งแรงมากจน candle body เกือบไม่มี wick\n= ราคาผ่านโซนนั้นอย่างรวดเร็ว ไม่มี two-sided trading\n• ราคามักกลับมา fill liquidity void ทีหลัง\n• คล้าย FVG แต่ใหญ่กว่า — ใช้เป็น magnet สำหรับ DOL", tag: "Liquidity" },
  { term: "Silver Bullet", def: "ICT entry model ที่ใช้เฉพาะช่วง 10:00–11:00 AM NY time\n1. ระบุ DOL (BSL หรือ SSL)\n2. รอ liquidity sweep ใน killzone\n3. FVG เกิดหลัง sweep = entry zone\n4. TP = DOL ที่ตั้งไว้\n• เป็นหนึ่งใน cleanest setup เพราะ timing แม่นยำมาก", tag: "Timing" },
  { term: "PD Array Stack", def: "เมื่อ PD Arrays หลายอย่าง overlap กัน = confluence สูงมาก\nตัวอย่าง stack ที่แรง:\n• OB + FVG + OTE zone → entry ideal\n• Breaker + IFVG → reversal แรง\n• CISD OB + BPR → trend continuation\n• ยิ่ง stack มาก = SL แคบลงได้, RR ดีขึ้น", tag: "PD Arrays" },
];

const TAG_COLORS = {
  "PD Arrays": "#f59e0b",
  "Market Structure": "#6366f1",
  "Liquidity": "#10b981",
  "Execution": "#3b82f6",
  "Timing": "#ec4899",
  "Model": "#8b5cf6",
};

const SCORING = [
  { category: "HTF Context", max: 30, items: [
    { label: "HTF Bias ชัดเจน (Daily/4H aligned)", pts: 10 },
    { label: "DOL ระบุได้ (BSL/SSL target ชัด)", pts: 10 },
    { label: "HTF POI โดนแล้ว (OB/FVG/BSL/SSL)", pts: 10 },
  ]},
  { category: "Market Structure", max: 25, items: [
    { label: "MSS / ChoCH บน LTF เกิดแล้ว", pts: 10 },
    { label: "BOS + Displacement ชัดเจน", pts: 10 },
    { label: "CISD ยืนยัน (มี FVG ใน expansion leg)", pts: 5 },
  ]},
  { category: "Entry Zone", max: 40, items: [
    { label: "FVG/OB ใน Discount (bullish) หรือ Premium (bearish)", pts: 10 },
    { label: "OTE Alignment (61.8–78.6% zone)", pts: 8 },
    { label: "IDM ถูก sweep ก่อน entry", pts: 7 },
    { label: "IFVG เป็น POI (FVG เดิม fail → กลายเป็น S/R ใหม่)", pts: 5 },
    { label: "Breaker Block เป็น POI (OB fail → reverse zone)", pts: 5 },
    { label: "FVG size ≥ 30% ของ ATR14 (significant displacement)", pts: 5 },
  ]},
  { category: "Timing", max: 20, items: [
    { label: "อยู่ใน Killzone", pts: 10 },
    { label: "ไม่ใช่ช่วง high-impact news", pts: 5 },
    { label: "Session ถูกต้องตาม DOL direction", pts: 5 },
  ]},
];

// ============================================================
// STORAGE HELPERS (localStorage — works on any device/browser)
// ============================================================
async function loadJournal() {
  try {
    const raw = localStorage.getItem("ict_journal");
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}
async function saveJournal(data) {
  try { localStorage.setItem("ict_journal", JSON.stringify(data)); } catch {}
}

// ============================================================
// COMPONENTS
// ============================================================

function TagBadge({ tag }) {
  return (
    <span style={{
      background: TAG_COLORS[tag] + "22",
      color: TAG_COLORS[tag],
      border: `1px solid ${TAG_COLORS[tag]}44`,
      borderRadius: 4, fontSize: 11, padding: "2px 8px", fontWeight: 700,
      letterSpacing: "0.05em", textTransform: "uppercase",
    }}>{tag}</span>
  );
}

// ---------- LEARN TAB ----------
function LearnTab() {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [filter, setFilter] = useState("All");
  const [seen, setSeen] = useState({});

  const tags = ["All", ...Object.keys(TAG_COLORS)];
  const cards = filter === "All" ? FLASHCARDS : FLASHCARDS.filter(c => c.tag === filter);
  const card = cards[idx % cards.length];
  const progress = Object.keys(seen).length;

  function next() { setFlipped(false); setSeen(s => ({ ...s, [card.term]: true })); setTimeout(() => setIdx(i => (i + 1) % cards.length), 120); }
  function prev() { setFlipped(false); setTimeout(() => setIdx(i => (i - 1 + cards.length) % cards.length), 120); }
  function reset() { setSeen({}); setIdx(0); setFlipped(false); }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Filter */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {tags.map(t => (
          <button key={t} onClick={() => { setFilter(t); setIdx(0); setFlipped(false); }} style={{
            background: filter === t ? (TAG_COLORS[t] || "#e2e8f0") : "transparent",
            color: filter === t ? "#fff" : "#94a3b8",
            border: `1px solid ${filter === t ? (TAG_COLORS[t] || "#e2e8f0") : "#334155"}`,
            borderRadius: 20, padding: "4px 14px", fontSize: 12, fontWeight: 600,
            cursor: "pointer", transition: "all 0.2s",
          }}>{t}</button>
        ))}
      </div>

      {/* Progress */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ flex: 1, height: 4, background: "#1e293b", borderRadius: 2 }}>
          <div style={{ width: `${(progress / FLASHCARDS.length) * 100}%`, height: "100%", background: "#10b981", borderRadius: 2, transition: "width 0.4s" }} />
        </div>
        <span style={{ fontSize: 12, color: "#64748b" }}>{progress}/{FLASHCARDS.length}</span>
        <button onClick={reset} style={{ fontSize: 11, color: "#475569", background: "none", border: "none", cursor: "pointer", textDecoration: "underline" }}>reset</button>
      </div>

      {/* Card */}
      <div onClick={() => setFlipped(f => !f)} style={{
        background: flipped ? "#0f2744" : "#0f172a",
        border: `1px solid ${flipped ? "#3b82f6" : "#1e293b"}`,
        borderRadius: 16, padding: "32px 28px", cursor: "pointer",
        minHeight: 200, display: "flex", flexDirection: "column", justifyContent: "space-between",
        transition: "all 0.25s", userSelect: "none",
        boxShadow: flipped ? "0 0 30px #3b82f622" : "none",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <TagBadge tag={card.tag} />
          <span style={{ fontSize: 11, color: "#334155" }}>{idx + 1} / {cards.length}</span>
        </div>

        {!flipped ? (
          <div style={{ textAlign: "center", padding: "20px 0" }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#f1f5f9", letterSpacing: "-0.02em", marginBottom: 12 }}>{card.term}</div>
            <div style={{ fontSize: 13, color: "#475569" }}>แตะเพื่อดูคำอธิบาย</div>
          </div>
        ) : (
          <div style={{ padding: "16px 0" }}>
            {card.def.split("\n").map((line, i) => (
              <div key={i} style={{
                fontSize: line.startsWith("•") ? 13 : 14,
                color: line.startsWith("•") ? "#94a3b8" : "#e2e8f0",
                marginBottom: 6, lineHeight: 1.6,
                fontWeight: i === 0 ? 600 : 400,
              }}>{line}</div>
            ))}
          </div>
        )}

        <div style={{ textAlign: "right", fontSize: 11, color: "#1e3a5f" }}>
          {flipped ? "แตะเพื่อกลับ" : ""}
        </div>
      </div>

      {/* Nav */}
      <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
        <button onClick={prev} style={navBtn("#1e293b", "#94a3b8")}>← ก่อนหน้า</button>
        <button onClick={next} style={navBtn("#10b981", "#fff")}>
          {seen[card.term] ? "ถัดไป →" : "รู้แล้ว ✓"}
        </button>
      </div>
    </div>
  );
}

function navBtn(bg, color) {
  return { background: bg, color, border: "none", borderRadius: 10, padding: "10px 24px", fontSize: 14, fontWeight: 700, cursor: "pointer" };
}

// ---------- PRE-ENTRY TAB ----------
function PreEntryTab() {
  const [checks, setChecks] = useState({});
  const [result, setResult] = useState(null);

  const allItems = SCORING.flatMap(s => s.items);
  const score = allItems.reduce((sum, item) => checks[item.label] ? sum + item.pts : sum, 0);

  const decision = score >= 92 ? { label: "🟢 HIGH CONFLUENCE", sub: "Execute — ideal setup", color: "#10b981", bg: "#052e16" }
    : score >= 75 ? { label: "🟡 MODERATE", sub: "Execute ด้วย reduced size + tight SL", color: "#f59e0b", bg: "#2d1e00" }
    : score >= 58 ? { label: "🟠 LOW CONFLUENCE", sub: "รอ confirmation เพิ่ม", color: "#f97316", bg: "#2c1400" }
    : { label: "🔴 NO TRADE", sub: "Conditions not met — skip", color: "#ef4444", bg: "#1e0606" };

  const gateItems = [
    "HTF Bias ชัดเจน (Daily/4H aligned)", "DOL ระบุได้ (BSL/SSL target ชัด)",
    "HTF POI โดนแล้ว (OB/FVG/BSL/SSL)", "MSS / ChoCH บน LTF เกิดแล้ว",
    "BOS + Displacement ชัดเจน", "FVG/OB ใน Discount (bullish) หรือ Premium (bearish)",
    "อยู่ใน Killzone", "ไม่ใช่ช่วง high-impact news",
  ];
  const gatePassed = gateItems.filter(g => checks[g]).length;

  function toggle(label) { setChecks(c => ({ ...c, [label]: !c[label] })); setResult(null); }
  function reset() { setChecks({}); setResult(null); }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* Score bar */}
      <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 14, padding: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <span style={{ fontSize: 13, color: "#64748b", fontWeight: 700 }}>CONFLUENCE SCORE</span>
          <span style={{ fontSize: 28, fontWeight: 900, color: score >= 92 ? "#10b981" : score >= 75 ? "#f59e0b" : "#ef4444" }}>{score}<span style={{ fontSize: 16, color: "#334155" }}>/115</span></span>
        </div>
        <div style={{ height: 8, background: "#1e293b", borderRadius: 4 }}>
          <div style={{ width: `${(score/115)*100}%`, height: "100%", background: score >= 92 ? "#10b981" : score >= 75 ? "#f59e0b" : score >= 58 ? "#f97316" : "#ef4444", borderRadius: 4, transition: "width 0.4s, background 0.4s" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 11, color: "#334155" }}>
          <span>0</span><span style={{ color: "#ef4444" }}>58</span><span style={{ color: "#f97316" }}>75</span><span style={{ color: "#10b981" }}>92</span><span>115</span>
        </div>
      </div>

      {/* Sections */}
      {SCORING.map(section => {
        const sectionScore = section.items.reduce((s, i) => checks[i.label] ? s + i.pts : s, 0);
        return (
          <div key={section.category} style={{ background: "#0a0f1e", border: "1px solid #1e293b", borderRadius: 12, overflow: "hidden" }}>
            <div style={{ padding: "12px 18px", borderBottom: "1px solid #1e293b", display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontWeight: 800, fontSize: 13, color: "#e2e8f0" }}>{section.category}</span>
              <span style={{ fontSize: 12, color: "#64748b" }}>{sectionScore}/{section.max} pts</span>
            </div>
            {section.items.map(item => (
              <div key={item.label} onClick={() => toggle(item.label)} style={{
                display: "flex", alignItems: "center", gap: 12, padding: "12px 18px",
                cursor: "pointer", borderBottom: "1px solid #0f172a",
                background: checks[item.label] ? "#0d2137" : "transparent",
                transition: "background 0.2s",
              }}>
                <div style={{
                  width: 20, height: 20, borderRadius: 5, flexShrink: 0,
                  border: `2px solid ${checks[item.label] ? "#3b82f6" : "#334155"}`,
                  background: checks[item.label] ? "#3b82f6" : "transparent",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 0.2s",
                }}>
                  {checks[item.label] && <span style={{ color: "#fff", fontSize: 13, lineHeight: 1 }}>✓</span>}
                </div>
                <span style={{ flex: 1, fontSize: 13, color: checks[item.label] ? "#e2e8f0" : "#64748b", transition: "color 0.2s" }}>{item.label}</span>
                <span style={{ fontSize: 12, color: "#10b981", fontWeight: 700 }}>+{item.pts}</span>
              </div>
            ))}
          </div>
        );
      })}

      {/* Gate */}
      <div style={{ background: gatePassed >= 8 ? "#052e16" : "#1e0606", border: `1px solid ${gatePassed >= 8 ? "#10b98133" : "#ef444433"}`, borderRadius: 12, padding: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: gatePassed >= 8 ? "#10b981" : "#ef4444", marginBottom: 4 }}>
          Pre-Entry Gate: {gatePassed}/8 {gatePassed >= 8 ? "✓ PASS" : "✗ FAIL"}
        </div>
        <div style={{ fontSize: 12, color: "#64748b" }}>ต้องผ่าน 8/8 core conditions ก่อน execute</div>
      </div>

      {/* Decision */}
      <div style={{ background: decision.bg, border: `1px solid ${decision.color}33`, borderRadius: 14, padding: 20, textAlign: "center" }}>
        <div style={{ fontSize: 20, fontWeight: 900, color: decision.color, marginBottom: 6 }}>{decision.label}</div>
        <div style={{ fontSize: 13, color: "#94a3b8" }}>{decision.sub}</div>
      </div>

      <button onClick={reset} style={{ background: "#1e293b", color: "#64748b", border: "none", borderRadius: 10, padding: "10px", fontSize: 13, cursor: "pointer", fontWeight: 600 }}>
        Reset Checklist
      </button>
    </div>
  );
}

// ---------- JOURNAL TAB ----------
const EMPTY_ENTRY = { asset: "", tf: "", direction: "Bullish", model: "", entryPrice: "", sl: "", tp: "", rr: "", result: "Win", pnl: "", notes: "", date: new Date().toISOString().slice(0, 10) };

function JournalTab() {
  const [entries, setEntries] = useState([]);
  const [form, setForm] = useState(EMPTY_ENTRY);
  const [view, setView] = useState("list"); // list | add
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadJournal().then(d => { setEntries(d); setLoaded(true); });
  }, []);

  async function addEntry() {
    if (!form.asset || !form.model) return;
    const next = [{ ...form, id: Date.now() }, ...entries];
    setEntries(next);
    await saveJournal(next);
    setForm(EMPTY_ENTRY);
    setView("list");
  }

  async function deleteEntry(id) {
    const next = entries.filter(e => e.id !== id);
    setEntries(next);
    await saveJournal(next);
  }

  const wins = entries.filter(e => e.result === "Win").length;
  const losses = entries.filter(e => e.result === "Loss").length;
  const wr = entries.length > 0 ? Math.round((wins / entries.length) * 100) : 0;

  const field = (label, key, type = "text", opts = null) => (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label style={{ fontSize: 11, color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</label>
      {opts ? (
        <select value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} style={inputStyle}>
          {opts.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : (
        <input type={type} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} style={inputStyle} placeholder={label} />
      )}
    </div>
  );

  if (!loaded) return <div style={{ color: "#334155", textAlign: "center", padding: 40 }}>Loading...</div>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
        {[
          { label: "Trades", val: entries.length, color: "#94a3b8" },
          { label: "Win Rate", val: `${wr}%`, color: "#10b981" },
          { label: "W/L", val: `${wins}/${losses}`, color: "#f59e0b" },
        ].map(s => (
          <div key={s.label} style={{ background: "#0a0f1e", border: "1px solid #1e293b", borderRadius: 10, padding: "14px 12px", textAlign: "center" }}>
            <div style={{ fontSize: 20, fontWeight: 900, color: s.color }}>{s.val}</div>
            <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Toggle */}
      <div style={{ display: "flex", gap: 8 }}>
        {["list", "add"].map(v => (
          <button key={v} onClick={() => setView(v)} style={{
            flex: 1, padding: "10px", borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: "pointer", border: "none",
            background: view === v ? "#3b82f6" : "#1e293b", color: view === v ? "#fff" : "#64748b",
          }}>{v === "list" ? `📋 ประวัติ (${entries.length})` : "＋ บันทึก Trade"}</button>
        ))}
      </div>

      {/* Add Form */}
      {view === "add" && (
        <div style={{ background: "#0a0f1e", border: "1px solid #1e293b", borderRadius: 14, padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {field("Asset", "asset")}
            {field("Timeframe", "tf")}
            {field("Direction", "direction", "text", ["Bullish", "Bearish"])}
            {field("Model", "model", "text", ["Model 1", "Model 2", "Model 3", "Model 4", "Model 5", "LTF SMR", "Box", "Liq Sweep"])}
            {field("Entry Price", "entryPrice")}
            {field("Stop Loss", "sl")}
            {field("Take Profit", "tp")}
            {field("R:R", "rr")}
            {field("Result", "result", "text", ["Win", "Loss", "BE", "Running"])}
            {field("P&L (R)", "pnl")}
            {field("Date", "date", "date")}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label style={{ fontSize: 11, color: "#64748b", fontWeight: 700, textTransform: "uppercase" }}>Notes</label>
            <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={3}
              style={{ ...inputStyle, resize: "vertical" }} placeholder="สิ่งที่เรียนรู้, เหตุผลที่ entry, mistake..." />
          </div>
          <button onClick={addEntry} style={{ background: "#3b82f6", color: "#fff", border: "none", borderRadius: 10, padding: "12px", fontSize: 14, fontWeight: 800, cursor: "pointer" }}>
            บันทึก Trade ✓
          </button>
        </div>
      )}

      {/* List */}
      {view === "list" && (
        entries.length === 0
          ? <div style={{ textAlign: "center", color: "#334155", padding: 40, fontSize: 14 }}>ยังไม่มี trade บันทึกไว้ เริ่มบันทึกได้เลย!</div>
          : entries.map(e => (
            <div key={e.id} style={{
              background: "#0a0f1e", border: `1px solid ${e.result === "Win" ? "#10b98133" : e.result === "Loss" ? "#ef444433" : "#1e293b"}`,
              borderRadius: 12, padding: 16,
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <div>
                  <span style={{ fontWeight: 900, fontSize: 16, color: "#f1f5f9" }}>{e.asset}</span>
                  <span style={{ fontSize: 12, color: "#475569", marginLeft: 8 }}>{e.tf} · {e.date}</span>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{
                    fontSize: 12, fontWeight: 800, padding: "3px 10px", borderRadius: 6,
                    background: e.result === "Win" ? "#052e16" : e.result === "Loss" ? "#1e0606" : "#1e1e2e",
                    color: e.result === "Win" ? "#10b981" : e.result === "Loss" ? "#ef4444" : "#94a3b8",
                  }}>{e.result}</span>
                  <button onClick={() => deleteEntry(e.id)} style={{ background: "none", border: "none", color: "#334155", cursor: "pointer", fontSize: 16, lineHeight: 1 }}>×</button>
                </div>
              </div>
              <div style={{ display: "flex", gap: 16, fontSize: 12, color: "#64748b", flexWrap: "wrap" }}>
                <span>📐 {e.model}</span>
                <span>{e.direction === "Bullish" ? "🟢" : "🔴"} {e.direction}</span>
                {e.rr && <span>⚖️ R:R {e.rr}</span>}
                {e.pnl && <span style={{ color: e.result === "Win" ? "#10b981" : "#ef4444" }}>P&L: {e.pnl}R</span>}
              </div>
              {e.notes && <div style={{ marginTop: 10, fontSize: 12, color: "#475569", borderTop: "1px solid #1e293b", paddingTop: 10 }}>{e.notes}</div>}
            </div>
          ))
      )}
    </div>
  );
}

const inputStyle = {
  background: "#0f172a", border: "1px solid #334155", borderRadius: 8,
  padding: "9px 12px", color: "#e2e8f0", fontSize: 13, outline: "none",
  width: "100%", boxSizing: "border-box",
};

// ============================================================
// APP
// ============================================================
const TABS = [
  { id: "learn", label: "📚 Learn", sub: "Flashcards" },
  { id: "entry", label: "✅ Pre-Entry", sub: "Scorer" },
  { id: "journal", label: "📒 Journal", sub: "Trades" },
];

export default function App() {
  const [tab, setTab] = useState("learn");

  return (
    <div style={{
      minHeight: "100vh", background: "#060b14",
      fontFamily: "'IBM Plex Mono', 'Fira Code', 'Courier New', monospace",
      color: "#e2e8f0",
    }}>
      {/* Header */}
      <div style={{ borderBottom: "1px solid #0f172a", padding: "18px 20px 0" }}>
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          <div style={{ fontSize: 11, color: "#1d4ed8", letterSpacing: "0.15em", fontWeight: 700, marginBottom: 2 }}>ICT SMART MONEY</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: "#f1f5f9", letterSpacing: "-0.03em", marginBottom: 16 }}>Learning Hub</div>
          <div style={{ display: "flex", gap: 4 }}>
            {TABS.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)} style={{
                flex: 1, padding: "10px 8px 14px", border: "none", cursor: "pointer",
                background: "transparent", borderBottom: `2px solid ${tab === t.id ? "#3b82f6" : "transparent"}`,
                transition: "border-color 0.2s",
              }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: tab === t.id ? "#f1f5f9" : "#475569" }}>{t.label}</div>
                <div style={{ fontSize: 10, color: tab === t.id ? "#64748b" : "#1e293b", marginTop: 2 }}>{t.sub}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 600, margin: "0 auto", padding: "24px 16px 60px" }}>
        {tab === "learn" && <LearnTab />}
        {tab === "entry" && <PreEntryTab />}
        {tab === "journal" && <JournalTab />}
      </div>
    </div>
  );
}
