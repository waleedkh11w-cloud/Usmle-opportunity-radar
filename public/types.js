export const LOCAL_GROUPS={'Research & publishing':['Local research conferences','Journal submissions','Online abstract submissions'],'Student & community':['Local MUN & debates','Local competitions & olympiads','Local networking & volunteering','Local workshops & training','Local arts & cultural events','Local activities']};
export const LOCAL_CATS=Object.values(LOCAL_GROUPS).flat();
export const isLocalOpportunity=x=>LOCAL_CATS.includes(x.category)||/^Local · /.test(x.source_name||'');
export const GROUPS={
 'Clinical experience':['Electives','Observerships','Externships','Sub-internships','Clinical internships','Clinical rotations','USCE'],
 'Research':['Research internships','Research fellowships','Research collaboration','Research'],
 'Career & networking':['Networking','Residency & Match','USMLE','Leadership','Volunteering'],
 'Events & funding':['Conferences','Abstracts & presentations','Scholarships','Medical education']
};
export const CATS=[...Object.values(GROUPS).flat(),...LOCAL_CATS];
export function opportunityType(x){
 const t=x.title||'', c=x.category;
 if(!['USCE','Research','Networking','Leadership','Conferences','Medical education'].includes(c))return c;
 if(c==='USCE'||c==='Research'||c==='Networking'){
  if(/sub[ -]?internship|acting internship/i.test(t))return 'Sub-internships';
  if(/externship/i.test(t))return 'Externships';
  if(/observership|observer program|shadowing/i.test(t))return 'Observerships';
  if(/research\s+(internship|intern\b)/i.test(t))return 'Research internships';
  if(/research\s+fellow(ship)?/i.test(t))return 'Research fellowships';
  if(/research\s+collaborat|co.author/i.test(t))return 'Research collaboration';
  if(/elective/i.test(t)&&c!=='Research')return 'Electives';
  if(/clinical internship/i.test(t))return 'Clinical internships';
  if(/clinical rotation/i.test(t))return 'Clinical rotations';
 }
 if(c==='Conferences'&&/abstract|poster|presentation/i.test(t))return 'Abstracts & presentations';
 return c;
}
export function leadKind(x){
 if(/^(Source to review|Official page changed|Network to explore|Network page changed):/.test(x.title||''))return 'review';
 if(/Public Bluesky post|Publicly indexed web search result/.test(x.description||'')||/Bluesky|public indexed|Google Alerts|Social/i.test(x.source_name||'')||/https:\/\/(?:[^/]+\.)?(linkedin\.com|instagram\.com|facebook\.com|reddit\.com|bsky\.app|youtube\.com|youtu\.be|x\.com|twitter\.com)\//i.test(x.url||''))return 'community';
 if(/^Program to explore:/.test(x.title||''))return 'program';
 return 'lead';
}
export function applicationStatus(x,now=Date.now()){
 const today=new Date(now).toISOString().slice(0,10);
 if((x.local_event_end&&x.local_event_end<today)||x.application_state==='closed'||(x.application_deadline&&x.application_deadline<today)||(!x.application_deadline&&x.deadline&&x.deadline.slice(0,10)<today))return 'closed';
 if(x.application_state==='open'&&x.application_verified_at&&Date.parse(x.application_verified_at)>=now-48*3600000&&Date.parse(x.application_verified_at)<=now+3600000)return 'open';
 if(/(?:applications?|submissions?|registration)\s+(?:are |is |has |have )?(?:now |currently )?(?:closed|ended|no longer accepted)\b/i.test((x.title||'')+' '+(x.description||'')))return 'closed';
 return 'lead';
}

export function mdConnectCandidate(x){
 const t=[x.title,x.description,x.source_name,x.organisation].join(' ');
 const local=isLocalOpportunity(x);
 const explicit=/\b(?:APPNA|RMCAANA|USMLE|USCE|ECFMG|US-based|U\.S\.-based|American physicians?|American doctors?|US physicians?|U\.S\. physicians?|US doctors?|USA doctors?|United States|American medical|US residency|IMG mentor|American College|American Society|American Association|American Academy)\b/i.test(t);
 if(local&&!explicit)return false;
 if(/\b(?:Networking|USCE|Electives|Observerships|Externships|Sub-internships|Clinical internships|Clinical rotations|Research internships|Research fellowships|Research collaboration|Conferences|Abstracts & presentations)\b/i.test(x.category||''))return true;
 return explicit&&/network|mentor|meet|research|conference|congress|webinar|elective|observership|externship|clinical|fellowship|internship|collaborat|workshop|event|residency/i.test(t);
}
// Used by the dashboard; preserve valid networking leads and exclude closed calls.
export const mdConnectVisible=(x,now=Date.now())=>mdConnectCandidate(x)&&applicationStatus(x,now)!=='closed';

// Keep one current card per original link, preferring confirmed application evidence.
export function mdConnectUnique(items,now=Date.now()){
 const map=new Map();for(const x of items){if(!mdConnectVisible(x,now))continue;let key=x.url||String(x.id);try{const u=new URL(key);u.hash='';key=u.href.replace(/\/$/,'')}catch{}const prior=map.get(key);const rank=y=>applicationStatus(y,now)==='open'?2:leadKind(y)==='review'?0:1;if(!prior||rank(x)>rank(prior)||(rank(x)===rank(prior)&&String(x.discovered_at||'').localeCompare(String(prior.discovered_at||''))>0))map.set(key,x)}return [...map.values()]
}
