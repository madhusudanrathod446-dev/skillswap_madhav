import {promisify} from 'node:util'
import {scrypt,timingSafeEqual,randomBytes} from 'node:crypto'
import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {mkdirSync,readFileSync} from 'node:fs'
import {extname,join} from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'
import {seed,change} from './src/model.js'
import {session,validate,limit} from './src/notes.js'
// Vercel's deployed source directory (/var/task) is read-only.
// Use its writable temporary directory there; local runs keep ./data.
const dir=process.env.VERCEL?join(tmpdir(),'skillswap-data'):fileURLToPath(new URL('./data/',import.meta.url))
mkdirSync(dir,{recursive:true})
const db=new DatabaseSync(join(dir,'skillswap.sqlite'))
db.exec(`PRAGMA busy_timeout=5000;
CREATE TABLE IF NOT EXISTS state(id INTEGER PRIMARY KEY, content TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS notes(id TEXT PRIMARY KEY, bytes BLOB NOT NULL);`)
const read=db.prepare('SELECT content FROM state WHERE id=1')
const save=db.prepare('INSERT OR REPLACE INTO state VALUES(1,?)')
db.exec(`CREATE TABLE IF NOT EXISTS accounts(id INTEGER PRIMARY KEY, username TEXT UNIQUE, salt TEXT, digest BLOB, profile TEXT, content TEXT);
CREATE TABLE IF NOT EXISTS tokens(token TEXT PRIMARY KEY, owner INTEGER, expires INTEGER);`)
const hash=promisify(scrypt)
const attempts=new Map()
const cookie='skill_'+(process.env.PORT||3000)
function identify(req){
 const token=(req.headers.cookie||'').split('; ').find(x=>x.startsWith(cookie+'='))?.split('=')[1]||''
 const account=db.prepare('SELECT owner AS id FROM tokens WHERE token=? AND expires>?').get(token,Date.now())
 return {token,id:account?.id||0}
}
async function account(req,res,a){
 const {token}=identify(req)
 const set=(value,time)=>res.setHeader('Set-Cookie',cookie+'='+value+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+time)
 if(a.action==='logout'){
  db.prepare('DELETE FROM tokens WHERE token=?').run(token)
  set('',0);return {ok:true}
 }
 const username=String(a.username||'').trim().toLowerCase()
 if(!['register','signin'].includes(a.action)||!/^\w{3,32}$/.test(username)||typeof a.password!=='string'||a.password.length<10||a.password.length>128)throw Error('Check your username and password length.')
 const failures=(attempts.get(username)||[]).filter(t=>t>Date.now()-60000)
 if(failures.length>=6)throw Error('Too many attempts. Wait a minute and try again.')
 attempts.set(username,[...failures,Date.now()])
 const row=db.prepare('SELECT id,salt,digest FROM accounts WHERE username=?').get(username)
 const salt=row?.salt||randomBytes(16).toString('hex')
 const digest=await hash(a.password,salt,64)
 let id
 if(a.action==='register'){
  if(row)throw Error('Choose another username or sign in.')
  const profile=profileFrom(a)
  id=db.prepare('INSERT INTO accounts(username,salt,digest,profile,content) VALUES(?,?,?,?,?)').run(username,salt,digest,JSON.stringify(profile),JSON.stringify(seed(Date.now()))).lastInsertRowid
 }else{
  if(!row||!timingSafeEqual(digest,row.digest))throw Error('Incorrect username or password.')
  id=row.id
 }
 attempts.delete(username)
 const key=randomBytes(32).toString('hex')
 db.prepare('DELETE FROM tokens WHERE token=? OR expires<=?').run(token,Date.now())
 db.prepare('INSERT INTO tokens VALUES(?,?,?)').run(key,id,Date.now()+604800000)
 set(key,604800)
 return {ok:true}
}
function profileFrom(a){
 if(typeof a.name!=='string'||!a.name.trim()||a.name.length>32||typeof a.bio!=='string'||a.bio.length>140)throw Error('Check your display name and bio.')
 return {name:a.name.trim(),bio:a.bio.trim()}
}

