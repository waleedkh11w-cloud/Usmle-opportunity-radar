// Conservative evidence-only classifier. Search snippets and social posts are never
// sufficient by themselves. Only a recognized organizer's public page may qualify.
const months='January February March April May June July August September October November December'.split(' ');
const monthPattern=months.map(m=>m+'|'+m.slice(0,3)+'\\.?').join('|');
const datePattern='(?:'+monthPattern+')\\s+\\d{1,2}(?:st|nd|rd|th)?,?\\s+20\\d{2}';
function isoDate(s){const d=new Date(s.replace(/(\d)(st|nd|rd|th)\b/gi,'$1'));return Number.isFinite(+d)?d.toISOString().slice(0,10):null}
export function officialURL(url){
 try{const u=new URL(url);return u.protocol==='https:'&&(/\.(edu|gov)$/.test(u.hostname)||['ama-assn.org','www.ama-assn.org','appna.org','www.appna.org','appnaacademy.org','rmcdocs.org','www.rmcdocs.org','aad.org','www.aad.org','sites.snmmi.org','www.snmmi.org','snmmi.org','www.houstonmethodist.org','meded.griffinhealth.org','www.mskcc.org','www.astro.org','www.acponline.org','ddw.org'].includes(u.hostname))}catch{return false}
}
export function inspectApplication(text,now=new Date(),rule=''){
 const t=String(text||'').replace(/\s+/g,' '),today=now.toISOString().slice(0,10);
 const unknown={status:'unknown',deadline:null,evidence:'Current application window not confirmed'};
 // USF publishes a staggered table; use the exact cycle rather than old banner text.
 if(rule==='snmmi-2027'){
  if(!/physician\/scientist submissions:\s*11:59 pm ET on January 11, 2027/i.test(t)||!/invites you to submit/i.test(t))return unknown;
  return {status:today>'2027-01-11'?'closed':'open',deadline:'2027-01-11',evidence:'Organizer invites physician/scientist submissions through January 11, 2027'};
 }
 if(rule==='usf-may-aug-2027'){
  const row=t.match(/May\s*[–—-]\s*August 2027\s+December 1,? 2026\s+March 1,? 2027/i);
  if(!row)return unknown;
  if(today<'2026-12-01')return {status:'unknown',deadline:'2027-03-01',evidence:'Window not yet open'};
  return {status:today>'2027-03-01'?'closed':'open',deadline:'2027-03-01',evidence:'Official application window: December 1, 2026 to March 1, 2027'};
 }
 if(/(?:applications?|application period|submissions?|registration|call for abstracts)\s+(?:are |is |has |have )?(?:now |currently )?(?:closed|ended|no longer accepted)\b|\bnot accepting (?:new )?applications\b|\bapplication period[^.]{0,50}has closed\b/i.test(t))return {status:'closed',deadline:null,evidence:'Organizer states applications are closed'};
 if(/\b(?:you can apply year[- ]round|applications? (?:are |is )?accepted (?:on a )?(?:rolling basis|year[- ]round)|applications? (?:are |is )?open year[- ]round)\b/i.test(t))return {status:'open',deadline:null,evidence:'Organizer explicitly accepts rolling or year-round applications'};
 if(/(?:applications?|submissions?|registration) (?:will|are scheduled to) open\b|(?:application|submission) window has not (?:yet )?opened/i.test(t))return unknown;
 const open=/\b(?:applications? (?:are |is )?(?:now |currently )?open\b|(?:application|call for abstracts|abstract submissions?) (?:is |are |has )?(?:now )?(?:open|opened)\b|(?:apply|submit(?: an)? abstract) now\b)/i.test(t);
 // Require an explicit application/submission deadline and an open call. Multiple
 // conflicting deadline dates are ambiguous, so don't mark as verified.
 const patterns=[new RegExp('(?:application|submission|abstract(?: submission)?) deadline(?: is|:)?\\s*(?:[A-Za-z]+,?\\s+)?('+datePattern+')','gi'),new RegExp('(?:application|submission|abstract)(?:[^.!?]{0,65}?)\\b(?:by|until|through)\\s+('+datePattern+')','gi'),new RegExp('deadline (?:to (?:submit|apply) )?(?:is|:)?\\s*('+datePattern+')','gi')];
 const deadlines=new Set();for(const p of patterns)for(const m of t.matchAll(p)){const d=isoDate(m[1]);if(d)deadlines.add(d)}
 if(deadlines.size===1){const d=[...deadlines][0];if(d<today)return {status:'closed',deadline:d,evidence:'Organizer deadline has passed'};if(open)return {status:'open',deadline:d,evidence:'Organizer announces an open call and dated deadline'};}
 return unknown;
}
