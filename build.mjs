import {readFileSync as read,writeFileSync as write,mkdirSync,cpSync,readdirSync,rmSync} from 'node:fs'
const text=p=>read('content/'+p,'utf8'), json=p=>JSON.parse(text(p+'.json'))
const services=json('services'),photos=json('gallery'),stories=readdirSync('content').filter(p=>p.endsWith('.json')&&!['gallery.json','services.json'].includes(p)).map(p=>JSON.parse(text(p))).sort((a,b)=>b.date.localeCompare(a.date))
const host='https://biovectorafrica.com', logo='https://assets.biovectorafrica.com/Biovector%20Innovations%20logo%20Feb%204%2C%202026%2C%2011_58_19%20AM.png'
rmSync('dist',{recursive:true,force:true})
mkdirSync('dist')
cpSync('public','dist',{recursive:true})
// Original editorial artwork is separate from field documentation.
const sharp=(await import('sharp').catch(()=>null))?.default
async function illustration(name,width){
 const src='artwork/'+name+'.png'
 const url='/'+name+'-'+width+'.webp'
 if(sharp){
  await sharp(src).resize({width,withoutEnlargement:true}).webp({quality:87}).toFile('dist'+url)
  return url
 }
 cpSync(src,'dist/'+name+'.png')
 return '/'+name+'.png'
}
const [mosquito,smallMosquito,wingPlate]=await Promise.all([illustration('mosquito',2022),illustration('mosquito',1160),illustration('wing',1120)])
import {statement} from './statement.mjs'
statement(services)
import {createHash} from 'node:crypto'
function asset(ext){
 const data=read('public/field.'+ext)
 const url='/field-'+createHash('sha256').update(data).digest('hex').slice(0,12)+'.'+ext
 write('dist'+url,data)
 return url
}
const cssURL=asset('css'),jsURL=asset('js')
const pages={},link=(url,t,c='')=>`<a class="${c}" href="${url}">${t}</a>`,cta=(u,t)=>link(u,t+' <span aria-hidden="true">↗</span>','cta'),img=(i,e=false)=>`<img ${e?'fetchpriority="high"':'loading="lazy"'} src="${photos[i][1]}" alt="${photos[i][2]}">`
const brand=link('/',`<img src="${logo}" alt=""><b>Biovector<small>Innovations</small></b>`,'brand')
const nav=[['/about','About'],['/services','Scientific capabilities'],['/work','Our work'],['/insights','Insights'],['/contact','Contact']]
const partner=cta('/partnerships','Partner with us')
// Decorative wing study. Paired longitudinal curves, fine membrane lines and cross veins.
const veins=[
 [9,403,172,185,444,17,650,20],
 [9,403,211,187,490,54,726,51],
 [9,403,222,224,520,95,742,103],
 [9,403,293,241,515,174,708,174],
 [9,403,311,271,487,249,605,249],
 [9,403,239,330,353,324,447,312]
]
const path=v=>'M'+v.slice(0,2)+'C'+v.slice(2)
const mesh=veins.slice(1).flatMap((v,i)=>Array.from({length:8},(_,j)=>path(v.map((n,k)=>Math.round(n+(veins[i][k]-n)*(j+1)/9))))).join('')
const wing=`<svg class="wing" aria-hidden="true" viewBox="0 0 762 430" fill="none" stroke="currentColor" stroke-linecap="round">
<path stroke-width=".45" opacity=".46" d="${mesh}"/>
<path stroke-width="1.6" d="${veins.map(path).join('')}M650 20C769 19 778 125 708 174Q659 221 605 249Q518 291 447 312Q272 368 9 403"/>
<path d="M163 279Q198 234 240 215L267 205M293 276L322 243L319 212L357 168L344 129M418 297L432 267L409 229L452 193L451 151L493 115L484 87L511 62M588 249L566 214L592 181L569 139L611 110L619 61L606 22M662 210L650 176L680 139L678 103L703 51"/>
</svg>`

