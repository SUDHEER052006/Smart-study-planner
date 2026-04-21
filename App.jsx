import { useState, useEffect, useRef, useCallback } from "react";
import {
  Brain, Flame, Zap, Trophy, GraduationCap, Calendar,
  Play, Pause, RotateCcw, Maximize2, Minimize2, Music,
  Plus, Check, X, Sparkles, Activity, Clock, Target,
  Wind, Coffee, Droplets, Heart, Star, BarChart2, BookOpen
} from "lucide-react";

// ─── CONSTANTS ────────────────────────────────────────────────────────────────

const BREAK_TIPS = [
  { emoji: "🏃", text: "Walk around for 2 minutes", color: "#A3E635" },
  { emoji: "💧", text: "Drink a full glass of water", color: "#60A5FA" },
  { emoji: "🧘", text: "Take 5 slow, deep breaths", color: "#C084FC" },
  { emoji: "👀", text: "20-20-20: look 20 ft away, 20 sec", color: "#F472B6" },
  { emoji: "🤸", text: "Stretch your neck & shoulders", color: "#FB923C" },
  { emoji: "😊", text: "Relax your jaw and smile", color: "#FBBF24" },
];

const SUBJECTS = ["Physics","Maths","Chemistry","Biology","History","English","CS","Economics"];

const WEEK = [
  { d:"Mon", h:3.5 },{ d:"Tue", h:2 },{ d:"Wed", h:4.5 },
  { d:"Thu", h:1.5 },{ d:"Fri", h:5 },{ d:"Sat", h:2.5 },{ d:"Sun", h:0 },
];

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function parseNLP(input) {
  const lo = input.toLowerCase();
  const subj = SUBJECTS.find(s => lo.includes(s.toLowerCase())) || "Study";
  const dm = lo.match(/(\d+)\s*day/); const wm = lo.match(/(\d+)\s*week/);
  const days = wm ? +wm[1]*7 : dm ? +dm[1] : 5;
  return { subj, days };
}

function genSpaced(subj, days) {
  const slots = days <= 3 ? [1,2] : days <= 7 ? [1,2,4,6] : [1,2,4,7,12,20];
  const types = ["📖 First Look","✏️ Practice","🔁 Review","🎯 Mock Test","🚀 Deep Dive","📊 Summary"];
  return slots.filter(d=>d<=days).map((d,i)=>({
    id: Date.now()+i, subj, day:d, type:types[i%types.length],
    color:["#60A5FA","#A3E635","#F472B6","#C084FC","#FB923C"][i%5], status:"todo"
  }));
}

function launchConfetti(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight;
  const pts = Array.from({length:160},()=>({
    x:Math.random()*canvas.width, y:-20,
    vx:(Math.random()-0.5)*10, vy:Math.random()*5+2,
    c:["#60A5FA","#A3E635","#F472B6","#C084FC","#FBBF24"][Math.floor(Math.random()*5)],
    s:Math.random()*9+4, rot:Math.random()*360, rs:(Math.random()-0.5)*10, op:1,
  }));
  let f=0;
  const draw=()=>{
    ctx.clearRect(0,0,canvas.width,canvas.height);
    pts.forEach(p=>{
      p.x+=p.vx; p.y+=p.vy; p.vy+=0.15; p.rot+=p.rs;
      p.op=Math.max(0,1-f/100);
      ctx.save(); ctx.globalAlpha=p.op; ctx.fillStyle=p.c;
      ctx.translate(p.x,p.y); ctx.rotate(p.rot*Math.PI/180);
      ctx.fillRect(-p.s/2,-p.s/3,p.s,p.s*0.55); ctx.restore();
    });
    f++;
    if(f<140) requestAnimationFrame(draw);
    else ctx.clearRect(0,0,canvas.width,canvas.height);
  };
  draw();
}

// ─── PROGRESS RING ────────────────────────────────────────────────────────────

function Ring({ size=80, pct=0, color="#60A5FA", stroke=8, children }) {
  const r=(size-stroke*2)/2, circ=2*Math.PI*r;
  return (
    <div style={{position:"relative",width:size,height:size,flexShrink:0}}>
      <svg width={size} height={size} style={{transform:"rotate(-90deg)",position:"absolute"}}>
        <circle cx={size/2} cy={size/2} r={r} stroke="rgba(255,255,255,0.07)" strokeWidth={stroke} fill="none"/>
        <circle cx={size/2} cy={size/2} r={r} stroke={color} strokeWidth={stroke} fill="none"
          strokeDasharray={circ} strokeDashoffset={circ-(pct/100)*circ}
          strokeLinecap="round"
          style={{transition:"stroke-dashoffset 1s cubic-bezier(.4,0,.2,1)",
            filter:`drop-shadow(0 0 6px ${color}88)`}}/>
      </svg>
      <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",
        justifyContent:"center",flexDirection:"column"}}>
        {children}
      </div>
    </div>
  );
}

// ─── HOURGLASS SAND TIMER ─────────────────────────────────────────────────────

