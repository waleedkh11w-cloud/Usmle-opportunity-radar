import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import worker,{parseFeed,pageText,publicURL} from '../worker/index.js';
import {parseListing} from '../worker/listings.js';
import {schema} from '../worker/schema.js';
import {readFileSync} from 'node:fs';
const sql=new DatabaseSync(':memory:');
const DB={prepare(query){let args=[];return {bind(...a){args=a;return this},async run(){const v=sql.prepare(query).run(...args);return {meta:{changes:Number(v.changes)}}},async first(){return sql.prepare(query).get(...args)||null},async all(){return {results:sql.prepare(query).all(...args)}}}},async batch(list){for(const statement of list)await statement.run()}};
const env={DB,RADAR_TOKEN:'test-token'};
const request=(p,method='GET',body,token='test-token')=>worker.fetch(new Request('https://radar.example/api'+p,{method,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})}),env);
test('schema matches migrations and is idempotent',()=>{const files=['0001_init.sql','0002_monitoring.sql','0003_targeted_sources.sql','0004_networking.sql','0005_broader_opportunities.sql','0006_application_status.sql','0007_local_activities.sql','0008_conference_watch.sql','0009_internal_medicine_congresses.sql'];assert.deepEqual(schema,files.flatMap(f=>readFileSync('migrations/'+f,'utf8').split(';').map(s=>s.trim()).filter(Boolean)));for(let i=0;i<2;i++)for(const s of schema)sql.exec(s);assert.equal(sql.prepare('SELECT COUNT(*) n FROM sources').get().n,171)});
test('private API fails closed and accepts valid owner token',async()=>{assert.equal((await request('/preferences','GET',null,'wrong')).status,401);assert.equal((await request('/preferences')).status,200);assert.equal((await request('/health')).status,200)});
test('safe URLs and feed parsing',()=>{assert.equal(publicURL('javascript:alert(1)'),null);assert.equal(publicURL('https://127.0.0.1'),null);assert.equal(publicURL('https://example.com/a?utm_source=x#y'),'https://example.com/a');assert.equal(parseFeed('<rss><item><title>Grant</title><link>https://example.com/one</link></item></rss>','https://example.com/').length,1);assert.equal(parseFeed('<rss><item><title>Missing</title></item></rss>','https://example.com/').length,0);assert.equal(pageText('<main><script>bad</script><p>Apply now</p></main>'),'Apply now')});
test('manual additions are persisted without duplicates',async()=>{const x={title:'Clinical elective',category:'USCE',url:'https://example.com/program'};assert.equal((await request('/opportunities','POST',x)).status,200);await request('/opportunities','POST',x);const r=await request('/opportunities');assert.equal((await r.json()).items.filter(x=>x.url==='https://example.com/program').length,1)});
test('scan stores baseline and avoids repeats, detects changes',async()=>{sql.exec("UPDATE sources SET enabled=0 WHERE name!='Johns Hopkins visiting research and clinical electives'");const original=globalThis.fetch;let content='Medical students: '+ 'application details '.repeat(15);globalThis.fetch=async()=>new Response('<main>'+content+'</main>');try{const a=await (await request('/scan','POST')).json();assert.equal(a.added,1);assert.equal(a.errors.length,0);assert.equal((await (await request('/scan','POST')).json()).added,0);content+=' New deadline';assert.equal((await (await request('/scan','POST')).json()).added,1)}finally{globalThis.fetch=original}});

