'use strict';
const $=q=>document.querySelector(q), dialog=$('dialog'), key='sabah-planner-v1';
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const icon=(n,size=18)=>n?'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><'+icons[n]+'</svg>':'';
const btn=(act,label,ic='',cls='plain')=>`<button type="button" class="${cls}" data-action="${act}" aria-label="${esc(label)}">${icon(ic)}<span>${esc(label)}</span></button>`;
const img=(n,label)=>`<button type="button" class="thumbnail" data-action="photo" aria-haspopup="dialog" aria-label="查看大图 · ${esc(label)}"><img src="assets/${n}.webp" alt="${esc(label)}"></button>`;
const viewer=$('#viewer');
function previewPhoto(thumb){
 const target=viewer.querySelector('img');
 target.src=thumb.src;
 target.alt=thumb.alt;
 $('#photoTitle').textContent=thumb.alt+' · AI 示意图';
 viewer.showModal();
}
viewer.addEventListener('click',e=>{
 if(e.target===viewer||e.target.closest('button'))viewer.close();
});
const money=v=>'¥'+v.toLocaleString('zh-CN',{maximumFractionDigits:2});
let p=initial(),historyList=[],page=0,day=0,filter='全部',memoryOnly=false,toastTimer;
try{const saved=JSON.parse(localStorage.getItem(key));if(saved){p=upgradePlan(saved.p);historyList=saved.historyList;for(const h of historyList)upgradePlan(h.data)}}catch{memoryOnly=true}
function toast(s){if(dialog.open){dialog.querySelector('[role=status]').textContent=s;return}$('#toast').textContent=s;$('#toast').className='show';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').className='',3000)}
function change(label,fn){
 const old=structuredClone(p);fn();
 historyList.unshift({time:new Date().toLocaleString('zh-CN',{hour12:false}),label,data:old});
 historyList.length=Math.min(25,historyList.length);
 try{localStorage.setItem(key,JSON.stringify({p,historyList}));memoryOnly=false}catch{memoryOnly=true}
 dialog.close();render();toast(memoryOnly?'无法写入浏览器，请导出备份':label+' · 已保存');
}
const md=i=>dateAt(p,i).slice(5).replace('-','/');
const cn=i=>md(i).split('/').map(Number).join('月')+'日';
const week=i=>'周'+'日一二三四五六'[new Date(dateAt(p,i)).getUTCDay()];
const dayNo=i=>'DAY 0'+(i+1);
const tag=(s,c='')=>`<span class="tag ${c}">${esc(s)}</span>`;
const link=(url,label)=>`<a href="${url}" target="_blank" rel="noreferrer">${label}</a>`;
const pages=['每日行程','景点探索','住宿交通','入境准备','预算预订'];
const symbols=['map','compass','bed-double','file-check-2','wallet'];
const travel=i=>modes[i][p.mode[i]][0];
const summary=i=>{
 const special=rows=>rows.filter(e=>e.spot!==undefined||e.id.startsWith('u')||/^s[0-9]+$/.test(e.id)||['go','back'].includes(e.id));
 const list=special(eventsFor(p,i)), original=special(eventsFor(baseline,i));
 const diff=list.map(e=>e.name).join()!==original.map(e=>e.name).join();
 const first=list[0];
 const text=list.slice(0,2).map(e=>e.name).join(' · ')||'自由安排';
 return {name:diff&&p.short[i]===route[i]?text:p.short[i],title:diff&&p.titles[i]===titles[i]?text:p.titles[i],pic:diff&&first?.pic>=0?first.pic:dayPhotos[i]};
};
const baseline=initial();
const stay=i=>p.hotels[stayIndex[i]]?.name;
const subhead=(name,action='')=>`<div class="flex"><h2>${name}</h2>${action}</div>`;
const header=(name,desc,action='')=>`<div class="sectionhead">${subhead(name,action)}<p>${desc}</p></div>`;
const overview=()=>items(p).filter(a=>stale(p,a)).length;
function render(){
 $('nav').innerHTML=pages.map((s,i)=>btn('nav:'+i,s,symbols[i],page===i?'active':'')).join('');
 $('.tools').innerHTML=btn('history','版本记录','history','history')+btn('settings','编辑行程','pencil-line','primary');
 $('#banner').innerHTML=`<div class="kicker"><span>🇲🇾</span> SABAH, MALAYSIA</div>
 <h1>马来西亚 · 沙巴之旅</h1>
 <div class="stats">${icon('calendar-days')}${dateAt(p,0).slice(0,4)}年${cn(0)} – ${dateAt(p,returnDay).slice(0,4)!==p.date.slice(0,4)?dateAt(p,returnDay).slice(0,4)+'年':''}${cn(returnDay)}<i></i>${icon('users-round')}2 人<i></i>8 天 6 晚</div>
 <div class="journey">上海 ${icon('plane',17)} 亚庇 <b></b> 昆达山 <b></b> 亚庇 ${icon('plane',17)} 上海</div>`;
 const staleCount=overview();
 $('#alert').innerHTML=(memoryOnly?'<p class="notice">当前仅临时保存，请在版本记录中导出备份。</p>':'')+(staleCount?btn('nav:4',staleCount+' 项预订与新计划有差异，请核对原订单','triangle-alert','notice'):'');
 $('main').innerHTML=[daily,explore,lodging,prep,budget][page]();
 $('footer').innerHTML=`<span>${icon('save',15)} ${memoryOnly?'暂未持久保存':'保存在此浏览器'} · 风景图为 AI 示意</span><div>${btn('export','导出行程','download')}${btn('import','导入备份','upload')}</div>`;
}
function daily(){
 const rows=eventsFor(p,day),hill=day===2||day===3;
 const overlap=rows.some((e,i)=>rows.slice(0,i).some(a=>a.end>e.start));
 const ride=hill?travel(1):rows.some(a=>a.type==='野生动物')?'小团接送':day===returnDay?'返程':travel(0);
 const warnings=[];
 if(rows.some(a=>a.type==='山地雨林')&&!hill)warnings.push('当日未安排山区交通，请核对来回接驳。');
 if(hill&&rows.some(a=>['海岛沙滩','日落海岸','野生动物'].includes(a.type)))warnings.push('山区与海滨相距较远，建议分两天游玩。');
 if(day===airportDay&&rows.some(a=>a.type==='海岛沙滩'))warnings.push('今晚要去机场，请预留返程余量。');
 if(hill&&p.mode[1]===1&&rows.some(a=>a.spot===2))warnings.push('巴士可能无法中途停靠，请确认纳巴鲁市集接驳或删去这一站。');
 return `<div class="layout"><aside class="paper"><div class="flex"><h2>行程总览</h2>${btn('all','查看全部','list','sub')}</div>
 <div class="daylist">${p.short.map((s,i)=>`<div class="day ${day===i?'chosen':''}" data-action="day:${i}" >${img(summary(i).pic,summary(i).name)}<button class="dayText" aria-pressed="${day===i}"><small><strong>DAY ${i+1}</strong> ${md(i)} ${week(i)}</small><b>${esc(summary(i).name)}</b></button>${icon('chevron-right',17)}</div>`).join('')}</div></aside>
 <article class="paper">
 <div class="flex"><div class="eyebrow">${dayNo(day)}<i></i>${cn(day)} ${week(day)}</div>${btn('rename','编辑当天','pencil','sub')}</div>
 <div class="heading"><h2>${esc(summary(day).title)}</h2><span class="pace">${icon('leaf',15)}${overlap||rows.length>7?'偏紧':rows.length>4&&day!==0?'适中':'轻松'}</span></div>
 <div class="details">${btn('nav:2',ride,hill?'car':day===returnDay?'plane':'car')}${btn('nav:2',stay(day)||(day===airportDay?'夜间前往机场':'回到上海'),stay(day)?'bed-double':'moon')}</div>
 ${warnings.map(w=>'<div class="notice">'+w+'</div>').join('')}
 ${overlap?'<div class="notice">活动时段重叠，请调整时间或删减一项。</div>':''}
 ${hill?'<p class="hint">'+modes[1][p.mode[1]][2]+'</p>':''}
 <div class="timeline">${rows.map(e=>{
 let transport=['up','down'].includes(e.id)?travel(1):['pickup','drop'].includes(e.id)?travel(0):'';
 let hotel=['pickup','mount','resort','checkout','morning','nap','breakfast','lazy','slow','pool'].includes(e.id)?stay(e.id==='checkout'?day-1:e.id==='morning'?2:day):'';
 const ic=transport?'car':kinds[e.type];
 return `<div class="event" data-action="event:${e.id}"><time>${e.start}<small>${e.end}</small></time><span class="node ${ic}">${icon(ic,20)}</span><div class="body"><h3><button class="eventText">${esc(e.name)}</button></h3><p>${esc([transport,hotel,e.note].filter(Boolean).join(' · '))}</p></div>${e.pic>=0?img(e.pic,e.name):''}<span class="edit">${icon('pencil',16)}</span></div>`
 }).join('')}</div>
 ${btn('add','添加活动','plus','dashed')}
 <div class="flex bottom"><span>当天项目小计（含当晚房费）</span><b>${money(rows.reduce((a,e)=>a+e.cost,0)+(p.hotels[stayIndex[day]]?.cost||0))}</b></div>
 <small>跨日交通、餐饮等统一计入预算预订。时间为计划值，航班以出票为准。</small>
 </article></div>`;
}
function explore(){
 return header('景点探索','按兴趣挑选活动。遇到海况变化，可以把近岛安排移到自由日。',btn('add','自定义活动','plus','outline'))+
 '<div class="filters">'+['全部',...new Set(spots.map(s=>s[1]))].map(s=>btn('filter:'+s,s,'',s===filter?'picked':'')).join('')+'</div><div class="cards">'+
 spots.map(([name,type,pic,note,cost],i)=>{
 const chosen=p.events.filter(e=>e.spot===i);
 return filter!=='全部'&&filter!==type?'':`<section class="paper card">${img(pic,name)}<div>${tag(type)}<h3>${name}</h3><p>${note}</p><div class="flex"><small>${chosen.length?chosen.map(e=>'D'+(e.day+1)).join('、')+' 已安排':money(cost)+' / 两人'}</small>${btn('spot:'+i,chosen.length?'调整安排':'加入行程',chosen.length?'pencil':'plus','sub')}</div></div></section>`
 }).join('')+'</div><p class="hint">海岛开放及活动受天气影响，出发前查看 '+link('https://sabahparks.org.my/tunku-abdul-rahman-park','沙巴公园官方信息')+'。山打根和远海岛屿暂留作备选，避免把长途转场塞进返程日。</p>';
}
function lodging(){
 return header('住宿推荐','每段选择一家酒店，两人住一间。房价为规划估算，可按实际订单修改。')+
 '<div class="cards">'+hotels.map((g,i)=>`<section class="card paper">${img([7,3,8][i],areas[i])}<div><div class="flex"><h3>${areas[i]}</h3>${tag(nights[i]+' 晚')}</div>
 <p>${md(starts[i])} 入住 · ${md(starts[i]+nights[i])} 退房</p><h3>${esc(p.hotels[i].name)}</h3><p>${g.find(h=>h[0]===p.hotels[i].name)?.[2]||'自选住宿，确认位置与接送安排。'}</p>
 <div class="flex"><b>${money(p.hotels[i].cost)} / 晚</b>${btn('hotel:'+i,'更换住宿','bed-double','sub')}</div></div></section>`).join('')+'</div>'+
 header('交通方式对比','机场及市区以叫车为主，山区建议包车。海岛船费、红树林接送随活动单独计算。')+
 `<div class="notice">仅持中国驾照或翻译认证件不能直接在马来西亚驾车。选自驾前，先核实当地驾驶资格和保险。 ${link('https://my.china-embassy.gov.cn/chn/fwzc/lsyw/lsbh/lstx/202509/t20250924_11716087.htm','中国驻马使馆提醒')}</div>`+
 modes.map((group,i)=>`<section class="paper block"><h3>${['亚庇市区及机场','神山与昆达山 · 两日'][i]}</h3>${group.map(([name,cost,note],j)=>`<div class="line"><div><b>${name} ${p.mode[i]===j?tag('已选'):''}</b><p>${note}</p></div>${btn('fare:'+i+':'+j,money(p.mode[i]===j?p.fares[i]:cost)+(p.mode[i]===j?' · 修改':' · 选用'),'','outline')}</div>`).join('')}</section>`).join('');
}
function prep(){
 const checklist=['两本护照有效期及免签天数已核对','保存英文往返机票与住宿确认单','核对浮潜保障、保险和紧急联系人','备好支付卡、现金和通信方案','旅客一已提交 MDAC，保存确认信','旅客二已提交 MDAC，保存确认信','准备防水袋、泳衣、防蚊用品、雨衣和山间外套','抵达后检查两本护照上的沙巴入境章'];
 return header('签证与入境准备','按两人持中国普通护照、短期旅游规划。出行前请再次核对官方要求。')+
 `<div class="cols"><section class="paper block"><h3>免签条件</h3><p>护照有效期不少于 6 个月，单次停留不超过 30 日，每 180 日累计不超过 90 日，符合条件可免签旅游入境。</p>${link('https://my.china-embassy.gov.cn/chn/fwzc/lsyw/lszj/fhqz2024/cjwdvisa/202508/t20250801_11681383.htm','中马互免签证协定问答')}
 <h3>电子入境卡 MDAC</h3><p>按 ${cn(0)} 抵达，建议 ${dateAt(p,-2)} 填写。抵马前 3 天内两人分别在线提交，保存确认信，随身备查。</p>${link('https://imigresen-online.imi.gov.my/mdac/main','马来西亚移民局填写入口')} · ${link('https://my.china-embassy.gov.cn/chn/fwzc/lsyw/lsbh/lstx/202509/t20250924_11716087.htm','填报提醒')}
 <h3>亚庇入境</h3><p>直飞或经吉隆坡转机，抵达沙巴都需办理当地入境手续，离开柜台前确认盖章。</p>${link('https://kotakinabalu.china-consulate.gov.cn/lsfw/zytz/202601/t20260115_11813464.htm','驻哥打基纳巴卢总领馆提醒')}</section>
 <section class="paper block">${subhead('双人清单',tag(p.checks.length+' / '+checklist.length))}<progress max="8" value="${p.checks.length}"></progress>${checklist.map((s,i)=>`<label class="line check"><input type="checkbox" data-check="${i}" ${p.checks.includes(i)?'checked':''}>${s}</label>`).join('')}</section></div>`;
}
function budget(){
 const list=items(p),sum=total(p),paid=list.reduce((t,a)=>t+(p.orders[a.id]?.paid||0),0);
 return header('预算与预订','金额均为两人合计，单位为人民币。待订项目使用估算价，录入订单时可修改。',btn('extra','新增费用','plus','outline'))+
 '<section class="paper totals">'+[['预计总额',sum],['人均费用',sum/2],['已支付',paid],[sum>p.limit?'超出预算':'剩余预算',Math.abs(p.limit-sum)]].map(([s,n])=>`<div><small>${s}</small><h2>${money(n)}</h2></div>`).join('')+'</section>'+
 `<section class="paper block">${subhead('费用明细',btn('settings','预算上限 '+money(p.limit),'pencil','sub'))}
 ${list.map(a=>`<div class="line cost"><div>${tag(a.group)} <b>${esc(a.name)}</b><p>${a.when}${p.orders[a.id]?.ref?' · '+esc(p.orders[a.id].ref):''}</p></div><b>${money(a.cost)}</b>${btn('order:'+a.id,stale(p,a)?'待复核':p.orders[a.id]?.status||'待记录','pencil',stale(p,a)?'warn outline':'outline')}</div>`).join('')}</section>`;
}
function modal(title,body,save,ok='保存修改',left=''){
 dialog.innerHTML=`<form><div class="flex"><h2 id="dialogtitle">${esc(title)}</h2>${btn('close','关闭','x','square')}</div>${body}
 ${save?`<div class="actions">${left}${btn('close','取消','','outline')}<button class="primary" type="submit">${ok}</button></div>`:''}<p role="status" class="warn"></p></form>`;
 dialog.querySelector('form').onsubmit=e=>{e.preventDefault();if(save) save(Object.fromEntries(new FormData(e.target)))};
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
const field=(label,name,val='',type='text',required=true)=>`<label>${label}<input name="${name}" type="${type}" value="${esc(val)}" ${required?'required':''} ${type==='number'?'min="0" max="9999999" step=".01"':type==='date'?'min="2000-01-04" max="2099-12-24"':'maxlength="180"'}></label>`;
const select=(label,name,options,sel)=>`<label>${label}<select name="${name}">${options.map((o,i)=>`<option value="${i}" ${sel===i?'selected':''}>${esc(o)}</option>`).join('')}</select></label>`;
const pair=(a,b)=>'<div class="pair">'+a+b+'</div>';
const uid=()=> 'u'+Date.now();
function editEvent(e){
 const existing=p.events.find(a=>a.id===e.id),types=Object.keys(kinds);
 modal(existing?'调整活动':'添加活动',field('活动名称','name',e.name)+pair(select('安排日期','day',p.titles.map((s,i)=>'D'+(i+1)+' · '+md(i)),e.day),select('分类','type',types,types.indexOf(e.type)))+
 pair(field('开始','start',e.start,'time'),field('结束','end',e.end,'time'))+
 field('两人费用（元，已统一预算的项目填 0）','cost',e.cost,'number')+
 `<label>备注<textarea name="note" maxlength="500">${esc(e.note)}</textarea></label><p id="conflict"></p>`,v=>{
 if(v.start>=v.end||!v.name.trim())return toast('请填写名称，结束时间需晚于开始时间');
 const next={...e,...v,day:+v.day,type:types[v.type],cost:+v.cost};
 if(existing&&existing.name!==v.name){next.pic=-1;delete next.spot}
 change(existing?'更新活动':'添加活动',()=>{if(existing)Object.assign(existing,next);else p.events.push(next);day=next.day;page=0});
 },'保存安排',existing?btn('delete:'+e.id,'删除','trash-2','danger'):'');
 const form=dialog.querySelector('form');
 form.oninput=()=>{
 const v=Object.fromEntries(new FormData(form));
 const other=eventsFor(p,+v.day).filter(a=>a.id!==e.id&&a.end>v.start&&a.start<v.end);
 $('#conflict').textContent=other.length?'与 '+other.map(a=>a.name).join('、')+' 重叠，建议改时间。':'';
 };form.oninput();
}
function hotelForm(i){
 const g=hotels[i],h=p.hotels[i],selected=g.findIndex(a=>a[0]===h.name);
 modal(areas[i]+' · '+nights[i]+' 晚',select('推荐酒店','pick',[...g.map(a=>a[0]+' · '+money(a[1])), '自选酒店'],selected<0?g.length:selected)+
 '<p id="hotelDesc"></p>'+field('酒店名称或住宿地点','name',h.name)+field('每晚房价（元）','cost',h.cost,'number'),v=>change('调整住宿',()=>{p.hotels[i]={name:v.name,cost:+v.cost}}));
 const f=dialog.querySelector('form').elements;
 $('#hotelDesc').textContent=g[selected]?.[2]||'';
 f.pick.onchange=()=>{const a=g[f.pick.value];f.name.value=a?.[0]||'';f.cost.value=a?.[1]||0;$('#hotelDesc').textContent=a?.[2]||''};
}
function orderForm(id){
 const a=items(p).find(a=>a.id===id),o=p.orders[id]||{},states=['待预订','已预订','已付款','无需预订'];
 const extra=p.extra.find(x=>x.id===id);
 modal('记录费用与预订',`<p>${esc(a.name)} · ${a.when}</p>`+(stale(p,a)?'<p class="notice">原安排为 '+esc(JSON.parse(o.stamp).join(' · '))+' 元。请自行联系商家确认，保存后标为已核对。</p>':'')+
 (extra?field('费用名称','name',a.name):'')+select('状态','status',states,states.indexOf(o.status))+
 pair(field('合计（元）','cost',a.cost,'number'),field('已付金额（元）','paid',o.paid||0,'number'))+
 field('订单号或平台','ref',o.ref,'text',false)+field('取消期限、联系人或备注','note',o.note,'text',false)+'<p>仅在本机记录。请勿填写证件号码或支付信息。</p>',v=>{
 const cost=+v.cost,paid=+v.status===2?cost:+v.paid;
 if(paid>cost)return toast('已付金额不能高于合计');
 change('更新预订记录',()=>{
 if(extra)Object.assign(extra,{name:v.name,cost});
 else if(/^h\d$/.test(id))p.hotels[id[1]].cost=cost/nights[id[1]];
 else if(/^m\d$/.test(id))p.fares[id[1]]=cost;
 else p.events.find(e=>e.id===id).cost=cost;
 p.orders[id]={status:states[v.status],ref:v.ref,note:v.note,paid,stamp:stamp({...a,name:v.name||a.name,cost})};
 });
 },'保存记录',extra?btn('delete:'+id,'删除','trash-2','danger'):'');
}
function showHistory(){
 modal('版本记录','<p>每次保存都会保留修改前的方案，最多 25 次。备份包含预订信息，请妥善保管。</p><div class="filters">'+btn('export','导出当前方案','download','outline')+btn('import','导入备份','upload','outline')+'</div>'+
 historyList.map((h,i)=>`<div class="line"><div><b>${esc(h.label)}前</b><p>${esc(h.time)} · ${money(total(h.data))}</p></div>${btn('restore:'+i,'恢复','rotate-ccw','sub')}</div>`).join('')+
 '<div class="line"><b>原始八日方案</b>'+btn('restore:base','恢复','rotate-ccw','sub')+'</div>');
}
function restore(saved){
 const data=upgradePlan(structuredClone(saved));
 modal('应用这个版本？','<p>'+esc(data.date)+' 出发，预计 '+money(total(data))+'。当前版本将保留在版本记录中。</p>',()=>change('切换方案',()=>{p=data;day=page=0}),'应用方案');
}
function validPlan(x){
 const str=v=>typeof v==='string'&&v.length<=1000,num=v=>Number.isFinite(v)&&v>=0&&v<1e8,idx=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
 const arr=(a,n,test)=>Array.isArray(a)&&a.length===n&&a.every(test);
 const days=x?.schema===1?7:titles.length;
 if(!x||![1,2].includes(x.schema)||!/^20\d\d-\d\d-\d\d$/.test(x.date)||x.date!==dateAt(x,0)||!num(x.limit)||!arr(x.titles,days,str)||!arr(x.short,days,str)||!arr(x.hotels,3,h=>str(h.name)&&num(h.cost))||!arr(x.mode,2,m=>idx(m,3))||!arr(x.fares,2,num)||!Array.isArray(x.checks)||!x.checks.every(i=>idx(i,8)))return false;
 const safe=a=>str(a.id)&&/^[a-z][a-z0-9]{0,32}$/.test(a.id)&&!(a.id in Object.prototype)&&str(a.name)&&num(a.cost);
 const clock=v=>/^([01]\d|2[0-3]):[0-5]\d$/.test(v);
 if(!Array.isArray(x.events)||!x.events.every(a=>safe(a)&&idx(a.day,days)&&Object.hasOwn(kinds,a.type)&&str(a.note)&&clock(a.start)&&clock(a.end)&&a.start<a.end&&idx(a.pic+1,10)&&(a.spot===undefined||idx(a.spot,spots.length)))||!Array.isArray(x.extra)||!x.extra.every(safe))return false;
 const ids=[...x.events,...x.extra].map(a=>a.id).concat(['h0','h1','h2','m0','m1']);
 return new Set(ids).size===ids.length&&x.orders&&typeof x.orders==='object'&&Object.entries(x.orders).every(([id,o])=>ids.includes(id)&&num(o.paid)&&str(o.status)&&str(o.ref)&&str(o.note)&&str(o.stamp)&&Array.isArray(JSON.parse(o.stamp)));
}
$('#file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;e.target.value='';
 try{if(file.size>1e6)throw Error();const data=JSON.parse(await file.text());if(!validPlan(data))throw Error();restore(data)}catch{toast('无法读取，请选择本站导出的 JSON 备份')}
};
document.addEventListener('change',e=>{
 if(e.target.hasAttribute('data-check')){const i=+e.target.dataset.check;change('更新清单',()=>{p.checks=e.target.checked?[...p.checks,i]:p.checks.filter(a=>a!==i)})}
});
document.addEventListener('click',e=>{
 const action=e.target.closest('[data-action]')?.dataset.action;if(!action)return;
 const [op,x,y]=action.split(':'),i=+x,j=+y;
 switch(op){
 case 'photo':return previewPhoto(e.target.closest('.thumbnail').querySelector('img'));
 case 'close':return dialog.close();
 case 'nav':page=i;dialog.close();render();window.scrollTo(0,0);return;
 case 'day':page=0;day=i;dialog.close();render();$('.chosen').scrollIntoView({block:'nearest',inline:'center'});return;
 case 'all':return modal('八天行程总览',p.titles.map((t,d)=>`<button type="button" class="overview" data-action="day:${d}"><b>D${d+1} · ${cn(d)} · ${esc(summary(d).title)}</b><p>${eventsFor(p,d).map(a=>esc(a.name)).join(' / ')||'自由安排'}</p><small>${esc(stay(d)||'无住宿')}</small></button>`).join(''));
 case 'settings':return modal('编辑行程',field('出发日 · 自动排满八天','date',p.date,'date')+field('两人预算上限（元）','limit',p.limit,'number')+'<p>上海往返亚庇，8 天 6 晚，最后一夜搭凌晨航班。调整日期会同步更新每天的安排、住宿日期和入境提醒，保留实际预订供核对。</p><div class="filters">'+btn('nav:1','调整景点','compass','outline')+btn('nav:2','住宿与交通','car','outline')+'</div>',v=>change('修改旅行设置',()=>{if(p.date!==v.date)p.checks=p.checks.filter(a=>![1,4,5,7].includes(a));p.date=v.date;p.limit=+v.limit}));
 case 'rename':return modal('编辑当天',field('当日主题','title',summary(day).title)+field('总览简称','short',summary(day).name)+'<p>点击时间线上的活动可以修改日期、时间和费用。</p>',v=>change('更新当日主题',()=>{p.titles[day]=v.title;p.short[day]=v.short}));
 case 'filter':filter=x;return render();
 case 'spot':{const chosen=p.events.filter(e=>e.spot===i);return chosen.length?modal(spots[i][0],chosen.map(e=>btn('event:'+e.id,cn(e.day)+' · '+e.start+' 调整','pencil','line')).join('')+btn('more:'+i,'另加一次','plus','outline')):editEvent(attraction(i,uid()))}
 case 'more':return editEvent(attraction(i,uid()));
 case 'event':return editEvent(p.events.find(a=>a.id===x));
 case 'add':return editEvent(eventRow(uid(),day,'10:00','11:00','','自由活动',''));
 case 'delete':return modal('删除这项安排？','<p>关联的费用与预订也会移除。可以从版本记录恢复。</p>',()=>change('删除项目',()=>{p.events=p.events.filter(a=>a.id!==x);p.extra=p.extra.filter(a=>a.id!==x);delete p.orders[x]}),'确认删除');
 case 'hotel':return hotelForm(i);
 case 'fare':return modal(modes[i][j][0],'<p>'+modes[i][j][2]+'</p>'+field('两人合计（元）','fare',p.mode[i]===j?p.fares[i]:modes[i][j][1],'number')+(j===2?'<label class="line check"><input type="checkbox" required>已核实当地认可的驾驶资格及保险</label>':''),v=>change('调整交通',()=>{p.mode[i]=j;p.fares[i]=+v.fare}));
 case 'order':return orderForm(x);
 case 'extra':return modal('新增费用',field('费用名称','name')+field('两人合计（元）','cost',0,'number'),v=>change('新增费用',()=>p.extra.push({id:uid(),name:v.name,cost:+v.cost})));
 case 'history':return showHistory();
 case 'restore':return restore(x==='base'?initial():historyList[i].data);
 case 'export':{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(p,null,2)],{type:'application/json'}));a.download='沙巴行程-'+p.date+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);return}
 case 'import':return $('#file').click();
 }
});
render();