function navItem([url,label],path){
 const sub={'/about':[['/about#team','People and expertise'],['/about#approach','Scientific responsibility']],'/services':[...services.map(([s,t])=>['/services/'+s,t]),['/capabilities','Capability statement']],'/work':[['/gallery','Field gallery'],['/capabilities','Capability statement']]}[url]
 const anchor=link(url,label,path.startsWith(url)||sub?.some(([u])=>u===path&&path!='/capabilities')||url==='/services'&&path==='/capabilities'?'active':'').replace('<a ',path===url?'<a aria-current="page" ':'<a ')
 if(!sub)return anchor
 const id='sub-'+url.slice(1)
 return `<div class="navgroup">${anchor}<button aria-label="${label} links" aria-controls="${id}" aria-expanded="false">⌄</button><div class="subnav" id="${id}" hidden>${[[url,label+' overview'],...sub].map(([u,t])=>link(u,t,u===path?'active':'')).join('')}</div></div>`
}
function page(path,title,desc,html,image=photos[0][1],article=false){
 const data={'@context':'https://schema.org','@type':article?'Article':'WebPage',headline:title,url:host+path,image,description:desc,publisher:{'@type':'Organization',name:'Biovector Innovations',url:host,logo}}
 pages[path]=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} | Biovector Innovations</title><meta name="description" content="${desc}"><link rel="canonical" href="${host+path}"><meta property="og:image" content="${image}"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${host+path}"><link rel="icon" href="${logo}"><link rel="preconnect" href="https://assets.biovectorafrica.com"><link rel="stylesheet" href="${cssURL}"><script type="application/ld+json">${JSON.stringify(data)}</script><script defer src="${jsURL}"></script></head><body data-page="${path}"><a href="#main" class="skip">Skip to content</a><header>${brand}<button id="menu" aria-expanded="false" aria-controls="nav">Menu</button><nav id="nav">${nav.map(item=>navItem(item,path)).join('')}${partner}</nav></header><main id="main">${html}</main><footer>${wing}<div>${brand}<p>Vector science and biosecurity<br>Nairobi, Kenya</p>${link('mailto:contact@biovectorafrica.com','contact@biovectorafrica.com')}</div><div>${nav.concat([['/capabilities','Capability statement'],['/gallery','Field gallery'],['/partnerships','Partnerships']]).map(([u,t])=>link(u,t)).join('')}</div><div>${services.map(([s,t])=>link('/services/'+s,t)).join('')}</div><aside>© Biovector Innovations &nbsp; ${link('/privacy','Privacy')} &nbsp; ${link('/terms','Terms')}</aside></footer></body></html>`
}
const intro=(k,t,p,i)=>`<section class="lead"><div><small>${k}</small><h1>${t}</h1><p>${p}</p></div>${img(i,true)}</section>`
const rows=a=>a.map(([t,p],i)=>`<div class="row"><small>0${i+1}</small><h3>${t}</h3><p>${p}</p></div>`).join('')
const process=`<section id="approach-method" class="method"><div><small>Our approach</small><h2>From the field <em>to a decision.</em></h2><p>How would a farm decide which changes are worth keeping?</p></div><div>${[
 ['Understand','Start with the people who care for the animals. What has changed, when did they notice it and where does it happen?'],
 ['Investigate','Compare observations from the farm with available records and laboratory findings. Identify what is missing before drawing conclusions.'],
 ['Apply','Agree on a practical change, who can take responsibility for it and what it would cost to maintain.'],
 ['Strengthen','Review the results with the farm team and leave a simple way to track whether the change continues to help.']
].map(([t,p],i)=>`<details name="approach" ${i===0?'open':''}><summary><small>0${i+1}</small>${t}</summary><p>${p}</p></details>`).join('')}</div></section>`
const index=`<section class="index"><div>${img(0)}<small>Field photography &nbsp; / &nbsp; 01</small></div><div><small><a class="overview" href="/services">Scientific capabilities ↗</a></small><h2>What we do</h2>${services.map(([s,t,i],j)=>`<a href="/services/${s}" data-photo="${photos[i][1]}" data-alt="${photos[i][2]}"><img loading="lazy" src="${photos[i][1]}" alt=""><small>0${j+1}</small>${t} <span>↗</span></a>`).join('')}</div></section>`
const teasers={
 'entomology-capacity-africa':['Africa’s entomology backbone','What information do public health teams need about mosquitoes to make decisions about dengue, malaria and emerging viruses?'],
 'dengue-blood-safety':['A blind spot in blood safety','What risks can go unnoticed when blood services and disease surveillance teams work with different information?'],
 'dengue-surveillance-africa':['Dengue’s silent expansion','Why gaps in diagnosis and reporting make it difficult to see the scale of dengue in sub-Saharan Africa.']
}
const articles=`<section class="reading"><div class="journalHead"><h2>Latest insights</h2>${link('/insights','All perspectives ↗')}</div><div class="essays">${stories.map((a,i)=>{
 const [t,p]=teasers[a.slug]||[a.title,'']
 const date=new Date(a.date+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
 return `<a id="${a.old}" href="/insights/${a.slug}"><div class="plate"><img loading="${i?'lazy':'eager'}" src="${a.image}" alt=""></div><div><small>${date} &nbsp; / &nbsp; ${Math.ceil(a.body.replace(/<[^>]*>/g,' ').trim().split(/\s+/).length/210)} min read</small><h3>${t}</h3><p>${p}</p><span>Read essay ↗</span></div></a>`
}).join('')}</div></section>`
const invitation=`<section class="invite">${wing}<small>Work with Biovector</small><h2>What question <em>brings you here?</em></h2><p>Bring us a farm concern, a research question or an early proposal. We’ll discuss where our expertise fits.</p>${partner} ${link('/capabilities','Capability statement ↗')}</section>`
const about=`<section id="purpose" class="split purpose">${wing}<div><small>Our purpose</small><h2>The challenge extends <em>beyond the laboratory.</em></h2></div><div><p>A farm manager needs to decide what to change this week. A researcher wants to know whether observations from one season hold up in the next. Both may be looking at the same evidence.</p><p>Biovector brings those perspectives together. Based in Nairobi, we connect field observations and laboratory expertise with the decisions people face in African farming and public health programmes.</p>${link('/about','Our story ↗')}</div></section>`
const field=`<section class="scene wildlife">${img(7)}<div><small>In the field &nbsp; / &nbsp; Wildlife</small><h2>Beyond the farm boundary.</h2><p>Livestock, people and wildlife share landscapes. Understanding those connections shapes the questions we ask.</p>${cta('/gallery','View field photography')}</div></section>`
page('/','Vector science and biosecurity in Africa','Biovector Innovations connects field research, laboratory expertise and practical biosecurity in Africa.',`<section class="hero">${img(0,true)}<div><small>Nairobi, Kenya &nbsp; / &nbsp; Vector science</small><h1>Understanding vectors.<br><em>Protecting life.</em></h1><p>Biovector Innovations brings field research and laboratory evidence together to help farms and public health teams across Africa manage disease risks.</p>${cta('/work','Explore our work')} <a class="scrollCue" href="/services">Scientific capabilities ↗</a></div><small class="caption"><a href="/gallery">Field surveillance &nbsp; / &nbsp; View photographs ↗</a></small></section>`+about+index+process+field+`<section class="split"><h2>Who we work with</h2><div><p>Research institutions, public agencies, development organisations, farms and funders bring different questions to the field.</p>${link('/partnerships','Find your partnership route ↗')}</div></section>`+articles+invitation)
page('/about','About Biovector','Our purpose, scientific approach and collaboration model in Nairobi, Kenya.',intro('About Biovector','Science that works where it matters.','Our research starts with a practical question. What will a person responsible for a farm, a laboratory or a public programme be able to do with the findings?',5)+about.replace(link('/about','Our story ↗'),'')+`<section id="team"><small>People and expertise</small><h2>Who contributes to the work?</h2>${rows([['Field teams','Field staff and local partners bring knowledge of the setting, seasonal changes and daily routines.'],['Researchers','Entomology and laboratory expertise help connect observations with the questions a study can answer.'],['Host institutions','We agree on who leads, who reviews findings and how contributions will be credited before a collaboration begins.']])}<p>For a proposed collaboration, ask us about the people and relevant experience available for your project.</p>${link('/contact','Request a team introduction ↗')}</section><section class="split" id="approach"><h2>Scientific responsibility</h2><div><p>Our aim is for local teams to make informed decisions long after an engagement ends. That starts with defining responsibilities for ethics review, permissions, data access and reporting.</p><p>We distinguish observations from conclusions and discuss uncertainty, costs and environmental impact with the people affected.</p></div></section>`+invitation)
page('/services','Scientific capabilities','Explore vector research, farm biosecurity, diagnostics and training.',`<section class="lead specimen"><div><small>What we do</small><h1>Scientific capabilities</h1><p>From observations on a farm to the evidence in a laboratory report, we help teams decide what to investigate and how to use the findings.</p><a href="#expertise">Explore our services ↓</a> <a href="/capabilities">Capability statement ↗</a></div><figure><img src="${wingPlate}" fetchpriority="high" alt="An illustrated insect wing with translucent membranes and copper-coloured veins"><figcaption>Wing venation &nbsp; / &nbsp; Illustration</figcaption></figure></section>`+index.replace(/<small><a class="overview".*?<\/small>/,'').replace('What we do','Areas of expertise').replace('class="index"','id="expertise" class="index"')+process+invitation,host+wingPlate)
for(const [s,t,i,q,p,who,what,out,related] of services){
 page('/services/'+s,t,p,intro(link('/services','← Scientific capabilities'),t,p,i)+`<section><small>The question</small><h2>${q}</h2>${rows([['Who it serves',who],['How we help',what],['Possible deliverables',out]])}<p>${cta('/contact?topic='+s,'Discuss this service')}</p>${related?link('/insights/'+related,'Read a related perspective ↗'):link('/gallery','Explore field photography ↗')}</section><section class="relatedServices"><small>Other scientific capabilities</small>${services.filter(([slug])=>slug!==s).map(([slug,title])=>link('/services/'+slug,title+' ↗')).join('')}</section>`,photos[i][1])
}
const encounters=[
 [6,'Livestock health','What changes from one season to the next?','A farm manager may notice the same concern returning each year. Looking at herd records alongside those observations helps identify when the problem first appeared and which questions deserve closer attention.','biosecurity','Farm biosecurity'],
 [2,'Laboratory evidence','What can the records explain?','A laboratory finding is only one part of the picture. Its meaning depends on where the observation came from and what else was happening at the time. A technical review brings those details together.','research-diagnostics','Research and diagnostics'],
 [5,'Community knowledge','Who will carry the work forward?','A routine that looks straightforward on paper can be difficult to maintain on a busy farm. Staff can identify the gaps between a recommendation and the time, training or resources they have.','training','Training and capacity building']
]
page('/work','Our work','Explore the settings and questions that inform our work.',`<section class="scene opening">${img(4,true)}<div><small>Our work</small><h1>One landscape,<br><em>many questions.</em></h1><p>Three perspectives on animal health, from the farm to the laboratory and back.</p></div></section>`+encounters.map(([i,label,q,p,s,t],j)=>`<section class="spread"><figure>${img(i)}<figcaption>Fig. 0${j+1} &nbsp; / &nbsp; ${photos[i][2]}</figcaption></figure><div><small>${label}</small><h2>${q}</h2><p>${p}</p>${link('/services/'+s,t+' ↗')}</div></section>`).join('')+field+invitation,photos[4][1])
const audiences=[['Research institutions','Bring a draft proposal or a scientific question. We can discuss field responsibilities, analysis, authorship and the contribution to include in a grant budget.'],['NGOs and development teams','Define a baseline, intended beneficiaries and reporting needs together. A pilot can test whether a larger programme is practical.'],['Public agencies','Discuss an evidence review, a technical brief or training tailored to the responsibilities of your staff.'],['Farms and agribusiness','Describe a recurring concern and your current resources. Ask for an assessment and a prioritised plan your team can maintain.'],['Funders','Scope an exploratory project with clear decision points, a budget and criteria for continuing or changing direction.']]
page('/partnerships','Partner with Biovector','Discuss a grant proposal, field assessment, pilot or institutional partnership.',intro('Partnerships','Bring us in early.','A useful partnership can start before the proposal is written. Tell us the question, the setting and what your team needs to decide.',5)+`<section><small>Ways to collaborate</small><h2>Find your starting point.</h2>${rows(audiences)}</section><section class="split"><div><small>Feasibility pilots</small><h2>What can four to eight weeks tell us?</h2></div><div><p>A short pilot can establish a baseline, test whether an approach is practical and document what needs to change. Lasting health or financial outcomes may require longer follow-up.</p><p>We agree on timing, costs, local permissions and reporting before work begins.</p>${cta('/contact?topic=pilot','Discuss a pilot')}</div></section><section><h2>Developing a proposal?</h2>${cta('/contact?topic=proposal','Discuss a collaboration')} ${link('/capabilities','View capability statement ↗')}</section>`)
page('/capabilities','Capability statement','A printable summary of Biovector’s scientific services and partnership options.',`<section class="brief"><small>Biovector Innovations · Nairobi, Kenya</small><h1>Capability statement</h1><p>Applied vector biology, farm biosecurity and scientific training for African research and agricultural programmes.</p>${rows(services.map(([,t,,,,,,out])=>[t,out]))}<h3>Project approach</h3><p>Assess the setting, design a locally appropriate plan and agree on monitoring and reporting. Ask about a four to eight week feasibility pilot or an early grant collaboration.</p><p>contact@biovectorafrica.com · +254 739 821806 · biovectorafrica.com</p><a class="cta" download href="/biovector-capabilities.pdf">Download PDF ↓</a> ${link('/contact','Contact us ↗')}</section>`)
page('/gallery','Field gallery','A photographic journal of field operations, laboratory work, communities and wildlife.',`<section><small>Field photography</small><h1>In the field</h1><div class="filters">${[['all','All'],...Array.from(new Map(photos.map(([c,,,t])=>[c,t])))].map(([c,t])=>`<button data-filter="${c}" aria-pressed="${c==='all'}">${t}</button>`).join('')}</div><div class="gallery">${photos.map(([c,,alt,t],i)=>`<button data-category="${c}" data-frame="${i}" aria-label="View photograph — ${alt}"><span class="print">${img(i,i<2)}</span><small>${t}</small>${alt}</button>`).join('')}</div><dialog aria-label="Field photograph"><button id="close">Close ×</button><img alt=""><p></p><button id="prev">← Previous</button> <button id="next">Next →</button></dialog></section>`+invitation)
const cover=`<section class="insightsCover">
<picture><source media="(max-width:740px)" srcset="${smallMosquito}"><img src="${mosquito}" fetchpriority="high" alt="Editorial illustration of a striped mosquito resting on a blade of grass"></picture>
<div><small>Biovector Innovations</small><h1>Insights</h1>
<p>Research and perspectives on vector surveillance, diagnostics and biosecurity across Africa.</p>
<a href="#essays">Explore the essays ↓</a></div>
<small class="credit">Mosquito study &nbsp; / &nbsp; Illustration</small></section>`
page('/insights','Insights','Biovector essays on vector science, public health and surveillance.',cover+articles.replace(/<div class="journalHead">.*?<\/div>/,'<div id="essays" class="journalHead"><h2>Latest essays</h2><small>Scientific perspectives</small></div>'),host+mosquito)
for(const a of stories)page('/insights/'+a.slug,a.title,'A scientific perspective from Biovector Innovations. '+a.title,`<progress value="0" max="100" aria-label="Reading progress"></progress><article><a href="/insights">← Insights</a><h1>${a.title}</h1><small>Biovector Innovations · Commentary · ${a.date}</small><img src="${a.image}" alt="">${a.body}</article>`+invitation,a.image,true)
for(const p of ['terms','privacy'])page('/'+p,p==='terms'?'Terms of use':'Privacy policy','Biovector Innovations website '+p,`<article>${text(p+'.html').replaceAll('index.html','/').replaceAll('privacy.html','/privacy').replaceAll('terms.html','/terms').replace('your full name, work email address, organization and role, country or region, project description, budget range, and timeline preference.','your name, email, enquiry topic and message, including any project details you choose to share.')}</article>`)
page('/contact','Contact us','Contact Biovector Innovations in Nairobi about research, farm biosecurity or training.',`<section class="split"><div><small>Contact · Nairobi, Kenya</small><h1>Let’s talk.</h1><p>What are you trying to understand or change?</p><p>${link('mailto:contact@biovectorafrica.com','contact@biovectorafrica.com')}<br>${link('mailto:research@biovectorafrica.com','research@biovectorafrica.com')}<br>${link('tel:+254739821806','+254 739 821806')}</p></div><form><label>Name<input name="name" autocomplete="name" maxlength="100" required></label><label>Email<input type="email" name="email" autocomplete="email" maxlength="240" required></label><label>Area of interest<select name="topic">${[['general','General enquiry'],['proposal','Research proposal'],['pilot','Pilot project'],...services].map(([s,t])=>`<option value="${s}">${t}</option>`).join('')}</select></label><label>Message<textarea name="message" rows="5" minlength="10" maxlength="3000" required></textarea></label><input hidden name="website" tabindex="-1" autocomplete="off"><p>Please leave out private health information and confidential research data. See our ${link('/privacy','privacy policy')}.</p><button class="cta" disabled>Send enquiry ↗</button><p role="status">You can also email us directly.</p></form></section>`)
page('/404','Page unavailable','Return to Biovector Innovations.',`<section><small>404</small><h1>We couldn’t find this page.</h1>${cta('/','Return home')}</section>`)
for(const [path,html] of Object.entries(pages)){
 for(const [,url] of html.matchAll(/href="(\/[^"]*)"/g))if(!pages[url.split(/[?#]/)[0]]&&![cssURL,'/biovector-capabilities.pdf'].includes(url))throw Error(path+' → '+url)
 if((html.match(/<h1[ >]/g)||[]).length!==1)throw Error(path)
 const file='dist'+(path==='/'?'/index':path)+'.html'
 mkdirSync(file.slice(0,file.lastIndexOf('/')),{recursive:true})
 write(file,html)
}
write('dist/sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+Object.keys(pages).filter(p=>p!='/404').map(p=>'<url><loc>'+host+p+'</loc></url>').join('')+'</urlset>')
write('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: '+host+'/sitemap.xml\n')
console.log('Checked and built',Object.keys(pages).length,'pages')
