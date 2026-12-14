import model from './support.json' with {type:'json'}
import {names,balance,refund,open} from './model.js'

// Character n-grams tolerate typos and mixed Hindi/English input.
export function classify(input){
 const [labels,bias,vocab]=model
 const freq=new Map()
 for(let word of input.toLowerCase().match(/[a-z0-9]+/g)||[]){
 word=' '+word+' '
 for(let n of [3,4])for(let i=0;i<=word.length-n;i++){
 const k=word.slice(i,i+n)
 freq.set(k,(freq.get(k)||0)+1)
 }}
 let sum=0,known=0,scores=bias.map(()=>0)
 for(const [k,n] of freq){
 const vector=vocab[k]
 if(!vector)continue
 known++
 const value=(1+Math.log(n))*vector[0]
 sum+=value*value
 scores.forEach((_,i)=>scores[i]+=vector[i+1]*value/1000)
 }
 scores=scores.map((s,i)=>s/Math.sqrt(sum||1)+bias[i])
 const best=Math.max(...scores)
 return known<2||known/freq.size<.28||best<-.55?'unknown':labels[scores.indexOf(best)]
}
export function answer(input,s,u,now){
 const topic=classify(input)
 const hindi=/\b(kya|kese|kaise|kaha|kahan|mujhe|hai|hain|karu|kare|kitne|kitna|nahi|meri|mera|ho|milega|kab|ka|ke|ki|se|raha|hu|mujko)\b/i.test(input)
 const active=s.sessions.filter(b=>b.user===u&&b.status==='Booked').sort((a,b)=>a.t-b.t)
 const next=active.find(b=>b.t>now)
 const credits=balance(s,u)
 const done=s.sessions.filter(b=>b.status==='Completed'&&[b.user,b.mentor].includes(u))
 const match=active.find(b=>input.toUpperCase().includes(b.ref))||active[0]
 const cost=match?' '+match.ref+' · '+match.title+' · '+refund(match,now)+' credits '+(hindi?'abhi wapas milenge.':'back if cancelled now.'):''
 const skill=s.offers.find(o=>o.title.toLowerCase().split(' ').some(w=>w.length>3&&input.toLowerCase().includes(w)))
 const details=skill?' '+skill.title+' · '+open(s,skill,now).length+' open slots · '+skill.cost+' credits.':''
 const responses={
 notes:['Open My Sessions as the learner or Mentor Desk as the mentor. Choose Notes on a completed session. Upload or download PDF, JPG, PNG or TXT files up to 5 MB each.','Session complete hone ke baad My Sessions ya Mentor Desk mein Notes kholo. PDF, JPG, PNG ya TXT file upload ya download karo. Har file 5 MB tak ho sakti hai.',null],
 book:['Choose a skill in Marketplace, press Book session, pick a time and confirm. Your booking ID appears in My Sessions.','Marketplace mein skill chuno, Book session dabao, time select karke confirm karo. Booking ID My Sessions mein milegi.',0],
 blocked:['You have '+active.length+'/3 active bookings and '+credits+' credits. Pick an open future slot with another mentor. Check the cost and avoid overlapping times.','Tumhari '+active.length+'/3 active bookings aur '+credits+' credits hain. Apni offer book nahi kar sakte. Cost, time clash aur available future slot check karo.',1],
 wallet:['Your balance is '+credits+' credits. Everyone starts with 10. Open Wallet to see every booking, refund and earning by booking ID.','Tumhare paas '+credits+' credits hain. Shuru mein 10 milte hain. Wallet mein har transaction ki booking ID aur amount dikhega.',2],
 earn:['Teach to earn credits. Create an offer in Mentor Desk. Once a booked session starts, mark it completed to get paid. Credits cannot be purchased.','Mentor Desk mein offer banao. Booked session start hone ke baad Mark completed dabao. Credits wallet mein aa jayenge. Inhe khareed nahi sakte.',3],
 cancel:['Open My Sessions and choose Cancel session. You get a full refund at least 2 hours before class. Later you get half, rounded down. To reschedule, cancel and rebook.','My Sessions mein Cancel session chuno. Kam se kam 2 ghante pehle poore credits milte hain. Uske baad aadhe, neeche round karke. Time badalne ke liye dobara book karo.',1],
 teach:['In Mentor Desk, select Create offer. Add a title, category, level, 30 or 60 minutes, 1–5 credits and a free time in the next 7 days. Then publish.','Mentor Desk mein Create offer kholo. Title, category, level, 30 ya 60 minute, 1–5 credits aur agle 7 din ka free slot daalkar publish karo.',3],
 complete:['Switch to the mentor using the initials in the header. Open Mentor Desk and choose Mark completed after the start time. Cancelled sessions cannot be completed.','Upar initials se mentor select karo. Start time ke baad Mentor Desk mein Mark completed dabao. Cancelled session complete nahi ho sakta.',3],
 rate:['In My Sessions, choose 1–5 stars on a completed booking. Only the learner can rate, once per session.','My Sessions mein completed booking par 1–5 stars chuno. Sirf learner ek baar rating de sakta hai.',1],
 member:['Select the initials next to your credit balance to switch demo members. You are using '+names[u]+'. No separate registration is needed.','Credits ke paas initials dabakar member badlo. Abhi '+names[u]+' selected hai. Alag login ki zaroorat nahi hai.',null],
 reset:['Use the same browser to keep your demo. Reset demo at the bottom clears bookings, notes and changes for all demo members in this browser.','Wahi browser use karo. Neeche Reset demo se is browser ke sabhi members ki bookings, notes aur changes hat jayenge.',null],
 find:['Search Marketplace by skill or mentor. Pick a category and level together, then sort by cost or rating. Clear filters if nothing matches.','Marketplace mein skill ya mentor search karo. Category aur level chuno, phir cost ya rating se sort karo.',0],
 sessions:[next?'Next class · '+next.title+' · '+new Date(next.t).toLocaleString()+' · '+next.ref:'No upcoming bookings. Check My Sessions for past and pending sessions.',next?'Agli class · '+next.title+' · '+new Date(next.t).toLocaleString()+' · '+next.ref:'Abhi koi upcoming booking nahi hai. Purani bookings My Sessions mein dekho.',1],
 theme:['Use the moon or sun button in the header. This browser remembers your choice.','Upar moon ya sun icon dabao. Theme isi browser mein save rahegi.',null],
 join:['This demo tracks bookings and notes. It does not host video calls or generate meeting links. Check My Sessions for the scheduled time.','Is demo mein video call ya meeting link nahi hai. My Sessions mein class ka time dekh sakte ho.',1],
 intro:['SkillSwap lets you learn with credits and earn by teaching. Ask me about bookings, refunds, notes or your current balance.','SkillSwap par credits se seekho aur sikhakar credits kamao. Booking, refund, notes ya wallet ke baare mein pucho.',0],
 unknown:['I couldn’t match that to a SkillSwap feature. Try the name of the screen or the error you see, like “slot unavailable”.','Mujhe ye problem samajh nahi aayi. Screen ka naam ya error likho, jaise “slot unavailable”.',null]
 }
 const r=responses[topic]
 return {text:r[+hindi]+(topic==='cancel'?cost:topic==='notes'?' '+done.length+' completed.':['find','book'].includes(topic)?details:''),page:r[2]}
}
