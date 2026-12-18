// Conservative evidence-only classifier. Search snippets and social posts are never
// sufficient by themselves. Only a recognized organizer's public page may qualify.
const months='January February March April May June July August September October November December'.split(' ');
const monthPattern=months.map(m=>m+'|'+m.slice(0,3)+'\\.?').join('|');
const datePattern='(?:(?:'+monthPattern+')\\s+\\d{1,2}(?:st|nd|rd|th)?,?\\s+20\\d{2}|\\d{1,2}(?:st|nd|rd|th)?\\s+(?:'+monthPattern+'),?\\s+20\\d{2})';
function isoDate(s){const d=new Date(s.replace(/(\d)(st|nd|rd|th)\b/gi,'$1'));return Number.isFinite(+d)?d.toISOString().slice(0,10):null}
export function officialURL(url){
 try{const u=new URL(url);return u.protocol==='https:'&&(/\.(edu|gov)(\.pk)?$/.test(u.hostname)||['ama-assn.org','www.ama-assn.org','appna.org','www.appna.org','appnaacademy.org','rmcdocs.org','www.rmcdocs.org','aad.org','www.aad.org','sites.snmmi.org','www.snmmi.org','snmmi.org','www.houstonmethodist.org','meded.griffinhealth.org','www.mskcc.org','www.astro.org','www.acponline.org','ddw.org','www.phnscon2026.com','phnscon2026.com','psim.org.pk','www.psim.org.pk','iscoms.com','www.iscoms.com','comstech.org','www.comstech.org','airnexus.pk','youthintconclave.org','www.journalrmc.com','supp.journalrmc.com','www.pafmj.org','www.pjmr.org.pk','pmdc.pk','pnca.org.pk'].includes(u.hostname))}catch{return false}
}
export function inspectApplication(text,now=new Date(),rule=''){
 const t=String(text||'').replace(/\s+/g,' '),today=now.toISOString().slice(0,10);
 const unknown={status:'unknown',deadline:null,evidence:'Current application window not confirmed'};
 const known={
 'microverse-2027':[/(?:abstract deadline|abstract submission deadline)[: ]+31(?:st)? December,? 2026/i,/submit abstract|register now/i,'2026-12-31','QAU abstract deadline 31 December 2026'],
 'phns-2027':[/last date for submission of abstracts is\s+5(?:th)? January,? 2027/i,/submit (?:your |an )?abstract/i,'2027-01-05','PHNSCON abstract deadline 5 January 2027'],
 'iscoms-2027':[/will close on January 13,? 2027/i,/abstract submission.*opened/i,'2027-01-13','ISCOMS abstract submission closes 13 January 2027']
 };
 if(rule==='psim-2027'){
  if(today>'2027-03-21')return {status:'closed',deadline:null,evidence:'Conference has ended'};
  if(/registration (?:is )?now open|registration for the 8th annual conference[^.]{0,140}is now open/i.test(t)&&/March 2027/i.test(t))return {status:'open',deadline:null,evidence:'Organizer confirms registration open; abstract deadline not public'};
  return unknown;
 }
 if(known[rule]){
 const [d,signal,deadline,evidence]=known[rule];
 if(today>deadline)return {status:'closed',deadline,evidence:'Official deadline passed'};
 if(!d.test(t)||!signal.test(t)||/submissions? (?:are |is )?(?:now )?closed|registration (?:is )?closed|no longer accepting abstracts/i.test(t))return unknown;
 return {status:'open',deadline,evidence};
 }
 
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
 const open=/\b(?:applications? (?:are |is )?(?:now |currently )?open\b|(?:application|call for abstracts|abstract submissions?) (?:is |are |has )?(?:now )?(?:open|opened)\b|(?:apply|register|submit(?: an)? abstract) now\b)/i.test(t);
 // Require an explicit application/submission deadline and an open call. Multiple
 // conflicting deadline dates are ambiguous, so don't mark as verified.
 const patterns=[new RegExp('(?:application|submission|abstract(?: submission)?|registration) deadline(?: is|:)?\\s*(?:[A-Za-z]+,?\\s+)?('+datePattern+')','gi'),new RegExp('(?:application|submission|abstract)(?:[^.!?]{0,65}?)\\b(?:by|until|through)\\s+('+datePattern+')','gi'),new RegExp('deadline (?:to (?:submit|apply) )?(?:is|:)?\\s*('+datePattern+')','gi')];
 const deadlines=new Set();for(const p of patterns)for(const m of t.matchAll(p)){const d=isoDate(m[1]);if(d)deadlines.add(d)}
 if(deadlines.size===1){const d=[...deadlines][0];if(d<today)return {status:'closed',deadline:d,evidence:'Organizer deadline has passed'};if(open)return {status:'open',deadline:d,evidence:'Organizer announces an open call and dated deadline'};}
 return unknown;
}
