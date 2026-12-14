export const names=['Aarav Shah','Priya Sharma','Kabir Mehta','Ananya Rao','Rohan Verma','Isha Kapoor']
export const cats=['Coding','Design','Music','Photography','Languages','Business']
export const levels=['Beginner','Intermediate','Advanced']
export const hour=3600000
export function seed(now){
 const titles=['Python Fundamentals','UI Design in Figma','Acoustic Guitar Basics','Digital Photography','Conversational Spanish','Excel for Business','React Essentials','Graphic Design Basics','Piano for Beginners','Portrait Photography','Public Speaking','Advanced JavaScript']
 const offers=titles.map((title,i)=>{
 const mentor=i%5+1, base=Math.ceil(now/hour)*hour+(mentor-1)*hour
 return {title,id:i,mentor,cat:cats[[0,1,2,3,4,5,0,1,2,3,5,0][i]],level:levels[[0,1,0,1,0,1,1,0,0,2,0,2][i]],duration:i%3===2?30:60,cost:[3,4,2,3,2,5,4,1,3,5,2,4][i],scores:Array.from({length:10},(_,k)=>k<[9,8,9,7,6,8,7,9,8,6,7,8][i]?5:4),slots:Array.from({length:[5,4,6,3][i%4]},(_,j)=>base+(j*24+i%5+(i>=5? i>=10?10:5:0))*hour)}
 })
 offers.forEach((o,i)=>o.slots=o.slots.map(t=>t-t%hour))
 const s={offers,ledger:[],sessions:[]}
 offers[11].slots.forEach((t,i)=>change(s,{type:'book',user:[5,4,3][i],id:11,t},now))
 return s
}
export function balance(s,u){return s.ledger.reduce((v,r)=>r.user===u?v+r.amount:v,10)}
export function open(s,o,now){return o.slots.filter(t=>t>now&&!s.sessions.some(b=>b.id===o.id&&b.t===t&&b.status!=='Cancelled'))}
export function refund(b,now){return b.t-now>=2*hour?b.cost:Math.floor(b.cost/2)}
export function change(s,a,now){
 const {user:u,type,id,t}=a
 function check(ok,m){if(!ok)throw Error(m)}
 check(Number.isInteger(u)&&names[u],'Select a demo member.')
 const log=(action,amount,b)=>s.ledger.unshift({user:u,action,amount,ref:b.ref,time:now})
 if(type==='create'){
 const {title,cat,level,cost,duration,slots}=a
 check(typeof title==='string'&&title.trim().length>0&&title.length<=70&&cats.includes(cat)&&levels.includes(level)&&[30,60].includes(duration)&&Number.isInteger(cost)&&cost>=1&&cost<=5,'Check your offer details.')
 check(Array.isArray(slots)&&slots.length&&slots.length<=30&&slots.every(t=>Number.isSafeInteger(t)&&t>now&&t<=now+168*hour),'Add future slots within seven days.')
 slots.sort((a,b)=>a-b)
 check(slots.every((v,i)=>!i||v>=slots[i-1]+duration*60000)&&!s.offers.some(o=>o.mentor===u&&o.slots.some(v=>slots.some(t=>v<t+duration*60000&&t<v+o.duration*60000))),'Mentor slots overlap.')
 s.offers.unshift({id:s.offers.length,mentor:u,title:title.trim(),cat,level,cost,duration,slots,scores:[]})
 return 'Offer published'
 }
 if(type==='book'){
 const o=s.offers.find(o=>o.id===id)
 check(o&&o.mentor!==u,'You cannot book your own offer.')
 check(open(s,o,now).includes(t),'This slot is taken or has passed.')
 const active=s.sessions.filter(b=>b.user===u&&b.status==='Booked')
 check(active.length<3,'You already have 3 active bookings.')
 check(balance(s,u)>=o.cost,'Not enough credits.')
 check(!s.sessions.some(b=>b.status==='Booked'&&[u,o.mentor].some(x=>x===b.user||x===b.mentor)&&t<b.t+b.duration*60000&&b.t<t+o.duration*60000),'This overlaps another session.')
 const b={...o,slots:undefined,scores:undefined,t,user:u,ref:'SS-'+(1001+s.sessions.length),status:'Booked'}
 s.sessions.unshift(b);log('Booking',-o.cost,b);return 'Booking confirmed · '+b.ref
 }
 const b=s.sessions.find(b=>b.ref===a.ref)
 check(b,'Booking missing.')
 if(type==='rate'){
 check(b.user===u&&b.status==='Completed'&&!b.rating&&[1,2,3,4,5].includes(a.rating),'You can rate a completed session once.')
 b.rating=a.rating;s.offers.find(o=>o.id===b.id).scores.push(b.rating);return 'Rating saved'
 }
 check(b.status==='Booked','Session no longer active.')
 if(type==='cancel'&&b.user===u){b.status='Cancelled';log('Refund',refund(b,now),b);return 'Cancelled · '+refund(b,now)+' credits refunded'}
 check(type==='complete'&&b.mentor===u&&now>=b.t,'Complete only after the start time.')
 b.status='Completed';log('Earning',b.cost,b);return 'Completed · +'+b.cost+' credits'
}