test('targeted listings extract official article links only',()=>{const usmle='<main><nav><h3><a href="/test-delivery-software-updates">USMLE test delivery navigation</a></h3></nav><h3><a href="/no-change-step-3-minimum-passing-standard">No change to Step 3 minimum passing standard</a></h3><a href="https://elsewhere.com/fake"><h3>USMLE fake notice</h3></a></main>';const news=parseListing(usmle,'https://www.usmle.org/announcements');assert.equal(news.length,1);assert.equal(news[0].url,'https://www.usmle.org/no-change-step-3-minimum-passing-standard');const ecfmg=parseListing('<h2><a href="/news/2026/12/09/certification-guide/">Updated ECFMG certification guide</a></h2><h2><a href="/news/category/news/">Browse other posts</a></h2>','https://www.ecfmg.org/news/');assert.equal(ecfmg.length,1);assert.equal(ecfmg[0].date,'2026-12-09')});
test('listing scans store individual links without duplicates',async()=>{sql.exec("UPDATE sources SET enabled=CASE WHEN name='USMLE announcements' THEN 1 ELSE 0 END");const original=globalThis.fetch;let links='<main><h3><a href="/no-change-step-3-minimum-passing-standard">No change to Step 3 minimum passing standard</a></h3></main>';globalThis.fetch=async()=>new Response(links);try{const a=await (await request('/scan','POST')).json();assert.equal(a.added,1);assert.equal(a.errors.length,0);assert.equal((await (await request('/scan','POST')).json()).added,0);links=links.replace('</main>','<h3><a href="/new-usmle-exam-registration-announcement">New USMLE exam registration announcement</a></h3></main>');assert.equal((await (await request('/scan','POST')).json()).added,1)}finally{globalThis.fetch=original}});
test('email setup requires saved recipient and provider, records test outcomes and throttles',async()=>{assert.equal((await request('/email/test','POST')).status,400);await request('/preferences','PUT',{email:'owner@example.com',instant:true,digest:true});assert.equal((await request('/email/test','POST')).status,503);env.RESEND_API_KEY='mock-key';env.ALERT_FROM='onboarding@resend.dev';const original=globalThis.fetch;let sent=0;globalThis.fetch=async(url,opts)=>{assert.equal(url,'https://api.resend.com/emails');assert.deepEqual(JSON.parse(opts.body).to,['owner@example.com']);sent++;return new Response('{}',{status:200})};try{assert.equal((await request('/email/test','POST')).status,200);assert.equal((await request('/email/test','POST')).status,429);assert.equal(sent,1);const s=await (await request('/email/status')).json();assert.equal(s.lastResult.ok,true);assert.equal(s.lastResult.status,200);assert.equal((await request('/email/test','POST',null,'wrong')).status,401)}finally{globalThis.fetch=original;delete env.RESEND_API_KEY;delete env.ALERT_FROM}});

