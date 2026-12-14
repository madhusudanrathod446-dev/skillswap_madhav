'use client'
import {useEffect,useRef,useState} from 'react'
import {ChevronsUp} from 'lucide-react'

export default function Welcome({onEnter}){
 const root=useRef(),start=useRef(null),leaving=useRef(false),timeout=useRef(),settle=useRef()
 const reduce=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches
 function lift(value,mode){
  const el=root.current,content=el.nextElementSibling
  const progress=Math.min(1,Math.max(0,value/innerHeight))
  el.dataset.motion=mode
  content.dataset.motion=mode
  el.style.transform='translate3d(0,'+(-100*progress)+'%,0)'
  content.style.transform='translate3d(0,'+(1-progress)*76+'px,0) scale('+(0.965+.035*progress)+')'
  content.style.opacity=.5+.5*progress
 }
 function enter(){
  if(leaving.current)return
  leaving.current=true
  clearTimeout(settle.current)
  const el=root.current
  const finish=()=>{
   if(!root.current)return
   const content=el.nextElementSibling
   delete content.dataset.motion
   content.style.removeProperty('opacity')
   content.style.removeProperty('transform')
   onEnter()
  }
  el.ontransitionend=e=>{
   if(e.target===el&&e.propertyName==='transform'){
    el.ontransitionend=null
    clearTimeout(timeout.current)
    finish()
   }
  }
  lift(innerHeight,'open')
  timeout.current=setTimeout(finish,reduce()?0:1100)
 }
 useEffect(()=>{
  const saved=document.body.style.overflow
  document.body.style.overflow='hidden'
  window.scrollTo(0,0)
  lift(0,'drag')
  function key(e){
   if(['Enter',' ','ArrowUp','ArrowDown','PageDown'].includes(e.key)){e.preventDefault();enter()}
  }
  let total=0,last=0
  function wheel(e){
   if(e.ctrlKey)return
   e.preventDefault()
   if(leaving.current||start.current!==null)return
   if(Date.now()-last>280)total=0
   last=Date.now()
   total+=Math.abs(e.deltaY)*(e.deltaMode===1?16:1)
   clearTimeout(settle.current)
   if(total>=55){enter();return}
   lift(total,'wheel')
   settle.current=setTimeout(()=>{if(!leaving.current)lift(0,'return')},320)
  }
  window.addEventListener('keydown',key)
  window.addEventListener('wheel',wheel,{passive:false})
  return ()=>{
   clearTimeout(timeout.current)
   clearTimeout(settle.current)
   document.body.style.overflow=saved
   window.removeEventListener('keydown',key)
   window.removeEventListener('wheel',wheel)
  }
 },[])
 function down(e){
  if(e.button!==0||!e.isPrimary||leaving.current)return
  clearTimeout(settle.current)
  start.current=e.clientY
  if(!e.target.closest('button'))e.currentTarget.setPointerCapture(e.pointerId)
 }
 function move(e){
  if(!e.isPrimary||leaving.current)return
  const style=root.current.style
  if(start.current!==null&&!reduce())lift(Math.max(0,start.current-e.clientY)*.92,'drag')
  if(e.pointerType==='mouse'){
   style.setProperty('--mx',String(e.clientX/innerWidth-.5))
   style.setProperty('--my',String(e.clientY/innerHeight-.5))
  }
 }
 function end(e){
  if(start.current===null||leaving.current)return
  const distance=start.current-e.clientY
  start.current=null
  if(e.type==='pointerup'&&distance>Math.min(68,innerHeight*.09))enter()
  else lift(0,'return')
 }
 return <section className="welcome" onPointerDown={down} onPointerMove={move} onPointerCancel={end} onPointerUp={end} ref={root} aria-label="Welcome to SkillSwap">
  <div className="wbar"><div className="logo"><img src="assets/favicon.svg" width="38" alt=""/>Skill<b>Swap</b></div><div className="enroll">Enrollment ID<strong>2601040071</strong></div></div>
  <div className="welcomeMain">
   <div className="sky">
    <div className="orbit"><i/><i/></div><div className="orbit second"><i/><i/></div>
    <picture><source media="(prefers-reduced-motion: reduce)" srcSet="assets/learn.webp"/><img draggable="false" src="assets/learning-loop.webp" fetchPriority="high" alt=""/></picture>
   </div>
   <h1>Learn. Teach. <em>Swap.</em></h1>
   <p>Share what you know. Earn time credits to learn something new.</p>
  </div>
  <button className="swipe" onClick={enter} aria-label="Swipe up karo or click to enter SkillSwap"><ChevronsUp/>Swipe up karo</button>
 </section>
}
