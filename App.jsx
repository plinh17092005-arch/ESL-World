import React, { useEffect, useMemo, useState } from "react";
import { supabase, isSupabaseConfigured } from "./supabase";
import {
  Sprout, House, Wheat, Store, Coins, BookOpen, ShoppingBag, Trophy,
  Users, Plus, CheckCircle2, AlertTriangle, TreePine, Flower2, Fence,
  Armchair, Waves, LogOut, Settings, ClipboardList, Star, Sparkles
} from "lucide-react";

const initialTasks = [
  { id:"t1", title:"Vocabulary Challenge", unit:"Stage 8 · Unit 4", kind:"20 questions", points:1000, active:true },
  { id:"t2", title:"Grammar Practice", unit:"Stage 8 · Unit 4", kind:"15 questions", points:1000, active:true },
  { id:"t3", title:"Reading Adventure", unit:"Stage 8 · Unit 4", kind:"Reading comprehension", points:1000, active:true }
];
const goods = [
  {id:"flower", name:"Flower patch", price:100, icon:Flower2, category:"Garden"},
  {id:"tree", name:"Apple tree", price:300, icon:TreePine, category:"Garden"},
  {id:"fence", name:"Wooden fence", price:250, icon:Fence, category:"Decor"},
  {id:"bench", name:"Garden bench", price:500, icon:Armchair, category:"Decor"},
  {id:"pond", name:"Little pond", price:1000, icon:Waves, category:"Garden"},
  {id:"cafe", name:"Mini café", price:3000, icon:Store, category:"Business"}
];
const worlds = [
  {id:"garden", label:"Garden", icon:Flower2, description:"Grow a colourful little garden."},
  {id:"house", label:"Dream house", icon:House, description:"Build and decorate your own home."},
  {id:"farm", label:"Farm", icon:Wheat, description:"Create a farm and care for crops."},
  {id:"business", label:"Business town", icon:Store, description:"Start a shop, café or small business."}
];
const starter = {name:"Demo Student", role:"student", balance:500, world:"garden", inventory:[], completed:[], streak:0, warnings:0, transactions:[]};

function readDemo() {
  try { return {...starter, ...JSON.parse(localStorage.getItem("esl-world-demo") || "{}")}; }
  catch { return starter; }
}
function saveDemo(value) { localStorage.setItem("esl-world-demo", JSON.stringify(value)); }

