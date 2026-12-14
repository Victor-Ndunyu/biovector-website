const json=(status,reference)=>Response.json({reference},{status,headers:{'Cache-Control':'no-store'}})
export default {
 async fetch(req,env,ctx){
 const url=new URL(req.url)
 const legacy={'gallery.biovectorafrica.com':'/gallery','insights.biovectorafrica.com':'/insights','capabilities.biovectorafrica.com':'/capabilities'}
 if(Object.hasOwn(legacy,url.hostname)){
 url.pathname=legacy[url.hostname];url.hostname='biovectorafrica.com';return Response.redirect(url,301)
 }
 if(url.hostname==='www.biovectorafrica.com'){url.hostname='biovectorafrica.com';return Response.redirect(url,308)}
 if(url.pathname!=='/api/enquiry'){
 const r=await env.ASSETS.fetch(req)
 const response=new Response(r.body,r)
 if(url.hostname.endsWith('.workers.dev'))response.headers.set('X-Robots-Tag','noindex')
 return response
 }
 if(req.method!=='POST')return json(405)
 if(req.headers.get('Origin')!==url.origin||!req.headers.get('Content-Type')?.startsWith('application/json'))return json(403)
 if(!Number(req.headers.get('Content-Length'))||Number(req.headers.get('Content-Length'))>18000)return json(413)
 try{
 const {success}=await env.LIMIT.limit({key:req.headers.get('CF-Connecting-IP')||'unknown'})
 if(!success)return json(429)
 const f=await req.json().catch(()=>null)
 if(!f||f.website||['name','email','topic','message'].some(k=>typeof f[k]!=='string'||!f[k].trim()))return json(400)
 const {name,email,topic,message}=f
 if(name.length>100||email.length>240||!/^\S+@\S+\.\S+$/.test(email)||message.trim().length<10||message.length>3000||!/^[a-z-]{1,50}$/.test(topic))return json(400)
 const ref='BV-'+crypto.randomUUID().slice(0,13).toUpperCase()
 const result=await env.DB.batch([
 env.DB.prepare('CREATE TABLE IF NOT EXISTS enquiries (reference TEXT PRIMARY KEY,created_at TEXT DEFAULT CURRENT_TIMESTAMP,name TEXT,email TEXT,topic TEXT,message TEXT)'),
 env.DB.prepare('INSERT INTO enquiries(reference,name,email,topic,message) VALUES (?,?,?,?,?)').bind(ref,name.trim(),email.trim(),topic,message.trim())
 ])
 if(result[1].success&&result[1].meta.changes===1){
   if(env.EMAIL)ctx.waitUntil(notify(env,ref,topic))
   return json(201,ref)
 }
 }catch{console.error('Enquiry could not be saved')}
 return json(503)
 }
}
async function notify(env,reference,topic){
 try{
  const sent=await env.EMAIL.send({
   from:'website@alerts.biovectorafrica.com',
   to:'contact@biovectorafrica.com',
   subject:'Biovector website enquiry '+reference,
   text:'New enquiry recorded.\n\nReference: '+reference+'\nArea: '+topic+'\n\nOpen Cloudflare D1, select biovector-enquiries and open the enquiries table to read the message.'
  })
  await logResult(env,reference,'accepted',sent?.messageId||'')
 }catch(error){await logResult(env,reference,'failed',error.code||'unknown')}
}
async function logResult(env,reference,status,detail){
 await env.DB.batch([
  env.DB.prepare('CREATE TABLE IF NOT EXISTS notification_log (reference TEXT PRIMARY KEY, status TEXT, detail TEXT, recorded_at TEXT DEFAULT CURRENT_TIMESTAMP)'),
  env.DB.prepare('INSERT OR REPLACE INTO notification_log(reference,status,detail) VALUES (?,?,?)').bind(reference,status,String(detail).slice(0,200))
 ])
}
