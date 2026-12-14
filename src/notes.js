export const limit=5*1024*1024
export function validate(bytes,name){
 const start=new TextDecoder().decode(bytes.slice(0,5))
 const type=name.split('.').pop().toLowerCase()
 if(!bytes.length||bytes.length>limit)throw Error('Choose a non-empty file up to 5 MB.')
 if(type==='pdf'&&start==='%PDF-')return
 if(['jpg','jpeg'].includes(type)&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255)return
 if(type==='png'&&[137,80,78,71,13,10,26,10].every((x,i)=>bytes[i]===x))return
 if(type==='txt'&&!bytes.includes(0)){
 try{new TextDecoder('utf-8',{fatal:true}).decode(bytes);return}catch{}
 }
 throw Error('Use a valid PDF, PNG, JPG or UTF-8 text file.')
}
export function session(data,a){
 const b=data.sessions.find(x=>x.ref===a.ref)
 if(!b||b.status!=='Completed'||![b.mentor,b.user].includes(a.user))throw Error('Only participants of completed sessions can share notes.')
 return b
}
