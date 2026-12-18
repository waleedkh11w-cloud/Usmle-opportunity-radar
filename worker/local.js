// Local organizer pages only: identify promising event links, not generic news or archives.
export function localType(title,category='Local activities'){
 if(category==='Journal submissions'||category==='Online abstract submissions')return category;
 if(/\bMUN\b|model united nation|debat|public speaking|declamation/i.test(title))return 'Local MUN & debates';
 if(/olympiad|competition|hackathon|quiz|challenge|contest/i.test(title))return 'Local competitions & olympiads';
 if(/abstract|poster|research|scientific|symposium|conference/i.test(title))return 'Local research conferences';
 if(/workshop|training|course|seminar|webinar/i.test(title))return 'Local workshops & training';
 if(/exhibition|literary|culture|cultural|art\b|festival|film/i.test(title))return 'Local arts & cultural events';
 if(/volunteer|societ|network|mentor|meetup|community|leadership/i.test(title))return 'Local networking & volunteering';
 return category;
}
export function parseLocalLinks(html,url){
 const base=new URL(url),host=base.hostname.replace(/^www\./,''),out=new Map();
 const body=html.replace(/<(script|style|nav|header|footer)\b[^>]*>[\s\S]*?<\/\1>/gi,' ');
 for(const m of body.matchAll(/<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)){
  let u;try{u=new URL(m[1].replace(/&amp;/g,'&'),base)}catch{continue}
  if(u.protocol!=='https:'||u.hostname.replace(/^www\./,'')!==host||u.username||u.password||u.port||u.pathname===base.pathname||/\.(pdf|jpg|png|zip)$/i.test(u.pathname)||/\/(category|tag|author|page)\//i.test(u.pathname))continue;
  const label=m[2].replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
  const title=label.length>12&&!/^(read more|more information|learn more|click here|view details)$/i.test(label)?label:decodeURIComponent(u.pathname.split('/').filter(Boolean).at(-1)||'').replace(/[-_]/g,' ');
  if(title.length<14||title.length>220||!/conference|abstract|olympiad|debate|model united nations|\bmun\b|competition|symposium|workshop|registration|volunteer|hackathon|student research|science fair|poster|festival|exhibition|webinar|seminar/i.test(title))continue;
  if(/\b(?:held|concluded|celebrated|organized|inaugurated|successfully|highlights|report|gallery)\b/i.test(title))continue;
  const year=title.match(/\b(20\d\d)\b/);if(year&&+year[1]<new Date().getUTCFullYear())continue;
  u.hash='';out.set(u.href,{title,url:u.href,description:'Local organizer event or call. Check registration status, location, dates and outside-student eligibility.'});
 }
 return [...out.values()].slice(0,10);
}