test('tracking status is persisted in the owner database',async()=>{
 const d=await (await request('/opportunities')).json();const id=d.items[0].id;
 assert.equal((await request('/tracking','PUT',{id,saved:true,applied:true})).status,200);
 const updated=(await (await request('/opportunities')).json()).items.find(x=>x.id===id);
 assert.equal(updated.saved,1);assert.equal(updated.applied,1);
 assert.equal((await request('/tracking','PUT',{id,saved:false,applied:false},'wrong')).status,401);
});
test('network source discovery and Bluesky public search avoid unrelated links',async()=>{
 const {parseNetwork,parseBluesky,parseIndexedSearch}=await import('../worker/social.js');
 assert.equal(parseNetwork('<a href="/rc-events/physician-networking-meeting/">Physician networking meeting</a><a href="https://other.example.com/meeting">Other meeting</a>','https://rmcdocs.org/events/').length,1);
 const post={uri:'at://did:plc:abcdef/app.bsky.feed.post/123',record:{text:'APPNA mentorship webinar for medical students',createdAt:new Date().toISOString()}};
 assert.equal(parseBluesky(JSON.stringify({posts:[post]})).length,1);
 assert.equal(parseBluesky(JSON.stringify({posts:[{...post,record:{...post.record,text:'Hello everybody'}}]})).length,0);
 assert.equal(parseIndexedSearch(JSON.stringify({web:{results:[{title:'IMG mentorship webinar',url:'https://example.com/event',description:'<b>Public</b> notice'}]}})).length,1);
});
test('optional indexed searches make no requests without a key; source controls persist',async()=>{
 const row=sql.prepare("SELECT id FROM sources WHERE name='LinkedIn public indexed posts'").get();
 sql.exec("UPDATE sources SET enabled=CASE WHEN id="+row.id+" THEN 1 ELSE 0 END");
 const original=globalThis.fetch;globalThis.fetch=async()=>{throw Error('Unexpected network call')};
 try{const result=await (await request('/scan','POST')).json();assert.equal(result.checked,0);assert.equal((await request('/sources/toggle','PUT',{id:row.id,enabled:false})).status,200);assert.equal(sql.prepare('SELECT enabled FROM sources WHERE id=?').get(row.id).enabled,0)}finally{globalThis.fetch=original}
});
test('opportunity types and lead kinds are grouped reliably',async()=>{
 const {opportunityType,leadKind}=await import('../public/types.js');
 assert.equal(opportunityType({category:'USCE',title:'International sub-internship'}),'Sub-internships');
 assert.equal(opportunityType({category:'Research',title:'Research internship'}),'Research internships');
 assert.equal(leadKind({title:'Source to review: example'}),'review');
 assert.equal(leadKind({title:'Program to explore: example'}),'program');
});
test('search budget caps requests per UTC day',async()=>{
 const {reserveSearch}=await import('../worker/index.js');
 for(let i=0;i<30;i++)assert.equal(await reserveSearch(env,new Date('2030-01-01T00:00:00Z')),true);
 assert.equal(await reserveSearch(env,new Date('2030-01-01T00:00:00Z')),false);
});
test('application status requires fresh official evidence and hides expired calls',async()=>{
 const {inspectApplication,officialURL}=await import('../worker/availability.js');
 const {applicationStatus}=await import('../public/types.js');
 const now=new Date('2026-12-18T13:00:00Z');
 assert.equal(inspectApplication('Applications are now open. Application deadline: January 27, 2027',now).status,'open');
 assert.equal(inspectApplication('Applications are now closed. Application deadline: January 27, 2027',now).status,'closed');
 assert.equal(inspectApplication('Application deadline: December 14, 2026',now).status,'closed');
 assert.equal(inspectApplication('Apply now! No current dates.',now).status,'unknown');
 assert.equal(inspectApplication('You can apply year-round.',now).status,'open');
 assert.equal(officialURL('https://www.instagram.com/p/example'),false);
 assert.equal(applicationStatus({application_state:'open',application_verified_at:'2026-12-18T12:00:00Z',application_deadline:'2027-01-27'},+now),'open');
 assert.equal(applicationStatus({application_state:'open',application_verified_at:'2026-12-15T12:00:00Z'},+now),'lead');
 assert.equal(applicationStatus({application_state:'open',application_verified_at:'2026-12-18T12:00:00Z',application_deadline:'2026-12-17'},+now),'closed');
});
test('local activities are isolated and known ended events are closed',async()=>{
 const {isLocalOpportunity,applicationStatus}=await import('../public/types.js');
 const {parseLocalLinks,localType}=await import('../worker/local.js');
 const {inspectApplication,officialURL}=await import('../worker/availability.js');
 assert.equal(isLocalOpportunity({category:'Local MUN & debates'}),true);
 assert.equal(isLocalOpportunity({category:'USCE'}),false);
 assert.equal(isLocalOpportunity({category:'Online abstract submissions'}),true);
 assert.equal(localType('Islamabad university debate and MUN'), 'Local MUN & debates');
 assert.equal(localType('Call for research abstracts'), 'Local research conferences');
 assert.equal(parseLocalLinks('<main><a href="/2027-debate-competition">Upcoming debate competition</a><a href="/past">Conference successfully concluded</a><a href="https://somewhere.example.com/mun">MUN registration</a></main>','https://nust.edu.pk/events').length,1);
 assert.equal(applicationStatus({local_event_end:'2026-12-16'},Date.parse('2026-12-18T13:00:00Z')),'closed');
 assert.equal(officialURL('https://microverse2027.qau.edu.pk/'),true);
 const now=new Date('2026-12-18T13:00:00Z');
 assert.equal(inspectApplication('Submit Abstract Register Now Abstract deadline: 31 December 2026',now,'microverse-2027').status,'open');
 assert.equal(inspectApplication('Submit Abstract Register Now Abstract deadline: 31 December 2026',new Date('2027-01-02T00:00:00Z'),'microverse-2027').status,'closed');
 assert.equal(inspectApplication('Abstract submission for ISCOMS 2027 opened on October 12, 2026, and will close on January 13, 2027.',now,'iscoms-2027').status,'open');
});

