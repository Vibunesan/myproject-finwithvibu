import { useState, useEffect, useRef } from "react";
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

/* ─────────────────────────── TOKENS ─────────────────────────────── */
const C = {
  bg:"#07090f", surf:"#0c1018", card:"#101520", cardH:"#141c2a",
  b:"#1a2538", bL:"#223050",
  acc:"#10d9a0", accD:"#0cb888", accBg:"#10d9a012", accBd:"#10d9a028",
  gold:"#f0b429", goldBg:"#f0b42912",
  red:"#f45b69", redBg:"#f45b6912",
  blue:"#4e8cff", blueBg:"#4e8cff12",
  pur:"#9d7fea",
  tx:"#e2eaff", txS:"#7a90b8", txD:"#3d506e",
  mn:"'JetBrains Mono','Fira Mono',monospace",
};
const f=(n,s=false)=>{if(s){if(n>=10000000)return`₹${(n/10000000).toFixed(2)} Cr`;if(n>=100000)return`₹${(n/100000).toFixed(1)} L`;if(n>=1000)return`₹${(n/1000).toFixed(0)}K`;return`₹${n}`;}return`₹${Number(n).toLocaleString("en-IN")}`;};
const todayStr=new Date().toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
const monthStr=new Date().toLocaleDateString("en-IN",{month:"long",year:"numeric"});

/* ─────────────────────────── ASSET META ─────────────────────────── */
const ACATS=["Equity","Mutual Funds","Real Estate","Gold & SGBs","EPF / PPF","Fixed Deposit","NPS","Crypto","US Stocks","Cash","Other"];
const ACOL={"Equity":"#4e8cff","Mutual Funds":"#10d9a0","Real Estate":"#9d7fea","Gold & SGBs":"#f0b429","EPF / PPF":"#34d399","Fixed Deposit":"#fb923c","NPS":"#60a5fa","Crypto":"#f472b6","US Stocks":"#a78bfa","Cash":"#94a3b8","Other":"#64748b"};
const ICATS=["Salary","Freelance","Business","Rental Income","Dividends","Interest","Other"];
const ECATS=["Rent","Home Loan EMI","Car EMI","Groceries","Utilities","Dining Out","Entertainment","Transport","Medical","Shopping","Education","Insurance","Other"];

/* ─────────────────────────── HISTORY ────────────────────────────── */
const NWH=[{m:"Jun",v:0},{m:"Jul",v:0},{m:"Aug",v:0},{m:"Sep",v:0},{m:"Oct",v:0},{m:"Nov",v:0},{m:"Dec",v:0},{m:"Jan",v:0},{m:"Feb",v:0}];
const MTH=[{m:"Oct",inc:0,exp:0},{m:"Nov",inc:0,exp:0},{m:"Dec",inc:0,exp:0},{m:"Jan",inc:0,exp:0},{m:"Feb",inc:0,exp:0}];

/* ─────────────────────────── PRIMITIVES ─────────────────────────── */
function Card({ch,s,onClick,hov=false}){const[h,setH]=useState(false);return <div onClick={onClick} onMouseEnter={()=>hov&&setH(true)} onMouseLeave={()=>hov&&setH(false)} style={{background:h?C.cardH:C.card,border:`1px solid ${h?C.bL:C.b}`,borderRadius:14,padding:18,transition:"all .17s",cursor:onClick?"pointer":"default",...s}}>{ch}</div>;}
function Pill({ch,col=C.acc}){return <span style={{background:col+"1e",color:col,border:`1px solid ${col}30`,borderRadius:20,padding:"2px 10px",fontSize:11,fontWeight:700,whiteSpace:"nowrap"}}>{ch}</span>;}
function PBar({pct,col=C.acc,h=6}){return <div style={{background:C.b,borderRadius:99,height:h,overflow:"hidden"}}><div style={{width:`${Math.min(100,pct||0)}%`,height:"100%",background:col,borderRadius:99,transition:"width .6s cubic-bezier(.4,0,.2,1)"}}/></div>;}
function Chip({children,onClick,active}){return <button onClick={onClick} style={{background:active?C.acc:C.b,color:active?"#07090f":C.txS,border:"none",borderRadius:20,padding:"5px 14px",fontSize:12,fontWeight:600,cursor:"pointer",transition:"all .15s",fontFamily:"inherit"}}>{children}</button>;}

const IS={width:"100%",background:C.surf,border:`1px solid ${C.b}`,borderRadius:10,padding:"10px 13px",color:C.tx,fontSize:14,outline:"none",boxSizing:"border-box",fontFamily:"inherit",marginBottom:14};
function FI({label,...p}){return <div><div style={{color:C.txS,fontSize:12,fontWeight:600,marginBottom:5,marginTop:2}}>{label}</div><input {...p} style={{...IS,...p.style}}/></div>;}
function FS({label,opts,...p}){return <div><div style={{color:C.txS,fontSize:12,fontWeight:600,marginBottom:5,marginTop:2}}>{label}</div><select {...p} style={{...IS,...p.style}}>{opts.map(o=><option key={o} value={o}>{o}</option>)}</select></div>;}

function Btn({ch,onClick,v="pri",sz="md",s={}}){
  const[h,setH]=useState(false);
  const base={pri:{bg:C.acc,col:"#07090f"},sec:{bg:C.b,col:C.tx},ghost:{bg:"transparent",col:C.txS,bd:`1px solid ${C.b}`},red:{bg:C.red+"1e",col:C.red}}[v]||{bg:C.acc,col:"#07090f"};
  const pad=sz==="sm"?"5px 12px":sz==="lg"?"13px 32px":sz==="xl"?"16px 40px":"9px 20px";
  const fs=sz==="sm"?12:sz==="lg"||sz==="xl"?16:14;
  return <button onClick={onClick} onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)} style={{background:base.bg,color:base.col,border:base.bd||"none",borderRadius:10,padding:pad,fontWeight:700,fontSize:fs,cursor:"pointer",transition:"all .15s",opacity:h?.83:1,fontFamily:"inherit",whiteSpace:"nowrap",...s}}>{ch}</button>;
}

