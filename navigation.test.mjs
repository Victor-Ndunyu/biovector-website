// Run after node build.mjs
import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
const read=p=>readFileSync('dist/'+p,'utf8')
const paths=[...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname)
const pages=new Map([...paths,'/404'].map(p=>[p,read((p==='/'?'index':p.slice(1))+'.html')]))
const edges=new Map()
test('Every page offers the overview and statement, and all local links resolve',()=>{
 for(const [p,html] of pages){
  const nav=html.match(/<nav .*?<\/nav>/s)[0]
  assert.match(nav,/href="\/services">Scientific capabilities<\/a>/)
  assert.match(nav,/href="\/capabilities">Capability statement/)
  const targets=new Set()
  edges.set(p,targets)
  for(const [,href] of html.matchAll(/<a\b[^>]* href="([^"]+)"/g)){
   const u=new URL(href,'https://biovectorafrica.com'+p)
   if(u.origin!=='https://biovectorafrica.com')continue
   const dest=pages.get(u.pathname)
   if(!dest){assert.ok(existsSync('dist'+u.pathname),p+' → '+href);continue}
   if(u.hash)assert.ok(dest.includes('id="'+u.hash.slice(1)+'"'),p+' → '+href)
   if(u.searchParams.has('topic'))assert.ok(dest.includes('value="'+u.searchParams.get('topic')+'"'),href)
   targets.add(u.pathname)
  }
 }
 const reached=new Set(['/'])
 for(let i=0;i<2;i++)for(const p of [...reached])for(const q of edges.get(p))reached.add(q)
 assert.deepEqual(paths.filter(p=>!reached.has(p)),[])
})