test('MD Connect classifies relevant unverified leads and has its own preference',async()=>{const {mdConnectCandidate}=await import('../worker/index.js');assert.equal(mdConnectCandidate({title:'APPNA mentorship webinar',category:'Networking'}),true);assert.equal(mdConnectCandidate({title:'ASCO abstract call',category:'Conferences'}),true);assert.equal(mdConnectCandidate({title:'Local debate',category:'Local MUN & debates'}),false);await request('/preferences','PUT',{email:'owner@example.com',instant:false,digest:false,md_connect:false});assert.equal((await (await request('/preferences')).json()).preferences.md_connect,false);await request('/preferences','PUT',{email:'owner@example.com',instant:false,digest:false,md_connect:true});assert.equal((await (await request('/preferences')).json()).preferences.md_connect,true)});

test('MD Connect dashboard shares classifier with emails and hides closed calls',async()=>{const {mdConnectVisible,mdConnectCandidate}=await import('../public/types.js');const workerModule=await import('../worker/index.js');assert.equal(mdConnectCandidate,workerModule.mdConnectCandidate);const now=Date.parse('2026-12-23T12:00:00Z');assert.equal(mdConnectVisible({title:'APPNA mentorship session',category:'Networking'},now),true);assert.equal(mdConnectVisible({title:'US observer program',category:'Observerships',application_state:'closed'},now),false);assert.equal(mdConnectVisible({title:'Local debate',category:'Local MUN & debates'},now),false);assert.equal(mdConnectVisible({title:'APPNA workshop',category:'Local workshops & training',local_event_end:'2026-12-24'},now),true);assert.equal(mdConnectVisible({title:'ASCO abstract call',category:'Conferences',application_deadline:'2026-12-22'},now),false);const html=readFileSync('public/index.html','utf8'),js=readFileSync('public/radar.js','utf8');assert.match(html,/data-view="mdconnect"/);assert.match(js,/view==='mdconnect'\?mdConnectUnique\(items\)/);});

test('MD Connect collapses repeated source snapshots',async()=>{const {mdConnectUnique}=await import('../public/types.js');const source={title:'Official page changed: APPNA',category:'Networking',url:'https://appna.org/events/'};const rows=mdConnectUnique([{...source,id:1,discovered_at:'2026-12-22'},{...source,id:2,discovered_at:'2026-12-23'},{id:3,title:'Medical conference',category:'Conferences',url:'https://example.com/congress'}],Date.parse('2026-12-23T12:00:00Z'));assert.deepEqual(rows.map(x=>x.id),[2,3])});

test('elective api serves seeded programs and preferences',async()=>{const r=await request('/electives');assert.equal(r.status,200);const d=await r.json();assert.equal(d.programs.length,33);assert.equal(d.coverage.length,51);assert.deepEqual(d.programs.find(x=>x.id==='ucla-observer').types,['Observership']);assert.equal(d.programs.find(x=>x.id==='ucla-observer').audience,'graduate')});

