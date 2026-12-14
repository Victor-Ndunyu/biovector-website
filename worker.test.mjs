import test from 'node:test'
import assert from 'node:assert/strict'
import app from './worker.mjs'
const origin='https://biovectorafrica.com'
const sample={name:'Test',email:'qa@example.invalid',topic:'pilot',message:'Synthetic test request'}
async function post(data,options={}){
 const body=JSON.stringify(data)
 const request=new Request(origin+'/api/enquiry',{method:'POST',headers:{Origin:options.origin||origin,'Content-Type':'application/json','Content-Length':String(body.length)},body})
 return app.fetch(request,{EMAIL:options.EMAIL,LIMIT:{limit:()=>({success:!options.limited})},DB:{prepare:()=>({bind:()=>({})}),batch:()=>[{}, {success:true,meta:{changes:options.fail?0:1}}]}},{waitUntil:p=>options.jobs.push(p)})
}
test('receipt requires an actual insert',async()=>{
 const response=await post(sample)
 assert.equal(response.status,201)
 assert.match((await response.json()).reference,/^BV-/)
 assert.equal((await post(sample,{fail:true})).status,503)
})
test('reject invalid and automated submissions',async()=>{
 for(const fields of [{email:'invalid'},{website:'spam'},{message:'  '},{topic:'123'}])assert.equal((await post({...sample,...fields})).status,400)
 assert.equal((await post(sample,{origin:'https://example.org'})).status,403)
 assert.equal((await post(sample,{limited:true})).status,429)
})
test('legacy hosts redirect to their own pages with queries',async()=>{
 for(const s of ['www','gallery','capabilities','insights']){
 const r=await app.fetch(new Request('https://'+s+'.biovectorafrica.com/?from=old'),{})
 assert.equal(r.headers.get('Location'),origin+'/'+(s==='www'?'':s)+'?from=old')
 }
})
test('only saved enquiries notify the fixed inbox and messages remain private',async()=>{
 const jobs=[],sent=[]
 const EMAIL={send:async msg=>sent.push(msg)}
 await post(sample,{EMAIL,jobs})
 await post(sample,{EMAIL,jobs,fail:true})
 await Promise.all(jobs)
 assert.equal(sent.length,1)
 assert.equal(sent[0].to,'contact@biovectorafrica.com')
 assert.ok(!sent[0].text.includes(sample.message)&&!sent[0].text.includes(sample.email))
})