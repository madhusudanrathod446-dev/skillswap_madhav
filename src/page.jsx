'use client'
import {welcomeAudio} from './greeting'
import Account from './Account'
import Welcome from './Welcome'
import {Theme,Help,Notes} from './extras'
import {Paperclip} from 'lucide-react'
import {useState,useEffect,useRef} from 'react'
import {LayoutGrid,Wallet,CalendarDays,GraduationCap,Search,Coins,ChevronDown,Clock,Star,X,SlidersHorizontal,ArrowDownUp,CodeXml,Palette,Music,Camera,Languages,Briefcase,Plus,RotateCcw,Check} from 'lucide-react'
import {names,cats,levels,balance,open,refund} from './model'
const tabs=['Marketplace','My Sessions','Wallet','Mentor Desk'],icons=[LayoutGrid,CalendarDays,Wallet,GraduationCap],symbols=[CodeXml,Palette,Music,Camera,Languages,Briefcase]
const fmt=t=>new Date(t).toLocaleString('en-IN',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})
const avg=o=>o.scores.length?o.scores.reduce((a,b)=>a+b)/o.scores.length:0
const colors=['#cce6ff','#e2d7ff','#ffdfac','#ffd7d0','#c2eed4','#fff0af']
function Avatar({i}){return <span className="avatar" style={{background:colors[i]}}>{names[i].split(' ').slice(0,2).map(n=>n[0])}</span>}
function Art({o}){
 const i=cats.indexOf(o.cat)
 const asset=o.id<12?o.id:[11,7,2,3,4,5][i]
 return <div className={'art tone'+i}>
  <span className="level">{o.level}</span>
  <img className="model" loading={o.id<4?'eager':'lazy'} alt="" src={window.asset('skill'+asset+'.webp')}/>
 </div>
}
function follow(e){
 if(e.pointerType!=='mouse'||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const node=e.currentTarget,box=node.getBoundingClientRect()
 node.style.setProperty('--x',((e.clientX-box.left)/box.width-.5).toFixed(2))
 node.style.setProperty('--y',((e.clientY-box.top)/box.height-.5).toFixed(2))
}
function resetTilt(e){
 e.currentTarget.style.removeProperty('--x')
 e.currentTarget.style.removeProperty('--y')
}
export default function Home(){
 const [welcome,setWelcome]=useState(true)
 const [links,setLinks]=useState(null)
 async function saveProfile(values){
  try{
   const r=await fetch('/api/swap',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'profile',key:localStorage.skillDemo,...values})})
   const j=await r.json()
   if(j.error)return j.error
   names[0]=j.data.profile.name
   S(j.data);U(0);A('Profile saved');clearTimeout(timer.current);timer.current=setTimeout(()=>A(''),3000)
  }catch{return 'Could not save profile. Please try again.'}
 }
 useEffect(welcomeAudio,[])
 const [out,setOut]=useState(false),navTimer=useRef()
 useEffect(()=>()=>clearTimeout(navTimer.current),[])
 const [s,S]=useState(),[u,U]=useState(0),[page,P]=useState(0),[q,Q]=useState(''),[cat,C]=useState('All'),[level,L]=useState(''),[sort,T]=useState(''),[modal,M]=useState(null),[slot,B]=useState(0),[busy,D]=useState(false),[msg,A]=useState(''),[err,E]=useState(''),[now,N]=useState(0),[count,F]=useState(1)
 const offset=useRef(0),dialog=useRef(),timer=useRef()
 async function api(type,fields={}){
 D(true);E('')
 try{
 const key=localStorage.skillDemo ||= crypto.randomUUID()
 let options={headers:{'Content-Type':'application/json'},body:JSON.stringify({key,user:u,type,...fields})}
 if(type==='upload'){
 const form=new FormData()
 for(const [k,v] of Object.entries({key,user:u,...fields}))form.append(k,v)
 options={body:form}
 }
 const r=await fetch('/api/swap',{method:'POST',...options})
 const j=await r.json()
 if(j.data){
 names[0]=j.data.profile?.name||'Aarav Shah'
 if(type==='load'){
 setLinks(j.links||{})
 if(j.data.profile)U(0)
 }
 S(j.data)
 }
 if(j.error){E(j.error);return}
 N(j.now);offset.current=j.now-Date.now()
 if(type==='upload'){M({notes:fields.ref});return}
 if(type!=='load'){M(null);clearTimeout(timer.current);A(j.message||'Demo restored');timer.current=setTimeout(()=>A(''),5500)}
 if(type==='create'||type==='reset'){clear();go(0)}
 }catch{E('Could not connect. Please refresh and try again.')}finally{D(false)}
 }
 useEffect(()=>{if(location.search.includes('profile=')||location.search.includes('account=ready'))setWelcome(false)
 U(Number(localStorage.member||0));api('load');let id=setInterval(()=>N(Date.now()+offset.current),5000);return()=>clearInterval(id)},[])
 useEffect(()=>{if(modal)dialog.current.showModal();else dialog.current?.close()},[modal])
 function show(m){B(0);F(1);E('');M(m)}
 function clear(){Q('');C('All');L('');T('')}
 function go(p){
  E('')
  clearTimeout(navTimer.current)
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
  if(p===page||reduce){
   setOut(false)
   setOut(false);P(p)
   window.scrollTo({top:0,behavior:reduce?'instant':'smooth'})
   return
  }
  setOut(true)
  navTimer.current=setTimeout(()=>{
   window.scrollTo(0,0)
   setOut(false);P(p)
  },185)
 }
 const wallet=s?balance(s,u):10
 const list=s?.offers.filter(o=>(o.title+' '+names[o.mentor]).toLowerCase().includes(q.trim().toLowerCase())&&(!level||o.level===level)&&(cat==='All'||o.cat===cat)).sort((a,b)=>sort==='rating'?avg(b)-avg(a):sort==='cheap'?a.cost-b.cost:sort==='exp'?b.cost-a.cost:0)||[]
 const sessions=s?.sessions.filter(b=>page===3?b.mentor===u:b.user===u).sort((a,b)=>a.t-b.t)||[]
 const o=modal?.offer,b=modal?.booking
 return <>{welcome&&<Welcome onEnter={()=>{window.scrollTo(0,0);setWelcome(false)}}/>}<div inert={welcome}><header><div className="wrap bar"><button className="logo" onClick={()=>{clear();go(0)}}><img src={window.asset('favicon.svg')} width="36" alt=""/>Skill<b>Swap</b></button>
 <nav>{tabs.map((n,i)=>{let I=icons[i];return <button key={n} className={page===i?'active':''} onClick={()=>go(i)}><I/>{n}</button>})}</nav>
 <Theme/><button className="money" onClick={()=>go(2)}><Coins/>{wallet} credits</button>
 <label className="user"><Avatar i={u}/><ChevronDown/><select title="Switch demo member" aria-label="Switch demo member" value={u} onChange={e=>{U(+e.target.value);if(!s.profile)localStorage.member=e.target.value;E('');A('')}}>{names.map((n,i)=><option value={i} key={n}>{n}</option>)}</select></label>
 {s&&links&&<Account hosted={false} links={links} profile={s.profile} save={saveProfile}/>}
 <div className="enroll">Enrollment ID<strong>2601040071</strong></div></div></header>
 <main className={out?'wrap pageIn pageOut':'wrap pageIn'}>{!s?<h2>{err||'Loading marketplace…'}</h2>:page===0?<><section className="hero" onPointerMove={follow} onPointerLeave={resetTilt}><picture><source media="(prefers-reduced-motion: reduce)" srcSet={window.asset('learn.webp')}/><img src={window.asset('learning-loop.webp')} alt="" fetchPriority="high"/></picture><div><h1>What do you want<br/>to <em>learn today?</em></h1><p>Swap skills with fellow students using time credits.</p><label className="search"><Search/><input placeholder="Search skills or mentors" value={q} onChange={e=>Q(e.target.value)}/>{q&&<button aria-label="Clear search" onClick={()=>Q('')}><X/></button>}</label></div></section>
 <div className="line"><h2>Explore skills <small>{list.length}</small></h2><div className="tools"><label><SlidersHorizontal/><select aria-label="Level" value={level} onChange={e=>L(e.target.value)}><option value="">All levels</option>{levels.map(n=><option key={n}>{n}</option>)}</select></label>
 <label><ArrowDownUp/><select aria-label="Sort by" value={sort} onChange={e=>T(e.target.value)}><option value="">Sort by</option><option value="rating">Top rated</option><option value="cheap">Cost low first</option><option value="exp">Cost high first</option></select></label></div></div>
 <div className="pills">{['All',...cats].map((n,i)=>{let I=i?symbols[i-1]:LayoutGrid;return <button key={n} className={cat===n?'on':''} onClick={()=>C(n)}><I/>{n}</button>})}</div>
 <section className="grid">{list.map((o,i)=>{const slots=open(s,o,now);return <button style={{animationDelay:i*35+'ms'}} key={o.id} className="card" onPointerMove={follow} onPointerLeave={resetTilt} onClick={()=>show({offer:o})} disabled={!slots.length||o.mentor===u}><Art o={o}/><div className="content"><div className="row"><span className="category">{o.cat}</span><span><Star size={16} color="#e69c0a" fill="#ffbf31"/>{avg(o)?avg(o).toFixed(1):'New'}</span></div><h3>{o.title}</h3><span><Avatar i={o.mentor}/>{names[o.mentor]}</span><p><Clock/>{o.duration} min <CalendarDays/>{slots.length} open slots</p><div className="row bottom"><span><Coins/>{o.cost} credit{o.cost===1?'':'s'}</span><strong>{o.mentor===u?'Your offer':slots.length?'Book session':'Fully Booked'}</strong></div></div></button>})}</section>
 {!list.length&&<center>No skills found. <button onClick={clear}>Clear filters</button></center>}</>:<>
 <div className="line"><div><h2>{tabs[page]}</h2><p className="subtitle">{['','Manage bookings, ratings and shared notes.','Track your credits and session payments.','Publish skills and share notes after teaching.'][page]}</p></div>{page===3&&<button className="primary" onClick={()=>show({create:true})}><Plus/>Create offer</button>}</div>
 <div className={"summary section"+page}><Avatar i={u}/>{names[u]} · {page===2?wallet+' credits available':sessions.length+(sessions.length===1?' session':' sessions')}</div>
 {page===2?<><h3>Transaction history</h3>{s.ledger.filter(r=>r.user===u).map((r,i)=><article key={i}><div>{r.action} · {r.ref}<p>{fmt(r.time)}</p></div><strong>{r.amount>=0?'+':''}{r.amount} credits</strong></article>)}<article>Starting balance <strong>10 credits</strong></article></>:<>
 {sessions.map(b=><article key={b.ref}><div><small>{b.ref} · {b.status}</small><h3>{b.title}</h3>{fmt(b.t)} · {b.cost} credits · {names[page===3?b.user:b.mentor]}</div>
 <div className="actions">{b.status==='Completed'&&<button className="noteBtn" onClick={()=>show({notes:b.ref})}><Paperclip/>Notes {b.notes?.length||''}</button>}{b.status==='Booked'?page===3?<button className="primary" disabled={now<b.t||busy} onClick={()=>api('complete',{ref:b.ref})}>{now<b.t?'Awaiting start':'Mark completed'}</button>:<button onClick={()=>show({booking:b})}>Cancel session</button>:b.rating?<span>{b.rating} ★</span>:page===1&&b.status==='Completed'&&<span>Rate {[1,2,3,4,5].map(r=><button key={r} aria-label={r+' stars'} disabled={busy} onClick={()=>api('rate',{ref:b.ref,rating:r})}><Star/></button>)}</span>}</div></article>)}
 {!sessions.length&&<center>{page===3?'Bookings on your offers will appear here.':'You have no sessions yet.'}<button onClick={()=>go(0)}>Explore skills</button></center>}
 {page===3&&<><h3>Your offers</h3>{s.offers.filter(o=>o.mentor===u).map(o=><article key={o.id}>{o.title} · {open(s,o,now).length} open slots</article>)}</>}</>}</>}
 {err&&!modal&&<p role="alert">{err}</p>}
 <footer>{s?.profile&&u===0?'My profile':'Demo member'} · {names[u]}<button onClick={()=>show({reset:true})}><RotateCcw/>Reset demo</button></footer></main>
 <dialog ref={dialog} onCancel={()=>M(null)}><button className="close" aria-label="Close" onClick={()=>M(null)}><X/></button>
 {modal?.notes?<Notes b={s.sessions.find(x=>x.ref===modal.notes)} u={u} api={api} busy={busy}/>:o?<><h2>{o.title}</h2><p>{names[o.mentor]} · {o.duration} min · {o.cost} credits</p><h3>Choose a time</h3>{open(s,o,now).map(t=><button className={'slot '+(slot===t?'on':'')} key={t} onClick={()=>B(t)}>{fmt(t)}{slot===t&&<Check/>}</button>)}<p>Times shown in your local time zone. Cancel at least 2 hours before the session for a full refund. Later refunds are half, rounded down.</p><button className="primary" disabled={!slot||busy} onClick={()=>api('book',{id:o.id,t:slot})}>Confirm booking · {o.cost} credits</button></>:b?<><h2>Cancel {b.title}?</h2><p>You’ll receive {refund(b,now)} credits back if you cancel now.</p><button className="primary" disabled={busy} onClick={()=>api('cancel',{ref:b.ref})}>Confirm cancellation</button></>:modal?.reset?<><h2>Reset demo?</h2><p>This permanently deletes all notes and changes for all members on this local server.</p><button className="primary" disabled={busy} onClick={()=>api('reset')}>Reset all demo data</button></>:modal?.create?<form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);api('create',{...Object.fromEntries(f),cost:+f.get('cost'),duration:+f.get('duration'),slots:f.getAll('time').map(v=>new Date(v).getTime())})}}><h2>Create offer</h2><label>Skill title<input required name="title" maxLength={70}/></label>{Object.entries({cat:cats,level:levels,duration:[30,60],cost:[1,2,3,4,5]}).map(([k,opts],i)=><label key={k}>{['Category','Level','Duration (minutes)','Credits'][i]}<select name={k}>{opts.map(v=><option key={v}>{v}</option>)}</select></label>)}{Array.from({length:count},(_,i)=><label key={i}>Slot {i+1} · next 7 days<input required type="datetime-local" name="time"/></label>)}<button type="button" onClick={()=>F(count+1)}>+ Add slot</button>{count>1&&<button type="button" onClick={()=>F(count-1)}>Remove last</button>}<button className="primary" disabled={busy}>Publish offer</button></form>:null}
 {err&&<p role="alert">{err}</p>}</dialog>{s&&<Help key={u} s={s} u={u} now={now} tabs={tabs} go={go}/>}{msg&&<div role="status"><Check/>{msg}<button aria-label="Dismiss" onClick={()=>A('')}><X/></button></div>}</div></>
}
