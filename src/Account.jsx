'use client'
import {useState,useRef,useEffect} from 'react'
import {UserRound,X} from 'lucide-react'
export default function Account({profile,save,hosted,links,member}){
 const ref=useRef()
 const [mode,set]=useState('signin'),[error,E]=useState(''),[busy,B]=useState(false)
 function open(){
  set(profile?'edit':'signin');E('');ref.current.showModal()
 }
 useEffect(()=>{
  const query=new URLSearchParams(location.search)
  if(query.has('profile')){
   history.replaceState(null,'',location.pathname)
   if(!profile)open()
  }
 },[])
 async function submit(e){
  e.preventDefault();const values=Object.fromEntries(new FormData(e.currentTarget))
  if(mode==='edit'||hosted){
   B(true)
   const msg=await save(values)
   B(false)
   if(msg)E(msg);else ref.current.close()
  }else await auth(mode,values)
 }
 async function auth(action,values={}){
  B(true);E('')
  try{
   const r=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...values})})
   const j=await r.json()
   if(j.error)E(j.error)
   else location.replace('/?account=ready')
  }catch{E('Could not connect. Please try again.')}finally{B(false)}
 }
 const named=mode==='edit'||mode==='register'||links?.signed
 return <><button className="accountButton" onClick={open}><UserRound/>{profile?'My profile':'Sign in'}{!profile&&<span> / Register</span>}</button>
 <dialog className="accountDialog" ref={ref} aria-label="SkillSwap profile">
 <button className="close" aria-label="Close account" onClick={()=>ref.current.close()}><X/></button>
 <div className="identityIcon"><UserRound/></div>
 <h2>{profile?'My profile':links?.signed||mode==='register'?'Create profile':'Sign in or register'}</h2>
 <p>{profile?'Your profile has its own bookings, credits and notes.':'Guest mode includes all demo features. A new profile starts with 10 credits and separate session history.'}</p>
 {hosted&&!links?.signed?<a className="primary" target="_top" href={links?.login}>Continue with ChatGPT</a>:<form key={mode} onSubmit={submit}>
 {named&&<label>Display name<input required name="name" maxLength="32" defaultValue={profile?.name||''} placeholder="Your name" pattern=".*[^ ].*" /></label>}
 {named&&<label>About me (optional)<input name="bio" maxLength="140" defaultValue={profile?.bio||''} placeholder="Skills you teach or want to learn"/></label>}
 {!hosted&&!profile&&<><label>Username<input name="username" autoComplete="username" required minLength="3" maxLength="32" pattern="[a-zA-Z0-9_]+" placeholder="Letters, numbers and underscores"/></label>
 <label>Password<input type="password" name="password" required minLength="10" maxLength="128" autoComplete={mode==='register'?'new-password':'current-password'} placeholder="At least 10 characters"/></label></>}
 <button className="primary" disabled={busy}>{profile?'Save changes':named?'Create profile':'Sign in'}</button>
 </form>}
 {error&&<p role="alert">{error}</p>}
 {!hosted&&!profile&&<button className="accountLink" onClick={()=>{set(mode==='signin'?'register':'signin');E('')}}>{mode==='signin'?'Register a new profile':'Already registered? Sign in'}</button>}
 {links?.signed?<a className="accountLink" target="_top" href={links.logout}>Sign out</a>:profile?<button className="accountLink" onClick={()=>auth('logout')} disabled={busy}>Sign out</button>:null}
 {!profile&&<button className="accountLink" onClick={()=>ref.current.close()}>Continue as guest</button>}
 </dialog></>
}