function HourglassSand({ pct=0, mode="work", active=false, large=false, timeLabel="" }) {
  const isWork = mode === "work";
  const sand  = isWork ? "#60A5FA" : "#A3E635";
  const frame = isWork ? "rgba(96,165,250,0.55)" : "rgba(163,230,53,0.55)";
  const uid   = large ? "lg" : "sm";

  const W       = large ? 178 : 76;
  const H       = large ? 248 : 100;
  const cx      = W / 2;
  const topY    = large ? 16  : 7;
  const nkTopY  = large ? 110 : 44;
  const nkBotY  = large ? 134 : 56;
  const botY    = large ? 230 : 93;
  const hwTop   = large ? 70  : 29;
  const hwNeck  = large ? 5   : 2.5;
  const topH    = nkTopY - topY;
  const botH    = botY   - nkBotY;
  const nkH     = nkBotY - nkTopY;

  const fill  = Math.max(0, Math.min(1, 1 - pct / 100));
  const bfill = Math.max(0, Math.min(1,     pct / 100));

  const tSandY = nkTopY - fill  * topH;
  const tSandH = fill   * topH;
  const bSandY = botY   - bfill * botH;
  const bSandH = bfill  * botH;

  const tRat  = topH > 0 ? Math.min(1,(tSandY - topY) / topH) : 0;
  const surfW = hwTop - (hwTop - hwNeck) * tRat;

  const showP    = active && pct < 99.5;
  const pDur     = large ? 0.44 : 0.33;
  const pOffsets = large
    ? [{ dx:0,  delay:0    },{ dx:-2,  delay:0.11 },{ dx:2,  delay:0.23 },{ dx:0,  delay:0.35 }]
    : [{ dx:0,  delay:0    },{ dx:-1,  delay:0.11 },{ dx:1,  delay:0.22 }];

  return (
    <div style={{ position:"relative", display:"inline-block" }}>
      <style>{`
        @keyframes hg_sfp_${uid}{
          0%   { transform:translateY(0);       opacity:1;   }
          65%  { opacity:0.65; }
          100% { transform:translateY(${nkH}px); opacity:0;   }
        }
        @keyframes hg_nglow_${uid}{
          0%,100%{ opacity:0.15; }
          50%    { opacity:0.55; }
        }
        @keyframes hg_surf_${uid}{
          0%,100%{ opacity:0.45; }
          50%    { opacity:0.75; }
        }
        @keyframes hg_appear_${uid}{
          0%  { transform:scale(0.70) rotate(${large?-16:-12}deg); opacity:0; }
          62% { transform:scale(${large?1.04:1.03}) rotate(${large?2:1.5}deg); }
          100%{ transform:scale(1) rotate(0deg); opacity:1; }
        }
      `}</style>

      <div style={{
        animation:`hg_appear_${uid} ${large?0.6:0.45}s cubic-bezier(.34,1.56,.64,1) both`,
      }}>
        <svg
          width={W} height={H}
          viewBox={`0 0 ${W} ${H}`}
          xmlns="http://www.w3.org/2000/svg"
          style={{ overflow:"visible" }}
        >
          <defs>
            <clipPath id={`tC_${uid}`}>
              <polygon points={`${cx-hwTop},${topY} ${cx+hwTop},${topY} ${cx+hwNeck},${nkTopY} ${cx-hwNeck},${nkTopY}`}/>
            </clipPath>
            <clipPath id={`bC_${uid}`}>
              <polygon points={`${cx-hwNeck},${nkBotY} ${cx+hwNeck},${nkBotY} ${cx+hwTop},${botY} ${cx-hwTop},${botY}`}/>
            </clipPath>
            <linearGradient id={`tG_${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor={sand} stopOpacity="0.9"/>
              <stop offset="100%" stopColor={sand} stopOpacity="0.55"/>
            </linearGradient>
            <linearGradient id={`bG_${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor={sand} stopOpacity="0.6"/>
              <stop offset="100%" stopColor={sand} stopOpacity="0.92"/>
            </linearGradient>
            <radialGradient id={`nG_${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%"   stopColor={sand} stopOpacity="0.8"/>
              <stop offset="100%" stopColor={sand} stopOpacity="0"/>
            </radialGradient>
            <linearGradient id={`glassShine_${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%"   stopColor="rgba(255,255,255,0.07)"/>
              <stop offset="100%" stopColor="rgba(255,255,255,0)"/>
            </linearGradient>
          </defs>
          <polygon
            points={`${cx-hwTop},${topY} ${cx+hwTop},${topY} ${cx+hwNeck},${nkTopY} ${cx-hwNeck},${nkTopY}`}
            fill="rgba(255,255,255,0.028)"
          />
          <polygon
            points={`${cx-hwNeck},${nkBotY} ${cx+hwNeck},${nkBotY} ${cx+hwTop},${botY} ${cx-hwTop},${botY}`}
            fill="rgba(255,255,255,0.028)"
          />
          <rect
            x={0} y={tSandY} width={W}
            height={Math.max(0, tSandH + 1)}
            fill={`url(#tG_${uid})`}
            clipPath={`url(#tC_${uid})`}
            style={{ transition:"y 0.96s cubic-bezier(.4,0,.2,1), height 0.96s cubic-bezier(.4,0,.2,1)" }}
          />
          {tSandH > 2 && (
            <line
              x1={cx - surfW + 3} y1={tSandY}
              x2={cx + surfW - 3} y2={tSandY}
              stroke={sand}
              strokeWidth={large ? 1.5 : 1}
              clipPath={`url(#tC_${uid})`}
              style={{
                filter:`drop-shadow(0 -1px ${large?5:3}px ${sand})`,
                animation:`hg_surf_${uid} 2.2s ease-in-out infinite`,
              }}
            />
          )}
          <rect
            x={0} y={bSandY} width={W}
            height={Math.max(0, bSandH)}
            fill={`url(#bG_${uid})`}
            clipPath={`url(#bC_${uid})`}
            style={{ transition:"y 0.96s cubic-bezier(.4,0,.2,1), height 0.96s cubic-bezier(.4,0,.2,1)" }}
          />
          {bSandH > 2 && (
            <line
              x1={cx - (hwNeck + (hwTop - hwNeck) * bfill) + 3}
              y1={bSandY}
              x2={cx + (hwNeck + (hwTop - hwNeck) * bfill) - 3}
              y2={bSandY}
              stroke={sand}
              strokeWidth={large ? 1.5 : 1}
              opacity={0.4}
              clipPath={`url(#bC_${uid})`}
            />
          )}
          {timeLabel && large && (
            <text
              x={cx} y={H / 2 + 4}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={46}
              fontWeight={800}
              fill="rgba(255,255,255,0.93)"
              style={{
                fontFamily:"'Outfit',sans-serif",
                letterSpacing:"-2px",
                filter:`drop-shadow(0 0 22px ${sand}) drop-shadow(0 0 8px ${sand}88)`,
              }}
            >
              {timeLabel}
            </text>
          )}
          {showP && (
            <ellipse
              cx={cx} cy={(nkTopY + nkBotY) / 2}
              rx={hwNeck + (large ? 6 : 3)}
              ry={nkH / 2 + (large ? 5 : 2.5)}
              fill={`url(#nG_${uid})`}
              style={{ animation:`hg_nglow_${uid} 0.5s ease-in-out infinite` }}
            />
          )}
          {showP && pOffsets.map((p, i) => (
            <circle
              key={i}
              cx={cx + p.dx}
              cy={nkTopY + 1}
              r={large ? 2.3 : 1.3}
              fill={sand}
              style={{ animation:`hg_sfp_${uid} ${pDur}s ${p.delay}s ease-in infinite` }}
            />
          ))}
          <polygon
            points={`${cx-hwTop},${topY} ${cx+hwTop},${topY} ${cx+hwNeck},${nkTopY} ${cx-hwNeck},${nkTopY}`}
            fill="none"
            stroke={frame}
            strokeWidth={large ? 2 : 1.5}
            strokeLinejoin="round"
            style={{ filter:`drop-shadow(0 0 ${large?9:5}px ${sand}55)` }}
          />
          <polygon
            points={`${cx-hwNeck},${nkBotY} ${cx+hwNeck},${nkBotY} ${cx+hwTop},${botY} ${cx-hwTop},${botY}`}
            fill="none"
            stroke={frame}
            strokeWidth={large ? 2 : 1.5}
            strokeLinejoin="round"
            style={{ filter:`drop-shadow(0 0 ${large?9:5}px ${sand}55)` }}
          />
          <rect
            x={cx - hwTop - (large ? 5 : 2.5)}
            y={topY - (large ? 6 : 3.5)}
            width={(hwTop + (large ? 5 : 2.5)) * 2}
            height={large ? 6 : 3.5}
            rx={large ? 3 : 2}
            fill={frame}
            style={{ filter:`drop-shadow(0 0 ${large?8:4}px ${sand}99)` }}
          />
          <rect
            x={cx - hwTop - (large ? 5 : 2.5)}
            y={botY + 1}
            width={(hwTop + (large ? 5 : 2.5)) * 2}
            height={large ? 6 : 3.5}
            rx={large ? 3 : 2}
            fill={frame}
            style={{ filter:`drop-shadow(0 0 ${large?8:4}px ${sand}99)` }}
          />
          <line
            x1={cx - hwTop * 0.52} y1={topY + (large ? 13 : 6)}
            x2={cx - hwTop * 0.17} y2={topY + (large ? 34 : 15)}
            stroke="rgba(255,255,255,0.2)"
            strokeWidth={large ? 2 : 1}
            strokeLinecap="round"
            clipPath={`url(#tC_${uid})`}
          />
          <line
            x1={cx - hwTop * 0.35} y1={topY + (large ? 20 : 9)}
            x2={cx - hwTop * 0.15} y2={topY + (large ? 42 : 18)}
            stroke="rgba(255,255,255,0.09)"
            strokeWidth={large ? 1.5 : 0.8}
            strokeLinecap="round"
            clipPath={`url(#tC_${uid})`}
          />
        </svg>
      </div>
    </div>
  );
}

// ─── GLASS CARD (Updated Padding) ──────────────────────────────────────────────

function GCard({ children, style, onClick, glow }) {
  const [pressed, setPressed] = useState(false);
  const [hover,   setHover]   = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseDown={()=>setPressed(true)}
      onMouseUp={()=>setPressed(false)}
      onMouseLeave={()=>{setPressed(false);setHover(false);}}
      onMouseEnter={()=>setHover(true)}
      style={{
        position:"relative",
        overflow:"hidden",
        background: hover ? "rgba(255,255,255,0.055)" : "rgba(255,255,255,0.04)",
        border:`1px solid ${hover ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.09)"}`,
        backdropFilter:"blur(20px)", WebkitBackdropFilter:"blur(20px)",
        borderRadius:20, 
        padding: 28, // INCREASED padding to reduce congestion inside cards
        boxShadow: glow
          ? `0 0 32px ${glow}2a, 0 8px 28px rgba(0,0,0,0.4)`
          : hover
            ? "0 10px 36px rgba(0,0,0,0.5), 0 0 22px rgba(96,165,250,0.07)"
            : "0 4px 20px rgba(0,0,0,0.35)",
        transform: pressed ? "scale(0.97)" : hover ? "translateY(-3px)" : "none",
        transition:"transform 0.2s cubic-bezier(.4,0,.2,1), box-shadow 0.25s, background 0.2s, border-color 0.2s",
        cursor: onClick ? "pointer" : "default",
        ...style,
      }}
    >
      <div style={{
        position:"absolute", top:0, left:0, bottom:0,
        width:"45%",
        background:"linear-gradient(90deg,transparent,rgba(255,255,255,0.05),transparent)",
        transform: hover ? "translateX(350%)" : "translateX(-200%)",
        transition: hover ? "transform 0.7s ease-out" : "transform 0s",
        pointerEvents:"none",
        zIndex:0,
      }}/>
      <div style={{ position:"relative", zIndex:1 }}>{children}</div>
    </div>
  );
}

// ─── PILL BUTTON ──────────────────────────────────────────────────────────────

function Btn({ children, onClick, color="#60A5FA", outline, small, style:sx }) {
  const [p,setP]=useState(false);
  return (
    <button onClick={onClick}
      onMouseDown={()=>setP(true)} onMouseUp={()=>setP(false)} onMouseLeave={()=>setP(false)}
      style={{
        background:outline?`${color}18`:color,
        border:`1px solid ${outline?color+"55":"transparent"}`,
        borderRadius:12, padding:small?"6px 14px":"10px 22px",
        color:outline?color:"#000", fontWeight:700,
        fontSize:small?12:14, cursor:"pointer", fontFamily:"inherit",
        display:"flex",alignItems:"center",gap:6,
        transform:p?"scale(0.93)":"scale(1)",
        transition:"transform 0.1s cubic-bezier(.4,0,.2,1)",
        whiteSpace:"nowrap",
        boxShadow: p ? "none" : outline ? "none" : `0 0 18px ${color}44`,
        ...sx,
      }}>
      {children}
    </button>
  );
}

// ─── KANBAN COLUMN ────────────────────────────────────────────────────────────

function KCol({ label, color, tasks, onDrop, onComplete, onDragStart }) {
  const [over,setOver]=useState(false);
  return (
    <div onDragOver={e=>{e.preventDefault();setOver(true);}}
      onDragLeave={()=>setOver(false)}
      onDrop={()=>{setOver(false);onDrop();}}
      style={{
        background:over?"rgba(96,165,250,0.07)":"rgba(255,255,255,0.02)",
        border:`1px solid ${over?"rgba(96,165,250,0.4)":"rgba(255,255,255,0.06)"}`,
        borderRadius:18, padding:20, minHeight:200,
        transition:"background 0.2s, border 0.2s", flex:1,
      }}>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16}}>
        <div style={{width:8,height:8,borderRadius:"50%",background:color,
          boxShadow:`0 0 8px ${color}`}}/>
        <span style={{fontSize:13,fontWeight:700,color,letterSpacing:0.5}}>{label}</span>
        <span style={{marginLeft:"auto",fontSize:11,color:"rgba(255,255,255,0.3)",
          background:"rgba(255,255,255,0.05)",borderRadius:8,padding:"4px 10px"}}>
          {tasks.length}
        </span>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:12}}>
        {tasks.map(t=>(
          <div key={t.id} draggable onDragStart={()=>onDragStart(t)}
            style={{
              background:`${t.color}10`,border:`1px solid ${t.color}30`,
              borderLeft:`3px solid ${t.color}`,borderRadius:12,
              padding:"14px 16px",cursor:"grab",
              transition:"transform 0.15s, box-shadow 0.15s",
            }}
            onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-2px)";
              e.currentTarget.style.boxShadow="0 6px 20px rgba(0,0,0,0.4)";}}
            onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";
              e.currentTarget.style.boxShadow="none";}}>
            <p style={{fontSize:14,color:"#E2E8F0",lineHeight:1.5,margin:0}}>{t.text}</p>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:10}}>
              <span style={{fontSize:11,color:"rgba(255,255,255,0.25)"}}>drag to move</span>
              {t.status!=="done"&&(
                <button onClick={()=>onComplete(t.id)}
                  style={{background:"rgba(163,230,53,0.12)",border:"1px solid rgba(163,230,53,0.3)",
                    borderRadius:8,padding:"4px 12px",color:"#A3E635",cursor:"pointer",
                    fontSize:12,display:"flex",alignItems:"center",gap:4,fontFamily:"inherit"}}>
                  <Check size={10}/> Done
                </button>
              )}
            </div>
          </div>
        ))}
        {tasks.length===0&&(
          <div style={{textAlign:"center",padding:"32px 0",
            color:"rgba(255,255,255,0.15)",fontSize:13}}>
            Drop here
          </div>
        )}
      </div>
    </div>
  );
}