function Modal({title,onClose,children,wide=false}){
  return <div onClick={onClose} style={{position:"fixed",inset:0,background:"#000c",zIndex:9000,display:"flex",alignItems:"center",justifyContent:"center",backdropFilter:"blur(6px)"}}>
    <div onClick={e=>e.stopPropagation()} style={{background:C.card,border:`1px solid ${C.bL}`,borderRadius:18,padding:28,width:`min(${wide?600:480}px,95vw)`,maxHeight:"88vh",overflowY:"auto",boxShadow:"0 40px 100px #00000099"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:22}}>
        <span style={{color:C.tx,fontWeight:800,fontSize:17}}>{title}</span>
        <button onClick={onClose} style={{background:C.b,border:"none",color:C.txS,borderRadius:8,width:30,height:30,cursor:"pointer",fontSize:14,display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button>
      </div>
      {children}
    </div>
  </div>;
}

function CTip({active,payload,label}){
  if(!active||!payload?.length)return null;
  return <div style={{background:C.surf,border:`1px solid ${C.bL}`,borderRadius:10,padding:"10px 14px",fontSize:12}}>
    <div style={{color:C.txS,marginBottom:5,fontWeight:600}}>{label}</div>
    {payload.map((p,i)=><div key={i} style={{color:p.color,fontWeight:700,fontFamily:C.mn}}>{p.name}: {f(p.value,true)}</div>)}
  </div>;
}

/* ══════════════════════════════════════════════════════════════════
   ONBOARDING — 3 pages
══════════════════════════════════════════════════════════════════ */
function Onboarding({onDone}){
  const[step,setStep]=useState(0);
  const[profile,setProfile]=useState({name:"",base:"INR",monthlySalary:"",monthlyExpenses:"",hasTermInsurance:false,hasMedicalInsurance:false,emergencyGoal:""});

  const steps=[
    <OnboardP1 key="p1" onNext={()=>setStep(1)}/>,
    <OnboardP2 key="p2" profile={profile} setProfile={setProfile} onNext={()=>setStep(2)} onBack={()=>setStep(0)}/>,
    <OnboardP3 key="p3" profile={profile} setProfile={setProfile} onDone={()=>onDone(profile)} onBack={()=>setStep(1)}/>,
  ];

  return(
    <div style={{minHeight:"100vh",background:C.bg,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",fontFamily:"'Outfit','Segoe UI',sans-serif",padding:24,position:"relative",overflow:"hidden"}}>
      {/* BG decoration */}
      <div style={{position:"absolute",top:"-20%",right:"-10%",width:500,height:500,borderRadius:"50%",background:`radial-gradient(circle,${C.acc}08 0%,transparent 70%)`,pointerEvents:"none"}}/>
      <div style={{position:"absolute",bottom:"-15%",left:"-8%",width:400,height:400,borderRadius:"50%",background:`radial-gradient(circle,${C.blue}08 0%,transparent 70%)`,pointerEvents:"none"}}/>

      {/* Progress dots */}
      <div style={{display:"flex",gap:8,marginBottom:32}}>
        {[0,1,2].map(i=><div key={i} style={{width:i===step?24:8,height:8,borderRadius:99,background:i===step?C.acc:C.b,transition:"all .3s"}}/>)}
      </div>

      <div style={{width:"100%",maxWidth:480,animation:"fadeUp .4s ease"}}>
        {steps[step]}
      </div>

      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}`}</style>
    </div>
  );
}

function OnboardP1({onNext}){
  return(
    <div style={{textAlign:"center"}}>
      {/* Logo */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:12,marginBottom:36}}>
        <div style={{width:52,height:52,borderRadius:16,background:`linear-gradient(135deg,${C.acc},${C.accD})`,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:900,fontSize:24,color:"#07090f",fontFamily:C.mn,boxShadow:`0 0 40px ${C.acc}40`}}>₿</div>
        <span style={{color:C.tx,fontWeight:800,fontSize:26,letterSpacing:"-0.03em"}}>FinWithVibu</span>
      </div>

      <div style={{background:C.card,border:`1px solid ${C.b}`,borderRadius:20,padding:36}}>
        <div style={{fontSize:36,marginBottom:16}}>👋</div>
        <h1 style={{color:C.tx,fontSize:24,fontWeight:800,marginBottom:10,letterSpacing:"-0.02em"}}>Welcome to FinWithVibu</h1>
        <p style={{color:C.txS,fontSize:15,lineHeight:1.6,marginBottom:32}}>Your privacy-first net worth tracker. No broker connections, no third-party tracking. Just you and your data.</p>

        <div style={{display:"flex",flexDirection:"column",gap:12,marginBottom:32}}>
          {[
            {icon:"📊",title:"Track assets & liabilities",desc:"20+ Indian asset classes covered"},
            {icon:"🌍",title:"Multi-currency support",desc:"170+ currencies with live FX rates"},
            {icon:"🔒",title:"Private & secure",desc:"Your data is yours — never sold or shared"},
          ].map(f=>(
            <div key={f.title} style={{display:"flex",alignItems:"center",gap:14,background:C.surf,border:`1px solid ${C.b}`,borderRadius:12,padding:"12px 16px",textAlign:"left"}}>
              <span style={{fontSize:22,flexShrink:0}}>{f.icon}</span>
              <div>
                <div style={{color:C.tx,fontWeight:600,fontSize:14}}>{f.title}</div>
                <div style={{color:C.txS,fontSize:12,marginTop:2}}>{f.desc}</div>
              </div>
              <div style={{marginLeft:"auto",color:C.acc,fontSize:16}}>✓</div>
            </div>
          ))}
        </div>

        <Btn ch="Get Started →" onClick={onNext} sz="xl" s={{width:"100%",borderRadius:12,background:`linear-gradient(135deg,${C.acc},${C.accD})`,boxShadow:`0 8px 32px ${C.acc}30`}}/>
        <p style={{color:C.txD,fontSize:12,marginTop:14}}>Free forever for up to 25 assets · No credit card required</p>
      </div>
    </div>
  );
}

function OnboardP2({profile,setProfile,onNext,onBack}){
  const[err,setErr]=useState("");
  const go=()=>{
    if(!profile.name.trim()){setErr("Please enter your name");return;}
    setErr("");onNext();
  };
  return(
    <div style={{background:C.card,border:`1px solid ${C.b}`,borderRadius:20,padding:36}}>
      <div style={{textAlign:"center",marginBottom:28}}>
        <div style={{fontSize:32,marginBottom:12}}>👤</div>
        <h2 style={{color:C.tx,fontSize:22,fontWeight:800,marginBottom:6}}>Set Up Your Profile</h2>
        <p style={{color:C.txS,fontSize:14}}>Tell us a bit about yourself to personalise your experience.</p>
      </div>

      <FI label="Your Name *" value={profile.name} onChange={e=>setProfile({...profile,name:e.target.value})} placeholder="e.g. Vibu"/>
      <FS label="Base Currency" opts={["INR","USD","EUR","SGD","GBP","AUD"]} value={profile.base} onChange={e=>setProfile({...profile,base:e.target.value})}/>
      <FI label="Monthly Take-Home Income (approx)" type="number" value={profile.monthlySalary} onChange={e=>setProfile({...profile,monthlySalary:e.target.value})} placeholder="e.g. 150000"/>
      <FI label="Monthly Expenses (approx)" type="number" value={profile.monthlyExpenses} onChange={e=>setProfile({...profile,monthlyExpenses:e.target.value})} placeholder="e.g. 60000"/>

      {err&&<div style={{color:C.red,fontSize:13,marginBottom:12,marginTop:-8}}>{err}</div>}

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginTop:4}}>
        <Btn ch="← Back" onClick={onBack} v="sec"/>
        <Btn ch="Continue →" onClick={go}/>
      </div>
      <p style={{color:C.txD,fontSize:12,marginTop:14,textAlign:"center"}}>You can always update this later in Settings.</p>
    </div>
  );
}

function OnboardP3({profile,setProfile,onDone,onBack}){
  return(
    <div style={{background:C.card,border:`1px solid ${C.b}`,borderRadius:20,padding:36}}>
      <div style={{textAlign:"center",marginBottom:28}}>
        <div style={{fontSize:32,marginBottom:12}}>🛡️</div>
        <h2 style={{color:C.tx,fontSize:22,fontWeight:800,marginBottom:6}}>Financial Health Setup</h2>
        <p style={{color:C.txS,fontSize:14}}>We'll use this to calculate your essentials score and emergency fund target.</p>
      </div>

      <div style={{marginBottom:14}}>
        <div style={{color:C.txS,fontSize:12,fontWeight:600,marginBottom:10}}>Do you have these essentials?</div>
        <div style={{display:"flex",flexDirection:"column",gap:8}}>
          {[
            {key:"hasTermInsurance",label:"Term Life Insurance",icon:"☂️"},
            {key:"hasMedicalInsurance",label:"Health / Medical Insurance",icon:"🏥"},
          ].map(item=>(
            <div key={item.key} onClick={()=>setProfile({...profile,[item.key]:!profile[item.key]})}
              style={{display:"flex",alignItems:"center",justifyContent:"space-between",background:profile[item.key]?C.accBg:C.surf,border:`1px solid ${profile[item.key]?C.accBd:C.b}`,borderRadius:11,padding:"12px 14px",cursor:"pointer",transition:"all .15s"}}>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <span style={{fontSize:18}}>{item.icon}</span>
                <span style={{color:C.tx,fontWeight:600,fontSize:14}}>{item.label}</span>
              </div>
              <div style={{width:22,height:22,borderRadius:6,background:profile[item.key]?C.acc:C.b,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,color:profile[item.key]?"#07090f":C.txD,transition:"all .15s"}}>{profile[item.key]?"✓":""}</div>
            </div>
          ))}
        </div>
      </div>

      <FI label="Emergency Fund Goal (months of expenses)" type="number" value={profile.emergencyGoal} onChange={e=>setProfile({...profile,emergencyGoal:e.target.value})} placeholder="e.g. 6"/>

      <div style={{background:C.accBg,border:`1px solid ${C.accBd}`,borderRadius:11,padding:"12px 14px",marginBottom:18}}>
        <div style={{fontSize:13,color:C.acc,fontWeight:600,marginBottom:4}}>🎉 You're almost ready!</div>
        <div style={{fontSize:12,color:C.txS}}>You can skip any step. Everything can be updated from your dashboard at any time.</div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
        <Btn ch="← Back" onClick={onBack} v="sec"/>
        <Btn ch="Enter Dashboard →" onClick={onDone} s={{background:`linear-gradient(135deg,${C.acc},${C.accD})`}}/>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   MAIN APP SHELL
══════════════════════════════════════════════════════════════════ */
const TOPNAV=[{id:"overview",label:"Overview"},{id:"wealth",label:"Wealth"},{id:"money",label:"Money"},{id:"plan",label:"Plan"}];
const TOOLS=[{id:"import",label:"Import",icon:"📥"},{id:"install",label:"Install App",icon:"📱"},{id:"feedback",label:"Feedback",icon:"💬"}];

function AppShell({profile,children,activePage,setPage}){
  const[toolOpen,setToolOpen]=useState(false);
  const[proModal,setProModal]=useState(false);
  return(
    <div style={{minHeight:"100vh",background:C.bg,color:C.tx,fontFamily:"'Outfit','Segoe UI',sans-serif",display:"flex",flexDirection:"column"}}>
      {/* TOP NAV */}
      <header style={{background:C.surf,borderBottom:`1px solid ${C.b}`,padding:"0 24px",display:"flex",alignItems:"center",justifyContent:"space-between",height:52,flexShrink:0,position:"sticky",top:0,zIndex:200}}>
        {/* Logo */}
        <div style={{display:"flex",alignItems:"center",gap:10,flexShrink:0}}>
          <div style={{width:30,height:30,borderRadius:8,background:`linear-gradient(135deg,${C.acc},${C.accD})`,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:900,fontSize:14,color:"#07090f",fontFamily:C.mn}}>₿</div>
          <span style={{color:C.tx,fontWeight:800,fontSize:15,letterSpacing:"-0.02em"}}>FinWithVibu</span>
        </div>

        {/* Main Nav */}
        <nav style={{display:"flex",gap:2}}>
          {TOPNAV.map(n=>(
            <button key={n.id} onClick={()=>setPage(n.id)} style={{background:activePage===n.id?C.accBg:"transparent",color:activePage===n.id?C.acc:C.txS,border:"none",borderRadius:8,padding:"6px 16px",fontWeight:activePage===n.id?700:500,fontSize:14,cursor:"pointer",transition:"all .15s",fontFamily:"inherit"}}>
              {n.label}
            </button>
          ))}
        </nav>

        {/* Right */}
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          {/* Tools dropdown */}
          <div style={{position:"relative"}}>
            <button onClick={()=>setToolOpen(s=>!s)} style={{background:C.b,border:"none",color:C.txS,borderRadius:8,padding:"6px 14px",fontWeight:600,fontSize:13,cursor:"pointer",fontFamily:"inherit"}}>Tools ▾</button>
            {toolOpen&&(
              <div style={{position:"absolute",top:"calc(100% + 6px)",right:0,background:C.card,border:`1px solid ${C.bL}`,borderRadius:12,padding:6,minWidth:160,zIndex:300,boxShadow:"0 16px 40px #00000060"}}>
                {TOOLS.map(t=>(
                  <button key={t.id} onClick={()=>setToolOpen(false)} style={{width:"100%",display:"flex",alignItems:"center",gap:10,background:"none",border:"none",color:C.txS,borderRadius:8,padding:"9px 12px",fontSize:13,cursor:"pointer",fontFamily:"inherit",textAlign:"left"}}
                    onMouseEnter={e=>e.currentTarget.style.background=C.b} onMouseLeave={e=>e.currentTarget.style.background="none"}>
                    <span>{t.icon}</span>{t.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Upgrade */}
          <button onClick={()=>setProModal(true)} style={{background:`linear-gradient(135deg,${C.gold},#e8a020)`,color:"#1a0f00",border:"none",borderRadius:8,padding:"6px 14px",fontWeight:700,fontSize:12,cursor:"pointer",fontFamily:"inherit"}}>
            ⭐ Upgrade to Pro
          </button>

          {/* Avatar */}
          <div style={{width:32,height:32,borderRadius:"50%",background:`linear-gradient(135deg,${C.acc},${C.blue})`,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:800,fontSize:14,color:"#07090f",cursor:"pointer"}}>
            {(profile.name||"V").charAt(0).toUpperCase()}
          </div>
          <span style={{color:C.tx,fontSize:13,fontWeight:600}}>{profile.name||"Vibu"}</span>
        </div>
      </header>

      {proModal&&(
        <Modal title="Upgrade to Pro" onClose={()=>setProModal(false)}>
          <div style={{textAlign:"center",padding:"8px 0 16px"}}>
            <div style={{fontSize:40,marginBottom:12}}>⭐</div>
            <div style={{color:C.tx,fontSize:20,fontWeight:800,marginBottom:6}}>FinWithVibu Pro</div>
            <div style={{color:C.txS,fontSize:14,marginBottom:20}}>Unlimited everything — one-time payment</div>
            <div style={{background:`linear-gradient(135deg,${C.goldBg},${C.accBg})`,border:`1px solid ${C.gold}30`,borderRadius:14,padding:20,marginBottom:20}}>
              <div style={{display:"flex",justifyContent:"center",alignItems:"baseline",gap:8,marginBottom:12}}>
                <span style={{color:C.txD,fontSize:16,textDecoration:"line-through"}}>₹1,199</span>
                <span style={{color:C.gold,fontSize:32,fontWeight:800,fontFamily:C.mn}}>₹599</span>
                <span style={{color:C.txS,fontSize:13}}>one-time</span>
              </div>
              <Pill ch="🔥 50% Early Bird — Ends soon" col={C.gold}/>
            </div>
            {["Unlimited assets, liabilities & goals","Unlimited snapshots","Unlimited income & expense tracking","Change base currency","Priority support"].map(f=>(
              <div key={f} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:`1px solid ${C.b}`}}>
                <span style={{color:C.acc}}>✓</span>
                <span style={{color:C.tx,fontSize:14}}>{f}</span>
              </div>
            ))}
            <Btn ch="Get Lifetime Access →" sz="lg" s={{width:"100%",marginTop:20,background:`linear-gradient(135deg,${C.gold},#e8a020)`,color:"#1a0f00",borderRadius:12}}/>
          </div>
        </Modal>
      )}

      <main style={{flex:1}}>{children}</main>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   OVERVIEW PAGE  (exact match to FinBoom layout)
══════════════════════════════════════════════════════════════════ */
function OverviewPage({profile,assets,setAssets,liabilities,income,setIncome,expenses,setExpenses,goals,setGoals,snapshots,setSnapshots,setPage}){
  const totalA=assets.reduce((s,a)=>s+a.val,0);
  const totalL=liabilities.reduce((s,l)=>s+l.outstanding,0);
  const nw=totalA-totalL;
  const totalInc=income.reduce((s,i)=>s+i.amt,0);
  const totalExp=expenses.reduce((s,e)=>s+e.amt,0);
  const savRate=totalInc>0?Math.round((totalInc-totalExp)/totalInc*100):0;
  const invested=assets.filter(a=>["Equity","Mutual Funds","US Stocks","Crypto","NPS"].includes(a.cat)).reduce((s,a)=>s+a.val,0);
  const isEmpty=assets.length===0;
  const noIncome=income.length===0;
  const[addAssetModal,setAddAssetModal]=useState(false);
  const[setupModal,setSetupModal]=useState(false);
  const[snapNote,setSnapNote]=useState("");

  const bycat=assets.reduce((a,x)=>{a[x.cat]=(a[x.cat]||0)+x.val;return a;},{});
  const pieD=Object.entries(bycat).map(([k,v])=>({name:k,value:v})).sort((a,b)=>b.value-a.value);
  const topH=[...assets].sort((a,b)=>b.val-a.val).slice(0,4);

  const takeSnap=()=>{
    const d=new Date();
    setSnapshots(p=>[{id:Date.now(),date:d.toISOString().slice(0,10),label:`${d.toLocaleString("en-IN",{month:"short",year:"numeric"})} Snapshot`,nw,assets:totalA,liab:totalL,note:snapNote||"Manual"},...p]);
    setSnapNote("");
  };

  const healthScore=()=>{
    if(!profile.monthlyExpenses)return null;
    let score=0,max=4;
    if(profile.hasTermInsurance)score++;
    if(profile.hasMedicalInsurance)score++;
    const emgTarget=(parseFloat(profile.monthlyExpenses)||0)*6;
    if(totalA>emgTarget*0.8)score++;
    if(savRate>=20)score++;
    return Math.round(score/max*100);
  };
  const hs=healthScore();

  return(
    <div style={{padding:"20px 24px",maxWidth:1100,margin:"0 auto"}}>
      {addAssetModal&&<QuickAddAsset onClose={()=>setAddAssetModal(false)} onAdd={a=>{setAssets(p=>[...p,a]);setAddAssetModal(false);}}/>}
      {setupModal&&<ProfileSetupModal profile={profile} onClose={()=>setSetupModal(false)}/>}

      {/* ── KPI Row ── */}
      <div style={{marginBottom:20}}>
        <div style={{color:C.txS,fontSize:12,fontWeight:600,letterSpacing:"0.06em",textTransform:"uppercase",marginBottom:4}}>Net Worth · ₹ {profile.base||"INR"}</div>
        <div style={{display:"flex",alignItems:"baseline",gap:12,marginBottom:4}}>
          <span style={{color:C.tx,fontSize:38,fontWeight:800,fontFamily:C.mn,letterSpacing:"-0.03em"}}>{nw===0?"₹0":f(nw,true)}</span>
        </div>
        <div style={{color:C.txS,fontSize:13}}>{todayStr}</div>
        {snapshots.length===0&&(
          <button onClick={takeSnap} style={{background:"none",border:"none",color:C.acc,fontSize:13,fontWeight:600,cursor:"pointer",padding:"6px 0",fontFamily:"inherit"}}>Take your first snapshot →</button>
        )}
      </div>

      {/* ── 5 KPI Cards ── */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:12,marginBottom:20}}>
        {[
          {label:"Assets",val:f(totalA,true),sub:`${assets.length} assets`,col:C.acc,btn:null},
          {label:"Liabilities",val:f(totalL,true),sub:`${liabilities.length} active loans`,col:C.red,btn:null},
          {label:"Invested",val:invested>0?f(invested,true):"—",sub:invested>0?"in market assets":"Add invested amount →",col:C.blue,btn:invested===0?()=>setPage("wealth"):null},
          {label:"Health Score",val:hs!==null?`${hs}%`:"—",sub:hs!==null?(hs>=75?"Good shape 💪":"Needs attention"):"Set up profile →",col:hs===null?C.txD:hs>=75?C.acc:C.gold,btn:hs===null?()=>setSetupModal(true):null},
        ].map(k=>(
          <Card key={k.label} ch={
            <div>
              <div style={{color:C.txS,fontSize:11,fontWeight:600,letterSpacing:"0.06em",textTransform:"uppercase",marginBottom:6}}>{k.label}</div>
              <div style={{color:k.col,fontSize:20,fontWeight:800,fontFamily:C.mn,marginBottom:3}}>{k.val}</div>
              {k.btn
                ?<button onClick={k.btn} style={{background:"none",border:"none",color:C.acc,fontSize:12,fontWeight:600,cursor:"pointer",padding:0,fontFamily:"inherit"}}>{k.sub}</button>
                :<div style={{color:C.txS,fontSize:12}}>{k.sub}</div>
              }
            </div>
          }/>
        ))}
        {/* Savings Rate */}
        <Card ch={<div>
          <div style={{color:C.txS,fontSize:11,fontWeight:600,letterSpacing:"0.06em",textTransform:"uppercase",marginBottom:6}}>Savings Rate</div>
          <div style={{color:savRate>=30?C.acc:savRate>=15?C.gold:C.red,fontSize:20,fontWeight:800,fontFamily:C.mn,marginBottom:3}}>{totalInc>0?`${savRate}%`:"—"}</div>
          <div style={{color:C.txS,fontSize:12}}>{totalInc>0?`Saved ${f(totalInc-totalExp,true)}`:"Add income →"}</div>
        </div>}/>
      </div>

      {/* ── Main 2-col grid ── */}
      <div style={{display:"grid",gridTemplateColumns:"1.5fr 1fr",gap:16,marginBottom:16}}>

        {/* Cashflow */}
        <Card s={{}} ch={
          <div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
              <div>
                <div style={{color:C.tx,fontWeight:700,fontSize:15}}>Cashflow</div>
                <div style={{display:"flex",gap:12,marginTop:4}}>
                  <button onClick={()=>setPage("money")} style={{background:"none",border:"none",color:C.acc,fontSize:12,fontWeight:600,cursor:"pointer",padding:0,fontFamily:"inherit"}}>Income →</button>
                  <button onClick={()=>setPage("money")} style={{background:"none",border:"none",color:C.red,fontSize:12,fontWeight:600,cursor:"pointer",padding:0,fontFamily:"inherit"}}>Expenses →</button>
                </div>
              </div>
              <div style={{color:C.txS,fontSize:12}}>{monthStr}</div>
            </div>
            {income.length===0&&expenses.length===0?(
              <div style={{textAlign:"center",padding:"24px 0"}}>
                <div style={{color:C.txD,fontSize:13,marginBottom:12}}>No transactions for {monthStr}</div>
                <button onClick={()=>setPage("money")} style={{background:"none",border:"none",color:C.acc,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>Add income & expenses →</button>
              </div>
            ):(
              <div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
                  <div style={{background:C.accBg,border:`1px solid ${C.accBd}`,borderRadius:10,padding:12}}>
                    <div style={{color:C.txS,fontSize:11,textTransform:"uppercase",fontWeight:600,marginBottom:4}}>Income</div>
                    <div style={{color:C.acc,fontSize:18,fontWeight:800,fontFamily:C.mn}}>+{f(totalInc,true)}</div>
                  </div>
                  <div style={{background:C.redBg,border:`1px solid ${C.red}28`,borderRadius:10,padding:12}}>
                    <div style={{color:C.txS,fontSize:11,textTransform:"uppercase",fontWeight:600,marginBottom:4}}>Expenses</div>
                    <div style={{color:C.red,fontSize:18,fontWeight:800,fontFamily:C.mn}}>-{f(totalExp,true)}</div>
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={120}>
                  <BarChart data={[{m:"This Month",inc:totalInc,exp:totalExp}]} barGap={4}>
                    <XAxis dataKey="m" tick={{fill:C.txS,fontSize:10}} axisLine={false} tickLine={false}/>
                    <Tooltip content={<CTip/>}/>
                    <Bar dataKey="inc" name="Income" fill={C.acc} radius={[4,4,0,0]}/>
                    <Bar dataKey="exp" name="Expenses" fill={C.red} radius={[4,4,0,0]}/>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        }/>

        {/* Insights */}
        <div style={{display:"flex",flexDirection:"column",gap:12}}>
          <Card ch={
            <div>
              <div style={{color:C.tx,fontWeight:700,fontSize:15,marginBottom:12}}>💡 Insights</div>
              {noIncome?(
                <div>
                  <div style={{color:C.txS,fontSize:13,marginBottom:10}}>No income recorded for {monthStr}.</div>
                  <button onClick={()=>setPage("money")} style={{background:"none",border:"none",color:C.acc,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>Add income →</button>
                </div>
              ):(
                <div style={{display:"flex",flexDirection:"column",gap:8}}>
                  {savRate>=30&&<div style={{background:C.accBg,border:`1px solid ${C.accBd}`,borderRadius:8,padding:"8px 10px",fontSize:12,color:C.acc}}>✅ Great savings rate of {savRate}% this month!</div>}
                  {savRate<30&&savRate>0&&<div style={{background:C.goldBg,border:`1px solid ${C.gold}28`,borderRadius:8,padding:"8px 10px",fontSize:12,color:C.gold}}>⚠️ Savings rate is {savRate}%. Aim for 30%+</div>}
                  {totalExp>totalInc*0.4&&<div style={{background:C.redBg,border:`1px solid ${C.red}28`,borderRadius:8,padding:"8px 10px",fontSize:12,color:C.red}}>💸 Expenses are {Math.round(totalExp/totalInc*100)}% of income</div>}
                  {assets.length<5&&<div style={{background:C.blueBg,border:`1px solid ${C.blue}28`,borderRadius:8,padding:"8px 10px",fontSize:12,color:C.blue}}>📊 Diversify — add more asset classes</div>}
                </div>
              )}
            </div>
          }/>
          <Card ch={
            <div>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                <div style={{color:C.tx,fontWeight:700,fontSize:15}}>Goals</div>
                <button onClick={()=>setPage("plan")} style={{background:"none",border:"none",color:C.acc,fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>Manage →</button>
              </div>
              {goals.length===0?(
                <div style={{color:C.txS,fontSize:13}}>Set goals to track your progress</div>
              ):(
                <div style={{display:"flex",flexDirection:"column",gap:8}}>
                  {goals.slice(0,3).map(g=>{
                    const pct=Math.min(100,Math.round(g.current/g.target*100));
                    return <div key={g.id}><div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:4}}><span style={{color:C.tx}}>{g.emoji} {g.name}</span><span style={{color:g.color,fontFamily:C.mn,fontWeight:700}}>{pct}%</span></div><PBar pct={pct} col={g.color} h={4}/></div>;
                  })}
                </div>
              )}
            </div>
          }/>
        </div>
      </div>

      {/* ── 3-col bottom row ── */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:16,marginBottom:16}}>

        {/* Asset Allocation */}
        <Card ch={
          <div>
            <div style={{color:C.tx,fontWeight:700,fontSize:15,marginBottom:4}}>Asset Allocation</div>
            <div style={{color:C.txS,fontSize:12,marginBottom:12}}>By category</div>
            {isEmpty?(
              <div style={{textAlign:"center",padding:"20px 0",color:C.txS,fontSize:13}}>Add assets to see allocation</div>
            ):(
              <>
                <ResponsiveContainer width="100%" height={120}>
                  <PieChart>
                    <Pie data={pieD} cx="50%" cy="50%" innerRadius={35} outerRadius={55} paddingAngle={2} dataKey="value">
                      {pieD.map(e=><Cell key={e.name} fill={ACOL[e.name]||C.txD}/>)}
                    </Pie>
                    <Tooltip content={({active,payload})=>{if(!active||!payload?.length)return null;const p=payload[0];return <div style={{background:C.surf,border:`1px solid ${C.bL}`,borderRadius:8,padding:"7px 10px",fontSize:11}}><div style={{color:p.payload.fill,fontWeight:700}}>{p.name}</div><div style={{color:C.tx,fontFamily:C.mn}}>{f(p.value,true)}</div></div>;}}/>
                  </PieChart>
                </ResponsiveContainer>
                {pieD.slice(0,4).map(e=>(
                  <div key={e.name} style={{display:"flex",justifyContent:"space-between",marginTop:5}}>
                    <div style={{display:"flex",alignItems:"center",gap:6}}><div style={{width:7,height:7,borderRadius:2,background:ACOL[e.name]||C.txD}}/><span style={{fontSize:11,color:C.txS}}>{e.name}</span></div>
                    <span style={{fontSize:11,color:C.tx,fontFamily:C.mn}}>{((e.value/totalA)*100).toFixed(0)}%</span>
                  </div>
                ))}
              </>
            )}
          </div>
        }/>

        {/* Top Holdings */}
        <Card ch={
          <div>
            <div style={{color:C.tx,fontWeight:700,fontSize:15,marginBottom:12}}>Top Holdings</div>
            {isEmpty?(
              <div style={{textAlign:"center",padding:"20px 0",color:C.txS,fontSize:13}}>Add assets to see top holdings</div>
            ):(
              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                {topH.map((a,i)=>(
                  <div key={a.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      <div style={{width:28,height:28,borderRadius:8,background:(ACOL[a.cat]||C.txD)+"22",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,flexShrink:0}}>
                        {["🥇","🥈","🥉","4️⃣"][i]}
                      </div>
                      <div><div style={{color:C.tx,fontSize:13,fontWeight:600,maxWidth:110,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{a.name}</div><div style={{color:C.txD,fontSize:11}}>{a.cat}</div></div>
                    </div>
                    <div style={{textAlign:"right"}}>
                      <div style={{color:C.tx,fontFamily:C.mn,fontWeight:700,fontSize:13}}>{f(a.val,true)}</div>
                      <div style={{color:C.txS,fontSize:11}}>{totalA>0?((a.val/totalA)*100).toFixed(1):0}%</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        }/>

        {/* Snapshots */}
        <Card ch={
          <div>
            <div style={{color:C.tx,fontWeight:700,fontSize:15,marginBottom:12}}>📸 Snapshots</div>
            {snapshots.length===0?(
              <div>
                <div style={{color:C.txS,fontSize:13,marginBottom:14}}>You haven't taken a snapshot yet. Take one to record your current net worth.</div>
                <div style={{marginBottom:10}}><input value={snapNote} onChange={e=>setSnapNote(e.target.value)} placeholder="Note (optional)" style={{...IS,marginBottom:0,fontSize:12}}/></div>
                <Btn ch="📸 Take Snapshot" onClick={takeSnap} s={{width:"100%"}}/>
              </div>
            ):(
              <div>
                {snapshots.slice(0,3).map((s,i)=>(
                  <div key={s.id} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:i<Math.min(2,snapshots.length-1)?`1px solid ${C.b}`:"none"}}>
                    <div><div style={{color:C.tx,fontSize:13,fontWeight:600}}>{s.label}</div><div style={{color:C.txD,fontSize:11}}>{s.date}</div></div>
                    <div style={{color:C.acc,fontFamily:C.mn,fontWeight:700,fontSize:13}}>{f(s.nw,true)}</div>
                  </div>
                ))}
                <button onClick={takeSnap} style={{background:"none",border:"none",color:C.acc,fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit",marginTop:10,padding:0}}>+ New Snapshot</button>
              </div>
            )}
          </div>
        }/>
      </div>

      {/* ── Empty state prompts ── */}
      {isEmpty&&(
        <Card s={{textAlign:"center",padding:32}} ch={
          <div>
            <div style={{fontSize:36,marginBottom:10}}>📊</div>
            <div style={{color:C.tx,fontWeight:700,fontSize:16,marginBottom:6}}>Add your first asset</div>
            <div style={{color:C.txS,fontSize:14,marginBottom:20}}>Start tracking your net worth by adding an asset.</div>
            <Btn ch="Add Asset" onClick={()=>setAddAssetModal(true)}/>
          </div>
        }/>
      )}
      {noIncome&&(
        <Card s={{marginTop:12,background:C.blueBg,border:`1px solid ${C.blue}28`}} ch={
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div style={{display:"flex",alignItems:"center",gap:12}}>
              <span style={{fontSize:20}}>💡</span>
              <div style={{color:C.tx,fontSize:13}}>Add your income & expenses to unlock personalised health scores and essentials tracking.</div>
            </div>
            <Btn ch="Set Up" onClick={()=>setPage("money")} v="ghost" sz="sm"/>
          </div>
        }/>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   WEALTH PAGE  (Assets + Liabilities tabs)
══════════════════════════════════════════════════════════════════ */
function WealthPage({assets,setAssets,liabilities,setLiabilities}){
  const[tab,setTab]=useState("assets");
  const[filter,setFilter]=useState("All");
  const[addModal,setAddModal]=useState(false);
  const[editItem,setEditItem]=useState(null);
  const[form,setForm]=useState({name:"",cat:"Equity",val:"",cur:"INR",note:""});
  const[lForm,setLForm]=useState({name:"",principal:"",outstanding:"",emi:"",remainingMonths:"",rate:""});
  const[addLiab,setAddLiab]=useState(false);

  const totalA=assets.reduce((s,a)=>s+a.val,0);
  const totalL=liabilities.reduce((s,l)=>s+l.outstanding,0);
  const totalEMI=liabilities.reduce((s,l)=>s+l.emi,0);
  const bycat=assets.reduce((a,x)=>{a[x.cat]=(a[x.cat]||0)+x.val;return a;},{});
  const cats=["All",...new Set(assets.map(a=>a.cat))];
  const filtered=filter==="All"?assets:assets.filter(a=>a.cat===filter);
  const pieD=Object.entries(bycat).map(([k,v])=>({name:k,value:v})).sort((a,b)=>b.value-a.value);

  const openAdd=()=>{setForm({name:"",cat:"Equity",val:"",cur:"INR",note:""});setEditItem(null);setAddModal(true);};
  const openEdit=a=>{setForm({...a,val:String(a.val)});setEditItem(a.id);setAddModal(true);};
  const saveAsset=()=>{
    if(!form.name||!form.val)return;
    const item={...form,val:parseFloat(form.val)};
    if(editItem)setAssets(p=>p.map(a=>a.id===editItem?{...a,...item}:a));
    else setAssets(p=>[...p,{...item,id:Date.now()}]);
    setAddModal(false);
  };
  const delAsset=id=>setAssets(p=>p.filter(a=>a.id!==id));
  const saveLiab=()=>{
    if(!lForm.name||!lForm.outstanding)return;
    setLiabilities(p=>[...p,{...lForm,id:Date.now(),principal:parseFloat(lForm.principal)||0,outstanding:parseFloat(lForm.outstanding),emi:parseFloat(lForm.emi)||0,remainingMonths:parseInt(lForm.remainingMonths)||12,rate:parseFloat(lForm.rate)||0}]);
    setAddLiab(false);setLForm({name:"",principal:"",outstanding:"",emi:"",remainingMonths:"",rate:""});
  };
  const delLiab=id=>setLiabilities(p=>p.filter(l=>l.id!==id));

  return(
    <div style={{padding:"20px 24px",maxWidth:1100,margin:"0 auto"}}>
      {addModal&&(
        <Modal title={editItem?"Edit Asset":"Add Asset"} onClose={()=>setAddModal(false)}>
          <FI label="Asset Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Zerodha Portfolio"/>
          <FS label="Category" opts={ACATS} value={form.cat} onChange={e=>setForm({...form,cat:e.target.value})}/>
          <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:10}}><FI label="Current Value" type="number" value={form.val} onChange={e=>setForm({...form,val:e.target.value})} placeholder="500000"/><FS label="Currency" opts={["INR","USD","EUR","SGD","GBP"]} value={form.cur} onChange={e=>setForm({...form,cur:e.target.value})}/></div>
          <FI label="Note (optional)" value={form.note} onChange={e=>setForm({...form,note:e.target.value})} placeholder="Any notes"/>
          <div style={{display:"flex",gap:10}}><Btn ch={editItem?"Save Changes":"Add Asset"} onClick={saveAsset}/><Btn ch="Cancel" onClick={()=>setAddModal(false)} v="sec"/></div>
        </Modal>
      )}
      {addLiab&&(
        <Modal title="Add Loan / Liability" onClose={()=>setAddLiab(false)}>
          <FI label="Loan Name" value={lForm.name} onChange={e=>setLForm({...lForm,name:e.target.value})} placeholder="Home Loan – HDFC Bank"/>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}><FI label="Original Principal (₹)" type="number" value={lForm.principal} onChange={e=>setLForm({...lForm,principal:e.target.value})} placeholder="4200000"/><FI label="Outstanding (₹)" type="number" value={lForm.outstanding} onChange={e=>setLForm({...lForm,outstanding:e.target.value})} placeholder="1800000"/></div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}><FI label="Monthly EMI" type="number" value={lForm.emi} onChange={e=>setLForm({...lForm,emi:e.target.value})} placeholder="18600"/><FI label="Remaining Months" type="number" value={lForm.remainingMonths} onChange={e=>setLForm({...lForm,remainingMonths:e.target.value})} placeholder="240"/><FI label="Rate %" type="number" value={lForm.rate} onChange={e=>setLForm({...lForm,rate:e.target.value})} placeholder="8.5"/></div>
          <div style={{display:"flex",gap:10}}><Btn ch="Add Loan" onClick={saveLiab}/><Btn ch="Cancel" onClick={()=>setAddLiab(false)} v="sec"/></div>
        </Modal>
      )}

      {/* Tab Header */}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
        <div>
          <div style={{display:"flex",gap:0,background:C.surf,borderRadius:10,padding:4,border:`1px solid ${C.b}`,display:"inline-flex"}}>
            {["assets","liabilities","networth","allocation"].map(t=>(
              <button key={t} onClick={()=>setTab(t)} style={{background:tab===t?C.acc:"transparent",color:tab===t?"#07090f":C.txS,border:"none",borderRadius:7,padding:"6px 14px",fontWeight:tab===t?700:500,fontSize:13,cursor:"pointer",textTransform:"capitalize",transition:"all .15s",fontFamily:"inherit"}}>{t==="networth"?"Net Worth":t.charAt(0).toUpperCase()+t.slice(1)}</button>
            ))}
          </div>
        </div>
        <div style={{display:"flex",gap:10}}>
          <Btn ch="📥 Import" v="sec" sz="sm"/>
          {tab==="assets"&&<Btn ch="+ Add Asset" onClick={openAdd} sz="sm"/>}
          {tab==="liabilities"&&<Btn ch="+ Add Loan" onClick={()=>setAddLiab(true)} sz="sm"/>}
        </div>
      </div>

      {/* ASSETS TAB */}
      {tab==="assets"&&(
        <div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:14}}>
            <div style={{color:C.txS,fontSize:13}}>Assets <span style={{color:C.acc,fontFamily:C.mn,fontWeight:700}}>{f(totalA,true)}</span> · {assets.length} assets</div>
          </div>
          {/* Category summary */}
          {Object.keys(bycat).length>0&&(
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(130px,1fr))",gap:10,marginBottom:14}}>
              {Object.entries(bycat).sort((a,b)=>b[1]-a[1]).map(([cat,val])=>(
                <Card key={cat} hov onClick={()=>setFilter(f2=>f2===cat?"All":cat)} s={{borderLeft:`3px solid ${ACOL[cat]||C.txD}`,cursor:"pointer",background:filter===cat?C.cardH:C.card}}>
                  <div style={{color:C.txS,fontSize:10,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:3}}>{cat}</div>
                  <div style={{color:C.tx,fontFamily:C.mn,fontWeight:700,fontSize:14}}>{f(val,true)}</div>
                  <div style={{color:C.txD,fontSize:11,marginTop:2}}>{((val/totalA)*100).toFixed(1)}%</div>
                </Card>
              ))}
            </div>
          )}
          {/* Filter pills */}
          {cats.length>1&&(
            <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:14}}>
              {cats.map(c=><Chip key={c} children={c} onClick={()=>setFilter(c)} active={filter===c}/>)}
            </div>
          )}
          <Card s={{padding:0,overflow:"hidden"}} ch={
            <>
              <div style={{display:"grid",gridTemplateColumns:"1fr 130px 150px 100px 60px",padding:"10px 18px",borderBottom:`1px solid ${C.b}`}}>
                {["Asset","Category","Value","Ccy",""].map(h=><span key={h} style={{fontSize:11,color:C.txD,fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase"}}>{h}</span>)}
              </div>
              {filtered.length===0&&(
                <div style={{padding:"48px 0",textAlign:"center"}}>
                  <div style={{fontSize:36,marginBottom:10}}>📊</div>
                  <div style={{color:C.tx,fontWeight:700,fontSize:15,marginBottom:6}}>No assets yet</div>
                  <div style={{color:C.txS,fontSize:13,marginBottom:20}}>Add your investments, savings, and properties to see your complete financial picture.</div>
                  <Btn ch="Add Asset" onClick={openAdd}/>
                </div>
              )}
              {filtered.map((a,i)=>(
                <div key={a.id}
                  onMouseEnter={e=>e.currentTarget.style.background=C.surf}
                  onMouseLeave={e=>e.currentTarget.style.background="transparent"}
                  style={{display:"grid",gridTemplateColumns:"1fr 130px 150px 100px 60px",padding:"13px 18px",borderBottom:i<filtered.length-1?`1px solid ${C.b}`:"none",alignItems:"center",transition:"background .12s"}}>
                  <div><div style={{color:C.tx,fontWeight:600,fontSize:14}}>{a.name}</div>{a.note&&<div style={{color:C.txD,fontSize:11,marginTop:2}}>{a.note}</div>}</div>
                  <Pill ch={a.cat} col={ACOL[a.cat]||C.txD}/>
                  <span style={{color:C.tx,fontFamily:C.mn,fontWeight:700,fontSize:14}}>{f(a.val)}</span>
                  <span style={{color:C.txS,fontSize:12}}>{a.cur}</span>
                  <div style={{display:"flex",gap:8}}>
                    <button onClick={()=>openEdit(a)} style={{background:"none",border:"none",color:C.txS,cursor:"pointer",fontSize:14}} onMouseEnter={e=>e.target.style.color=C.acc} onMouseLeave={e=>e.target.style.color=C.txS}>✏️</button>
                    <button onClick={()=>delAsset(a.id)} style={{background:"none",border:"none",color:C.txS,cursor:"pointer",fontSize:14}} onMouseEnter={e=>e.target.style.color=C.red} onMouseLeave={e=>e.target.style.color=C.txS}>🗑</button>
                  </div>
                </div>
              ))}
            </>
          }/>
        </div>
      )}

      {/* LIABILITIES TAB */}
      {tab==="liabilities"&&(
        <div>
          <div style={{color:C.txS,fontSize:13,marginBottom:14}}>Total Debt: <span style={{color:C.red,fontFamily:C.mn,fontWeight:700}}>{f(totalL,true)}</span> · Monthly EMI: <span style={{color:C.gold,fontFamily:C.mn,fontWeight:700}}>{f(totalEMI)}</span></div>
          {liabilities.length===0?(
            <Card s={{textAlign:"center",padding:48}} ch={<div><div style={{fontSize:36,marginBottom:10}}>🏦</div><div style={{color:C.tx,fontWeight:700,fontSize:15,marginBottom:6}}>No liabilities</div><div style={{color:C.txS,fontSize:13,marginBottom:20}}>Track your loans and EMIs here.</div><Btn ch="+ Add Loan" onClick={()=>setAddLiab(true)}/></div>}/>
          ):(
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(290px,1fr))",gap:14}}>
              {liabilities.map(l=>{
                const pp=l.principal>0?Math.round((l.principal-l.outstanding)/l.principal*100):0;
                const yr=Math.floor(l.remainingMonths/12),mo=l.remainingMonths%12;
                return(
                  <Card key={l.id} s={{borderTop:`2px solid ${C.red}`}} ch={
                    <div>
                      <div style={{display:"flex",justifyContent:"space-between",marginBottom:12}}><span style={{fontSize:22}}>🏦</span><button onClick={()=>delLiab(l.id)} style={{background:"none",border:"none",color:C.txD,cursor:"pointer",fontSize:14}} onMouseEnter={e=>e.target.style.color=C.red} onMouseLeave={e=>e.target.style.color=C.txD}>🗑</button></div>
                      <div style={{color:C.tx,fontWeight:700,fontSize:15,marginBottom:2}}>{l.name}</div>
                      {l.rate>0&&<div style={{color:C.txS,fontSize:12,marginBottom:10}}>{l.rate}% p.a.</div>}
                      {l.principal>0&&<><div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:C.txS,marginBottom:4}}><span>Repaid</span><span style={{fontFamily:C.mn,color:C.acc}}>{pp}%</span></div><PBar pct={pp} col={C.acc}/></>}
                      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginTop:12}}>
                        <div style={{background:C.surf,borderRadius:9,padding:10}}><div style={{color:C.txD,fontSize:10,textTransform:"uppercase",fontWeight:600,marginBottom:3}}>Outstanding</div><div style={{color:C.red,fontFamily:C.mn,fontWeight:700,fontSize:14}}>{f(l.outstanding,true)}</div></div>
                        <div style={{background:C.surf,borderRadius:9,padding:10}}><div style={{color:C.txD,fontSize:10,textTransform:"uppercase",fontWeight:600,marginBottom:3}}>Monthly EMI</div><div style={{color:C.gold,fontFamily:C.mn,fontWeight:700,fontSize:14}}>{f(l.emi)}</div></div>
                        <div style={{background:C.surf,borderRadius:9,padding:10,gridColumn:"1/-1"}}><div style={{color:C.txD,fontSize:10,textTransform:"uppercase",fontWeight:600,marginBottom:3}}>Remaining</div><div style={{color:C.tx,fontWeight:600,fontSize:13}}>{yr>0?`${yr}y `:""}{mo>0?`${mo}m`:""} <span style={{color:C.txS,fontSize:11}}>({l.remainingMonths} EMIs)</span></div></div>
                      </div>
                    </div>
                  }/>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* NET WORTH TAB */}
      {tab==="networth"&&(
        <div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14,marginBottom:20}}>
            <Card s={{borderTop:`2px solid ${C.acc}`}} ch={<div><div style={{color:C.txS,fontSize:11,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:6}}>Net Worth</div><div style={{color:C.acc,fontSize:24,fontWeight:800,fontFamily:C.mn}}>{f(totalA-totalL,true)}</div></div>}/>
            <Card ch={<div><div style={{color:C.txS,fontSize:11,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:6}}>Total Assets</div><div style={{color:C.tx,fontSize:24,fontWeight:800,fontFamily:C.mn}}>{f(totalA,true)}</div></div>}/>
            <Card ch={<div><div style={{color:C.txS,fontSize:11,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:6}}>Total Liabilities</div><div style={{color:C.red,fontSize:24,fontWeight:800,fontFamily:C.mn}}>{f(totalL,true)}</div></div>}/>
          </div>
          <Card ch={<div><div style={{color:C.tx,fontWeight:700,fontSize:15,marginBottom:14}}>Net Worth Over Time</div><div style={{color:C.txS,fontSize:13,textAlign:"center",padding:"40px 0"}}>Add assets and take snapshots to see your net worth growth chart here.</div></div>}/>
        </div>
      )}

      {/* ALLOCATION TAB */}
      {tab==="allocation"&&(
        <div>
          {assets.length===0?(
            <Card s={{textAlign:"center",padding:48}} ch={<div><div style={{fontSize:36,marginBottom:10}}>🥧</div><div style={{color:C.tx,fontWeight:700,fontSize:15,marginBottom:6}}>No data yet</div><div style={{color:C.txS,fontSize:13}}>Add assets to see allocation breakdown.</div></div>}/>
          ):(
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
              <Card ch={<div><div style={{color:C.tx,fontWeight:700,fontSize:15,marginBottom:14}}>By Category</div><ResponsiveContainer width="100%" height={220}><PieChart><Pie data={pieD} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={2} dataKey="value">{pieD.map(e=><Cell key={e.name} fill={ACOL[e.name]||C.txD}/>)}</Pie><Tooltip content={({active,payload})=>{if(!active||!payload?.length)return null;const p=payload[0];return <div style={{background:C.surf,border:`1px solid ${C.bL}`,borderRadius:8,padding:"7px 10px",fontSize:11}}><div style={{color:p.payload.fill,fontWeight:700}}>{p.name}</div><div style={{color:C.tx,fontFamily:C.mn}}>{f(p.value,true)} · {((p.value/totalA)*100).toFixed(1)}%</div></div>;}}/></PieChart></ResponsiveContainer></div>}/>
              <Card ch={<div><div style={{color:C.tx,fontWeight:700,fontSize:15,marginBottom:14}}>By Value</div><div style={{display:"flex",flexDirection:"column",gap:10}}>{pieD.map(e=><div key={e.name}><div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}><div style={{display:"flex",alignItems:"center",gap:8}}><div style={{width:10,height:10,borderRadius:3,background:ACOL[e.name]||C.txD,flexShrink:0}}/><span style={{fontSize:13,color:C.tx,fontWeight:500}}>{e.name}</span></div><span style={{fontSize:13,color:C.tx,fontFamily:C.mn,fontWeight:700}}>{f(e.value,true)}</span></div><PBar pct={(e.value/totalA)*100} col={ACOL[e.name]||C.txD} h={4}/></div>)}</div></div>}/>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   MONEY PAGE  (Expenses / Income / Insights)
══════════════════════════════════════════════════════════════════ */
function MoneyPage({income,setIncome,expenses,setExpenses}){
  const[tab,setTab]=useState("expenses");
  const[modal,setModal]=useState(false);
  const[form,setForm]=useState({cat:ECATS[0],amt:"",date:new Date().toISOString().slice(0,10),note:""});
  const list=tab==="expenses"?expenses:income;
  const setList=tab==="expenses"?setExpenses:setIncome;
  const cats=tab==="expenses"?ECATS:ICATS;
  const totalInc=income.reduce((s,i)=>s+i.amt,0);
  const totalExp=expenses.reduce((s,e)=>s+e.amt,0);
  const savRate=totalInc>0?Math.round((totalInc-totalExp)/totalInc*100):0;
  const openAdd=()=>{setForm({cat:cats[0],amt:"",date:new Date().toISOString().slice(0,10),note:""});setModal(true);};
  const save=()=>{if(!form.amt)return;setList(p=>[{...form,id:Date.now(),amt:parseFloat(form.amt)},...p]);setModal(false);};
  const del=id=>setList(p=>p.filter(i=>i.id!==id));
  const bycat=list.reduce((a,x)=>{a[x.cat]=(a[x.cat]||0)+x.amt;return a;},{});
  const COLS=[C.blue,C.acc,C.pur,C.gold,C.red,"#34d399","#fb923c","#f472b6"];
  const pieD=Object.entries(bycat).map(([k,v])=>({name:k,value:v})).sort((a,b)=>b.value-a.value);

  return(
    <div style={{padding:"20px 24px",maxWidth:1100,margin:"0 auto"}}>
      {modal&&(
        <Modal title={`Add ${tab==="expenses"?"Expense":"Income"}`} onClose={()=>setModal(false)}>
          <FS label="Category" opts={cats} value={form.cat} onChange={e=>setForm({...form,cat:e.target.value})}/>
          <FI label="Amount (₹)" type="number" value={form.amt} onChange={e=>setForm({...form,amt:e.target.value})} placeholder="50000"/>
          <FI label="Date" type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/>
          <FI label="Note (optional)" value={form.note} onChange={e=>setForm({...form,note:e.target.value})} placeholder="Brief description"/>
          <div style={{display:"flex",gap:10}}><Btn ch="Add Entry" onClick={save}/><Btn ch="Cancel" onClick={()=>setModal(false)} v="sec"/></div>
        </Modal>
      )}

      {/* Summary KPIs */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14,marginBottom:20}}>
        <Card s={{borderTop:`2px solid ${C.acc}`}} ch={<div><div style={{color:C.txS,fontSize:11,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:6}}>Total Income</div><div style={{color:C.acc,fontSize:22,fontWeight:800,fontFamily:C.mn}}>{f(totalInc,true)}</div><div style={{color:C.txS,fontSize:12,marginTop:2}}>{income.length} entries</div></div>}/>
        <Card s={{borderTop:`2px solid ${C.red}`}} ch={<div><div style={{color:C.txS,fontSize:11,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:6}}>Total Expenses</div><div style={{color:C.red,fontSize:22,fontWeight:800,fontFamily:C.mn}}>{f(totalExp,true)}</div><div style={{color:C.txS,fontSize:12,marginTop:2}}>{expenses.length} entries</div></div>}/>
        <Card s={{borderTop:`2px solid ${savRate>=30?C.acc:C.gold}`}} ch={<div><div style={{color:C.txS,fontSize:11,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:6}}>Savings Rate</div><div style={{color:savRate>=30?C.acc:C.gold,fontSize:22,fontWeight:800,fontFamily:C.mn}}>{totalInc>0?`${savRate}%`:"—"}</div><div style={{color:C.txS,fontSize:12,marginTop:2}}>{totalInc>0?`Saved ${f(totalInc-totalExp,true)}`:"Add income first"}</div></div>}/>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1.6fr 1fr",gap:16,marginBottom:16}}>
        <div>
          {/* Tab + Add */}
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
            <div style={{display:"flex",gap:0,background:C.surf,borderRadius:10,padding:4,border:`1px solid ${C.b}`,display:"inline-flex"}}>
              {["expenses","income","insights"].map(t=>(
                <button key={t} onClick={()=>setTab(t)} style={{background:tab===t?C.acc:"transparent",color:tab===t?"#07090f":C.txS,border:"none",borderRadius:7,padding:"6px 14px",fontWeight:tab===t?700:500,fontSize:13,cursor:"pointer",textTransform:"capitalize",transition:"all .15s",fontFamily:"inherit"}}>{t}</button>
              ))}
            </div>
            {tab!=="insights"&&(
              <div style={{display:"flex",gap:8}}>
                <Btn ch="📥 Import CSV" v="sec" sz="sm"/>
                <Btn ch={`+ Add ${tab==="expenses"?"Expense":"Income"}`} onClick={openAdd} sz="sm"/>
              </div>
            )}
          </div>

          {/* List */}
          {tab!=="insights"&&(
            <Card s={{padding:0,overflow:"hidden"}} ch={
              <>
                <div style={{padding:"10px 18px",borderBottom:`1px solid ${C.b}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <span style={{color:C.tx,fontWeight:700,fontSize:14}}>{tab==="expenses"?"Expenses":"Income"} <span style={{color:C.txD,fontWeight:400,fontSize:13}}>{list.length} entries</span></span>
                  <span style={{color:C.txS,fontSize:12}}>{monthStr}</span>
                </div>
                {list.length===0?(
                  <div style={{padding:"48px 0",textAlign:"center"}}>
                    <div style={{color:C.txD,fontSize:13,marginBottom:8}}>{`No ${tab} recorded yet. Add your first entry above.`}</div>
                  </div>
                ):(
                  list.map((item,i)=>(
                    <div key={item.id}
                      onMouseEnter={e=>e.currentTarget.style.background=C.surf}
                      onMouseLeave={e=>e.currentTarget.style.background="transparent"}
                      style={{padding:"12px 18px",borderBottom:i<list.length-1?`1px solid ${C.b}`:"none",display:"flex",justifyContent:"space-between",alignItems:"center",transition:"background .12s"}}>
                      <div style={{display:"flex",gap:12,alignItems:"center"}}>
                        <div style={{width:36,height:36,borderRadius:10,background:(tab==="expenses"?C.red:C.acc)+"1e",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,flexShrink:0}}>{tab==="expenses"?"💸":"💚"}</div>
                        <div><div style={{color:C.tx,fontWeight:600,fontSize:14}}>{item.cat}</div><div style={{color:C.txS,fontSize:12,marginTop:1}}>{item.note||item.date}</div></div>
                      </div>
                      <div style={{display:"flex",alignItems:"center",gap:14}}>
                        <span style={{color:tab==="expenses"?C.red:C.acc,fontFamily:C.mn,fontWeight:700,fontSize:15}}>{tab==="expenses"?"-":"+"}{f(item.amt)}</span>
                        <button onClick={()=>del(item.id)} style={{background:"none",border:"none",color:C.txD,cursor:"pointer",fontSize:14}} onMouseEnter={e=>e.target.style.color=C.red} onMouseLeave={e=>e.target.style.color=C.txD}>🗑</button>
                      </div>
                    </div>
                  ))
                )}
              </>
            }/>
          )}

          {/* Insights Tab */}
          {tab==="insights"&&(
            <div style={{display:"flex",flexDirection:"column",gap:12}}>
              {totalInc===0&&<Card s={{background:C.blueBg,border:`1px solid ${C.blue}28`}} ch={<div style={{color:C.blue,fontSize:14}}>💡 Add income first to unlock insights.</div>}/>}
              {totalInc>0&&[
                savRate>=30&&{col:C.acc,msg:`✅ Excellent! You saved ${savRate}% (₹${(totalInc-totalExp).toLocaleString("en-IN")}) this month.`},
                savRate<30&&savRate>0&&{col:C.gold,msg:`⚠️ Savings rate is ${savRate}%. Financial advisors recommend saving at least 30% of income.`},
                totalExp>0&&{col:C.blue,msg:`📊 Your top expense category is ${[...expenses].sort((a,b)=>b.amt-a.amt)[0]?.cat||"—"}.`},
                totalExp>totalInc*0.5&&{col:C.red,msg:`🔴 Expenses are over 50% of income. Consider reducing discretionary spends.`},
              ].filter(Boolean).map((ins,i)=>(
                <Card key={i} s={{background:ins.col+"10",border:`1px solid ${ins.col}25`}} ch={<div style={{color:ins.col,fontSize:14,fontWeight:500}}>{ins.msg}</div>}/>
              ))}
            </div>
          )}
        </div>

        {/* Breakdown chart */}
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          {tab!=="insights"&&list.length>0&&(
            <Card ch={<div>
              <div style={{color:C.tx,fontWeight:700,fontSize:14,marginBottom:14}}>{tab==="expenses"?"Expense":"Income"} Breakdown</div>
              <ResponsiveContainer width="100%" height={140}>
                <PieChart>
                  <Pie data={pieD} cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={2} dataKey="value">
                    {pieD.map((_,i)=><Cell key={i} fill={COLS[i%COLS.length]}/>)}
                  </Pie>
                  <Tooltip content={({active,payload})=>{if(!active||!payload?.length)return null;return <div style={{background:C.surf,border:`1px solid ${C.bL}`,borderRadius:8,padding:"7px 10px",fontSize:11}}><div style={{color:payload[0].payload.fill||C.tx,fontWeight:700}}>{payload[0].name}</div><div style={{color:C.tx,fontFamily:C.mn}}>{f(payload[0].value,true)}</div></div>;}}/>
                </PieChart>
              </ResponsiveContainer>
              {pieD.slice(0,5).map((e,i)=>(
                <div key={e.name} style={{display:"flex",justifyContent:"space-between",marginTop:6}}>
                  <div style={{display:"flex",alignItems:"center",gap:5}}><div style={{width:7,height:7,borderRadius:2,background:COLS[i%COLS.length]}}/><span style={{fontSize:11,color:C.txS}}>{e.name}</span></div>
                  <span style={{fontSize:11,color:C.tx,fontFamily:C.mn}}>{f(e.value,true)}</span>
                </div>
              ))}
            </div>}/>
          )}
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   PLAN PAGE  (Essentials + Goals)
══════════════════════════════════════════════════════════════════ */
function PlanPage({profile,goals,setGoals,expenses,income}){
  const[tab,setTab]=useState("essentials");
  const[modal,setModal]=useState(false);
  const[form,setForm]=useState({name:"",emoji:"🎯",target:"",current:"",deadline:"2030",color:C.acc});
  const EMOJIS=["🎯","🏖️","🚗","🎓","🏠","✈️","💍","💻","🛡️","🌱","🏋️","🌍","💎","📱"];
  const add=()=>{
    if(!form.name||!form.target)return;
    setGoals(p=>[...p,{...form,id:Date.now(),target:parseFloat(form.target),current:parseFloat(form.current)||0}]);
    setModal(false);setForm({name:"",emoji:"🎯",target:"",current:"",deadline:"2030",color:C.acc});
  };
  const del=id=>setGoals(p=>p.filter(g=>g.id!==id));
  const setCur=(id,v)=>setGoals(p=>p.map(g=>g.id===id?{...g,current:parseFloat(v)||0}:g));

  const totalExp=expenses.reduce((s,e)=>s+e.amt,0);
  const totalInc=income.reduce((s,i)=>s+i.amt,0);
  const hasExpData=totalExp>0;

  return(
    <div style={{padding:"20px 24px",maxWidth:1100,margin:"0 auto"}}>
      {modal&&(
        <Modal title="Add Goal" onClose={()=>setModal(false)}>
          <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:14}}>{EMOJIS.map(e=><button key={e} onClick={()=>setForm({...form,emoji:e})} style={{fontSize:20,background:form.emoji===e?C.accBg:"transparent",border:`1px solid ${form.emoji===e?C.acc:C.b}`,borderRadius:8,padding:6,cursor:"pointer"}}>{e}</button>)}</div>
          <FI label="Goal Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Retirement Corpus"/>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}><FI label="Target (₹)" type="number" value={form.target} onChange={e=>setForm({...form,target:e.target.value})} placeholder="5000000"/><FI label="Current (₹)" type="number" value={form.current} onChange={e=>setForm({...form,current:e.target.value})} placeholder="0"/></div>
          <FI label="Target Year" value={form.deadline} onChange={e=>setForm({...form,deadline:e.target.value})} placeholder="2035"/>
          <div style={{marginBottom:14}}><div style={{color:C.txS,fontSize:12,fontWeight:600,marginBottom:6}}>Color</div><div style={{display:"flex",gap:8}}>{[C.acc,C.blue,C.pur,C.gold,C.red,"#f472b6","#34d399"].map(c=><div key={c} onClick={()=>setForm({...form,color:c})} style={{width:24,height:24,borderRadius:6,background:c,cursor:"pointer",border:`2px solid ${form.color===c?"#fff":"transparent"}`,transition:"border .15s"}}/>)}</div></div>
          <div style={{display:"flex",gap:10}}><Btn ch="Add Goal" onClick={add}/><Btn ch="Cancel" onClick={()=>setModal(false)} v="sec"/></div>
        </Modal>
      )}

      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
        <div>
          <div style={{color:C.tx,fontSize:20,fontWeight:800}}>Plan</div>
          <div style={{color:C.txS,fontSize:13,marginTop:2}}>Financial health check & goal tracking</div>
        </div>
        <div style={{display:"flex",gap:0,background:C.surf,borderRadius:10,padding:4,border:`1px solid ${C.b}`,display:"inline-flex"}}>
          {["essentials","goals"].map(t=><button key={t} onClick={()=>setTab(t)} style={{background:tab===t?C.acc:"transparent",color:tab===t?"#07090f":C.txS,border:"none",borderRadius:7,padding:"6px 18px",fontWeight:tab===t?700:500,fontSize:14,cursor:"pointer",textTransform:"capitalize",transition:"all .15s",fontFamily:"inherit"}}>{t==="essentials"?"Essentials":"Goals"}</button>)}
        </div>
      </div>

      {/* ESSENTIALS */}
      {tab==="essentials"&&(
        <div>
          {!hasExpData?(
            <Card s={{background:C.goldBg,border:`1px solid ${C.gold}30`,textAlign:"center",padding:48}} ch={
              <div>
                <div style={{fontSize:40,marginBottom:14}}>📊</div>
                <div style={{color:C.tx,fontWeight:800,fontSize:18,marginBottom:8}}>Monthly Expense Data Required</div>
                <div style={{color:C.txS,fontSize:14,maxWidth:440,margin:"0 auto 24px",lineHeight:1.6}}>To calculate your financial health scores, we need your monthly expense amount. This helps us evaluate your emergency fund, insurance needs, and overall preparedness.</div>
                <Btn ch="Set Up Financial Profile" sz="lg" s={{background:`linear-gradient(135deg,${C.acc},${C.accD})`}}/>
              </div>
            }/>
          ):(
            <div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:14,marginBottom:20}}>
                {[
                  {icon:"☂️",label:"Term Insurance",val:profile.hasTermInsurance?"✅ Covered":"❌ Not Set",ok:profile.hasTermInsurance,note:profile.hasTermInsurance?"Adequate coverage":"Consider a term plan (10x annual income)"},
                  {icon:"🏥",label:"Health Insurance",val:profile.hasMedicalInsurance?"✅ Covered":"❌ Not Set",ok:profile.hasMedicalInsurance,note:profile.hasMedicalInsurance?"Family floater active":"Min ₹5-10L family cover recommended"},
                  {icon:"🛡️",label:"Emergency Fund",val:`${Math.round(Math.min(100,(totalExp*6>0?totalExp/totalExp:0)*100))}% funded`,ok:totalExp>0,note:`Target: ${f(totalExp*6,true)} (6 months expenses)`},
                  {icon:"📈",label:"Savings Rate",val:totalInc>0?`${Math.round((totalInc-totalExp)/totalInc*100)}%`:"—",ok:totalInc>0&&(totalInc-totalExp)/totalInc>=0.3,note:"Target: 30%+ of income"},
                ].map(e=>(
                  <Card key={e.label} s={{background:e.ok?C.accBg:C.goldBg,border:`1px solid ${e.ok?C.accBd:C.gold+"30"}`}} ch={
                    <div>
                      <div style={{fontSize:28,marginBottom:10}}>{e.icon}</div>
                      <div style={{color:C.tx,fontWeight:700,fontSize:15,marginBottom:4}}>{e.label}</div>
                      <div style={{color:e.ok?C.acc:C.gold,fontWeight:700,fontSize:14,marginBottom:6}}>{e.val}</div>
                      <div style={{color:C.txS,fontSize:12}}>{e.note}</div>
                    </div>
                  }/>
                ))}
              </div>
              <Card ch={<div>
                <div style={{color:C.tx,fontWeight:700,fontSize:15,marginBottom:14}}>💡 Recommendations</div>
                <div style={{display:"flex",flexDirection:"column",gap:10}}>
                  {!profile.hasTermInsurance&&<div style={{background:C.redBg,border:`1px solid ${C.red}28`,borderRadius:10,padding:"12px 14px"}}><div style={{color:C.red,fontWeight:600,fontSize:14,marginBottom:4}}>🚨 Get Term Insurance</div><div style={{color:C.txS,fontSize:13}}>You don't have term insurance on record. Get coverage of at least 10x your annual income. Premiums are low when you're young.</div></div>}
                  {!profile.hasMedicalInsurance&&<div style={{background:C.goldBg,border:`1px solid ${C.gold}28`,borderRadius:10,padding:"12px 14px"}}><div style={{color:C.gold,fontWeight:600,fontSize:14,marginBottom:4}}>⚠️ Add Health Insurance</div><div style={{color:C.txS,fontSize:13}}>A family floater of ₹10L+ is recommended. Medical costs can wipe out savings quickly without coverage.</div></div>}
                  <div style={{background:C.accBg,border:`1px solid ${C.accBd}`,borderRadius:10,padding:"12px 14px"}}><div style={{color:C.acc,fontWeight:600,fontSize:14,marginBottom:4}}>📊 Emergency Fund Target</div><div style={{color:C.txS,fontSize:13}}>Based on your monthly expenses of {f(totalExp,true)}, your target emergency fund is {f(totalExp*6,true)} (6 months).</div></div>
                </div>
              </div>}/>
            </div>
          )}
        </div>
      )}

      {/* GOALS */}
      {tab==="goals"&&(
        <div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
            <div style={{color:C.txS,fontSize:13}}>{goals.length>0?`${goals.filter(g=>g.current/g.target>=.5).length} of ${goals.length} goals on track`:"No goals yet"}</div>
            <Btn ch="+ Add Goal" onClick={()=>setModal(true)} sz="sm"/>
          </div>
          {goals.length===0?(
            <Card s={{textAlign:"center",padding:48}} ch={<div><div style={{fontSize:40,marginBottom:14}}>🎯</div><div style={{color:C.tx,fontWeight:700,fontSize:16,marginBottom:8}}>Set your financial goals</div><div style={{color:C.txS,fontSize:14,marginBottom:24}}>Track retirement, education, travel and more. Stay motivated with visual progress.</div><Btn ch="+ Create First Goal" onClick={()=>setModal(true)}/></div>}/>
          ):(
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(285px,1fr))",gap:14}}>
              {goals.map(g=>{
                const pct=Math.min(100,Math.round(g.current/g.target*100));
                const rem=g.target-g.current;
                const sc=pct>=75?C.acc:pct>=40?C.gold:C.red;
                return(
                  <Card key={g.id} s={{borderTop:`2px solid ${g.color}`}} ch={
                    <div>
                      <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
                        <span style={{fontSize:26}}>{g.emoji}</span>
                        <div style={{display:"flex",gap:6,alignItems:"center"}}><Pill ch={`${pct}%`} col={sc}/><button onClick={()=>del(g.id)} style={{background:"none",border:"none",color:C.txD,cursor:"pointer",fontSize:14}} onMouseEnter={e=>e.target.style.color=C.red} onMouseLeave={e=>e.target.style.color=C.txD}>🗑</button></div>
                      </div>
                      <div style={{color:C.tx,fontWeight:700,fontSize:15,marginBottom:2}}>{g.name}</div>
                      <div style={{color:C.txS,fontSize:12,marginBottom:12}}>Target Year: {g.deadline}</div>
                      <PBar pct={pct} col={g.color} h={8}/>
                      <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginTop:6,marginBottom:12}}>
                        <span style={{fontFamily:C.mn,color:g.color,fontWeight:700}}>{f(g.current,true)}</span>
                        <span style={{fontFamily:C.mn,color:C.txS}}>of {f(g.target,true)}</span>
                      </div>
                      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:12}}>
                        <div style={{background:C.surf,borderRadius:9,padding:9}}><div style={{color:C.txD,fontSize:10,textTransform:"uppercase",fontWeight:600,marginBottom:2}}>Remaining</div><div style={{color:C.red,fontFamily:C.mn,fontWeight:700,fontSize:13}}>{f(rem,true)}</div></div>
                        <div style={{background:C.surf,borderRadius:9,padding:9}}><div style={{color:C.txD,fontSize:10,textTransform:"uppercase",fontWeight:600,marginBottom:2}}>Progress</div><div style={{color:sc,fontFamily:C.mn,fontWeight:700,fontSize:13}}>{pct}%</div></div>
                      </div>
                      <div style={{color:C.txS,fontSize:11,marginBottom:4}}>Update current amount</div>
                      <input type="number" defaultValue={g.current} onBlur={e=>setCur(g.id,e.target.value)} style={{...IS,fontSize:13,marginBottom:0}} placeholder="Enter current value"/>
                    </div>
                  }/>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ─── Quick Add Asset (from Overview) ─────────────────────── */
function QuickAddAsset({onClose,onAdd}){
  const[form,setForm]=useState({name:"",cat:"Equity",val:"",cur:"INR",note:""});
  const save=()=>{if(!form.name||!form.val)return;onAdd({...form,id:Date.now(),val:parseFloat(form.val)});};
  return(
    <Modal title="Add Asset" onClose={onClose}>
      <FI label="Asset Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Zerodha Portfolio"/>
      <FS label="Category" opts={ACATS} value={form.cat} onChange={e=>setForm({...form,cat:e.target.value})}/>
      <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:10}}><FI label="Current Value" type="number" value={form.val} onChange={e=>setForm({...form,val:e.target.value})} placeholder="500000"/><FS label="Currency" opts={["INR","USD","EUR","SGD","GBP"]} value={form.cur} onChange={e=>setForm({...form,cur:e.target.value})}/></div>
      <FI label="Note (optional)" value={form.note} onChange={e=>setForm({...form,note:e.target.value})} placeholder="Any notes"/>
      <div style={{display:"flex",gap:10}}><Btn ch="Add Asset" onClick={save}/><Btn ch="Cancel" onClick={onClose} v="sec"/></div>
    </Modal>
  );
}

function ProfileSetupModal({profile,onClose}){
  return(
    <Modal title="Profile Setup" onClose={onClose}>
      <div style={{textAlign:"center",padding:"8px 0 16px"}}>
        <div style={{fontSize:36,marginBottom:12}}>👤</div>
        <div style={{color:C.txS,fontSize:14,marginBottom:20}}>Your profile is set up. Update monthly expenses in the Money section to unlock health scores.</div>
        <Btn ch="Got it" onClick={onClose} s={{width:"100%"}}/>
      </div>
    </Modal>
  );
}

/* ══════════════════════════════════════════════════════════════════
   ROOT
══════════════════════════════════════════════════════════════════ */
export default function App(){
  const[screen,setScreen]=useState("onboarding");
  const[profile,setProfile]=useState({name:"",base:"INR",monthlySalary:"",monthlyExpenses:"",hasTermInsurance:false,hasMedicalInsurance:false,emergencyGoal:""});
  const[page,setPage]=useState("overview");
  const[assets,setAssets]=useState([]);
  const[liabilities,setLiabilities]=useState([]);
  const[income,setIncome]=useState([]);
  const[expenses,setExpenses]=useState([]);
  const[goals,setGoals]=useState([]);
  const[snapshots,setSnapshots]=useState([]);

  const handleOnboardDone=(p)=>{setProfile(p);setScreen("app");};

  if(screen==="onboarding") return <Onboarding onDone={handleOnboardDone}/>;

  return(
    <AppShell profile={profile} activePage={page} setPage={setPage}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:5px;height:5px}
        ::-webkit-scrollbar-thumb{background:#1a2538;border-radius:99px}
        ::-webkit-scrollbar-track{background:transparent}
        input::placeholder{color:#3d506e}
        select option{background:#0c1018;color:#e2eaff}
        input[type=date]::-webkit-calendar-picker-indicator{filter:invert(1) opacity(.3)}
        input[type=number]::-webkit-outer-spin-button,input[type=number]::-webkit-inner-spin-button{-webkit-appearance:none}
        @keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
      `}</style>
      {page==="overview"&&<OverviewPage profile={profile} assets={assets} setAssets={setAssets} liabilities={liabilities} income={income} setIncome={setIncome} expenses={expenses} setExpenses={setExpenses} goals={goals} setGoals={setGoals} snapshots={snapshots} setSnapshots={setSnapshots} setPage={setPage}/>}
      {page==="wealth"&&<WealthPage assets={assets} setAssets={setAssets} liabilities={liabilities} setLiabilities={setLiabilities}/>}
      {page==="money"&&<MoneyPage income={income} setIncome={setIncome} expenses={expenses} setExpenses={setExpenses}/>}
      {page==="plan"&&<PlanPage profile={profile} goals={goals} setGoals={setGoals} expenses={expenses} income={income}/>}
    </AppShell>
  );
}
