// Read explicit announcement listings without crawling article pages or unrelated links.
const decode = s => s.replace(/&amp;/gi,'&').replace(/&quot;/gi,'"').replace(/&apos;|&#39;/gi,"'").replace(/&nbsp;/gi,' ');
const strip = s => decode(s.replace(/<[^>]*>/g,' ')).replace(/\s+/g,' ').trim();
export function parseListing(html,sourceURL) {
 const base=new URL(sourceURL), host=base.hostname.replace(/^www\./,'');
 const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]||html;
 const area=main.replace(/<(script|style|nav|header|footer)\b[^>]*>[\s\S]*?<\/\1>/gi,' ');
 const candidates=new Map();
 const add=(href,label)=>{
  let url;try{url=new URL(decode(href),base)}catch{return}
  if(url.protocol!=='https:'||url.username||url.password||url.port||url.hostname.replace(/^www\./,'')!==host)return;
  url.hash='';url.search='';
  const path=url.pathname;
  const title=strip(label);
  if(title.length<15||title.length>300||/^(read more|view all|learn more|click here|announcement|news)$/i.test(title))return;
  if(host==='ecfmg.org'&&!/^\/news\/\d{4}\/\d{2}\/\d{2}\/[\w-]+\/?$/.test(path))return;
  if(host==='nrmp.org'&&!/^\/about\/news\/\d{4}\/\d{2}\/[\w-]+\/?$/.test(path))return;
  if(host==='usmle.org'&&(!/^\/(?:announcements\/)?[\w-]{18,}\/?$/.test(path)||path.replace(/\/$/,'')===base.pathname.replace(/\/$/,'')||!/(usmle|step [123]|testing|registration|exam|score|transcript|accommodation|certification|passing standard|eligibility)/i.test(title)))return;
  if(!['ecfmg.org','nrmp.org','usmle.org'].includes(host))return;
  // Date in official ECFMG/NRMP article URLs is reliable to day/month respectively.
  const dateMatch=path.match(/\/(\d{4})\/(\d{2})(?:\/(\d{2}))?\//);
  const date=dateMatch?dateMatch[1]+'-'+dateMatch[2]+'-'+(dateMatch[3]||'01'):null;
  const key=url.href.replace(/\/$/,'');
  if(!candidates.has(key))candidates.set(key,{title,url:url.href,description:'Official announcement. Open the original notice for current dates, requirements and eligibility.',date});
 };
 for(const h of area.matchAll(/<h[2-4]\b[^>]*>([\s\S]*?)<\/h[2-4]>/gi)){
  for(const a of h[1].matchAll(/<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi))add(a[1],a[2]);
 }
 // Some publishers wrap the title heading in the link.
 for(const a of area.matchAll(/<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)){
  const h=a[2].match(/<h[2-4]\b[^>]*>([\s\S]*?)<\/h[2-4]>/i);
  if(h)add(a[1],h[1]);
 }
 return [...candidates.values()].slice(0,15);
}