function apply(owner,a,bytes,name){
 const now=Date.now()
 db.exec('BEGIN IMMEDIATE')
 try{
 const row=owner?db.prepare('SELECT content,profile FROM accounts WHERE id=?').get(owner):read.get()
 let data=row?JSON.parse(row.content):seed(now),message='',result
 if(owner)data.profile=JSON.parse(row.profile)
 if(a.type==='profile'){
 if(!owner)throw Error('Sign in first.')
 data.profile=profileFrom(a)
 db.prepare('UPDATE accounts SET profile=? WHERE id=?').run(JSON.stringify(data.profile),owner)
 }else if(a.type==='download'){
 const b=session(data,a)
 if(!b.notes?.some(n=>n.id===a.id))throw Error('Note not found.')
 result={file:db.prepare('SELECT bytes FROM notes WHERE id=?').get(a.id).bytes}
 }else if(a.type==='upload'){
 const b=session(data,a)
 validate(bytes,name)
 b.notes??=[]
 if(b.notes.length>=10)throw Error('This session already has 10 files.')
 const id=crypto.randomUUID()
 db.prepare('INSERT INTO notes VALUES(?,?)').run(id,bytes)
 b.notes.push({id,user:a.user,name:name.slice(-120),size:bytes.length,time:now})
 }else if(a.type==='reset'){
 for(const b of data.sessions)for(const n of b.notes||[])db.prepare('DELETE FROM notes WHERE id=?').run(n.id)
 data={...seed(now),profile:data.profile}
 }else if(a.type!=='load')message=change(data,a,now)
 if(!row||!['load','download'].includes(a.type)){
 if(owner)db.prepare('UPDATE accounts SET content=? WHERE id=?').run(JSON.stringify(data),owner)
 else save.run(JSON.stringify(data))
 }
 db.exec('COMMIT')
 return result||{data,now,message}
 }catch(e){db.exec('ROLLBACK');throw e}
}
const port=Number(process.env.PORT||3000)
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.ttf':'font/ttf','.webp':'image/webp','.svg':'image/svg+xml','.txt':'text/plain'}
async function handle(req,res){
 const host=req.headers.host
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Cache-Control','no-store')
 const localHost=['localhost:'+port,'127.0.0.1:'+port].includes(host)
 let originHost=null
 if(req.headers.origin){try{originHost=new URL(req.headers.origin).host}catch{res.writeHead(403);return res.end()}}
 // Keep the local-only host guard during development. On Vercel, allow the
 // assigned production/preview host, while rejecting cross-origin requests.
 if((!process.env.VERCEL&&!localHost)||(originHost&&originHost!==host)){res.writeHead(403);return res.end()}
 const path=req.url.split('?')[0]
 if(req.method==='GET'){
 const file=path==='/'?'/index.html':path
 if(/^\/(index\.html|app\.js|style\.css|assets\/[a-zA-Z0-9_-]+\.(webp|svg|ttf|txt))$/.test(file)){
 try{const bytes=readFileSync(new URL('./public'+file,import.meta.url));res.setHeader('Content-Type',types[extname(file)]);return res.end(bytes)}catch{}
 }
 }
 if(!['/api/swap','/api/account'].includes(path)||req.method!=='POST'){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type','application/json')
 try{
 const chunks=[];let size=0
 for await(const chunk of req){size+=chunk.length;if(size>limit+16384)throw Error('Maximum upload size is 5 MB.');chunks.push(chunk)}
 const body=Buffer.concat(chunks),type=req.headers['content-type']||''
 if(path==='/api/account'){
 if(!type.startsWith('application/json'))throw Error('Expected JSON.')
 return res.end(JSON.stringify(await account(req,res,JSON.parse(body))))
 }
 const {id:owner}=identify(req)
 let result
 if(type.startsWith('multipart/form-data')){
 const form=await new Response(body,{headers:{'Content-Type':type}}).formData()
 const file=form.get('file')
 if(!file?.name)throw Error('Select a file.')
 result=apply(owner,{type:'upload',user:Number(form.get('user')),ref:form.get('ref')},new Uint8Array(await file.arrayBuffer()),file.name)
 }else if(type.startsWith('application/json'))result=apply(owner,JSON.parse(body))
 else throw Error('Expected JSON or file upload.')
 if(result.file){res.setHeader('Content-Type','application/octet-stream');res.setHeader('Content-Disposition','attachment');return res.end(result.file)}
 res.end(JSON.stringify(result))
 }catch(e){res.end(JSON.stringify({error:e.message}))}
}

export {handle}
if(!process.env.VERCEL)createServer(handle).listen(port,'127.0.0.1',()=>console.log('SkillSwap is ready at http://127.0.0.1:'+port))
