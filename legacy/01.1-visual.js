window.renderLesson011 = function(m,d,open){
 const ns='http://www.w3.org/2000/svg', C={blue:'#85baf0',teal:'#68d0bc',amber:'#e7ba72',purple:'#ba9ce5',edge:'#91a6bc',surface:'#19212c',text:'#e0e7ef'};
 function h(p,t,v,cls){const e=document.createElement(t);if(v!=null)e.textContent=v;if(cls)e.className=cls;p.append(e);return e}
 function e(p,t,a={},v){const n=document.createElementNS(ns,t);Object.entries(a).forEach(([k,x])=>n.setAttribute(k,x));if(v!=null)n.textContent=v;p.append(n);return n}
 function button(p,t,f){const b=h(p,'button',t);b.type='button';b.onclick=f;return b}
 function card(t,desc){const p=h(m,'section',null,'lesson011');h(p,'h2',t);if(desc)h(p,'p',desc,'muted');return p}
 function svg(p,height,label){const s=e(p,'svg',{viewBox:'0 0 360 '+height,width:'100%',role:'group','aria-label':label});s.style.maxWidth='640px';s.style.margin='18px auto';return s}
 function text(s,x,y,v,size=14,color=C.text){return e(s,'text',{x,y,'text-anchor':'middle','font-size':size,fill:color},v)}
 function click(g,label,f){g.setAttribute('role','button');g.setAttribute('aria-label',label);g.setAttribute('tabindex','0');g.style.cursor='pointer';g.onclick=f;g.onkeydown=x=>{if(x.key==='Enter'||x.key===' '){x.preventDefault();f()}}}
 function box(s,x,y,w,h,label,color=C.blue){const g=e(s,'g');e(g,'rect',{x,y,width:w,height:h,rx:8,fill:color,'fill-opacity':'.11',stroke:color,'stroke-width':1.3});text(g,x+w/2,y+h/2+5,label,16);return g}
 function path(s,points,label,lx,ly,fn){const g=e(s,'g'),str=points.map(p=>p.join(',')).join(' ');e(g,'polyline',{points:str,fill:'none',stroke:C.edge,'stroke-width':1.6,'stroke-linejoin':'round'});const [u,v]=points.at(-1),[x,y]=points.at(-2),a=Math.atan2(v-y,u-x);e(g,'polygon',{points:[[u,v],[u-8*Math.cos(a-.48),v-8*Math.sin(a-.48)],[u-8*Math.cos(a+.48),v-8*Math.sin(a+.48)]].map(p=>p.join(',')).join(' '),fill:C.edge});if(label)text(g,lx,ly,label,13);if(fn){e(g,'polyline',{points:str,fill:'none',stroke:'transparent','stroke-width':18});click(g,label,fn)}return g}
 function detail(p,index){const v=d.sections[index];const q=h(p,'details',null,'lesson-detail');h(q,'summary',v[0]+' · 展开原理');h(q,'p',v[1])}
 function slider(p,label,min,max,initial,step,cb){const l=h(p,'label',null,'lab-slider'),v=h(l,'span',label+'：'+initial);const i=h(l,'input');i.type='range';i.min=min;i.max=max;i.step=step;i.value=initial;i.setAttribute('aria-label',label);i.oninput=()=>{v.textContent=label+'：'+i.value;cb(+i.value)};return i}
 const intro=h(m,'p','学习目标：理解五部门循环、GDP的三种核算方式，以及储蓄、投资和国际收支之间的约束。','muted');

 let p=card('01 · 经济系统：谁与谁交易？','选择关系层，再点击任意箭头或主体。蓝色为付款或资金交易，绿色为实物、服务或权利；箭头不是无条件因果。');
 const layers=[
 ['生产与收入',[
 ['居民','非金融企业','消费付款','居民购买商品服务；只有国内新生产部分贡献国内GDP。','商品与服务','企业交付产品；进口商品须扣除外国生产。'],
 ['非金融企业','居民','工资','劳动报酬属于初次收入。','劳动供给','居民提供劳动；工资不等于全部增加值。'],
 ['非金融企业','居民','股息与租金','股息是利润分配，不能重复计入GDP。','股权与资产使用','持有资产或提供资产使用权是收入的基础，并非每次支付都伴随新交易。'],
 ['企业甲','企业乙','采购与结算','中间投入扣除；资本品计资本形成。','投入与设备','赊销先形成应收应付，结算时不重复计算生产。']]],
 ['政府与居民企业',[
 ['居民','政府','所得税与社保','改变可支配收入；社保权利需按制度核算。','福利与公共服务','现金福利是转移；教育医疗服务属于实际消费，不能重复计算。'],
 ['非金融企业','政府','税收','区分产品税、生产税和所得税。','采购与补贴','采购是最终用途，补贴不是政府购买。'],
 ['政府','居民','公共雇员工资','政府非市场服务通常按成本估计。','劳动服务','居民提供公共部门劳动。']]],
 ['银行存贷',[
 ['居民','商业银行','存款与偿债','存款是居民资产、银行负债；本金偿还不是GDP。','取款、贷款与利息','贷款通常同时创造存款；银行并非仅转借居民已有存款。'],
 ['非金融企业','商业银行','存款与还本付息','企业使用支付、结算和信用服务。','经营贷款','贷款可用于投资、营运或再融资，不保证新增资本形成。'],
 ['商业银行','央行','准备金与偿还','准备金是商业银行对央行的债权，不是居民存款。','流动性与结算','央行提供结算和政策操作；银行贷款受资本、风险和流动性约束。'],
 ['银行甲','银行乙','同业融资','银行之间可以通过拆借或回购调节流动性。','到期结算','跨行支付通常涉及准备金转移。']]],
 ['直接融资',[
 ['居民','非金融企业','认购新股或企业债','一级发行给企业提供资金；承销商可以只是代理。','股权或债权','股权是剩余索取权，债券有合同偿付义务；后续股息票息不是本金。'],
 ['居民','政府','认购新发国债','新增发行提供政府融资，但不等同政府支出。','国债与还本付息','政府形成债务，居民获得债权。'],
 ['投资者甲','投资者乙','二级市场付款','购买旧股票或旧债券通常不增加发行人融资。','既有证券转让','证券换持有人，发行人的负债或股权总额通常不变。']]],
 ['非银行金融',[
 ['居民','投资基金','认购基金份额','居民持有基金份额，而非直接持有全部底层证券。','赎回与分配','基金净值随底层资产变化；赎回不保证本金。'],
 ['投资基金','非金融企业','认购新发证券','基金取得企业债或股票；企业实际融资只计一次。','债券与股权','基金资产与居民基金份额是两层金融权利。'],
 ['居民','保险与养老金','保费与缴款','风险分担与退休保障；缴款不全是当期消费或储蓄。','理赔与养老金','需要区分服务费用、转移及权益变化。'],
 ['保险与养老金','政府','购买国债','机构配置长期资产以匹配负债，非所有资产都由存款银行持有。','债权与票息','国债提供合同现金流，但仍有价格及利率风险。']]],
 ['国际经济',[
 ['国内企业','国外','进口付款','进口是外国生产；支出法扣除进口避免重复计入。','进口产品','外国向国内提供商品与服务。'],
 ['国外','国内企业','出口付款','国外购买国内生产的商品服务。','出口产品','国内生产交付国外；付款币种不决定GDP归属。'],
 ['居民','国外','旅游消费与汇款','旅游是服务进口；汇款需按性质分类。','海外收入与资产收益','跨境劳动及财产收入影响GNI；经常转移影响GNDI。'],
 ['国外','国内企业','FDI与证券投资','国外可获得国内股权或债权；金融流不等于生产。','利润与偿债','归属非居民的初次收入影响GNI，不以实际汇款为确认条件。'],
 ['国外','政府','购买国债','顺差国不必购买特定国家国债，资产配置另有决定因素。','债券与利息','外债与国内债务都须区分存量及交易。'],
 ['国内金融机构','国外','跨境存贷与证券','跨境总流量可能很大而净额较小。','外汇与金融权利','汇率重估不同于经常账户交易。']]]
 ];
 const tabs=h(p,'div',null,'links'),frame=h(p,'div'),out=h(p,'p','','warning');
 function showLayer(k){
 frame.replaceChildren();const a=layers[k][1];const s=svg(frame,a.length*122+10,layers[k][0]+'交易关系');s.style.maxWidth='760px';
 a.forEach((v,i)=>{const y=8+i*122;
 const l=box(s,4,y+31,104,48,v[0],C.blue),r=box(s,252,y+31,104,48,v[1],C.purple);
 click(l,v[0],()=>out.textContent=v[0]+'：'+v[2]+'；'+v[3]);click(r,v[1],()=>out.textContent=v[1]+'：'+v[4]+'；'+v[5]);
 const f=path(s,[[108,y+40],[252,y+40]],v[2],180,y+23,()=>out.textContent=v[2]+'：'+v[3]);
 const b=path(s,[[252,y+70],[108,y+70]],v[4],180,y+98,()=>out.textContent=v[4]+'：'+v[5]);
 f.querySelector('polyline').setAttribute('stroke',C.blue);b.querySelector('polyline').setAttribute('stroke',C.teal);
 });out.textContent='选择任意关系查看经济含义；双向箭头可表示不同性质或不同时点的交易，并不意味着同时发生。';
 [...tabs.children].forEach((b,i)=>{b.classList.toggle('active',i===k);b.setAttribute('aria-pressed',String(i===k))});
 }
 layers.forEach((v,i)=>button(tabs,v[0],()=>showLayer(i)));showLayer(0);
 h(p,'p','金融部门包括央行、银行、基金、保险、养老金及其他中介；资本市场是交易机制，不是一个独立制度部门。企业也可用留存收益内部融资。','muted');
 const nav=h(p,'div',null,'links');[['GDP核算','gdp'],['储蓄与投资','saving'],['部门余额','balances'],['完整金融案例','accounts'],['真实数据','evidence']].forEach(v=>button(nav,v[0],()=>document.getElementById('atlas-'+v[1])?.scrollIntoView({behavior:'smooth'})));
 p=card('02 · 同一份GDP，三种核算方式','农场 → 面粉厂 → 面包店。只统计新创造的价值。');
 p.id='atlas-gdp';const stage=svg(p,158,'价值生产链');[['农场',30,30],['面粉厂',60,30],['面包店',100,40]].forEach((v,i)=>{const x=4+i*122;box(stage,x,12,108,44,v[0]);text(stage,x+54,76,'售价 '+v[1],14);box(stage,x,92,108,44,'增加 '+v[2],C.teal);if(i<2)path(stage,[[x+108,34],[x+121,34]])});
 const approach=h(p,'div',null,'links'),calc=h(p,'p','','formula');[['生产法','30 + (60 − 30) + (100 − 60) = 100'],['收入法','工资 70 + 营业盈余 30 = 100（简化假设）'],['支出法','最终消费 100 = GDP 100']].forEach((v,i)=>button(approach,v[0],()=>{calc.textContent=v[1];[...approach.children].forEach((b,j)=>b.classList.toggle('active',i===j))}));approach.children[0].click();detail(p,1);
 p=card('03 · GDP支出恒等式','点击每个变量，理解计入GDP的范围。');const terms=h(p,'div',null,'links'),termOut=h(p,'p','','warning');h(p,'p','Y ≡ C + I + G + X − M','formula');[['C','居民最终消费'],['I','私人实体投资、住宅、存货；不含股票交易'],['G','政府购买与投资；不含单纯转移支付'],['X','国外购买本国生产的商品与服务'],['M','扣除已经包含在C、I、G中的外国生产']].forEach(v=>button(terms,v[0],()=>termOut.textContent=v[0]+'：'+v[1]));terms.children[0].click();const im=svg(p,96,'进口手机的核算');box(im,4,10,108,48,'C +1000');box(im,126,10,108,48,'M −1000',C.amber);box(im,248,10,108,48,'GDP = 0',C.teal);text(im,180,85,'假设商品完全在国外生产',13);detail(p,2);
 p=card('04 · 储蓄、投资与经常账户','拖动滑块，观察差额。单位：GDP百分比；教学模型。');p.id='atlas-saving';let S=30,I=25;const savings=svg(p,212,'储蓄投资双柱'),sOut=h(p,'p','','formula');function saving(){savings.replaceChildren();e(savings,'line',{x1:20,y1:174,x2:340,y2:174,stroke:C.edge});[['储蓄 S',S,C.blue],['投资 I',I,C.purple]].forEach((v,i)=>{const x=64+i*154,y=174-v[1]*2.35;e(savings,'rect',{x,y,width:78,height:174-y,rx:4,fill:v[2]});text(savings,x+39,y-8,v[1]+'%',14);text(savings,x+39,196,v[0],14)});sOut.textContent='CA = S − I = '+(S-I)+'% GDP'}slider(p,'国民储蓄率',0,60,30,1,v=>{S=v;saving()});slider(p,'国内投资率',0,60,25,1,v=>{I=v;saving()});saving();detail(p,3);
 p=card('05 · 三部门余额模拟','赤字与盈余必须匹配，但核算关系不是因果关系。');p.id='atlas-balances';let D=6,CA=-3;const balance=svg(p,232,'部门余额正负柱图'),bOut=h(p,'p','','formula');function balances(){balance.replaceChildren();const z=180;text(balance,90,14,'赤字',12);text(balance,270,14,'盈余',12);[['私人部门',D+CA],['政府部门',-D],['国外部门',-CA]].forEach((v,i)=>{const y=38+i*61,n=v[1],end=z+n*5;e(balance,'line',{x1:z,y1:y+7,x2:z,y2:y+32,stroke:C.edge});text(balance,180,y,v[0]+'  '+(n>0?'+':'')+n+'%',14);e(balance,'rect',{x:Math.min(z,end),y:y+8,width:Math.abs(end-z),height:22,rx:3,fill:n>=0?C.teal:C.amber})});bOut.textContent='私人 '+(D+CA)+'% + 政府 '+(-D)+'% + 国外 '+(-CA)+'% = 0'}const presets=h(p,'div',null,'links');let ds=slider(p,'政府财政赤字 / GDP',-5,15,6,.5,v=>{D=v;balances()}),cs=slider(p,'经常账户 / GDP',-10,10,-3,.5,v=>{CA=v;balances()});[['逆差经济',6,-3],['顺差经济',7,2],['封闭经济',4,0]].forEach(v=>button(presets,v[0],()=>{ds.value=v[1];cs.value=v[2];ds.oninput();cs.oninput()}));balances();detail(p,4);
 p=card('06 · 财政扩张的四种传导路径','选择一种机制，观察条件和可能的结果。');const routes2=[['产出扩张','闲置产能利用','就业和收入增加','供给有弹性，货币政策未完全抵消。'],['资本挤出','实际融资成本上升','私人投资可能下降','资本供给有限、投资对利率敏感；公共投资也可能挤入。'],['外部失衡','进口需求增加','经常账户可能恶化','进口倾向较高，出口未同步增加。'],['通胀压力','实际产能受限','价格可能上涨','需求扩张超过供给反应，央行紧缩可缓解。']];const routeTabs=h(p,'div',null,'links'),routeFrame=h(p,'div'),routeOut=h(p,'p','','warning');function branch(k){routeFrame.replaceChildren();const s=svg(routeFrame,225,'财政传导路径'),r=routes2[k];['财政支出增加',r[1],r[2]].forEach((v,i)=>{box(s,58,5+i*78,244,48,v,i===0?C.amber:C.blue);if(i<2)path(s,[[180,53+i*78],[180,81+i*78]])});routeOut.textContent=r[3];[...routeTabs.children].forEach((b,i)=>b.classList.toggle('active',i===k))}routes2.forEach((v,i)=>button(routeTabs,v[0],()=>branch(i)));branch(0);detail(p,5);
 p=card('07 · 生产、收入与财富','生产是期间流量，财富是时点存量。');const w=svg(p,184,'GDP与国民收入及财富');box(w,4,8,104,44,'GDP');box(w,128,8,104,44,'GNI');box(w,252,8,104,44,'GNDI');path(w,[[108,30],[128,30]]);path(w,[[232,30],[252,30]]);text(w,180,78,'加境外净初次收入、再加净经常转移',12);box(w,55,104,250,48,'国民净财富（存量）',C.teal);text(w,180,176,'净储蓄、估值和其他资产变化',12);detail(p,6);
 p=card('08 · 从核算到全球资本市场','不能从经常账户顺差直接推出美债收益率。');const gl=svg(p,230,'核算、配置、定价');[['总量核算：S − I = CA',C.blue],['资产配置：币种、资产、期限',C.purple],['市场定价：边际买家和风险溢价',C.teal]].forEach((v,i)=>{box(gl,24,8+i*77,312,48,v[0],v[1]);if(i<2)path(gl,[[180,56+i*77],[180,84+i*77]])});detail(p,7);

 p=card('09 · 完整经济账户实验','同一笔经济活动同时进入实体账户及金融账户。单位：亿元/年，教学假设。');p.id='atlas-accounts';
 h(p,'p','GDP = 600 + 150 + 200 + 80 + 120 − 150 = 1000；国民储蓄 250，资本形成 280，经常账户 −30。','formula');
 const accountTabs=h(p,'div',null,'links'),accountFrame=h(p,'div'),accountDetail=h(p,'p','','warning');
 const accountRows=[['居民',80],['非金融企业',-60],['金融企业',10],['政府',-60],['国外',30]];
 function drawAccounts(k){accountFrame.replaceChildren();if(k===0){const s=svg(accountFrame,260,'各部门净借贷');accountRows.forEach((v,i)=>{let y=18+i*48,n=v[1];text(s,180,y,v[0]+' '+(n>0?'+':'')+n,14);e(s,'line',{x1:180,y1:y+5,x2:180,y2:y+31,stroke:C.edge});e(s,'rect',{x:180+Math.min(n,0)*1.8,y:y+6,width:Math.abs(n)*1.8,height:24,rx:3,fill:n>=0?C.teal:C.amber})});accountDetail.textContent='80 − 60 + 10 − 60 + 30 = 0。国内净借贷为−30，国外为+30。';}else{const data=[['居民','银行','存款40'],['银行','居民','住房贷款10'],['银行','企业','经营贷款40'],['居民','企业','新股20'],['居民','政府','国债30'],['国外','政府','国债30']];const s=svg(accountFrame,300,'金融工具与交易对手');data.forEach((v,i)=>{let y=6+i*48;box(s,4,y,88,36,v[0]);box(s,268,y,88,36,v[1],C.purple);path(s,[[92,y+20],[268,y+20]],v[2],180,y+12,()=>accountDetail.textContent=v.join(' · ')+'；金融交易，不直接计入GDP。')});accountDetail.textContent='示例新增存款40、贷款50、国债60、股权20；箭头表示配置或贷款方向，不代表先存后贷。';}}
 ['部门净借贷','金融工具对应关系'].forEach((v,i)=>button(accountTabs,v,()=>drawAccounts(i)));drawAccounts(0);
 h(p,'p','完整口径：GNDI = GDP + 净境外初次收入 + 净经常转移；S = GNDI − 全部最终消费；S − 全部资本形成 = CA。资本账户净额另计后得到净借贷。','formula');
 h(p,'p','简化口径：Y=C+Ip+G+NX；Sp=Y−T−C；代入得到 (Sp−Ip)+(T−G)=NX。T−G 是政府净融资余额，不是政府储蓄。');
 p=card('10 · 真实数据：2020年美国收入与消费','BEA 2020年5月29日历史发布版本，名义环比%，非年化；后续有修订。');p.id='atlas-evidence';
 const chart=svg(p,230,'收入和消费月度变化'),months=['12月','1月','2月','3月','4月'],series=[[.2,.6,.5,-2.1,12.9],[.4,.4,.2,-6.9,-13.6]];
 [-15,-10,-5,0,5,10,15].forEach(v=>{let y=112-v*6;e(chart,'line',{x1:35,y1:y,x2:340,y2:y,stroke:C.edge,'stroke-opacity':v===0?'.8':'.2'});text(chart,16,y+4,String(v),10)});
 months.forEach((v,i)=>text(chart,48+i*70,218,v,11));series.forEach((a,i)=>{let c=i?C.amber:C.teal;e(chart,'polyline',{points:a.map((v,j)=>(48+j*70)+','+(112-v*6)).join(' '),fill:'none',stroke:c,'stroke-width':3});a.forEach((v,j)=>e(chart,'circle',{cx:48+j*70,cy:112-v*6,r:4,fill:c}))});
 h(p,'p','绿色：可支配个人收入；黄色：个人消费支出。4月分别为+12.9%、−13.6%，储蓄率33.0%。不能直接相减得到储蓄率，也不能仅凭图识别财政转移的因果效应。');
 const source=h(p,'a','BEA 原始发布 ↗');source.href='https://www.bea.gov/news/2020/personal-income-and-outlays-april-2020';
 p=card('11 · 现实案例与数据');d.cases.forEach(v=>{h(p,'h3',v[0]);h(p,'p',v[1]);const a=h(p,'a','查看数据来源');a.href=v[2];a.target='_blank';a.rel='noopener noreferrer'});
 p=card('10 · 理解测试');d.quiz.forEach((v,i)=>{h(p,'h3',(i+1)+'. '+v[0]);const opts=h(p,'div',null,'links'),out=h(p,'p','','muted');v[1].forEach((o,j)=>button(opts,o,()=>{out.textContent=(j===v[2]?'正确：':'再想想：')+v[3]}))});p=card('相关课程');d.related.forEach(id=>button(p,id,()=>open(id)));
};
