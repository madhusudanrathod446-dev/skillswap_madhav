'use client'
import {useState,useRef,useEffect} from 'react'
import {Sun,Moon,Sparkles,X,Send,Download,UploadCloud,FileText,MessageCircle} from 'lucide-react'
import {answer} from './support'
import {names} from './model'
import {limit} from './notes'
export function Theme(){
 const [dark,set]=useState(false)
 function apply(d){set(d);document.documentElement.classList.toggle('dark',d);localStorage.skillTheme=d?'dark':'light'}
 useEffect(()=>apply(localStorage.skillTheme==='dark'),[])
 return <button className="theme" title={dark?'Light mode':'Dark mode'} aria-label={dark?'Light mode':'Dark mode'} onClick={()=>apply(!dark)}>{dark?<Sun/>:<Moon/>}</button>
}
export function Help({s,u,now,go,tabs}){
 const [visible,V]=useState(false),[messages,M]=useState([]),[q,Q]=useState('')
 const log=useRef(),field=useRef()
 useEffect(()=>{if(visible){log.current.scrollTop=log.current.scrollHeight;field.current.focus()}},[messages,visible])
 function ask(question){if(!question.trim())return;M([...messages,{question,...answer(question,s,u,now)}].slice(-24));Q('')}
 return visible?<aside aria-label="SkillSwap AI help" onKeyDown={e=>{if(e.key==='Escape')V(false)}}>
 <div className="chatbar"><Sparkles/><div>SkillSwap AI<small>Website help · English & Hinglish</small></div><button aria-label="Close help" onClick={()=>V(false)}><X/></button></div>
 <div className="thread" ref={log} role="log"><div className="bubble">Hi {names[u].split(' ')[0]}! What can I help you with?</div>
 <div className="quick">{['How do I book?','My balance','Refund rules','Share notes'].map(x=><button key={x} onClick={()=>ask(x)}>{x}</button>)}</div>
 {messages.map((m,i)=><div key={i}><div className="bubble mine">{m.question}</div><div className="bubble">{m.text}{m.page!==null&&<button onClick={()=>{go(m.page);V(false)}}>Open {tabs[m.page]}</button>}</div></div>)}</div>
 <form className="ask" onSubmit={e=>{e.preventDefault();ask(q)}}><input ref={field} aria-label="Ask SkillSwap AI" value={q} maxLength={350} onChange={e=>Q(e.target.value)} placeholder="Ask about SkillSwap…"/><button aria-label="Send question" disabled={!q.trim()}><Send/></button></form>
 </aside>:<button className="help" onClick={()=>V(true)}><Sparkles/>Ask AI</button>
}
export function Notes({b,u,api,busy}){
 const [error,E]=useState(''),[loading,D]=useState(false)
 const input=useRef()
 async function download(n){
 D(true);E('')
 try{
 const r=await fetch('/api/swap',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:localStorage.skillDemo,type:'download',user:u,ref:b.ref,id:n.id})})
 if(r.headers.get('content-type')!=='application/octet-stream')throw Error()
 const url=URL.createObjectURL(await r.blob()),a=document.createElement('a')
 a.href=url;a.download=n.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
 }catch{E('Could not download. Refresh and try again.')}finally{D(false)}
 }
 return <><h2>Session notes</h2><p>{b.title} · {b.ref}</p>
 <p>Shared with {names[b.user===u?b.mentor:b.user]} in this demo. Use sample files only.</p>
 <input type="file" hidden ref={input} accept=".pdf,.png,.jpg,.jpeg,.txt" onChange={e=>{
 const file=e.target.files?.[0];e.target.value='';if(!file)return
 E('');if(!file.size||file.size>limit){E('Choose a non-empty file up to 5 MB.');return}
 api('upload',{file,ref:b.ref})}}/>
 <button className="upload" disabled={busy||b.notes?.length>=10} onClick={()=>input.current.click()}><UploadCloud/>{busy?'Uploading…':'Upload notes'}<small>PDF, JPG, PNG or TXT · up to 5 MB</small></button>
 {error&&<p role="alert">{error}</p>}
 <h3>Shared files ({b.notes?.length||0}/10)</h3>
 {!b.notes?.length&&<p>No notes shared yet.</p>}
 {b.notes?.map(n=><button key={n.id} className="file" disabled={loading} onClick={()=>download(n)}><FileText/><div>{n.name}<small>{names[n.user]} · {Math.ceil(n.size/1024)} KB</small></div><Download/></button>)}</>
}
