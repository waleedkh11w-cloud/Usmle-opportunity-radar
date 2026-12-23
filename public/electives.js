export const STATES=['Alabama','Alaska','Arizona','Arkansas','California','Colorado','Connecticut','Delaware','District of Columbia','Florida','Georgia','Hawaii','Idaho','Illinois','Indiana','Iowa','Kansas','Kentucky','Louisiana','Maine','Maryland','Massachusetts','Michigan','Minnesota','Mississippi','Missouri','Montana','Nebraska','Nevada','New Hampshire','New Jersey','New Mexico','New York','North Carolina','North Dakota','Ohio','Oklahoma','Oregon','Pennsylvania','Rhode Island','South Carolina','South Dakota','Tennessee','Texas','Utah','Vermont','Virginia','Washington','West Virginia','Wisconsin','Wyoming'];
export function electiveStatus(p,today=new Date().toISOString().slice(0,10)){
 if(p.route==='restricted')return 'restricted';
 if(p.status==='open'&&(p.deadline&&p.deadline<today||!p.checked_at||Date.parse(today)-Date.parse(p.checked_at)>7*86400000))return 'unknown';
 if(p.status==='upcoming'&&p.opens_on&&p.opens_on<=today)return 'unknown';
 return p.status||'unknown';
}
export function compareElectives(a,b,today){const order={open:0,upcoming:1,closed:2,unknown:3,restricted:4};return order[electiveStatus(a,today)]-order[electiveStatus(b,today)]||b.im_fit-a.im_fit||(a.fee_total??Infinity)-(b.fee_total??Infinity)||a.name.localeCompare(b.name)}
export function electiveLabel(p,today){return ({open:'Open applications',upcoming:'Opening scheduled',closed:'Closed',unknown:'Awaiting verification',restricted:'Not eligible'})[electiveStatus(p,today)]}