export default function App() {
  const [profile, setProfile] = useState(readDemo);
  const [tab, setTab] = useState("world");
  const [tasks, setTasks] = useState(() => {
    try { return JSON.parse(localStorage.getItem("esl-world-tasks")) || initialTasks; }
    catch { return initialTasks; }
  });
  const [notice, setNotice] = useState("Welcome to ESL World. Your adventure starts here!");
  const [newTitle, setNewTitle] = useState("");
  const [newUnit, setNewUnit] = useState("Stage 8 · Unit 4");
  const [newKind, setNewKind] = useState("10 questions");
  const [studentName, setStudentName] = useState(profile.name);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [session, setSession] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { saveDemo(profile); }, [profile]);
  useEffect(() => { localStorage.setItem("esl-world-tasks", JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({data}) => setSession(data.session));
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  const owned = useMemo(() => new Set(profile.inventory), [profile.inventory]);
  const update = (patch) => setProfile(p => ({...p, ...patch}));
  function transact(label, amount, type="reward") {
    setProfile(p => ({...p, balance:p.balance+amount,
      transactions:[{id:crypto.randomUUID(), label, amount, type, at:new Date().toISOString()}, ...p.transactions]}));
  }
  function completeTask(task) {
    if (profile.completed.includes(task.id)) return;
    const nextCount = profile.completed.length + 1;
    const bonus = nextCount % 5 === 0 ? 5000 : 0;
    setProfile(p => ({...p, balance:p.balance+task.points+bonus, completed:[...p.completed, task.id],
      streak:p.streak+1, transactions:[{id:crypto.randomUUID(),label:task.title,amount:task.points,type:"reward",at:new Date().toISOString()},
      ...(bonus ? [{id:crypto.randomUUID(),label:"5-task streak bonus",amount:bonus,type:"bonus",at:new Date().toISOString()}] : []), ...p.transactions]}));
    setNotice(bonus ? `Great work! ${task.points.toLocaleString()} tokens + ${bonus.toLocaleString()} streak bonus.` : `Completed: ${task.title}. +${task.points.toLocaleString()} tokens.`);
  }
  function buy(item) {
    if (owned.has(item.id) || profile.balance < item.price) return;
    setProfile(p => ({...p, balance:p.balance-item.price, inventory:[...p.inventory,item.id],
      transactions:[{id:crypto.randomUUID(),label:`Purchased ${item.name}`,amount:-item.price,type:"purchase",at:new Date().toISOString()},...p.transactions]}));
    setNotice(`${item.name} added to your world.`);
  }
  function missed(task) {
    transact(`Missed: ${task.title}`, -1000, "penalty");
    update({warnings:profile.warnings+1});
    setNotice(`Warning issued for ${task.title}. 1,000 tokens deducted.`);
  }
  async function signIn(e) {
    e.preventDefault();
    if (!supabase) { setNotice("Connect Supabase using .env to enable real accounts. Demo mode remains available."); return; }
    setBusy(true);
    const {error} = await supabase.auth.signInWithPassword({email:authEmail,password:authPassword});
    setBusy(false);
    setNotice(error ? error.message : "Signed in.");
  }
  async function signOut() { if (supabase) await supabase.auth.signOut(); setSession(null); }
  function addTask(e) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setTasks(p => [...p,{id:crypto.randomUUID(),title:newTitle.trim(),unit:newUnit,kind:newKind,points:1000,active:true}]);
    setNewTitle(""); setNotice("New assignment added to the homework board.");
  }
  const nav = [
    ["world","My world",Sprout],["homework","Homework",BookOpen],["shop","Marketplace",ShoppingBag],
    ["leaderboard","Leaderboard",Trophy],["teacher","Teacher",Users]
  ];
  return <div className="app-shell">
    <header className="topbar">
      <div className="brand"><div className="brand-mark">EW</div><div><b>ESL WORLD</b><small>LEARN · PLAY · BUILD</small></div></div>
      <div className="top-actions"><span className="mode-pill">{isSupabaseConfigured ? "DATABASE READY" : "LOCAL DEMO"}</span>
        {session && <button className="icon-btn" onClick={signOut} title="Sign out"><LogOut size={17}/></button>}
      </div>
    </header>
    <div className="layout">
      <aside className="sidebar">
        <div className="profile-card"><div className="avatar">☺</div><div className="profile-copy"><b>{profile.name}</b><small>{profile.role === "teacher" ? "Teacher account" : "Level 1 · World explorer"}</small></div></div>
        <div className="balance-card"><small>YOUR WALLET</small><div><Coins size={22}/><strong>{profile.balance.toLocaleString()}</strong></div><small>TOKENS</small></div>
        <nav>{nav.map(([id,label,Icon])=><button key={id} className={tab===id?"nav-item active":"nav-item"} onClick={()=>setTab(id)}><Icon size={18}/>{label}</button>)}</nav>
        <div className="sidebar-foot"><span className="online-dot"/> Your world is saved on this device</div>
      </aside>
      <main className="main">
        <div className="welcome-row"><div><div className="eyebrow">YOUR LEARNING ADVENTURE</div><h1>{tab==="world"?"Your world":tab==="homework"?"Homework board":tab==="shop"?"Marketplace":tab==="leaderboard"?"Class leaderboard":"Teacher dashboard"}</h1><p>Learn something new. Earn tokens. Build something wonderful.</p></div><div className="streak"><Sparkles size={18}/><span><b>{profile.streak}</b><small>STREAK</small></span></div></div>
        {tab==="world" && <section className="panel">
          <div className="section-heading"><div><h2>{worlds.find(w=>w.id===profile.world)?.label || "My world"}</h2><p>Choose a world and make it your own.</p></div><span className="tag">LEVEL 1</span></div>
          <div className={`world-scene scene-${profile.world}`}>
            <div className="pixel-sun"/><div className="pixel-cloud cloud-one"/><div className="pixel-cloud cloud-two"/>
            <div className="scene-title">{worlds.find(w=>w.id===profile.world)?.label}</div>
            <div className="land">
              <div className="land-grid">{Array.from({length:24},(_,i)=>{const item=goods.find(g=>g.id===profile.inventory[i]);return <div className="land-tile" key={i}>{item ? <item.icon size={25}/> : <span className="tile-plus">+</span>}</div>})}</div>
            </div>
            <div className="scene-caption">{profile.inventory.length} ITEMS BUILT · YOUR PERSONAL LAND</div>
          </div>
          <div className="world-picker">{worlds.map(w=><button key={w.id} className={profile.world===w.id?"world-option selected":"world-option"} onClick={()=>update({world:w.id})}><w.icon size={21}/><span><b>{w.label}</b><small>{w.description}</small></span></button>)}</div>
          <div className="stats-grid"><Stat label="Assignments" value={`${profile.completed.length}/${tasks.length}`} icon={ClipboardList}/><Stat label="Built items" value={profile.inventory.length} icon={House}/><Stat label="Warnings" value={profile.warnings} icon={AlertTriangle}/></div>
        </section>}
        {tab==="homework" && <section className="stack">
          <div className="notice"><BookOpen size={19}/><span>Complete an assignment to earn <b>1,000 tokens</b>. Every fifth completed assignment earns an extra <b>5,000 tokens</b>.</span></div>
          {tasks.filter(t=>t.active).map(task=><article className="task-card" key={task.id}><div className="task-icon"><BookOpen/></div><div className="task-info"><b>{task.title}</b><small>{task.unit} · {task.kind}</small><span className="reward">+{task.points.toLocaleString()} tokens</span></div>{profile.completed.includes(task.id)?<span className="complete"><CheckCircle2 size={17}/> Done</span>:<button className="primary-btn" onClick={()=>completeTask(task)}>Complete demo</button>}</article>)}
          <p className="fine-print">Demo mode: “Complete demo” simulates teacher-verified completion. It does not yet submit or grade real answers.</p>
        </section>}
        {tab==="shop" && <section className="shop-grid">{goods.map(item=><article className="shop-card" key={item.id}><div className="item-art"><item.icon size={35}/></div><span className="category">{item.category}</span><b>{item.name}</b><p>Decorate and expand your world.</p><div className="shop-bottom"><strong><Coins size={15}/>{item.price.toLocaleString()}</strong>{owned.has(item.id)?<span className="owned">OWNED</span>:<button className="primary-btn small" disabled={profile.balance<item.price} onClick={()=>buy(item)}>Buy</button>}</div></article>)}</section>}
        {tab==="leaderboard" && <section className="panel"><h2>Class leaderboard</h2><p className="muted">A friendly competition based on completed learning and world-building.</p><div className="empty-state"><Trophy size={40}/><b>Your class leaderboard will appear here.</b><span>Add students and connect a shared database to compare class progress.</span></div></section>}
        {tab==="teacher" && <section className="stack">
          <div className="panel"><h2>Assignment manager</h2><p className="muted">Create a homework card for your students.</p><form className="form-grid" onSubmit={addTask}><label>Assignment title<input value={newTitle} onChange={e=>setNewTitle(e.target.value)} placeholder="e.g. Unit 5 Vocabulary" required/></label><label>Class / unit<input value={newUnit} onChange={e=>setNewUnit(e.target.value)}/></label><label>Question format<input value={newKind} onChange={e=>setNewKind(e.target.value)}/></label><button className="primary-btn" type="submit"><Plus size={16}/> Create assignment</button></form></div>
          <div className="panel"><h2>Student demo controls</h2><p className="muted">These controls simulate teacher actions in this browser only.</p><label>Student display name<input value={studentName} onChange={e=>setStudentName(e.target.value)}/></label><button className="secondary-btn" onClick={()=>update({name:studentName.trim()||"Student"})}>Save display name</button><div className="button-row"><button className="secondary-btn" onClick={()=>transact("Teacher bonus",1000,"bonus")}>Award +1,000</button><button className="danger-btn" onClick={()=>{transact("Missed homework penalty",-1000,"penalty");update({warnings:profile.warnings+1});}}>Warning −1,000</button></div><div className="transaction-list"><h3>Recent token activity</h3>{profile.transactions.slice(0,6).map(t=><div className="transaction" key={t.id}><span>{t.label}</span><b className={t.amount<0?"negative":"positive"}>{t.amount>0?"+":""}{t.amount.toLocaleString()} T</b></div>)}{!profile.transactions.length&&<p className="muted">No transactions yet.</p>}</div></div>
          <div className="panel"><h2>Account connection</h2><p className="muted">{isSupabaseConfigured?"Supabase credentials detected. Authentication form enabled.":"Set up Supabase to enable real accounts, shared classes and cloud-saved progress."}</p><form className="form-grid" onSubmit={signIn}><label>Email<input type="email" value={authEmail} onChange={e=>setAuthEmail(e.target.value)} placeholder="teacher@example.com"/></label><label>Password<input type="password" value={authPassword} onChange={e=>setAuthPassword(e.target.value)} placeholder="Password"/></label><button className="primary-btn" disabled={busy}>{busy?"Connecting…":"Sign in to Supabase"}</button></form></div>
        </section>}
        <div className="toast"><Sparkles size={17}/>{notice}</div>
      </main>
    </div>
    <footer>ESL WORLD · LEARN TODAY, BUILD TOMORROW <span>Prototype v0.1 · Pixel-inspired learning platform</span></footer>
  </div>;
}
function Stat({label,value,icon:Icon}) { return <div className="stat"><Icon size={18}/><span><small>{label}</small><b>{value}</b></span></div>; }
