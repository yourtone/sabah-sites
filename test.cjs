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
function checkPreview(selector){
 const thumb=get(selector),viewer=get('#viewer');
 assert.equal(thumb.closest('button').className,'thumbnail');
 thumb.click();
 assert.ok(viewer.open);
 assert.equal(get('dialog[aria-labelledby="dialogtitle"]').open,false);
 assert.ok(get('#viewer img').src===thumb.src);
 assert.ok(get('#photoTitle').textContent.includes(thumb.alt));
 get('#viewer button').click();
 assert.ok(!viewer.open);
}
checkPreview('.day:nth-child(2) img');
assert.match(get('.chosen').textContent,/DAY 1/);
checkPreview('.event img');
get('.event img').closest('.event').querySelector('h3 button').click();
assert.match(get('#dialogtitle').textContent,/调整活动/);
click('close');
get('.day:nth-child(2) .dayText').click();
assert.match(get('.chosen').textContent,/DAY 2/);
function checkSunsets(){
 for(const d of [1,5]){
  click('day:'+d);
  const sunsets=[...doc.querySelectorAll('.event')].filter(row=>row.querySelector('h3').textContent==='丹绒亚路海滩');
  assert.equal(sunsets.length,1);
  assert.equal(sunsets[0].querySelector('time').textContent,'17:0019:00');
  assert.doesNotMatch(text(),/时段重叠/);
 }
}
checkSunsets();
click('nav:1');checkPreview('.card img');
click('nav:2');checkPreview('.card img');
get('.card img').click();get('#viewer').click();assert.ok(!get('#viewer').open);
assert.equal(w.localStorage.length,0);
click('nav:0');
assert.equal(doc.querySelectorAll('.day').length,8);
for(let i=0;i<8;i++){click('day:'+i);assert.match(text(),new RegExp('DAY 0'+(i+1)));assert.ok(get('article img').src.startsWith('data:image/webp'))}
assert.match(get('#banner').textContent,/2月14日.*8 天 6 晚/s);
click('day:5');assert.match(text(),/泳池放松/);assert.doesNotMatch(text(),/夜间前往机场/);
click('day:6');assert.match(text(),/加雅街/);assert.match(text(),/前往亚庇机场/);
click('day:7');assert.match(text(),/亚庇飞往上海浦东/);
click('nav:4');assert.match(text(),/20,450/);assert.match(text(),/超出预算.*450/);
assert.match(text(),/2027-02-10 至 2027-02-13/);
assert.match(text(),/2027-02-14 00:50/);
click('order:h0');save({status:2,ref:'testOrder'});assert.equal(state().orders.h0.paid,1800);
click('settings');save({date:'2027-03-01'});assert.match(text(),/待复核/);assert.match(text(),/2027-03-03/);
click('nav:3');assert.match(text(),/2027-02-27/);
get('[data-check="4"]').click();
click('nav:2');click('hotel:0');save({name:'测试酒店',cost:500});click('fare:1:1');save();
click('nav:0');click('day:0');assert.match(text(),/测试酒店/);
click('day:2');assert.match(text(),/巴士/);
click('nav:4');assert.match(text(),/18,650/);
click('nav:1');click('filter:海岛沙滩');click('spot:8');save({day:5});
assert.match(text(),/沙比岛/);assert.match(text(),/重叠/);
const data=state();assert.ok(w.validPlan(JSON.parse(JSON.stringify(data))));
assert.ok(!w.validPlan({...data,events:[{id:'bad'}]}));
click('history');click('restore:0');save();assert.equal(state().events.length,data.events.length-1);
click('history');click('restore:base');save();click('nav:4');assert.match(text(),/20,450/);
const legacy=state();
legacy.schema=1;
legacy.titles.splice(6,1);legacy.short.splice(6,1);
legacy.events=legacy.events.filter(a=>!['slow','pool'].includes(a.id));
for(const e of legacy.events)if(e.day>=6)e.day--;
legacy.extra[0].cost=2200;
legacy.orders.h2={ref:'existing',paid:2800,note:'保留',status:'已付款',stamp:JSON.stringify([legacy.hotels[2].name,'2027-02-10 至 2027-02-12',2800])};
assert.ok(w.validPlan(legacy));
const second=legacy.events.find(e=>e.id==='sunset2');
Object.assign(second,w.attraction(1,'sunset2'));
w.restore(legacy);save();checkSunsets();
assert.deepEqual(state().events.filter(e=>e.spot===1).map(e=>e.day),[1,5]);
assert.deepEqual(state().orders.h2,legacy.orders.h2);
assert.equal(state().schema,2);
assert.equal(w.items(state()).reduce((sum,a)=>sum+a.cost,0),20450);
assert.equal(state().events.find(a=>a.id==='drop').day,6);
assert.equal(state().events.find(a=>a.id==='back').day,7);
assert.equal(state().events.find(a=>a.id==='s7').day,6);
assert.match(get('#alert').textContent,/1 项预订/);
assert.deepEqual(w.upgradePlan(state()),state());
second.note='手动备注';
assert.deepEqual(w.fixLegacySunset(structuredClone(legacy)),legacy);
assert.equal(errors.length,0);
console.log('Passed: 8 days, 5 tabs, totals, booking review, date rollover, MDAC, hotel, transport, attractions, conflicts, JSON, history.');
dom.window.close();
