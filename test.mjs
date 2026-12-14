import {seed,change,balance,open,hour,refund} from './src/model.js'
import assert from 'node:assert/strict'
const now=Date.now(),s=seed(now),o=s.offers[0],t=o.slots[1]
const act=(a,time=now)=>change(s,{user:0,...a},time)
const book={type:'book',id:0,t}
assert.equal(open(s,s.offers[11],now).length,0)
assert.throws(()=>act({...book,user:1}),/own/)
act(book)
assert.equal(balance(s,0),7)
assert.throws(()=>act({...book,user:3}),/taken/)
const b=s.sessions[0],ref=b.ref
assert.equal(refund(b,t-2*hour),3)
assert.equal(refund(b,t-hour),1)
act({type:'cancel',ref})
assert.equal(balance(s,0),10)
assert(open(s,o,now).includes(t))
assert.throws(()=>act({type:'complete',ref,user:1},t))
act(book)
const complete={type:'complete',ref:s.sessions[0].ref,user:1}
assert.throws(()=>act(complete))
act(complete,t+1)
assert.equal(balance(s,1),13)
const rate={type:'rate',ref:complete.ref,rating:5}
act(rate,t+2)
assert.throws(()=>act(rate,t+2))
assert.throws(()=>act({type:'create',slots:[]}))
console.log('Wallet, refund, slot, completion, rating and validation tests passed')