// ─── POMODORO FULLSCREEN ──────────────────────────────────────────────────────

function PomodoroFS({ mode, active, time, pct, sound, onToggle, onReset, onSound, onExit, breakTip }) {
  const m=String(Math.floor(time/60)).padStart(2,"0");
  const s=String(time%60).padStart(2,"0");
  const isWork=mode==="work";
  const col = isWork ? "#60A5FA" : "#A3E635";
  return (
    <div style={{
      position:"fixed",inset:0,zIndex:1000,
      display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
      fontFamily:"'Outfit',sans-serif",color:"#E2E8F0",overflow:"hidden",
    }}>
      <style>{`
        @keyframes fsBreathe{0%,100%{transform:scale(1)}50%{transform:scale(1.18)}}
        @keyframes fsBreathe2{0%,100%{transform:scale(1)}50%{transform:scale(1.25)}}
        @keyframes fsPulse{0%,100%{opacity:0.8}50%{opacity:1}}
        @keyframes fsRingPulse{
          0%,100%{transform:scale(1);opacity:0.07}
          50%{transform:scale(1.05);opacity:0.14}
        }
      `}</style>

      <div style={{position:"absolute",inset:0,overflow:"hidden"}}>
        <div style={{
          position:"absolute",inset:0,
          background: isWork
            ? "radial-gradient(ellipse at 50% 40%, #0d1e45 0%, #07081a 100%)"
            : "radial-gradient(ellipse at 50% 40%, #0a2018 0%, #07081a 100%)",
        }}/>
        <div style={{
          position:"absolute",
          width:700, height:700, borderRadius:"50%",
          background: isWork ? "rgba(96,165,250,0.065)" : "rgba(163,230,53,0.055)",
          filter:"blur(110px)",
          top:"50%", left:"50%",
          transform:"translate(-50%,-50%)",
          animation:"fsBreathe 4s ease-in-out infinite",
          pointerEvents:"none",
        }}/>
        <div style={{
          position:"absolute",
          width:1000, height:1000, borderRadius:"50%",
          background: isWork ? "rgba(96,165,250,0.03)" : "rgba(163,230,53,0.025)",
          filter:"blur(130px)",
          top:"50%", left:"50%",
          transform:"translate(-50%,-50%)",
          animation:"fsBreathe2 6s ease-in-out infinite reverse",
          pointerEvents:"none",
        }}/>
        {[280,420,560].map((r,i)=>(
          <div key={r} style={{
            position:"absolute",
            width:r, height:r, borderRadius:"50%",
            border:`1px solid ${col}`,
            top:"50%", left:"50%",
            transform:"translate(-50%,-50%)",
            opacity:0.07,
            animation:`fsRingPulse ${4+i}s ${i*0.5}s ease-in-out infinite`,
            pointerEvents:"none",
          }}/>
        ))}
      </div>

      <button onClick={onExit} style={{
        position:"absolute",top:24,right:24,
        background:"rgba(255,255,255,0.07)",
        border:"1px solid rgba(255,255,255,0.12)",
        borderRadius:12,padding:"8px 14px",
        color:"rgba(255,255,255,0.7)",cursor:"pointer",
        display:"flex",alignItems:"center",gap:6,
        fontSize:13,fontFamily:"inherit",
        transition:"background 0.2s",
        zIndex:10,
      }}
        onMouseEnter={e=>e.currentTarget.style.background="rgba(255,255,255,0.12)"}
        onMouseLeave={e=>e.currentTarget.style.background="rgba(255,255,255,0.07)"}>
        <Minimize2 size={14}/> Exit
      </button>

      <p style={{
        fontSize:12,letterSpacing:4,textTransform:"uppercase",
        color:"rgba(255,255,255,0.4)",marginBottom:20,
        position:"relative",zIndex:2,
      }}>
        {isWork ? "🎯 Focus Session" : "☕ Break Time"}
      </p>

      <div style={{
        position:"relative",zIndex:2,
        animation:"fsPulse 4s ease-in-out infinite",
        display:"flex",flexDirection:"column",alignItems:"center",
      }}>
        <HourglassSand
          key={mode}
          pct={pct} mode={mode} active={active}
          large={true}
          timeLabel={`${m}:${s}`}
        />
        <p style={{fontSize:13,color:"rgba(255,255,255,0.35)",marginTop:12,letterSpacing:1}}>
          {isWork ? "stay focused" : "breathe slowly"}
        </p>
      </div>

      <div style={{display:"flex",gap:16,marginTop:32,position:"relative",zIndex:2}}>
        <button onClick={onToggle} style={{
          background:col, border:"none",
          borderRadius:"50%",width:72,height:72,cursor:"pointer",
          display:"flex",alignItems:"center",justifyContent:"center",
          boxShadow:`0 0 50px ${col}55, 0 0 20px ${col}33`,
          transition:"transform 0.12s, box-shadow 0.2s",
        }}
          onMouseEnter={e=>{e.currentTarget.style.transform="scale(1.1)";}}
          onMouseLeave={e=>{e.currentTarget.style.transform="scale(1)";}}
          onMouseDown={e=>e.currentTarget.style.transform="scale(0.92)"}
          onMouseUp={e=>e.currentTarget.style.transform="scale(1)"}>
          {active ? <Pause size={30} color="#000"/> : <Play size={30} color="#000"/>}
        </button>
        <button onClick={onReset} style={{
          background:"rgba(255,255,255,0.08)",
          border:"1px solid rgba(255,255,255,0.14)",
          borderRadius:"50%",width:72,height:72,cursor:"pointer",
          display:"flex",alignItems:"center",justifyContent:"center",
          transition:"background 0.2s, transform 0.12s",
        }}
          onMouseEnter={e=>e.currentTarget.style.background="rgba(255,255,255,0.14)"}
          onMouseLeave={e=>e.currentTarget.style.background="rgba(255,255,255,0.08)"}
          onMouseDown={e=>e.currentTarget.style.transform="scale(0.92)"}
          onMouseUp={e=>e.currentTarget.style.transform="scale(1)"}>
          <RotateCcw size={24} color="rgba(255,255,255,0.75)"/>
        </button>
      </div>

      <div style={{display:"flex",gap:10,marginTop:24,position:"relative",zIndex:2}}>
        {[
          {id:"rain",label:"🌧 Rain"},
          {id:"lofi",label:"🎵 Lo-Fi"},
          {id:"nature",label:"🌿 Nature"}
        ].map(({id,label})=>(
          <button key={id} onClick={()=>onSound(id)} style={{
            background:sound===id?"rgba(96,165,250,0.2)":"rgba(255,255,255,0.05)",
            border:`1px solid ${sound===id?"#60A5FA55":"rgba(255,255,255,0.1)"}`,
            borderRadius:12,padding:"8px 20px",
            color:sound===id?"#60A5FA":"rgba(255,255,255,0.5)",
            cursor:"pointer",fontSize:13,fontFamily:"inherit",
            transition:"all 0.2s",
            boxShadow:sound===id?"0 0 16px rgba(96,165,250,0.2)":"none",
          }}>{label}</button>
        ))}
      </div>

      {!isWork && (
        <div style={{
          marginTop:28,
          background:"rgba(163,230,53,0.08)",
          border:"1px solid rgba(163,230,53,0.22)",
          borderRadius:18,padding:"16px 28px",
          textAlign:"center",maxWidth:290,
          position:"relative",zIndex:2,
          boxShadow:"0 0 30px rgba(163,230,53,0.05)",
        }}>
          <div style={{fontSize:30,marginBottom:6}}>{breakTip.emoji}</div>
          <p style={{fontWeight:700,fontSize:15,color:"#fff",lineHeight:1.4}}>{breakTip.text}</p>
        </div>
      )}
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────

export default function StudyPlanner() {
  const [tasks,setTasks]=useState([
    {id:1,text:"Review Newton's Laws – Chapter 3",status:"todo",color:"#60A5FA"},
    {id:2,text:"Solve 10 Integration problems",status:"doing",color:"#A3E635"},
    {id:3,text:"History essay outline",status:"done",color:"#F472B6"},
    {id:4,text:"Chemistry reaction notes",status:"todo",color:"#C084FC"},
    {id:5,text:"CS binary trees revision",status:"doing",color:"#FB923C"},
  ]);
  const [nlp,setNlp]=useState("");
  const [sched,setSched]=useState([]);
  const [showSched,setShowSched]=useState(false);
  const [pomMode,setPomMode]=useState("work");
  const [pomActive,setPomActive]=useState(false);
  const [pomTime,setPomTime]=useState(25*60);
  const [fullscreen,setFullscreen]=useState(false);
  const [sound,setSound]=useState(null);
  const [streak]=useState(7);
  const [xp,setXp]=useState(340);
  const [level]=useState(3);
  const [completed,setCompleted]=useState(2);
  const [dailyGoal]=useState(5);
  const [goalDone,setGoalDone]=useState(false);
  const [dragItem,setDragItem]=useState(null);
  const [newTask,setNewTask]=useState("");
  const [showAdd,setShowAdd]=useState(false);
  const [breakTip]=useState(BREAK_TIPS[Math.floor(Math.random()*BREAK_TIPS.length)]);
  const [ready,setReady]=useState(false);
  
  const confettiRef=useRef(null);
  const timerRef=useRef(null);
  const audiosRef=useRef(null);

  // ── Audio Initialization ──
  useEffect(() => {
    audiosRef.current = {
      rain: new Audio("https://actions.google.com/sounds/v1/weather/rain_heavy_loud.ogg"),
      lofi: new Audio("https://actions.google.com/sounds/v1/water/waves_crashing_on_rock_beach.ogg"),
      nature: new Audio("https://actions.google.com/sounds/v1/weather/summer_crickets_and_insects.ogg"),
      ding: new Audio("https://actions.google.com/sounds/v1/interfaces/mellow_bell.ogg"),
      tada: new Audio("https://actions.google.com/sounds/v1/magic/magic_chime.ogg"),
      alarm: new Audio("https://actions.google.com/sounds/v1/alarms/digital_watch_alarm_long.ogg")
    };

    audiosRef.current.rain.loop = true;
    audiosRef.current.lofi.loop = true;
    audiosRef.current.nature.loop = true;

    audiosRef.current.rain.volume = 0.5;
    audiosRef.current.lofi.volume = 0.4;
    audiosRef.current.nature.volume = 0.5;
    audiosRef.current.ding.volume = 0.7;
    audiosRef.current.alarm.volume = 0.8;

    setTimeout(()=>setReady(true),80);

    return () => {
      if (audiosRef.current) {
        Object.values(audiosRef.current).forEach(a => {
          a.pause();
          a.src = "";
        });
      }
    };
  }, []);

  useEffect(() => {
    if (!audiosRef.current) return;
    ['rain', 'lofi', 'nature'].forEach(k => {
      audiosRef.current[k].pause();
    });
    if (sound && audiosRef.current[sound]) {
      audiosRef.current[sound].play().catch(e => console.warn("Audio autoplay blocked:", e));
    }
  }, [sound]);

  useEffect(()=>{
    if(pomActive){
      timerRef.current=setInterval(()=>{
        setPomTime(t=>{
          if(t<=1){
            clearInterval(timerRef.current); 
            setPomActive(false);
            if (audiosRef.current) {
              audiosRef.current.alarm.currentTime = 0;
              audiosRef.current.alarm.play().catch(()=>{});
            }
            if(pomMode==="work"){ setPomMode("break"); return 5*60; }
            else{ setPomMode("work"); return 25*60; }
          }
          return t-1;
        });
      },1000);
    }
    return()=>clearInterval(timerRef.current);
  },[pomActive,pomMode]);

  useEffect(()=>{
    if(completed>=dailyGoal&&!goalDone){
      setGoalDone(true);
      if (audiosRef.current) {
        audiosRef.current.tada.currentTime = 0;
        audiosRef.current.tada.play().catch(()=>{});
      }
      setTimeout(()=>launchConfetti(confettiRef.current),300);
    }
  },[completed,dailyGoal,goalDone]);

  const submitNLP=useCallback(()=>{
    if(!nlp.trim()) return;
    const {subj,days}=parseNLP(nlp);
    setSched(genSpaced(subj,days));
    setShowSched(true); setNlp("");
  },[nlp]);

  const completeTask=id=>{
    setTasks(prev=>prev.map(t=>t.id===id?{...t,status:"done"}:t));
    setCompleted(c=>c+1); setXp(x=>x+50);
    if (audiosRef.current) {
      audiosRef.current.ding.currentTime = 0;
      audiosRef.current.ding.play().catch(()=>{});
    }
  };

  const drop=(status)=>{
    if(!dragItem) return;
    const wasNotDone=dragItem.status!=="done";
    setTasks(prev=>prev.map(t=>t.id===dragItem.id?{...t,status}:t));
    
    if(status==="done"&&wasNotDone){ 
      setCompleted(c=>c+1); setXp(x=>x+50); 
      if (audiosRef.current) {
        audiosRef.current.ding.currentTime = 0;
        audiosRef.current.ding.play().catch(()=>{});
      }
    }
    setDragItem(null);
  };

  const addTask=()=>{
    if(!newTask.trim()) return;
    setTasks(prev=>[...prev,{
      id:Date.now(),text:newTask,status:"todo",
      color:["#60A5FA","#A3E635","#F472B6","#C084FC"][Math.floor(Math.random()*4)]
    }]);
    setNewTask(""); setShowAdd(false);
  };

  const pomPct=pomMode==="work"?((25*60-pomTime)/(25*60))*100:((5*60-pomTime)/(5*60))*100;
  const pm=String(Math.floor(pomTime/60)).padStart(2,"0");
  const ps=String(pomTime%60).padStart(2,"0");
  const dailyPct=Math.min(100,(completed/dailyGoal)*100);
  const xpPct=((xp%500)/500)*100;
  const bestDay=WEEK.reduce((a,b)=>a.h>b.h?a:b);
  const maxH=Math.max(...WEEK.map(d=>d.h));

  if(fullscreen) return (
    <PomodoroFS mode={pomMode} active={pomActive} time={pomTime} pct={pomPct}
      sound={sound} breakTip={breakTip}
      onToggle={()=>setPomActive(a=>!a)}
      onReset={()=>{setPomTime(25*60);setPomActive(false);setPomMode("work");}}
      onSound={id=>setSound(s=>s===id?null:id)}
      onExit={()=>setFullscreen(false)}/>
  );

  return (
    <div style={{
      minHeight:"100vh",
      background:"linear-gradient(145deg,#080818 0%,#0c0c22 60%,#080f1e 100%)",
      fontFamily:"'Outfit',sans-serif",color:"#E2E8F0",
      padding:"0 0 60px", // INCREASED bottom padding
      overflowX:"hidden",
      position:"relative",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:3px;}
        ::-webkit-scrollbar-track{background:transparent;}
        ::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.1);border-radius:2px;}
        input,button,textarea{font-family:'Outfit',sans-serif;}
        input::placeholder{color:rgba(255,255,255,0.25);}
        input:focus,textarea:focus{outline:none;}

        @keyframes slideUp{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeIn{from{opacity:0}to{opacity:1}}
        @keyframes popIn{0%{opacity:0;transform:scale(.82)}70%{transform:scale(1.04)}100%{opacity:1;transform:scale(1)}}
        @keyframes glowPulse{0%,100%{opacity:.5}50%{opacity:1}}
        @keyframes orbF1{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(40px,-28px) scale(1.07)}66%{transform:translate(-22px,32px) scale(0.93)}}
        @keyframes orbF2{0%,100%{transform:translate(0,0)}50%{transform:translate(-50px,22px)}}
        @keyframes orbF3{0%,100%{transform:translate(0,0)}50%{transform:translate(28px,-40px)}}
        @keyframes floatUp{
          0%{transform:translateY(0);opacity:0;}
          8%{opacity:0.8;}
          90%{opacity:0.35;}
          100%{transform:translateY(-96vh);opacity:0;}
        }

        .s1{animation:slideUp .5s .08s both}
        .s2{animation:slideUp .5s .16s both}
        .s3{animation:slideUp .5s .24s both}
        .s4{animation:slideUp .5s .32s both}
        .s5{animation:slideUp .5s .40s both}
        .s6{animation:slideUp .5s .48s both}
        .s7{animation:slideUp .5s .56s both}
        .pop{animation:popIn .25s both}

        .orb{position:absolute;border-radius:50%;pointer-events:none;}
        .orb1{width:520px;height:520px;background:rgba(96,165,250,0.042);filter:blur(90px);top:-14%;left:-8%;animation:orbF1 22s ease-in-out infinite;}
        .orb2{width:400px;height:400px;background:rgba(192,132,252,0.04);filter:blur(75px);top:35%;right:-10%;animation:orbF2 28s ease-in-out infinite;}
        .orb3{width:460px;height:460px;background:rgba(163,230,53,0.028);filter:blur(80px);bottom:8%;left:22%;animation:orbF3 33s ease-in-out infinite;}
      `}</style>

      <div style={{position:"fixed",inset:0,pointerEvents:"none",overflow:"hidden",zIndex:0}}>
        <div className="orb orb1"/>
        <div className="orb orb2"/>
        <div className="orb orb3"/>
        {Array.from({length:14},(_,i)=>(
          <div key={i} style={{
            position:"absolute",
            width: i%3===0 ? 3 : 2,
            height: i%3===0 ? 3 : 2,
            borderRadius:"50%",
            background:[
              "rgba(96,165,250,0.5)",
              "rgba(192,132,252,0.45)",
              "rgba(163,230,53,0.4)",
              "rgba(244,114,182,0.4)",
            ][i%4],
            left:`${3+i*7}%`,
            bottom:"-4%",
            animation:`floatUp ${9+i%5}s ${i*0.55}s ease-in-out infinite`,
          }}/>
        ))}
      </div>

      <canvas ref={confettiRef} style={{
        position:"fixed",inset:0,width:"100%",height:"100%",
        pointerEvents:"none",zIndex:9999,
      }}/>

      {/* ─── HEADER: EXPANDED MAX-WIDTH ─────────────────────────────────────── */}
      <div className="s1" style={{
        display:"flex",alignItems:"center",justifyContent:"space-between",
        padding:"32px 40px 0", maxWidth:1536, margin:"0 auto",
        position:"relative",zIndex:2,
      }}>
        <div style={{display:"flex",alignItems:"center",gap:14}}>
          <div style={{
            width:48,height:48,borderRadius:14,
            background:"linear-gradient(135deg,#60A5FA,#C084FC)",
            display:"flex",alignItems:"center",justifyContent:"center",
            boxShadow:"0 0 28px #60A5FA44, 0 0 60px #60A5FA18",
          }}>
            <Brain size={26} color="#fff"/>
          </div>
          <div>
            <h1 style={{fontSize:24,fontWeight:800,letterSpacing:-.5}}>StudyFlow</h1>
            <p style={{fontSize:13,color:"rgba(255,255,255,0.35)",marginTop:-1}}>Smart Planner · AI-Powered</p>
          </div>
        </div>
        <div style={{display:"flex",gap:12,flexWrap:"wrap",justifyContent:"flex-end"}}>
          <div style={{
            display:"flex",alignItems:"center",gap:7,
            background:"rgba(251,146,60,0.12)",border:"1px solid rgba(251,146,60,0.25)",
            borderRadius:14,padding:"9px 18px",
          }}>
            <Flame size={17} color="#FB923C" style={{animation:"glowPulse 2s infinite"}}/>
            <span style={{fontWeight:700,color:"#FB923C",fontSize:15}}>{streak}</span>
            <span style={{fontSize:13,color:"rgba(255,255,255,0.4)"}}>day streak</span>
          </div>
          <div style={{
            display:"flex",alignItems:"center",gap:7,
            background:"rgba(192,132,252,0.12)",border:"1px solid rgba(192,132,252,0.25)",
            borderRadius:14,padding:"9px 18px",
          }}>
            <GraduationCap size={17} color="#C084FC"/>
            <span style={{fontWeight:700,color:"#C084FC",fontSize:15}}>Lv.{level}</span>
            <span style={{fontSize:13,color:"rgba(255,255,255,0.4)"}}>Scholar</span>
          </div>
        </div>
      </div>

      {/* ─── XP BAR: EXPANDED MAX-WIDTH ─────────────────────────────────────── */}
      <div className="s1" style={{padding:"20px 40px 0", maxWidth:1536, margin:"0 auto",position:"relative",zIndex:2}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <Zap size={13} color="#FBBF24"/>
          <div style={{flex:1,height:6,background:"rgba(255,255,255,0.07)",borderRadius:3,overflow:"hidden"}}>
            <div style={{
              height:"100%",width:`${xpPct}%`,
              background:"linear-gradient(90deg,#FBBF24,#F472B6)",
              borderRadius:3,transition:"width 1s cubic-bezier(.4,0,.2,1)",
              boxShadow:"0 0 10px rgba(251,191,36,.5)",
            }}/>
          </div>
          <span style={{fontSize:12,color:"rgba(255,255,255,0.3)",whiteSpace:"nowrap"}}>
            {xp%500}/500 XP → Lv.{level+1}
          </span>
        </div>
      </div>

      <div style={{padding:"28px 40px 0", maxWidth:1536, margin:"0 auto",position:"relative",zIndex:2}}>

        {/* ─── NLP INPUT: INCREASED MARGIN ───────────────────────────────────── */}
        <div className="s2" style={{marginBottom:32}}>
          <div style={{
            display:"flex",gap:12,alignItems:"center",
            background:"rgba(96,165,250,0.06)",
            border:"1px solid rgba(96,165,250,0.28)",
            borderRadius:20,padding:"8px 8px 8px 22px",
            boxShadow:"0 0 40px rgba(96,165,250,0.08)",
            transition:"border-color 0.2s, box-shadow 0.2s",
          }}>
            <Sparkles size={20} color="#60A5FA" style={{flexShrink:0}}/>
            <input value={nlp} onChange={e=>setNlp(e.target.value)}
              onKeyDown={e=>e.key==="Enter"&&submitNLP()}
              placeholder='✨ Tell me your goal… e.g. "Physics exam in 5 days"'
              style={{
                flex:1,background:"transparent",border:"none",
                color:"#E2E8F0",fontSize:16,padding:"12px 0",
              }}/>
            <Btn onClick={submitNLP} style={{borderRadius:15, padding:"12px 24px"}}>Plan It →</Btn>
          </div>
        </div>

        {showSched&&sched.length>0&&(
          <div className="pop" style={{
            background:"rgba(96,165,250,0.05)",border:"1px solid rgba(96,165,250,0.2)",
            borderRadius:18,padding:24,marginBottom:24,
          }}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <Brain size={18} color="#60A5FA"/>
                <span style={{fontWeight:700,color:"#60A5FA",fontSize:15,letterSpacing:.3}}>
                  AI Spaced Repetition Schedule
                </span>
                <span style={{fontSize:12,color:"rgba(255,255,255,0.3)",
                  background:"rgba(96,165,250,0.1)",borderRadius:8,padding:"4px 10px"}}>
                  {sched.length} sessions
                </span>
              </div>
              <button onClick={()=>setShowSched(false)} style={{
                background:"none",border:"none",color:"rgba(255,255,255,0.4)",cursor:"pointer"}}>
                <X size={18}/>
              </button>
            </div>
            <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
              {sched.map((s,i)=>(
                <div key={s.id} style={{
                  background:`${s.color}12`,border:`1px solid ${s.color}35`,
                  borderRadius:14,padding:"12px 18px",
                  animation:`popIn .3s ${i*.07}s both`,
                }}>
                  <div style={{fontSize:11,color:"rgba(255,255,255,0.4)",marginBottom:4}}>Day {s.day}</div>
                  <div style={{fontSize:15,fontWeight:600,color:"#fff"}}>{s.type}</div>
                  <div style={{fontSize:12,color:s.color,marginTop:2}}>{s.subj} · 25 min</div>
                </div>
              ))}
            </div>
            <Btn small onClick={()=>{
              setTasks(p=>[...p,...sched.map(s=>({
                id:s.id,text:`Day ${s.day}: ${s.type} — ${s.subj}`,
                status:"todo",color:s.color
              }))]);
              setShowSched(false);
            }} style={{marginTop:20,borderRadius:12}}>
              <Plus size={15}/> Add All to Board
            </Btn>
          </div>
        )}

        {/* ─── BENTO GRID: INCREASED CARD MIN-WIDTH AND GAP ──────────────────── */}
        <div style={{
          display:"grid",
          gridTemplateColumns:"repeat(auto-fit,minmax(320px,1fr))",
          gap:24, marginBottom:36,
        }}>

          <GCard className="s3" glow={goalDone?"#A3E635":undefined}
            style={{animationDelay:".24s"}}>
            <p style={{fontSize:11,letterSpacing:2,textTransform:"uppercase",
              color:"rgba(255,255,255,0.35)",marginBottom:14}}>Daily Goal</p>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20}}>
              <div>
                <h2 style={{fontSize:28,fontWeight:800,color:"#fff"}}>
                  {completed}/{dailyGoal}
                  <span style={{fontSize:15,fontWeight:500,color:"rgba(255,255,255,0.4)",marginLeft:8}}>tasks</span>
                </h2>
                {goalDone?(
                  <p style={{fontSize:14,color:"#A3E635",fontWeight:600,display:"flex",alignItems:"center",gap:6,marginTop:6}}>
                    <Trophy size={14}/> Daily Champion! +100 XP 🎉
                  </p>
                ):(
                  <p style={{fontSize:14,color:"rgba(255,255,255,0.4)",marginTop:6}}>
                    {dailyGoal-completed} more to go!
                  </p>
                )}
              </div>
              <Ring size={86} pct={dailyPct} color={goalDone?"#A3E635":"#60A5FA"}>
                <span style={{fontSize:18,fontWeight:800,color:"#fff"}}>{Math.round(dailyPct)}%</span>
              </Ring>
            </div>
            <div style={{height:8,background:"rgba(255,255,255,0.07)",borderRadius:4,overflow:"hidden"}}>
              <div style={{
                height:"100%",width:`${dailyPct}%`,borderRadius:4,
                background:goalDone
                  ?"linear-gradient(90deg,#A3E635,#60A5FA)"
                  :"linear-gradient(90deg,#60A5FA,#C084FC)",
                boxShadow:goalDone?"0 0 12px #A3E63555":"0 0 12px #60A5FA55",
                transition:"width 1s cubic-bezier(.4,0,.2,1)",
              }}/>
            </div>
          </GCard>

          <GCard style={{animation:"slideUp .5s .3s both"}}>
            <p style={{fontSize:11,letterSpacing:2,textTransform:"uppercase",
              color:"rgba(255,255,255,0.35)",marginBottom:20}}>This Week</p>
            <div style={{display:"flex",justifyContent:"space-around",gap:10}}>
              {[
                {label:"Focus",val:"82%",pct:82,color:"#60A5FA"},
                {label:"Hours",val:"13h",pct:65,color:"#A3E635"},
                {label:"Tasks",val:"9/10",pct:90,color:"#F472B6"},
              ].map(({label,val,pct,color})=>(
                <div key={label} style={{textAlign:"center"}}>
                  <Ring size={78} pct={pct} color={color} stroke={8}>
                    <span style={{fontSize:15,fontWeight:800,color:"#fff"}}>{val}</span>
                  </Ring>
                  <p style={{fontSize:13,color:"rgba(255,255,255,0.4)",marginTop:10}}>{label}</p>
                </div>
              ))}
            </div>
          </GCard>

          <GCard glow="#60A5FA" style={{animation:"slideUp .5s .38s both"}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
              <div>
                <p style={{fontSize:11,letterSpacing:2,textTransform:"uppercase",
                  color:"rgba(255,255,255,0.35)"}}>Pomodoro</p>
                <p style={{fontSize:14,fontWeight:600,marginTop:4,
                  color:pomMode==="work"?"#60A5FA":"#A3E635"}}>
                  {pomMode==="work" ? "🎯 Focus" : "☕ Break"}
                </p>
              </div>
              <button onClick={()=>setFullscreen(true)} style={{
                background:"rgba(255,255,255,0.06)",border:"1px solid rgba(255,255,255,0.1)",
                borderRadius:12,padding:"10px 12px",cursor:"pointer",color:"rgba(255,255,255,0.6)",
                display:"flex",alignItems:"center",gap:6,fontSize:12,fontFamily:"inherit",
                transition:"background 0.2s",
              }}
                onMouseEnter={e=>e.currentTarget.style.background="rgba(255,255,255,0.1)"}
                onMouseLeave={e=>e.currentTarget.style.background="rgba(255,255,255,0.06)"}>
                <Maximize2 size={14}/> Focus Mode
              </button>
            </div>

            <div style={{display:"flex",alignItems:"center",gap:18}}>
              <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4,flexShrink:0}}>
                <HourglassSand
                  key={pomMode}
                  pct={pomPct}
                  mode={pomMode}
                  active={pomActive}
                  large={false}
                />
                <span style={{
                  fontSize:20,fontWeight:800,color:"#fff",letterSpacing:"-0.5px",
                  textShadow:`0 0 14px ${pomMode==="work"?"#60A5FA88":"#A3E63588"}`,
                }}>
                  {pm}:{ps}
                </span>
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:10,flex:1}}>
                <Btn
                  onClick={()=>setPomActive(a=>!a)}
                  color={pomMode==="work"?"#60A5FA":"#A3E635"}
                  style={{borderRadius:12,justifyContent:"center", padding:"12px 0"}}>
                  {pomActive ? <><Pause size={15}/>Pause</> : <><Play size={15}/>Start</>}
                </Btn>
                <Btn
                  onClick={()=>{setPomTime(25*60);setPomActive(false);setPomMode("work");}}
                  color="#60A5FA" outline small
                  style={{borderRadius:12,justifyContent:"center", padding:"10px 0"}}>
                  <RotateCcw size={13}/>Reset
                </Btn>
              </div>
            </div>
          </GCard>

          <GCard style={{animation:"slideUp .5s .46s both"}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
              <div>
                <p style={{fontSize:11,letterSpacing:2,textTransform:"uppercase",
                  color:"rgba(255,255,255,0.35)"}}>Weekly Delta</p>
                <p style={{fontSize:14,fontWeight:600,color:"#A3E635",marginTop:4}}>
                  ⚡ Best: {bestDay.d} ({bestDay.h}h)
                </p>
              </div>
              <Activity size={20} color="rgba(255,255,255,0.2)"/>
            </div>
            <div style={{display:"flex",gap:8,alignItems:"flex-end",height:76}}>
              {WEEK.map(({d,h})=>(
                <div key={d} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:6}}>
                  <div style={{
                    width:"100%",borderRadius:6,
                    height:`${Math.max(6,(h/maxH)*62)}px`,
                    background:d===bestDay.d
                      ?"linear-gradient(180deg,#A3E635,#60A5FA)"
                      :h>0?"rgba(96,165,250,0.35)":"rgba(255,255,255,0.04)",
                    boxShadow:d===bestDay.d?"0 0 16px rgba(163,230,53,.45)":"none",
                    transition:"height .8s cubic-bezier(.4,0,.2,1)",
                  }}/>
                  <span style={{fontSize:11,color:"rgba(255,255,255,0.35)"}}>{d}</span>
                </div>
              ))}
            </div>
          </GCard>

          <GCard style={{animation:"slideUp .5s .52s both"}}>
            <p style={{fontSize:11,letterSpacing:2,textTransform:"uppercase",
              color:"rgba(255,255,255,0.35)",marginBottom:16}}>Micro-Break Tip</p>
            <div style={{display:"flex",gap:18,alignItems:"center"}}>
              <div style={{fontSize:44,lineHeight:1}}>{breakTip.emoji}</div>
              <div>
                <p style={{fontSize:16,fontWeight:600,color:"#fff",lineHeight:1.45}}>{breakTip.text}</p>
                <p style={{fontSize:13,color:"rgba(255,255,255,0.35)",marginTop:6}}>
                  During your next break
                </p>
              </div>
            </div>
            <div style={{marginTop:20,height:4,background:"rgba(255,255,255,0.06)",borderRadius:2,overflow:"hidden"}}>
              <div style={{
                height:"100%",width:"60%",
                background:`linear-gradient(90deg,${breakTip.color},${breakTip.color}88)`,
                borderRadius:2,
              }}/>
            </div>
          </GCard>

          <GCard style={{animation:"slideUp .5s .58s both"}}>
            <p style={{fontSize:11,letterSpacing:2,textTransform:"uppercase",
              color:"rgba(255,255,255,0.35)",marginBottom:16}}>Ambient Soundscape</p>
            <div style={{display:"flex",gap:10}}>
              {[
                {id:"rain",label:"Rain",icon:"🌧",color:"#60A5FA"},
                {id:"lofi",label:"Lo-Fi",icon:"🎵",color:"#C084FC"},
                {id:"nature",label:"Nature",icon:"🌿",color:"#A3E635"},
              ].map(({id,label,icon,color})=>(
                <button key={id} onClick={()=>setSound(s=>s===id?null:id)} style={{
                  flex:1,background:sound===id?`${color}18`:"rgba(255,255,255,0.03)",
                  border:`1px solid ${sound===id?color+"44":"rgba(255,255,255,0.08)"}`,
                  borderRadius:14,padding:"16px 8px",cursor:"pointer",
                  color:sound===id?color:"rgba(255,255,255,0.5)",
                  fontFamily:"inherit",transition:"all .2s",textAlign:"center",
                  boxShadow:sound===id?`0 0 22px ${color}22`:"none",
                }}>
                  <div style={{fontSize:24,marginBottom:6}}>{icon}</div>
                  <div style={{fontSize:13,fontWeight:600}}>{label}</div>
                  {sound===id&&<div style={{fontSize:11,marginTop:4,color}}>● Playing</div>}
                </button>
              ))}
            </div>
          </GCard>

        </div>

        {/* ─── KANBAN BOARD: INCREASED COLUMN GAP ────────────────────────────── */}
        <div className="s6">
          <div style={{
            display:"flex",alignItems:"center",justifyContent:"space-between",
            marginBottom:20,
          }}>
            <h2 style={{fontSize:20,fontWeight:800,display:"flex",alignItems:"center",gap:10}}>
              <Calendar size={20} color="#60A5FA"/>
              Study Board
              <span style={{fontSize:14,fontWeight:500,color:"rgba(255,255,255,0.3)"}}>
                ({tasks.length} tasks)
              </span>
            </h2>
            <Btn color="#60A5FA" outline onClick={()=>setShowAdd(a=>!a)}>
              <Plus size={15}/> Add Task
            </Btn>
          </div>

          {showAdd&&(
            <div className="pop" style={{display:"flex",gap:12,marginBottom:20}}>
              <input value={newTask} onChange={e=>setNewTask(e.target.value)}
                onKeyDown={e=>e.key==="Enter"&&addTask()}
                autoFocus placeholder="What do you need to study?"
                style={{
                  flex:1,background:"rgba(255,255,255,0.05)",
                  border:"1px solid rgba(96,165,250,0.3)",
                  borderRadius:14,padding:"14px 20px",
                  color:"#E2E8F0",fontSize:15,
                }}/>
              <Btn onClick={addTask}>Add</Btn>
              <button onClick={()=>setShowAdd(false)} style={{
                background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",
                borderRadius:14,padding:"0 18px",color:"rgba(255,255,255,0.5)",cursor:"pointer",
              }}><X size={18}/></button>
            </div>
          )}

          <div style={{display:"flex",gap:24,overflowX:"auto",paddingBottom:10}}>
            {[
              {status:"todo",  label:"📋  To Do",       color:"#60A5FA"},
              {status:"doing", label:"⚡  In Progress",  color:"#FBBF24"},
              {status:"done",  label:"✅  Done",         color:"#A3E635"},
            ].map(({status,label,color})=>(
              <KCol key={status} label={label} color={color}
                tasks={tasks.filter(t=>t.status===status)}
                onDrop={()=>drop(status)}
                onDragStart={setDragItem}
                onComplete={completeTask}/>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}