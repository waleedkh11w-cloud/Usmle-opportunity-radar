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
 if(!medicalJourneyRelevant(x))return false;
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

// Medical-career relevance; categories and search query labels are not evidence.
const medicalHosts=new Set('usmle.org ecfmg.org intealth.org nrmp.org aamc.org ifmsa.org acponline.org ama-assn.org appna.org appnaacademy.org rmcdocs.org rmur.edu.pk stmu.edu.pk scrc.scopesf.org numspak.edu.pk psim.org.pk phnscon2026.com iscoms.com journalrmc.com pafmj.org pjmr.org.pk fmcisb.edu.pk pmdc.pk hopkinsmedicine.org clevelandclinic.org icahn.mssm.edu international.weill.cornell.edu aapischolars.org asco.org aacr.org isth.org hematology.org heart.org acc.org esmo.org escardio.org idweek.org thoracic.org chestnet.org gi.org ddw.org ueg.eu rsna.org sages.org psychiatry.org world-heart-federation.org astmh.org snmmi.org hospitalmedicine.org sgim.org efim.org isim-online.org apicon.org hrsonline.org ehaweb.org easl.eu aasld.org sccm.org ersnet.org theisn.org kidney.org era-online.org asn-online.org endocrine.org diabetes.org easd.org thyroid.org eular.org rheumatology.org croiconference.org escmid.org aaaai.org americangeriatrics.org acaai.org aace.com attd.kenes.com'.split(' '));
const medicalTopic=/\b(?:USMLE|USCE|ECFMG|Intealth|NRMP|ERAS|MBBS|MBChB|APPNA|RMCAANA|IFMSA|AAMC|PMDC|ASCO|AACR|ISTH|ASH annual|AHA scientific|ACC scientific|ESMO|EHA congress|DDW|ISCOMS|PSIM|medical (?:students?|graduates?|doctors?|physicians?|universit(?:y|ies)|colleges?|schools?|education|research|conferences?|training|residenc(?:y|ies)|electives?|journals?|science)|medicine|med school|physicians?|doctors? of medicine|healthcare professionals?|clinical (?:research|trials?|electives?|rotations?|clerkships?|internships?|experience|training|medicine|practice|skills|care|observerships?)|observerships?|sub[- ]internships?|clerkships?|residency match|residency programs?|residency open house|internal medicine|cardiology|cardiovascular|hematology|haematology|oncology|gastroenterology|hepatology|endoscopy|nephrology|pulmonology|critical care|endocrinology|rheumatology|infectious diseases?|immunology|allergy and immunology|geriatrics|psychiatry|pediatrics|paediatrics|neurology|dermatology|radiology|anesthesiology|anaesthesiology|surgery|pathology|ophthalmology|otolaryngology|obstetrics|gynecology|gynaecology|urology|family medicine|hospital medicine|public health|global health|epidemiology|biomedical research|biostatistics|patient care|medical camp|blood donation|hospital volunteering|health screening|cancer research|clinical epidemiology)\b/i;
const offTopic=/\b(?:engineering|engineers?|robotics|mechatronics|computer science|computer engineering|computing|software development|software engineering|cyber ?security|information technology|telecommunications?|COMS[ -]?TECH|COMSATS|psycholog(?:y|ists?|ical sciences?)|behavio[u]?ral sciences?|social sciences?|sociology|anthropology|political science|international relations|economics|finance|accounting|business administration|commerce|marketing|law school|legal studies|architecture|civil engineering|electrical engineering|fashion design|agricultural sciences?|agriculture|geology|astronomy|astrophysics|gaming|esports|hackathons?|graphic design)\b/i;
function medicalHost(url){try{const u=new URL(url),h=u.hostname.toLowerCase().replace(/^www\./,'');if(u.protocol!=='https:')return false;if([...medicalHosts].some(d=>h===d||h.endsWith('.'+d)))return true;if(/^(?:med|medicine|medicalschool|schoolofmedicine|som|health)\.[a-z0-9.-]+\.edu$/.test(h))return true;if(h==='uab.edu'||h.endsWith('.uab.edu'))return /\/medicine\/|\/international-programs\/|\/observership/i.test(u.pathname);if(h==='journals.riphah.edu.pk')return /\/jiimc(?:\/|$)/i.test(u.pathname);if(h==='cc.nih.gov')return true;return false}catch{return false}}
export function medicalJourneyRelevant(x){
 const title=String(x.title||'').trim(),description=String(x.description||''),url=String(x.url||'');
 // Reject explicit nonmedical subjects, even events hosted by a medical university.
 if(!title||offTopic.test(title))return false;
 if(medicalTopic.test(title))return true;
 const trusted=medicalHost(url);
 // Do not treat a broad search source, arbitrary category, or generic university name as proof.
 if(!trusted&&offTopic.test(description))return false;
 return trusted||medicalTopic.test(description);
}
// Older general-campus feeds are no longer part of the medical scope.
export const OUT_OF_SCOPE_SOURCES=['Local · NUST events','Local · NUST student affairs societies','Local · COMSTECH upcoming events','Local · FAST Islamabad announcements','Local · IIUI events','Local · Air Nexus student olympiad','Local · Air University research conference','Local · Pakistan National Council of the Arts','Local · Youth International Conclave Model UN','Local · QAU Microverse 2027'];
