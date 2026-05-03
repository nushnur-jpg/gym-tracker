import { useState, useEffect } from "react";

const GMT6_OFFSET = 6 * 60 * 60 * 1000;
function getGMT6Date() {
  return new Date(Date.now() + GMT6_OFFSET).toISOString().split("T")[0];
}
const REFERENCE_DATE = new Date("2026-05-04T00:00:00Z");
function getWorkoutDayIndex() {
  const t = new Date(Date.now() + GMT6_OFFSET);
  t.setUTCHours(0, 0, 0, 0);
  const diff = Math.floor((t - REFERENCE_DATE) / 86400000);
  return ((diff % 3) + 3) % 3;
}

const C = {
  primary: "#4F8EF7",
  light:   "#7EB3FF",
  pale:    "#A8CFFF",
  cyan:    "#38BDF8",
  teal:    "#2DD4BF",
  violet:  "#818CF8",
  bg:      "#050912",
  card:    "#0B1120",
  border:  "#141E35",
  text:    "#E0EAFF",
  muted:   "#3A4F70",
};

const WORKOUT_PLAN = {
  warmup: [
    "Treadmill – 10 min","Jump Jacks – 200/300","Floor Crunch",
    "Reverse Crunch","Side Band","Twist – 5 min","AB Machine","Skipping – 150",
  ],
  days: [
    { label:"Day 1", focus:"Chest + Shoulders", color:C.primary, emoji:"🏋️",
      exercises:["Incline M. Press","Flat Fly","Decline Press","M. Shoulder Press","Side Raise","Upright Row","Dumbbell Shrugs"] },
    { label:"Day 2", focus:"Back + Biceps",     color:C.light,   emoji:"🔙",
      exercises:["Pull Down (CF)","Low Row","M. Row","Hyperextension","Barbell Curl","Dumbbell Curl","High Pulley"] },
    { label:"Day 3", focus:"Legs + Triceps",    color:C.pale,    emoji:"🦵",
      exercises:["Smith Squat","Leg Extension","Leg Curl","Calf Raise","Overhead Dumbbell Extension","Machine Dips","Press Down"] },
  ],
};

const DIET_PLAN = [
  { time:"7:00–8:00 AM",  label:"Breakfast",    icon:"🍳", items:["4 Eggs (1 whole + whites)","5–6 Almonds","30–40g Oats (low GI)","Water / Low-fat Milk"] },
  { time:"1:00–2:00 PM",  label:"Lunch",        icon:"🍽️", items:["Rice/Roti (1–2 servings)","Large Chicken / Fish portion","120–150g Vegetables"] },
  { time:"4:30–5:30 PM",  label:"Snack",        icon:"🍎", items:["1 Guava / Apple","5–6 Almonds"], avoid:"No bananas, grapes, or juices" },
  { time:"6:30–8:00 PM",  label:"Post-Workout", icon:"💪", items:["1 Scoop Whey Protein (sugar-free)","1–2 Dates (only if workout was intense)"] },
  { time:"8:30–9:30 PM",  label:"Dinner",       icon:"🌙", items:["120–150g Chicken / Fish / Eggs","Low-GI Vegetables"], avoid:"No rice at night" },
];

const SUPPLEMENTS = [
  "Whey Protein (low carb)","Creatine (5g daily)","Omega-3","Magnesium (insulin sensitivity)",
];