test('medical-only relevance is evidence-based, not category-based',async()=>{const {medicalJourneyRelevant,mdConnectCandidate}=await import('../public/types.js');const accepted=[
 {title:'USMLE Step 2 application updates',category:'USMLE'},
 {title:'Medical student networking conference',category:'Networking'},
 {title:'2027 MUN registration',url:'https://rmur.edu.pk/student-societies/mun'},
 {title:'Call for abstracts',url:'https://www.asco.org/abstracts'},
 {title:'Student research workshop',description:'For MBBS students and physicians'},
 {title:'Psychiatry residency open house',category:'Residency & Match'},
 {title:'Clinical AI for physicians',category:'Medical education'},
 {title:'International medical student elective',category:'Electives'}
 ];const rejected=[
 {title:'Engineering Olympiad',url:'https://rmur.edu.pk/engineering'},
 {title:'Clinical psychology conference',description:'Medical university hosts this event'},
 {title:'COMSTECH workshop',description:'Health applications'},
 {title:'Social sciences conference',category:'Conferences'},
 {title:'Computing hackathon',category:'Networking'},
 {title:'Islamabad MUN registration',source_name:'Local · medical student public indexed search'},
 {title:'Conference registration',category:'Conferences',description:'Social sciences and medical student participation'},
 {title:'Business leadership summit',category:'Leadership'},
 {title:'Generic research internship',category:'Research',url:'https://nust.edu.pk/events'},
 {title:'Image processing electives for international students',category:'Electives'}
 ];for(const x of accepted)assert.equal(medicalJourneyRelevant(x),true,x.title);for(const x of rejected){assert.equal(medicalJourneyRelevant(x),false,x.title);assert.equal(mdConnectCandidate(x),false,x.title)}});
test('existing irrelevant rows are hidden, future manual additions rejected',async()=>{
 sql.prepare("INSERT INTO opportunities(title,category,priority,source_name,url,description,fingerprint) VALUES(?,?,?,?,?,?,?)").run('Computer science conference','Conferences','High','Local · broad search','https://example.com/computing','Open applications','irrelevant-test');
 const d=await (await request('/opportunities')).json();assert.equal(d.items.some(x=>x.fingerprint==='irrelevant-test'),false);
 assert.equal((await request('/opportunities','POST',{title:'Psychology workshop',category:'Medical education',url:'https://example.com/psychology'})).status,400);
 assert.equal((await request('/opportunities','POST',{title:'Medical student research conference',category:'Conferences',url:'https://example.com/medical'})).status,200);
});
test('nonmedical search items are rejected before storage, while medical ones persist',async()=>{
 sql.exec("UPDATE sources SET enabled=0");const url='https://api.search.brave.com/res/v1/web/search?q=test-medical-scope';sql.prepare("INSERT INTO sources(name,category,feed_url,enabled) VALUES(?,?,?,1)").run('Local · medical scope test','Conferences',url);sql.prepare("INSERT INTO source_watch(feed_url,kind) VALUES(?,?)").run(url,'websearch');sql.exec("DELETE FROM radar_state WHERE key LIKE 'search-budget:%'");
 env.BRAVE_SEARCH_API_KEY='test';const original=globalThis.fetch;let requested='';globalThis.fetch=async(u)=>{requested=String(u);return new Response(JSON.stringify({web:{results:[{title:'Social sciences conference',url:'https://example.com/social-sciences',description:'Registration now open'},{title:'MBBS research conference',url:'https://example.com/mbbs-conference',description:'Medical students invited'}]}}))};try{const result=await (await request('/scan','POST')).json();assert.equal(result.added,1);assert.match(decodeURIComponent(requested),/medical\+students|medical students/);assert.equal(sql.prepare("SELECT count(*) n FROM opportunities WHERE url='https://example.com/social-sciences'").get().n,0);assert.equal(sql.prepare("SELECT count(*) n FROM opportunities WHERE url='https://example.com/mbbs-conference'").get().n,1)}finally{globalThis.fetch=original;delete env.BRAVE_SEARCH_API_KEY}
});

test('elective indexed search has reserved capacity independent of general quota',async()=>{const {reserveSearch}=await import('../worker/index.js'); const day=new Date('2030-02-01T00:00:00Z');for(let i=0;i<16;i++)assert.equal(await reserveSearch(env,day,'general'),true);assert.equal(await reserveSearch(env,day,'general'),false);for(let i=0;i<4;i++)assert.equal(await reserveSearch(env,day,'social'),true);assert.equal(await reserveSearch(env,day,'social'),false);for(let i=0;i<10;i++)assert.equal(await reserveSearch(env,day,'state'),true);assert.equal(await reserveSearch(env,day,'state'),false);});
