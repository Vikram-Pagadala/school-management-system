import {test} from 'node:test';
import assert from 'node:assert/strict';
import {seed, dateOK, staffUpsert, removeStaff, addLeave, decideLeave, addShift, removeRecord, calculatePayroll, validateStored} from './workforce.mjs';
const shift={id:'S-new',employee:'E-01',date:'2027-01-04',start:'17:00',end:'17:01'};
const leave={id:'L-new',employee:'E-01',from:'2027-01-04',to:'2027-01-04',kind:'Annual'};
test('dates reject impossible and invalid values',()=>{assert.equal(dateOK('2028-02-29'),true);for(const v of ['2027-02-29','2027-02-30','2027-01-00','2027-1-01',null,'x'])assert.equal(dateOK(v),false);});
test('staff create/edit validates ID, name, integer rate',()=>{let s=seed();let e={id:'E-03',name:'Sample C',role:'Desk',rate:103};s=staffUpsert(s,e);assert.equal(s.employees.length,3);s=staffUpsert(s,{...e,rate:120});assert.equal(s.employees.length,3);assert.equal(s.employees[2].rate,120);for(const x of [{...e,id:''},{...e,name:' '},{...e,rate:1.5},{...e,rate:-1}])assert.throws(()=>staffUpsert(s,x));});
test('staff removal prevents orphan records',()=>{let s=seed();assert.throws(()=>removeStaff(s,'E-01'));s=removeRecord(s,'shifts','S-01');assert.equal(removeStaff(s,'E-01').employees.length,1);});
test('leave decisions preserve pending and require collision resolution',()=>{let s=addLeave(seed(),leave);assert.throws(()=>decideLeave(s,leave.id,'Approved'));s=removeRecord(s,'shifts','S-01');s=decideLeave(s,leave.id,'Approved');assert.throws(()=>addShift(s,shift));assert.throws(()=>decideLeave(s,leave.id,'Declined'));});
test('duplicate/overlap leave rejects, declined leave permits new request',()=>{let s=addLeave(seed(),leave);assert.throws(()=>addLeave(s,{...leave,id:'new'}));s=decideLeave(s,leave.id,'Declined');assert.equal(addLeave(s,{...leave,id:'new'}).leaves.length,3);});
test('shifts reject collisions and impossible times but allow boundary',()=>{let s=seed();assert.throws(()=>addShift(s,{...shift,start:'16:59'}));for(const x of [{...shift,start:'23:00',end:'01:00'},{...shift,date:'2027-02-30'},{...shift,employee:'bad'},{...shift,start:'09:99'}])assert.throws(()=>addShift(s,x));s=addShift(s,shift);assert.equal(s.shifts.length,3);assert.throws(()=>addShift(s,shift));});
test('payroll uses integer half-up rounding over period, zero for no shifts',()=>{let s=addShift(seed(),shift);let p=calculatePayroll(s,'2027-01-04','2027-01-04');assert.deepEqual(p.map(x=>[x.minutes,x.gross]),[[481,100208],[0,0]]);s=staffUpsert(s,{id:'E-03',name:'Sample C',role:'Desk',rate:30});s=addShift(s,{...shift,id:'S-03',employee:'E-03'});assert.equal(calculatePayroll(s,'2027-01-04','2027-01-04')[2].gross,1);assert.throws(()=>calculatePayroll(s,'2027-01-06','2027-01-04'));});
test('storage roundtrip validates corrupt or orphan records',()=>{assert.deepEqual(validateStored(JSON.parse(JSON.stringify(seed()))),seed());assert.throws(()=>validateStored({version:99}));let s=seed();s.shifts[0].employee='bad';assert.throws(()=>validateStored(s));});
test('calendar boundaries include both endpoints',()=>{let s=seed();assert.equal(calculatePayroll(s,'2027-01-04','2027-01-05').reduce((n,r)=>n+r.gross,0),160000);assert.equal(calculatePayroll(s,'2027-01-06','2027-01-08').reduce((n,r)=>n+r.gross,0),0);});
test('domain seed roles are customized without changing sample identity',()=>{assert.deepEqual(seed(['Reception','Ward coordination']).employees.map(x=>x.role),['Reception','Ward coordination']);});
test('mounted dialog supports create, leave, shift, payroll calculations and close focus',async()=>{
 const {mountWorkforce}=await import('./workforce.mjs');
 class Fake {
  constructor(tag='div'){this.tag=tag;this.children=[];this.events={};this.dataset={};this.attributes={};this.classList={add:()=>{}};this.html='';this.textContent='';}
  set innerHTML(v){this.html=v;}
  get innerHTML(){return this.html;}
  append(...xs){this.children.push(...xs);}
  addEventListener(event,fn){this.events[event]=fn;}
  setAttribute(name,v){this.attributes[name]=v;}
  querySelector(selector){return this.map?.[selector]??null;}
  querySelectorAll(selector){return this.tabs??[];}
  focus(){this.focused=true;}
  showModal(){this.open=true;}
  close(){this.open=false;this.events.close?.();}
 }
 const body=new Fake(), place=new Fake();
 place.dataset={workforceName:'Wardline',workforceRoles:'Reception|Ward coordination'};
 const dialog=new Fake('dialog'), launch=new Fake('button'), view=new Fake(),status=new Fake(),close=new Fake('button');
 dialog.map={'.wf-view':view,'.wf-status':status,'[data-action="close"]':close};
 dialog.tabs=['staff','leaves','shifts','payroll'].map(tab=>Object.assign(new Fake('button'),{dataset:{tab}}));
 let firstButton=true;
 const doc={body,querySelector:s=>s==='[data-workforce-root]'?place:null,createElement(tag){if(tag==='dialog')return dialog;if(tag==='button'&&firstButton){firstButton=false;return launch;}return new Fake(tag);}};
 const previous=Object.fromEntries(['location','localStorage','FormData'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 let saved;
 try{
 Object.defineProperty(globalThis,'location',{configurable:true,value:{pathname:'/hospital-management-system/'}});
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>null,setItem:(key,value)=>{assert.equal(key,'workforce-v1:hospital-management-system');saved=JSON.parse(value);}}});
 Object.defineProperty(globalThis,'FormData',{configurable:true,value:class{constructor(form){return Object.entries(form.fields);}}});
 mountWorkforce(doc);assert.equal(place.children[1],launch);assert.equal(body.children[0],dialog);
 launch.events.click();assert.equal(dialog.open,true);assert.equal(close.focused,true);assert.match(view.html,/Reception/);
 const submit=(kind,fields)=>dialog.events.submit({preventDefault(){},target:{dataset:{form:kind},fields}});
 const click=(d)=>dialog.events.click({target:{closest:()=>({dataset:d})}});
 submit('staff',{id:'E-03',name:'Sample C',role:'Desk',rate:'20000'});assert.equal(saved.employees.length,3);assert.match(view.html,/Sample C/);
 click({tab:'leaves'});submit('leaves',{employee:'E-03',from:'2027-01-03',to:'2027-01-03',kind:'Annual'});let id=saved.leaves.at(-1).id;click({action:'approve',id});assert.equal(saved.leaves.at(-1).status,'Approved');
 click({tab:'shifts'});submit('shifts',{employee:'E-03',date:'2027-01-03',start:'09:00',end:'10:00'});assert.match(status.textContent,/approved leave/);submit('shifts',{employee:'E-03',date:'2027-01-04',start:'09:00',end:'10:00'});assert.equal(saved.shifts.length,3);
 click({tab:'payroll'});submit('payroll',{from:'2027-01-04',to:'2027-01-04'});assert.match(view.html,/₹200\.00/);assert.match(view.html,/₹1,200\.00/);
 click({action:'close'});assert.equal(dialog.open,false);assert.equal(launch.focused,true);
 }finally{for(const [k,d] of Object.entries(previous)){if(d)Object.defineProperty(globalThis,k,d);else delete globalThis[k];}}
});
test('stored normalized IDs cannot silently replace records',()=>{const s=seed();s.employees.push({...s.employees[0],id:' E-01 '});assert.throws(()=>validateStored(s),/already exists/);});
test('normalized leave or shift identifiers cannot duplicate existing ones',()=>{const s=seed();assert.throws(()=>addLeave(s,{...leave,id:' L-01 '}),/already exists/);assert.throws(()=>addShift(s,{...shift,id:' S-01 '}),/already exists/);});
test('declined overlapping leave survives reload and preserves decision history',()=>{let s=addLeave(seed(),leave);s=decideLeave(s,leave.id,'Declined');s=addLeave(s,{...leave,id:'L-next'});assert.deepEqual(validateStored(JSON.parse(JSON.stringify(s))),s);});

// Shared motion and public-access contract regression tests.
import './motion.test.cjs';