export default function GymTracker() {
  const [mounted, setMounted] = useState(false);
  const [activeTab,          setActiveTab]          = useState("workout");
  const [checkedWarmup,      setCheckedWarmup]      = useState({});
  const [checkedExercises,   setCheckedExercises]   = useState({});
  const [checkedMeals,       setCheckedMeals]       = useState({});
  const [checkedSupplements, setCheckedSupplements] = useState({});
  const [water,              setWater]              = useState(0);
  const [clockStr,           setClockStr]           = useState("");
  const [todayDate,          setTodayDate]          = useState("");
  const [workoutDayIdx,      setWorkoutDayIdx]      = useState(0);

  useEffect(() => {
    setMounted(true);
    setTodayDate(getGMT6Date());
    setWorkoutDayIdx(getWorkoutDayIndex());
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const tick = () => {
      const n = new Date(Date.now() + GMT6_OFFSET);
      setClockStr(
        `${String(n.getUTCHours()).padStart(2,"0")}:${String(n.getUTCMinutes()).padStart(2,"0")}:${String(n.getUTCSeconds()).padStart(2,"0")} GMT+6`
      );
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [mounted]);

  useEffect(() => {
    if (!mounted || !todayDate) return;
    try {
      const w = JSON.parse(localStorage.getItem(`workout_${todayDate}`) || "{}");
      setCheckedWarmup(w.warmup || {});
      setCheckedExercises(w.exercises || {});
      const d = JSON.parse(localStorage.getItem(`diet_${todayDate}`) || "{}");
      setCheckedMeals(d.meals || {});
      setCheckedSupplements(d.supplements || {});
      setWater(d.water || 0);
    } catch {}
  }, [mounted, todayDate]);

  const saveW = (wu, ex) => {
    try { localStorage.setItem(`workout_${todayDate}`, JSON.stringify({ warmup: wu, exercises: ex })); } catch {}
  };
  const saveD = (m, s, w) => {
    try { localStorage.setItem(`diet_${todayDate}`, JSON.stringify({ meals: m, supplements: s, water: w })); } catch {}
  };

  if (!mounted) return <div style={{ background: C.bg, minHeight: "100vh" }} />;

  const currentDay   = WORKOUT_PLAN.days[workoutDayIdx];
  const warmupDone   = Object.values(checkedWarmup).filter(Boolean).length;
  const exerciseDone = Object.values(checkedExercises).filter(Boolean).length;
  const totalEx      = WORKOUT_PLAN.warmup.length + currentDay.exercises.length;
  const mealsDone    = Object.values(checkedMeals).filter(Boolean).length;
  const totalMeals   = DIET_PLAN.reduce((a, m) => a + m.items.length, 0);
  const suppDone     = Object.values(checkedSupplements).filter(Boolean).length;

  const Ring = ({ value, max, color, label, size = 78 }) => {
    const r = (size - 14) / 2, circ = 2 * Math.PI * r, pct = max ? Math.min(value / max, 1) : 0;
    return (
      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
        <svg width={size} height={size}>
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#0d1829" strokeWidth={11}/>
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={11}
            strokeDasharray={circ} strokeDashoffset={circ*(1-pct)} strokeLinecap="round"
            transform={`rotate(-90 ${size/2} ${size/2})`} style={{transition:"stroke-dashoffset 0.5s ease"}}/>
          <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle"
            fill={C.text} fontSize={12} fontWeight="700" fontFamily="'DM Mono',monospace">{value}/{max}</text>
        </svg>
        <span style={{fontSize:10,color:C.muted,fontFamily:"'DM Mono',monospace",textTransform:"uppercase",letterSpacing:1}}>{label}</span>
      </div>
    );
  };

  const CheckItem = ({ id, label, checked, onToggle, avoid }) => (
    <div onClick={() => onToggle(id)} style={{
      display:"flex", alignItems:"flex-start", gap:12, padding:"10px 14px",
      background: checked ? `${C.primary}12` : `${C.border}44`,
      borderRadius:10, cursor:"pointer", marginBottom:6,
      border:`1px solid ${checked ? `${C.primary}55` : C.border}`, transition:"all 0.2s",
    }}>
      <div style={{
        width:20, height:20, borderRadius:6, border:`2px solid ${checked ? C.primary : C.muted}`,
        background: checked ? C.primary : "transparent", flexShrink:0, marginTop:1,
        display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.2s",
      }}>
        {checked && <span style={{color:"#fff",fontSize:11,fontWeight:800}}>✓</span>}
      </div>
      <div>
        <div style={{color:checked?C.muted:C.text,fontSize:14,textDecoration:checked?"line-through":"none",fontFamily:"'DM Sans',sans-serif"}}>
          {label}
        </div>
        {avoid && <div style={{fontSize:11,color:"#f87",marginTop:2}}>🚫 {avoid}</div>}
      </div>
    </div>
  );

  return (
    <div style={{ minHeight:"100vh", background:C.bg, color:C.text, fontFamily:"'DM Sans',sans-serif" }}>

      {/* Header */}
      <div style={{ background:"linear-gradient(160deg,#060e22 0%,#0a1228 100%)", padding:"20px 18px 14px", borderBottom:`1px solid ${C.border}` }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
          <div>
            <div style={{ fontFamily:"'DM Mono',monospace", fontSize:16, fontWeight:700, color:C.primary, letterSpacing:1 }}>
              🏋️ AESTHETIC FITNESS
            </div>
            <div style={{ fontSize:10, color:C.muted, fontFamily:"'DM Mono',monospace", marginTop:3 }}>
              📅 {todayDate} · ⏰ {clockStr}
            </div>
          </div>
          <div style={{ padding:"8px 12px", borderRadius:12, textAlign:"center", background:`${currentDay.color}18`, border:`1px solid ${currentDay.color}44` }}>
            <div style={{ fontFamily:"'DM Mono',monospace", fontSize:12, fontWeight:700, color:currentDay.color }}>
              {currentDay.emoji} {currentDay.label}
            </div>
            <div style={{ fontSize:9, color:C.muted, marginTop:2, fontFamily:"'DM Mono',monospace" }}>{currentDay.focus}</div>
          </div>
        </div>

        <div style={{ padding:"7px 12px", background:"#080f1e", borderRadius:8, border:`1px solid ${C.border}`, fontSize:9, color:C.muted, fontFamily:"'DM Mono',monospace", lineHeight:1.8 }}>
          <div>🔄 <span style={{color:C.primary}}>Workout</span> — cycles D1→D2→D3 daily, resets at <span style={{color:C.primary}}>12:00 AM GMT+6</span></div>
          <div>🥗 <span style={{color:C.cyan}}>Diet</span> — resets daily at <span style={{color:C.cyan}}>12:00 AM GMT+6</span></div>
        </div>

        <div style={{ display:"flex", gap:10, marginTop:14, justifyContent:"space-around" }}>
          <Ring value={warmupDone+exerciseDone} max={totalEx}           color={C.primary} label="Workout"/>
          <Ring value={mealsDone}               max={totalMeals}        color={C.cyan}    label="Meals"/>
          <Ring value={water}                   max={4}                 color={C.teal}    label="Water L"/>
          <Ring value={suppDone}                max={SUPPLEMENTS.length} color={C.violet} label="Supps"/>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display:"flex", background:"#080f1e", borderBottom:`1px solid ${C.border}` }}>
        {["workout","diet"].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{
            flex:1, padding:13, background: activeTab===tab ? C.primary : "transparent",
            color: activeTab===tab ? "#fff" : C.muted, border:"none", cursor:"pointer",
            fontFamily:"'DM Mono',monospace", fontSize:11, fontWeight:700,
            textTransform:"uppercase", letterSpacing:2, transition:"all 0.2s",
          }}>{tab==="workout" ? "💪 Workout" : "🥗 Diet"}</button>
        ))}
      </div>

      {/* Content */}
      <div style={{ padding:"14px 14px 100px" }}>

        {activeTab==="workout" && <>
          <div style={{ padding:"10px 14px", borderRadius:12, marginBottom:12, background:`${currentDay.color}10`, border:`1px solid ${currentDay.color}30`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <div>
              <div style={{ fontFamily:"'DM Mono',monospace", fontSize:13, fontWeight:700, color:currentDay.color }}>
                {currentDay.emoji} {currentDay.label.toUpperCase()} — {currentDay.focus.toUpperCase()}
              </div>
              <div style={{ fontSize:10, color:C.muted, marginTop:3, fontFamily:"'DM Mono',monospace" }}>4 sets × 20 reps · auto-selected for today</div>
            </div>
            <div style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:C.muted, textAlign:"right" }}>
              {WORKOUT_PLAN.days.map((d,i) => (
                <div key={i} style={{ color:i===workoutDayIdx?d.color:C.muted, fontWeight:i===workoutDayIdx?700:400 }}>
                  {i===workoutDayIdx?"▶ ":""}{d.label}
                </div>
              ))}
            </div>
          </div>

          <div style={{ background:C.card, borderRadius:14, padding:14, marginBottom:12, border:`1px solid ${C.border}` }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:10 }}>
              <div style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:C.light, fontWeight:700, letterSpacing:1 }}>🔥 WARM-UP</div>
              <span style={{ fontSize:10, color:C.muted, fontFamily:"'DM Mono',monospace" }}>{warmupDone}/{WORKOUT_PLAN.warmup.length}</span>
            </div>
            {WORKOUT_PLAN.warmup.map((ex,i) => {
              const id=`wu${i}`;
              return <CheckItem key={i} id={id} label={ex} checked={!!checkedWarmup[id]}
                onToggle={() => { const u={...checkedWarmup,[id]:!checkedWarmup[id]}; setCheckedWarmup(u); saveW(u,checkedExercises); }}/>;
            })}
          </div>

          <div style={{ background:C.card, borderRadius:14, padding:14, border:`1px solid ${C.border}` }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:10 }}>
              <div style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:currentDay.color, fontWeight:700, letterSpacing:1 }}>🎯 {currentDay.focus.toUpperCase()}</div>
              <span style={{ fontSize:10, color:C.muted, fontFamily:"'DM Mono',monospace" }}>{exerciseDone}/{currentDay.exercises.length}</span>
            </div>
            {currentDay.exercises.map((ex,i) => {
              const id=`ex${i}`;
              return <CheckItem key={i} id={id} label={ex} checked={!!checkedExercises[id]}
                onToggle={() => { const u={...checkedExercises,[id]:!checkedExercises[id]}; setCheckedExercises(u); saveW(checkedWarmup,u); }}/>;
            })}
          </div>
        </>}

        {activeTab==="diet" && <>
          <div style={{ background:C.card, borderRadius:14, padding:14, marginBottom:12, border:`1px solid ${C.border}` }}>
            <div style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:C.teal, fontWeight:700, letterSpacing:1, marginBottom:12 }}>💧 WATER — TARGET 3–4L / DAY</div>
            <div style={{ display:"flex", gap:5 }}>
              {[0.5,1,1.5,2,2.5,3,3.5,4].map(v => (
                <button key={v} onClick={() => { setWater(v); saveD(checkedMeals,checkedSupplements,v); }} style={{
                  flex:1, padding:"9px 2px", borderRadius:8,
                  border:`2px solid ${water>=v?C.teal:C.border}`,
                  background:water>=v?`${C.teal}18`:"transparent",
                  color:water>=v?C.teal:C.muted,
                  cursor:"pointer", fontFamily:"'DM Mono',monospace", fontSize:9, fontWeight:700, transition:"all 0.2s",
                }}>{v}L</button>
              ))}
            </div>
          </div>

          {DIET_PLAN.map((meal,mi) => (
            <div key={mi} style={{ background:C.card, borderRadius:14, padding:14, marginBottom:10, border:`1px solid ${C.border}` }}>
              <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:10 }}>
                <span style={{ fontSize:18 }}>{meal.icon}</span>
                <div>
                  <div style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:C.cyan, fontWeight:700 }}>{meal.label.toUpperCase()}</div>
                  <div style={{ fontSize:9, color:C.muted, fontFamily:"'DM Mono',monospace" }}>{meal.time}</div>
                </div>
              </div>
              {meal.items.map((item,ii) => {
                const id=`meal${mi}_${ii}`;
                return <CheckItem key={ii} id={id} label={item} checked={!!checkedMeals[id]}
                  onToggle={() => { const u={...checkedMeals,[id]:!checkedMeals[id]}; setCheckedMeals(u); saveD(u,checkedSupplements,water); }}/>;
              })}
              {meal.avoid && <div style={{ marginTop:8, padding:"6px 10px", background:"#1a0010", borderRadius:8, border:"1px solid #33001a", fontSize:11, color:"#f87" }}>🚫 Avoid: {meal.avoid}</div>}
            </div>
          ))}

          <div style={{ background:C.card, borderRadius:14, padding:14, border:`1px solid ${C.border}` }}>
            <div style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:C.violet, fontWeight:700, letterSpacing:1, marginBottom:10 }}>💊 SUPPLEMENTS</div>
            {SUPPLEMENTS.map((s,i) => {
              const id=`supp${i}`;
              return <CheckItem key={i} id={id} label={s} checked={!!checkedSupplements[id]}
                onToggle={() => { const u={...checkedSupplements,[id]:!checkedSupplements[id]}; setCheckedSupplements(u); saveD(checkedMeals,u,water); }}/>;
            })}
          </div>
        </>}
      </div>
    </div>
  );
}
