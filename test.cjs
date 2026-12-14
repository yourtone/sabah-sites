const {JSDOM,VirtualConsole}=require('jsdom');
const fs=require('node:fs'),assert=require('node:assert/strict');
const errors=[], vc=new VirtualConsole();
vc.on('jsdomError',e=>{errors.push(e);console.error(e)});
const dom=new JSDOM(fs.readFileSync('release/Sabah.html','utf8'),{
 runScripts:'dangerously',url:'https://example.test/',virtualConsole:vc,
 beforeParse(w){
 w.structuredClone=structuredClone;w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
 w.HTMLDialogElement.prototype.close=function(){this.open=false};
 }
});
const w=dom.window,doc=w.document;
const get=s=>{const n=doc.querySelector(s);assert.ok(n,s);return n};
const click=a=>get('[data-action="'+a+'"]').click();
const state=()=>JSON.parse(w.localStorage.getItem('sabah-planner-v1')).p;
function save(data={}){
 for(const [k,v] of Object.entries(data))get('dialog [name="'+k+'"]').value=v;
 get('dialog button[type=submit]').click();
 assert.ok(!get('dialog').open,get('dialog').textContent);
}
const text=()=>get('main').textContent;
assert.equal(doc.querySelectorAll('.day').length,7);
for(let i=0;i<7;i++){click('day:'+i);assert.match(text(),new RegExp('DAY 0'+(i+1)));assert.ok(get('article img').src.startsWith('data:image/webp'))}
click('nav:4');assert.match(text(),/18,750/);
click('order:h0');save({status:2,ref:'testOrder'});assert.equal(state().orders.h0.paid,1800);
click('settings');save({date:'2027-03-01'});assert.match(text(),/待复核/);assert.match(text(),/2027-03-03/);
click('nav:3');assert.match(text(),/2027-02-27/);
get('[data-check="4"]').click();
click('nav:2');click('hotel:0');save({name:'测试酒店',cost:500});click('fare:1:1');save();
click('nav:0');click('day:0');assert.match(text(),/测试酒店/);
click('day:2');assert.match(text(),/巴士/);
click('nav:4');assert.match(text(),/16,950/);
click('nav:1');click('filter:海岛沙滩');click('spot:8');save({day:5});
assert.match(text(),/沙比岛/);assert.match(text(),/重叠/);
const data=state();assert.ok(w.validPlan(JSON.parse(JSON.stringify(data))));
assert.ok(!w.validPlan({...data,events:[{id:'bad'}]}));
click('history');click('restore:0');save();assert.equal(state().events.length,data.events.length-1);
click('history');click('restore:base');save();click('nav:4');assert.match(text(),/18,750/);
assert.equal(errors.length,0);
console.log('Passed: 7 days, 5 tabs, totals, booking review, date rollover, MDAC, hotel, transport, attractions, conflicts, JSON, history.');
dom.window.close();
