import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {STATES,electiveStatus,compareElectives} from '../public/electives.js';
import {electiveSchema,electiveNotices} from '../worker/electives.js';
import {schema} from '../worker/schema.js';
test('elective program directory installs repeatedly and covers all jurisdictions',()=>{const db=new DatabaseSync(':memory:');for(const s of [...schema,...electiveSchema,...electiveSchema])db.exec(s);assert.equal(STATES.length,51);assert.equal(db.prepare("SELECT count(*) n FROM sources WHERE name LIKE 'Elective search · %'").get().n,51);assert.equal(db.prepare("SELECT count(*) n FROM sources WHERE name LIKE 'Elective social · %'").get().n,4);assert.equal(db.prepare('SELECT count(*) n FROM elective_programs').get().n,33);assert.equal(db.prepare("SELECT fee_total FROM elective_programs WHERE id='ccf'").get().fee_total,400)});
test('electives sorted by confirmed status then IM relevance then known fees',()=>{const today='2026-12-23',base={route:'direct',status:'open',checked_at:today,im_fit:3};const a={...base,name:'A',fee_total:400},b={...base,name:'B',fee_total:3000},c={...base,name:'C',im_fit:2,fee_total:50},d={...base,name:'D',status:'upcoming',opens_on:'2027-01-25',fee_total:0},e={...base,name:'E',fee_total:null};assert.deepEqual([d,c,e,b,a].sort((x,y)=>compareElectives(x,y,today)).map(x=>x.name),['A','B','E','C','D']);assert.equal(electiveStatus(d,'2027-01-25'),'unknown');assert.equal(electiveStatus({...a,deadline:'2026-12-22'},today),'unknown');assert.equal(electiveStatus({...a,checked_at:'2026-12-01'},today),'unknown')});

test('elective notifications include early dates, near-date reminders, and uncertain leads without claiming they are open',()=>{
 const p={id:'ccf',route:'direct',status:'upcoming',opens_on:'2027-01-25'};
 const notices=electiveNotices(p,'2026-12-24');
 assert.ok(notices.some(x=>x.key==='elective_alert:ccf:early:2027-01-25'));
 assert.ok(notices.some(x=>x.key==='elective_alert:ccf:early:2027-02-15'));
 assert.ok(electiveNotices(p,'2027-01-15').some(x=>x.key==='elective_alert:ccf:upcoming:2027-01-25'));
 assert.ok(electiveNotices(p,'2027-01-25').some(x=>x.key==='elective_alert:ccf:window:2027-01-25'));
 assert.ok(electiveNotices({...p,id:'fiu',status:'unknown',opens_on:null},'2026-12-24').some(x=>x.label.includes('not yet verified')));
 assert.equal(electiveNotices({id:'closed',route:'direct',status:'closed'},'2026-12-24').length,0);
});

test('new clinical pathways distinguish restrictions, graduate-only and scheduled deadlines',()=>{const db=new DatabaseSync(':memory:');for(const s of [...schema,...electiveSchema])db.exec(s);const get=id=>db.prepare('SELECT * FROM elective_programs WHERE id=?').get(id);assert.equal(get('mayo-elective').route,'restricted');assert.equal(electiveNotices(get('mayo-elective'),'2027-03-01').length,0);assert.equal(get('ccf-observer').fee_total,500);assert.ok(electiveNotices(get('ccf-observer'),'2027-01-24').some(x=>x.key.includes(':deadline:2027-01-31')));assert.ok(electiveNotices(get('ucla-observer'),'2026-12-24').some(x=>x.label.startsWith('After graduation only')));});
