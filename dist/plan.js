const areas=['亚庇市中心','昆达山','亚庇海滨'];
const hotels=[
 [['凯悦尚萃酒店',900,'Hyatt Centric Kota Kinabalu · 靠近商场和加雅街，出海方便。'],['Hotel Sixty3',400,'住在加雅街，步行找早餐，适合节省住宿开支。'],['亚庇艾美酒店',800,'Le Méridien Kota Kinabalu · 邻近海滨市场，适合晚饭后散步。']],
 [['H Benjamin Residence',700,'优先询问山景阳台房，确认热水、晚餐与接送点。'],['Amazing Grace Lodge',400,'经济型山间小屋，提前确认独立卫浴与床品。'],['Sutera Sanctuary Lodges',1100,'近神山公园步道，喜欢森林晨雾可以选这里。']],
 [['麦哲伦丝绸度假村',1400,'The Magellan Sutera Resort · 花园、泳池和海岸，连住三晚，留一天享受泳池和海景。'],['太平洋丝绸酒店',1000,'The Pacific Sutera Hotel · 适合看海和泳池休闲。'],['丹绒亚路香格里拉',1900,'Shangri-La Tanjung Aru · 适合看落日，预订前确认翻新进度与泳池开放情况。']]
];
const modes=[
 [['Grab 网约车',400,'市区、码头和机场分段叫车，晚到或带行李时更方便。'],['公交＋机场打车',240,'白天轻装用公交，核对站点与末班车。夜航保留打车预算。'],['市区自驾',1350,'须先确认合法驾照和保险，另考虑酒店停车及取还车时间。']],
 [['山区包车',1600,'两天一晚，可带行李沿途停靠。确认司机过夜、油费和等候费用。'],['巴士＋短途接驳',600,'确认往兰瑙方向班次与下车点，预约酒店接驳。建议跳过沿途市集，留出等车时间。'],['山区自驾',950,'可自由停靠，山路多弯，预留白天往返时间。费用含预估租金、油费和保险。']]
];
const spots=[
 ['马努干岛浮潜','海岛沙滩',1,'搭快艇往返，选一个岛就好。浮潜、午餐后在沙滩休息，出发前确认海况和回程船班。',700,1,'09:00','15:30'],
 ['丹绒亚路海滩','日落海岸',5,'沿沙滩散步，留到日落后看看晚霞。下雨就留给自由日。',0,1,'17:00','19:00'],
 ['纳巴鲁市集','城市人文',2,'观景台稍作停留，买些水果再出发。赶时间可以略过。',0,2,'10:30','11:00'],
 ['神山公园','山地雨林',2,'走一段山脚自然步道，看看山地植物，不安排攀登主峰。',180,2,'13:00','15:30'],
 ['Sosodikon Hill 轻徒步','山地雨林',2,'天气晴朗再上观景台，雨天可直接去牧场。',50,3,'08:30','09:30'],
 ['Desa 奶牛牧场','山地雨林',3,'看看山脚草场，尝尝鲜奶冰淇淋。提前确认预约场次。',120,3,'09:45','11:15'],
 ['Bongawan 红树林巡游','野生动物',4,'小团接送。下午乘船找长鼻猴，日落后吃晚餐，再看萤火虫。野生动物出没随缘。',600,4,'13:00','22:00'],
 ['加雅街','城市人文',7,'逛街、喝咖啡，遇到喜欢的小店再买伴手礼。',0,6,'13:30','15:30'],
 ['沙比岛','海岛沙滩',1,'和马努干岛二选一，先确认船班和浮潜条件。',700,1,'09:00','15:30'],
 ['Klias 湿地','野生动物',4,'可替换 Bongawan，乘河船寻找长鼻猴与萤火虫，确认是否含晚餐及往返接送。',650,4,'13:00','22:00'],
 ['亚庇海滨步道','日落海岸',7,'在市区看晚霞，顺路挑一家海鲜餐厅。',0,5,'17:00','19:00'],
 ['加雅岛','海岛沙滩',1,'海边散步或走雨林步道，先核对上岛安排和返程时间。',1000,1,'09:00','15:30'],
 ['沙巴博物馆','城市人文',7,'雨天备选，了解沙巴多元文化和传统民居，先查开放安排。',60,6,'13:30','15:30']
];
const kinds={'交通':'plane','住宿':'bed-double','餐饮':'utensils','海岛沙滩':'waves','日落海岸':'sunset','城市人文':'camera','山地雨林':'mountain-snow','野生动物':'binoculars','自由活动':'coffee','行前准备':'luggage'};
const titles=['上海出发，抵达亚庇','海岛浮潜与海上日落','穿过雨林，去昆达山','神山晨景与高山牧场','红树林与萤火虫','海滨度假，自由漫游','加雅街慢逛，晚间去机场','从亚庇回到上海'];
const route=['上海 · 亚庇','马努干岛 · 丹绒亚路','神山公园 · 昆达山','昆达山 · 亚庇','红树林生态巡游','海滨自由日','加雅街 · 亚庇机场','亚庇 · 上海'];
const dayPhotos=[0,1,2,3,4,8,7,6];
const returnDay=titles.length-1,airportDay=returnDay-1;
function attraction(i,id='s'+i){
 const [name,type,pic,note,cost,day,start,end]=spots[i];
 return {id,name,type,pic,note,cost,day,start,end,spot:i};
}
function eventRow(id,day,start,end,name,type,note,cost=0,pic=-1){
 return {id,day,start,end,name,type,note,cost,pic};
}
function freeDaySunset(){
 return {...attraction(1,'sunset2'),day:5,note:'自由日再看一次日落。若已看够晚霞，也可以留在酒店休息。'};
}
function fixLegacySunset(plan){
 // 旧版第二次日落沿用了景点库的默认日期。仅迁移原样保留的重复项。
 const legacy=attraction(1,'sunset2');
 const second=plan.events.find(e=>e.id===legacy.id);
 if(!second||plan.orders[legacy.id]||!Object.keys(legacy).every(k=>second[k]===legacy[k]))return plan;
 const first=plan.events.find(e=>e.id==='s1');
 if(first?.spot===legacy.spot&&first.day===legacy.day&&first.start===legacy.start&&first.end===legacy.end){
  const replacement=freeDaySunset();
  if(!plan.events.some(e=>e.spot===legacy.spot&&e.day===replacement.day))Object.assign(second,replacement);
  else plan.events=plan.events.filter(e=>e!==second);
 }
 return plan;
}
function initial(){
 const e=eventRow,s=attraction;
 return {schema:2,date:'2027-02-07',limit:20000,titles:[...titles],short:[...route],
 hotels:hotels.map(group=>({name:group[0][0],cost:group[0][1]})),mode:[0,0],fares:[400,1600],checks:[],orders:{},extra:[{id:'food',name:'全程餐饮',cost:2500},{id:'other',name:'保险、通信及其他',cost:600}],
 events:[
 e('airport',0,'11:30','14:45','抵达上海浦东国际机场','行前准备','办理值机和行李托运，过安检后慢慢吃午饭。'),
 e('go',0,'14:45','19:30','上海浦东飞往亚庇','交通','春秋航空 9C8839 · PVG 至 BKI，参考时刻，待核实。',3500,0),
 e('entry',0,'19:30','20:45','办理入境，领取行李','行前准备','备好两人的 MDAC 确认信，离开柜台前检查沙巴入境章。'),
 e('pickup',0,'20:45','21:15','前往市区酒店','交通','到酒店办理入住，放好行李。',0,7),
 e('dinner',0,'21:15','22:15','酒店附近吃晚餐','餐饮','找一家还在营业的小店，吃碗生肉面，早点休息。'),
 e('breakfast',1,'08:00','09:00','酒店早餐','餐饮','带好泳衣、防水袋，跟船家核对集合码头。'),s(0),
 e('nap',1,'15:30','16:45','回酒店休息','自由活动','冲个澡，稍作休整。'),s(1),
 e('seafood',1,'19:30','21:00','海鲜晚餐','餐饮','试试奶油老虎虾，点单前确认计价方式。'),
 e('up',2,'09:00','10:30','从亚庇出发进山','交通','早餐退房后带上行李，途中留出休息时间。'),s(2),
 e('lunch',2,'12:00','13:00','山景午餐','餐饮','在公园附近吃午餐。'),s(3),
 e('mount',2,'15:30','18:30','入住昆达山','住宿','在阳台看山景，晚餐就近解决。',0,3),
 e('morning',3,'06:30','08:30','阳台看神山晨景','自由活动','能见度好就早点看山，之后慢慢吃早餐。',0,2),s(4),s(5),
 e('down',3,'13:00','16:00','返回亚庇海滨','交通','取行李、午饭后下山，预留堵车时间。'),
 e('resort',3,'16:00','19:00','入住度假酒店','住宿','泳池放松，傍晚去海边散步。',0,8),
 e('lazy',4,'09:00','12:00','自然醒，酒店慢早餐','自由活动','上午留给泳池和沙滩。中午简单吃一点再出门。',0,8),s(6),
 e('slow',5,'09:30','11:30','睡到自然醒，海边吃早午餐','自由活动','昨晚看萤火虫回来较晚，今天不用退房。若此前停航，海况和返船时间允许时可改为近岛半日游。',0,8),
 e('pool',5,'14:00','16:00','泳池放松或回房午休','自由活动','不排固定团。若改到今天出海，下午回来洗澡、休息即可。',0,8),freeDaySunset(),
 e('checkout',airportDay,'09:00','12:00','睡个懒觉，退房寄存行李','自由活动','确认寄存、取件时间和退房后能否淋浴。今天留在市区，不安排出海或远途。',0,8),s(7),
 e('last',airportDay,'18:00','19:30','最后一顿海鲜晚餐','餐饮','吃完回酒店取行李，给叫车和路况留出余量。'),
 e('drop',airportDay,'20:30','21:30','取行李，前往亚庇机场','交通','按次日凌晨航班预留值机时间。若改乘今晚 20:30 的 9C8840，取消晚餐，改在 17:30 前到机场，次日约 00:55 抵沪。班次待核实。'),
 e('back',returnDay,'00:50','05:20','亚庇飞往上海浦东','交通','春秋航空 9C8594 · BKI 至 PVG，参考时刻，待核实。',3500,6),
 e('home',returnDay,'05:20','07:00','取行李，回家休息','自由活动','今天不再安排行程。')
 ]};
}
const nights=[2,1,3],starts=[0,2,3];
const stayIndex=nights.flatMap((count,i)=>Array(count).fill(i));
// 保留本地修改与原订单的日期、金额快照。旧备份和历史版本走同一升级路径。
function upgradePlan(plan){
 if(plan.schema===2)return plan;
 fixLegacySunset(plan);
 const base=initial();
 plan.titles.splice(airportDay,0,titles[airportDay]);
 plan.short.splice(airportDay,0,route[airportDay]);
 if(plan.short[5]==='亚庇自由日')plan.short[5]=route[5];
 const oldDefaults={
  checkout:{note:'留作天气备用日。先确认行李寄存和淋浴安排。'},
  last:{start:'19:00',end:'20:30',note:'取行李前留一点时间散步。'},
  drop:{start:'21:30',end:'22:00',note:'次日凌晨起飞，今晚到机场办理值机。'},
  s7:{}
 };
 for(const e of plan.events){
  if(e.day===6){e.day=returnDay;continue}
  if(e.day!==5||!Object.hasOwn(oldDefaults,e.id))continue;
  const updated=base.events.find(a=>a.id===e.id);
  e.day=airportDay;
  for(const [key,value] of Object.entries(oldDefaults[e.id])){
   if(e[key]===value)e[key]=updated[key];
  }
 }
 for(const e of base.events.filter(a=>['slow','pool'].includes(a.id))){
  if(![...plan.events,...plan.extra].some(a=>a.id===e.id)&&
     !eventsFor(plan,e.day).some(a=>a.start<e.end&&a.end>e.start))plan.events.push(e);
 }
 const food=plan.extra.find(a=>a.id==='food');
 if(food?.name==='全程餐饮'&&food.cost===2200&&!plan.orders.food)food.cost=base.extra.find(a=>a.id==='food').cost;
 plan.schema=2;
 return plan;
}
function dateAt(p,i){
 const d=new Date(p.date+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+i);
 return d.toISOString().slice(0,10);
}
function eventsFor(p,i){return p.events.filter(e=>e.day===i).sort((a,b)=>a.start.localeCompare(b.start))}
function items(p){
 return [
 ...p.events.filter(e=>e.cost||['go','back'].includes(e.id)||p.orders[e.id]).map(e=>({...e,when:dateAt(p,e.day)+' '+e.start+'–'+e.end,group:e.type})),
 ...p.hotels.map((h,i)=>({...h,id:'h'+i,day:starts[i],cost:h.cost*nights[i],group:'住宿',when:dateAt(p,starts[i])+' 至 '+dateAt(p,starts[i]+nights[i])})),
 ...p.mode.map((m,i)=>({id:'m'+i,name:modes[i][m][0],cost:p.fares[i],day:i?2:0,group:'交通',when:dateAt(p,i?2:0)+' 至 '+dateAt(p,i?3:airportDay)})),
 ...p.extra.map(a=>({...a,group:'其他',when:dateAt(p,0)+' 至 '+dateAt(p,returnDay)}))
 ];
}
const total=p=>items(p).reduce((sum,a)=>sum+Math.round(a.cost*100),0)/100;
const stamp=a=>JSON.stringify([a.name,a.when,a.cost]);
const stale=(p,a)=>p.orders[a.id]&&p.orders[a.id].stamp!==stamp(a);
