// Bluesky's documented public AppView search. No account credentials or private posts.
export function parseBluesky(raw, now=Date.now()){
 const data=JSON.parse(raw); if(!Array.isArray(data.posts)) throw Error('Unexpected Bluesky API response');
 const results=[];
 for(const p of data.posts){
  const text=String(p.record?.text||'').trim(), date=p.record?.createdAt, time=Date.parse(date);
  const uri=String(p.uri||'').match(/^at:\/\/(did:[a-z]+:[A-Za-z0-9._:%-]+)\/app\.bsky\.feed\.post\/([A-Za-z0-9._~-]+)$/);
  if(!uri||!text||!Number.isFinite(time)||time<now-30*86400000||time>now+86400000)continue;
  if(!/\b(appna|rmcaana|img|usmle|medical student|international medical graduate|physician|residency|observership|clinical elective|medtwitter)\b/i.test(text))continue;
  if(!/\b(mentor\w*|network\w*|event\w*|conference\w*|webinar\w*|research|opportunit\w*|observership\w*|elective\w*|workshop\w*|meet\w*|apply|application\w*|collaborat\w*|scholarship\w*)\b/i.test(text))continue;
  const url='https://bsky.app/profile/'+uri[1]+'/post/'+uri[2];
  results.push({title:text.replace(/\s+/g,' ').slice(0,125),url,date,description:'Public Bluesky post — unverified community lead. '+text.slice(0,500)});
 }
 return results.slice(0,10);
}
// Discover event/program links on explicitly allowlisted physician organization websites.
export function parseNetwork(html, sourceURL){
 const base=new URL(sourceURL), host=base.hostname.replace(/^www\./,'');
 if(!['appna.org','appnaacademy.org','rmcdocs.org'].includes(host))return [];
 const area=html.replace(/<(script|style|nav|header|footer)\b[^>]*>[\s\S]*?<\/\1>/gi,' ');
 const strip=s=>s.replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
 const entries=new Map();
 for(const m of area.matchAll(/<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)){
  let url;try{url=new URL(m[1].replace(/&amp;/g,'&'),base)}catch{continue}
  if(url.protocol!=='https:'||url.hostname.replace(/^www\./,'')!==host||url.username||url.password||url.port)continue;
  url.hash='';url.search='';
  if(url.pathname.replace(/\/$/,'')===base.pathname.replace(/\/$/,''))continue;
  const path=url.pathname, label=strip(m[2]);
  if(!/meeting|symposium|conference|observership|mentorship|scholarship|retreat|webinar|workshop|rc-events\/|event\/|course\//i.test(path))continue;
  if(/\.(pdf|jpg|png|zip)$/i.test(path)||/wp-content|privacy|terms|calendar|category|tag\//i.test(path))continue;
  const title=label.length>=10&&!/^(read more|learn more|view all|click here|register now|apply now|more details)$/i.test(label)?label:path.split('/').filter(Boolean).at(-1).replace(/[-_]/g,' ');
  if(title.length<10||title.length>250)continue;
  const yr=title.match(/\b(20\d{2})\b/); if(yr&&+yr[1]<new Date().getUTCFullYear())continue;
  const key=url.href.replace(/\/$/,'');
  entries.set(key,{title,url:url.href,description:'Physician-network event or program link. Verify dates, current registration and student eligibility on the official page.'});
 }
 return [...entries.values()].slice(0,12);
}
// Only links/snippets the authorized search API returns; never crawl social platforms.
export function parseIndexedSearch(raw){
 const json=JSON.parse(raw);if(json.web?.results!==undefined&&!Array.isArray(json.web.results))throw Error('Unexpected search response');
 return (json.web?.results||[]).filter(r=>r.title&&r.url).slice(0,10).map(r=>({title:String(r.title).replace(/<[^>]*>/g,'').slice(0,250),url:r.url,description:'Publicly indexed web search result — unverified. '+String(r.description||'').replace(/<[^>]*>/g,'').slice(0,400),date:r.page_age}));
}
