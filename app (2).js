const $=s=>document.querySelector(s),E=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),F=n=>(+n||0).toLocaleString('en-US',{maximumFractionDigits:2}),D=t=>new Date(t).toLocaleString('ar-EG',{dateStyle:'short',timeStyle:'short'}),nm=(a,id)=>(a.find(x=>x.id==id)||{}).name;
let DB;try{DB=JSON.parse(localStorage.getItem('pos2'))}catch(e){}
DB=DB||{shop:'',seq:1,id:10,items:[],cust:[],supp:[],sales:[],buys:[],exp:[],log:[]};
DB.held=DB.held||[];DB.pays=DB.pays||[];DB.shifts=DB.shifts||[];DB.lastClose=DB.lastClose||0;
const r2=x=>Math.round((+x||0)*100)/100;
const S=()=>{DB._t=Date.now();try{localStorage.setItem('pos2',JSON.stringify(DB))}catch(e){Zquota()}try{Zsave()}catch(e){}},nid=()=>DB.id++;
let tab='sale',mode='sale',cart=[],party='',disc=0,paid='',editNo=0,editDt=0,cat='',q='',iq='',pm='cash';
const tabs=[['sale','🛒 البيع'],['buy','📦 الشراء'],['inv','🧾 الفواتير'],['items','🏷️ الأصناف'],['cnt','📋 الجرد العام'],['cust','👥 العملاء'],['supp','🚚 الموردين'],['exp','💸 المصروفات'],['shift','🔒 الوردية'],['rep','📊 التقارير']];
/* ===== فلتر التاريخ + مساعدات ===== */
const ZDF={rep:'',exp:'',inv:'',cust:'',supp:''};
const Ziso=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const Zdk=v=>{if(!v)return null;const p=String(v).split('-').map(Number);return new Date(p[0],p[1]-1,p[2]).getTime()};
const Zin=(ts,k)=>{const a=Zdk(ZDF[k]);return a==null?true:(+ts>=a&&+ts<a+864e5)};
const Zlab=v=>v?new Date(Zdk(v)).toLocaleDateString('ar-EG',{weekday:'long',day:'2-digit',month:'long',year:'numeric'}):'كل الفترات';
function Zset(k,v){ZDF[k]=v;R()}
function Zbar(k){const n=Date.now();return `<div class="card"><div class="row" style="align-items:center;gap:8px;flex-wrap:wrap"><b>📅 التاريخ</b><input type="date" value="${ZDF[k]}" onchange="Zset('${k}',this.value)" style="max-width:200px"><button class="sm g" onclick="Zset('${k}','${Ziso(n)}')">اليوم</button><button class="sm g" onclick="Zset('${k}','${Ziso(n-864e5)}')">أمس</button><button class="sm g" onclick="Zset('${k}','')">كل الفترات</button><span class="rl">${Zlab(ZDF[k])}</span></div></div>`}

/* ===== نسخ احتياطية تلقائية (IndexedDB) ===== */
function Zquota(){if(document.getElementById('zq'))return;const d=document.createElement('div');d.id='zq';d.style.cssText='position:fixed;bottom:0;right:0;left:0;background:#c32f1b;color:#fff;padding:11px 14px;text-align:center;z-index:99999;font-weight:600;font-size:13.5px';d.textContent='⚠ مساحة التخزين على الجهاز امتلأت. اعمل نسخة احتياطية واحذف عمليات قديمة عشان الحفظ يرجع يشتغل.';d.onclick=()=>d.remove();document.body.appendChild(d)}
let ZIDB=null;
const Ziop=()=>new Promise(res=>{try{const q=indexedDB.open('cashiro-db',1);q.onupgradeneeded=e=>{const d=e.target.result;if(!d.objectStoreNames.contains('kv'))d.createObjectStore('kv')};q.onsuccess=e=>{ZIDB=e.target.result;res(ZIDB)};q.onerror=()=>res(null)}catch(e){res(null)}});
const Zsto=m=>ZIDB.transaction('kv',m).objectStore('kv');
const ZiGet=k=>new Promise(res=>{try{const r=Zsto('readonly').get(k);r.onsuccess=()=>res(r.result==null?null:r.result);r.onerror=()=>res(null)}catch(e){res(null)}});
const ZiPut=(k,v)=>new Promise(res=>{try{const t=ZIDB.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=()=>res(true);t.onerror=()=>res(false)}catch(e){res(false)}});
const ZiKeys=()=>new Promise(res=>{try{const r=Zsto('readonly').getAllKeys();r.onsuccess=()=>res(r.result||[]);r.onerror=()=>res([])}catch(e){res([])}});
const ZiDel=k=>new Promise(res=>{try{const t=ZIDB.transaction('kv','readwrite');t.objectStore('kv').delete(k);t.oncomplete=()=>res(true);t.onerror=()=>res(false)}catch(e){res(false)}});
let Ztmr=0;
function Zsave(){if(!ZIDB)return;clearTimeout(Ztmr);Ztmr=setTimeout(async()=>{try{const s=JSON.stringify(DB),t=DB._t||Date.now();await ZiPut('db',{t,s});await ZiPut('bak:'+Ziso(t),{t,s});const ks=(await ZiKeys()).filter(k=>String(k).startsWith('bak:')).sort();while(ks.length>14)await ZiDel(ks.shift())}catch(e){}},500)}
async function Zboot(){try{await Ziop();if(!ZIDB)return;const r=await ZiGet('db');if(r&&r.t>(DB._t||0)){DB=JSON.parse(r.s);try{localStorage.setItem('pos2',r.s)}catch(e){}R()}}catch(e){}}
function zbak(){Ziop().then(async()=>{const ks=(await ZiKeys()).filter(k=>String(k).startsWith('bak:')).sort().reverse();const rows=ks.map(k=>{const d=String(k).slice(4);return `<tr><td>${d}</td><td class="ac"><button class="sm g" onclick="zrest('${k}')">استعادة</button></td></tr>`}).join('');M('نسخ احتياطية تلقائية',`<p>البرنامج بيحفظ نسخة كل يوم تلقائياً، وآخر ١٤ يوم محفوظين.</p><div class="tw"><table><tr><th>التاريخ</th><th></th></tr>${rows||'<tr><td class="emp" colspan="2">لا توجد نسخ بعد</td></tr>'}</table></div>`)})}
function zrest(k){Ziop().then(async()=>{const r=await ZiGet(k);if(!r)return T('النسخة غير موجودة');M('استعادة نسخة '+String(k).slice(4),'<p style="color:var(--rd);font-weight:700">سيتم استبدال كل البيانات الحالية بهذه النسخة.</p>','استعادة',()=>{try{DB=JSON.parse(r.s);S();R();T('تمت الاستعادة')}catch(e){T('النسخة غير صالحة')}})})}
/* ===== فترات التقارير ===== */
const ZR={a:'',b:''};
let iq2='',pgS=0,pgB=0,pgT=0;
const pgnv=(np,pg,set)=>`<div class="row" style="justify-content:center;align-items:center;gap:10px;margin:8px 0"><button class="sm g" onclick="${set}=Math.max(0,${set}-1);R()">السابق</button><span class="rl">${pg+1} / ${np}</span><button class="sm g" onclick="${set}=Math.min(${np-1},${set}+1);R()">التالي</button></div>`;
const Zfd=v=>v?new Date(Zdk(v)).toLocaleDateString('ar-EG',{day:'2-digit',month:'2-digit',year:'numeric'}):'';
function rexp(){const a=ZR.a?Zdk(ZR.a):0,b=ZR.b?(Zdk(ZR.b)+864e5):Infinity,ok=d=>d>=a&&d<b;const ss=DB.sales.filter(s=>ok(s.date)),sa=ss.reduce((x,s)=>x+s.total-s.retVal,0),co=ss.reduce((x,s)=>x+s.lines.reduce((y,l)=>y+(l.q-l.r)*l.cost,0),0),ex=DB.exp.filter(e=>ok(e.d)).reduce((x,e)=>x+e.a,0);const rows=[['من',ZR.a||'البداية'],['إلى',ZR.b||'اليوم'],['مبيعات صافية',sa],['عدد الفواتير',ss.length],['تكلفة البضاعة',co],['إجمالي الربح',sa-co],['مصروفات',ex],['صافي الربح',sa-co-ex]];dlf('report-'+Ziso(Date.now())+'.csv','\ufeff'+rows.map(x=>x.map(cq).join(',')).join('\r\n'),'text/csv;charset=utf-8')}
function Zpreset(n){const now=Date.now(),d=new Date();let a='',b=Ziso(now);
 if(n=='today')a=Ziso(now);
 else if(n=='yest')a=b=Ziso(now-864e5);
 else if(n=='week'){const w=new Date(d.getFullYear(),d.getMonth(),d.getDate());w.setDate(w.getDate()-((w.getDay()+1)%7));a=Ziso(w.getTime())}
 else if(n=='month')a=Ziso(new Date(d.getFullYear(),d.getMonth(),1).getTime());
 else if(n=='year')a=Ziso(new Date(d.getFullYear(),0,1).getTime());
 else {a='';b=''}
 ZR.a=a;ZR.b=b;R()}
function ZbarR(){return `<div class="card"><div class="row" style="align-items:center;gap:8px;flex-wrap:wrap"><b>📅 الفترة</b><input type="date" value="${ZR.a}" onchange="ZR.a=this.value;R()" style="max-width:180px"><span>إلى</span><input type="date" value="${ZR.b}" onchange="ZR.b=this.value;R()" style="max-width:180px"><button class="sm g" onclick="Zpreset('today')">اليوم</button><button class="sm g" onclick="Zpreset('yest')">أمس</button><button class="sm g" onclick="Zpreset('week')">الأسبوع</button><button class="sm g" onclick="Zpreset('month')">الشهر</button><button class="sm g" onclick="Zpreset('year')">السنة</button><button class="sm g" onclick="Zpreset('all')">الكل</button><span class="rl">${(ZR.a?Zfd(ZR.a):'البداية')+' ← '+(ZR.b?Zfd(ZR.b):'اليوم')}</span></div></div>`}

function T(m){const e=$('#ts');e.textContent=m;e.className='on';clearTimeout(T.t);T.t=setTimeout(()=>e.className='',2200)}
const C=()=>$('#md').innerHTML='';
function M(t,b,ok,cb){$('#md').innerHTML=`<div class="ov"><div class="dg"><h3>${t}</h3>${b}<div class="row" style="margin-top:12px">${cb?'<button class="r" id="mok">'+(ok||'حفظ')+'</button>':''}<button class="g" onclick="C()">إغلاق</button></div></div></div>`;if(cb)$('#mok').onclick=()=>{if(cb(i=>$('#'+i).value)!==false)C()}}
const L=(id,l,v='',t='text')=>`<label class="lb">${l}</label><input id="${id}" type="${t}" value="${E(v)}" ${t=='number'?'step="any" inputmode="decimal"':''}>`;
const gen=()=>{let s='2'+Array.from({length:11},()=>Math.random()*10|0).join(''),c=0;for(let i=0;i<12;i++)c+=+s[i]*(i%2?3:1);return s+(10-c%10)%10};
function go(t){if(t=='sale'||t=='buy'){if(mode!=t){cart=[];party='';disc=0;paid='';editNo=0}mode=t}tab=t;R()}

const V={};
/* ---------- البيع / الشراء ---------- */
V.sale=V.buy=()=>{const b=mode=='buy',ps=b?DB.supp:DB.cust;return `<div class="sale"><div><div class="row"><input id="q" value="${E(q)}" placeholder="امسح الباركود أو ابحث باسم الصنف" oninput="q=this.value;hi=0;gr();qh()" onkeydown="if(event.key=='Enter')sc()"><button class="g" onclick="cam()">📷</button><button class="g" onclick="hl()">⏸ المعلقة (${DB.held.length})</button></div><div id="qb"></div><div class="kh"><span><kbd>Enter</kbd> بيع نقدي</span><span><kbd>Ctrl</kbd><kbd>Enter</kbd> دفع بطريقة أخرى</span><span>اكتب رقم ثم <kbd>Enter</kbd> للكمية</span></div><div class="cats" id="cs"></div><div class="grid" id="gr"></div></div><div class="card"><h3>${b?'فاتورة شراء':'فاتورة بيع'}${editNo?' (تعديل #'+editNo+')':''}</h3><select onchange="party=this.value"><option value="">${b?'بدون مورد':'عميل نقدي'}</option>${ps.map(p=>`<option value="${p.id}" ${p.id==party?'selected':''}>${E(p.name)}</option>`).join('')}</select><div id="ct"></div></div></div>`};
const fl=()=>DB.items.filter(i=>(!cat||i.cat==cat)&&(!q||qnum()||(i.name+' '+i.barcode+' '+(i.cat||'')).toLowerCase().includes(q.toLowerCase())));


function add(id){const i=DB.items.find(x=>x.id==id),b=mode=='buy',l=cart.find(x=>x.id==id),n=(l?l.q:0)+1;if(!b&&!editNo&&n>i.qty)return T('الكمية غير كافية في المخزن');if(l)l.q=n;else cart.push({id,name:i.name,q:1,p:b?i.buy:i.sell,cost:i.buy});rc()}
function qt(k,d){const l=cart[k],n=l.q+d,i=DB.items.find(x=>x.id==l.id);if(n<=0)cart.splice(k,1);else if(mode=='sale'&&!editNo&&d>0&&i&&n>i.qty)return T('الكمية غير كافية');else l.q=n;rc()}

const LST=b=>b?DB.buys:DB.sales,PRT=b=>b?DB.supp:DB.cust;
function rv(inv,b){inv.lines.forEach(l=>{const i=DB.items.find(x=>x.id==l.id);if(i)i.qty+=(b?-1:1)*(l.q-l.r)});const p=PRT(b).find(x=>x.id==inv.pid);if(p)p.bal=r2(p.bal-(inv.total-inv.paid-(inv.dc||0)));LST(b).splice(LST(b).indexOf(inv),1)}
function fin(){const b=mode=='buy';if(!cart.length)return T('السلة فارغة');if(!b){for(const l of cart){const i=DB.items.find(x=>x.id==l.id),o=editNo?DB.sales.find(x=>x.no==editNo).lines.filter(y=>y.id==l.id).reduce((a,y)=>a+y.q,0):0;if(i&&l.q>i.qty+o)return T('الكمية غير كافية: '+l.name)}}const sub=r2(cart.reduce((s,l)=>s+l.q*l.p,0)),tot=r2(Math.max(0,sub-disc)),pd=r2(paid===''?tot:Math.max(0,Math.min(+paid||0,tot)));if(pd<tot&&!party)return T('اختر '+(b?'المورد':'العميل')+' لتسجيل الباقي آجل');
if(editNo)rv(DB.sales.find(x=>x.no==editNo),false);
const inv={no:editNo||DB.seq++,date:editDt||Date.now(),pid:party,lines:cart.map(l=>({...l,r:0})),sub,disc,total:tot,paid:pd,retVal:0,pm:b?'cash':pm};
cart.forEach(l=>{const i=DB.items.find(x=>x.id==l.id);if(i){i.qty+=b?l.q:-l.q;if(b)i.buy=l.p}});const p=PRT(b).find(x=>x.id==party);if(p)p.bal=r2(p.bal+tot-pd);
LA(b?'شراء':(editNo?'تعديل فاتورة بيع':'بيع'),'فاتورة #'+inv.no+(party?' - '+(nm(PRT(b),party)||''):'')+(inv.total>inv.paid?' (آجل '+F(inv.total-inv.paid)+')':''),inv.total);LST(b).unshift(inv);S();cart=[];disc=0;paid='';editNo=0;editDt=0;party='';R();rcpt(inv,b)}
function shimg(no,b){
  const v=fv(no,b); if(!v)return T('الفاتورة غير موجودة');
  const p=PRT(b).find(x=>x.id==v.pid)||{};
  const lines=v.lines||[];
  const W=820,pad=36,RH=42,HH=46;
  const H=pad+110+40+HH+lines.length*RH+40+130;
  const cv=document.createElement('canvas');
  const dpr=Math.min(2,window.devicePixelRatio||1);
  cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr);
  const g=cv.getContext('2d'); g.scale(dpr,dpr);
  g.fillStyle='#ffffff'; g.fillRect(0,0,W,H);
  g.direction='rtl'; g.textBaseline='middle';
  const FONT='"IBM Plex Sans Arabic",Tahoma,Arial,sans-serif';
  const R=784, QTY=330, PRC=215, TOT=100;
  const clip=(t,max)=>{t=String(t);while(t.length>1&&g.measureText(t).width>max)t=t.slice(0,-1);return t};
  g.textAlign='right'; g.fillStyle='#111827'; g.font='bold 34px '+FONT;
  g.fillText(clip(DB.shop||'Cashiro',600),R,pad+22);
  g.font='bold 22px '+FONT; g.fillStyle='#1f6feb';
  g.fillText((b?'فاتورة شراء':'فاتورة')+' رقم '+v.no,R,pad+68);
  const d=new Date(v.date),dt=d.getDate()+'/'+(d.getMonth()+1)+'/'+d.getFullYear();
  g.font='17px '+FONT; g.fillStyle='#6b7280';
  g.fillText(dt+(p.name?'   |   '+(b?'المورد':'العميل')+': '+p.name:''),R,pad+98);
  let y=pad+130;
  g.fillStyle='#f1f5f9'; g.fillRect(pad,y,W-pad*2,HH);
  g.fillStyle='#334155'; g.font='bold 17px '+FONT; g.textAlign='right';
  g.fillText('الصنف',R,y+HH/2);
  g.textAlign='center';
  g.fillText('الكمية',QTY,y+HH/2); g.fillText('السعر',PRC,y+HH/2); g.fillText('الإجمالي',TOT,y+HH/2);
  y+=HH;
  g.textAlign='right'; g.font='17px '+FONT;
  lines.forEach((l,i)=>{
    if(i%2===1){g.fillStyle='#fafafa'; g.fillRect(pad,y,W-pad*2,RH)}
    g.fillStyle='#111827'; g.textAlign='right';
    g.fillText(clip(l.name,400),R,y+RH/2);
    g.textAlign='center'; g.fillStyle='#374151';
    g.fillText(String(l.q),QTY,y+RH/2);
    g.fillText(F(l.p),PRC,y+RH/2);
    g.fillText(F(l.q*l.p),TOT,y+RH/2);
    y+=RH;
  });
  y+=14; g.strokeStyle='#e5e7eb'; g.lineWidth=1;
  g.beginPath(); g.moveTo(pad,y); g.lineTo(W-pad,y); g.stroke();
  y+=26;
  const row=(lab,val,col)=>{
    g.textAlign='right'; g.font='17px '+FONT; g.fillStyle='#6b7280'; g.fillText(lab,R,y);
    g.textAlign='left';  g.font='bold 19px '+FONT; g.fillStyle=col||'#111827'; g.fillText(val,pad,y);
    y+=34;
  };
  row('الإجمالي',F(v.total)+' ج');
  row('المدفوع',F(v.paid)+' ج');
  if(v.total>v.paid)row('المتبقي',F(v.total-v.paid)+' ج','#c2410c');
  if(v.retVal)row('المرتجع',F(v.retVal)+' ج','#c2410c');
  g.textAlign='center'; g.font='15px '+FONT; g.fillStyle='#9ca3af';
  g.fillText('شكراً لزيارتكم',W/2,H-pad-6);
  window.__inv={url:cv.toDataURL('image/png'),name:'invoice-'+v.no+'.png'};
  $('#md').innerHTML='<div class="ov"><div class="dg" style="max-width:min(600px,94vw)"><h3>'+((b?'فاتورة شراء':'فاتورة')+' رقم '+v.no)+'</h3>'
    +'<img src="'+window.__inv.url+'" style="width:100%;border:1px solid #e5e7eb;border-radius:10px;display:block">'
    +'<div class="row" style="margin-top:12px;gap:8px">'
    +'<button class="r" style="flex:1" onclick="shsend()">📤 مشاركة</button>'
    +'<button class="g" style="flex:1" onclick="shsave()">⬇ حفظ الصورة</button>'
    +'</div><p class="mu" style="margin-top:8px">أو اضغط مطولاً على الصورة عشان تحفظها أو تشاركها.</p>'
    +'<div class="row" style="margin-top:6px"><button class="g" style="flex:1" onclick="C()">إغلاق</button></div></div></div>';
}
function shfile(){
  const d=window.__inv; if(!d)return null;
  const bin=atob(d.url.split(',')[1]);
  const arr=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);
  return new File([new Blob([arr],{type:'image/png'})],d.name,{type:'image/png'});
}
function shsend(){
  let f=null;
  try{f=shfile()}catch(e){}
  if(f&&navigator.canShare){
    let ok=false; try{ok=navigator.canShare({files:[f]})}catch(e){ok=false}
    if(ok){ navigator.share({files:[f],text:f.name}).catch(()=>{T('اتلغت المشاركة')}); return; }
  }
  shsave();
}
function shsave(){
  const d=window.__inv; if(!d)return T('مفيش صورة');
  try{
    const a=document.createElement('a'); a.href=d.url; a.download=d.name;
    document.body.appendChild(a); a.click(); a.remove();
    T('اتحفظت في التنزيلات');
  }catch(e){ T('اضغط مطولاً على الصورة واحفظها') }
}
function shwa(no,b){
  const v=fv(no,b); if(!v)return T('الفاتورة غير موجودة');
  const p=PRT(b).find(x=>x.id==v.pid)||{};
  const lines=v.lines||[];
  let L=lines.slice(0,40).map(l=>'• '+l.name+' — '+l.q+' × '+F(l.p)+' = '+F(l.q*l.p)+(l.r?' (مرتجع '+l.r+')':'')).join('\n');
  if(lines.length>40)L+='\n• و'+(lines.length-40)+' صنف كمان';
  const d=new Date(v.date),dt=d.getDate()+'/'+(d.getMonth()+1)+'/'+d.getFullYear();
  let m=(DB.shop||'Cashiro')+'\n'+(b?'فاتورة شراء':'فاتورة')+' #'+v.no+'\n'+dt;
  if(p.name)m+='\n'+(b?'المورد':'العميل')+': '+p.name;
  m+='\n\n'+L;
  if(v.disc)m+='\n\nخصم: '+F(v.disc);
  m+='\nالإجمالي: '+F(v.total)+'\nالمدفوع: '+F(v.paid);
  if(v.total>v.paid)m+='\nالمتبقي: '+F(v.total-v.paid);
  if(v.retVal)m+='\nالمرتجع: '+F(v.retVal);
  m+='\n\nشكراً لزيارتكم';
  let n=String(p.phone||'').replace(/[^0-9+]/g,'').replace(/^\+/,'');
  if(n.indexOf('00')===0)n=n.slice(2);
  if(n.charAt(0)==='0')n='20'+n.slice(1);
  const u='https://wa.me/'+(n||'')+'?text='+encodeURIComponent(m);
  const w=window.open(u,'_blank'); if(!w)location.href=u;
}
function rcpt(v,b){const t=v.lines.map(l=>`<tr><td>${E(l.name)}</td><td>${l.q} × ${F(l.p)}</td><td>${F(l.q*l.p)}</td></tr>${l.r?`<tr><td colspan="3">مرتجع ${l.r}</td></tr>`:''}`).join(''),pn=nm(PRT(b),v.pid),body=`<p>${D(v.date)}${pn?' | '+E(pn):''}</p><table>${t}</table>${v.disc?`<p>خصم: ${F(v.disc)}</p>`:''}<div class="tot"><span>الإجمالي</span><span>${F(v.total)}</span></div><p>المدفوع: ${F(v.paid)}${v.total>v.paid?' | المتبقي: '+F(v.total-v.paid):''}</p>${v.retVal?`<p>إجمالي المرتجع: ${F(v.retVal)}</p>`:''}`;M(`${E(DB.shop)} - ${b?'شراء':'فاتورة'} #${v.no}`,body+'<button class="r" style="margin-top:10px;width:100%" onclick="window.print()">🖨 طباعة</button>');$('#rc').className='';$('#rc').innerHTML=`<h3>${E(DB.shop)}</h3><p>${b?'فاتورة شراء':'فاتورة'} #${v.no}</p>`+body+'<p>شكراً لزيارتكم</p>';if(pa){pa=false;setTimeout(()=>window.print(),200)}}

/* ---------- الفواتير والمرتجع ---------- */
const IT=b=>`<div class="card"><h3>${b?'فواتير الشراء (مردود للمورد)':'فواتير البيع (مرتجع من العميل)'}</h3><div class="tw"><table><tr><th>#</th><th>التاريخ</th><th>${b?'المورد':'العميل'}</th><th>الصافي</th><th>مرتجع</th><th></th></tr>${LST(b).slice(0,100).map(s=>`<tr><td>${s.no}</td><td>${D(s.date)}</td><td>${E(nm(PRT(b),s.pid)||'-')}</td><td>${F(s.total-s.retVal)}</td><td>${s.retVal?F(s.retVal):'-'}</td><td class="ac"><button class="sm g" onclick="vw(${s.no},${b})">عرض</button><button class="sm g" style="background:#1f8f5f" onclick="shimg(${s.no},${b})">مشاركة</button>${b?'':`<button class="sm g" onclick="ed(${s.no})">تعديل</button>`}<button class="sm g" onclick="rt(${s.no},${b})">${b?'مردود':'مرتجع'}</button><button class="sm r" onclick="dl(${s.no},${b})">حذف</button></td></tr>`).join('')||'<tr><td class="emp" colspan="6">لا توجد فواتير</td></tr>'}</table></div></div>`;
V.inv=()=>IT(false)+IT(true);
const fv=(no,b)=>LST(b).find(x=>x.no==no),vw=(no,b)=>rcpt(fv(no,b),b);
function ed(no){if(!me||me.r!='m')return T('للمدير فقط');const s=fv(no,false);if(s.retVal)return T('لا يمكن تعديل فاتورة بها مرتجع');cart=s.lines.map(({id,name,q,p,cost})=>({id,name,q,p,cost}));party=s.pid;disc=s.disc;paid=s.paid;editNo=s.no;editDt=s.date;mode='sale';tab='sale';R()}
function rt(no,b){if(!me||me.r!='m')return T('للمدير فقط');const v=fv(no,b);M((b?'مردود':'مرتجع')+' فاتورة #'+no,`<table>${v.lines.map((l,k)=>`<tr><td>${E(l.name)}<br><small>المتاح للإرجاع: ${l.q-l.r}</small></td><td style="width:90px"><input id="r${k}" type="number" min="0" max="${l.q-l.r}" value="0"></td></tr>`).join('')}</table>`,'تنفيذ',g=>{let val=0;v.lines.forEach((l,k)=>{const x=Math.max(0,Math.min(+g('r'+k)||0,l.q-l.r));if(!x)return;l.r+=x;const i=DB.items.find(y=>y.id==l.id);if(i)i.qty+=b?-x:x;val+=x*l.p});val=r2(val*(v.sub?v.total/v.sub:1));const p=PRT(b).find(x=>x.id==v.pid),due=Math.max(0,r2(v.total-v.paid-(v.dc||0))),dc=p?Math.min(val,due):0,cr=r2(val-dc);v.retVal=r2(v.retVal+val);v.dc=r2((v.dc||0)+dc);if(p)p.bal=r2(p.bal-dc);if(cr)DB.pays.unshift({d:Date.now(),k:'ret',a:b?cr:-cr});LA(b?'مردود':'مرتجع','فاتورة #'+no,val);S();R();T('تم تسجيل '+(b?'المردود':'المرتجع')+': '+F(val))})}
function dl(no,b){if(!me||me.r!='m')return T('للمدير فقط');if(fv(no,b).retVal)return T('لا يمكن حذف فاتورة بها مرتجع');M('حذف الفاتورة؟','<p>تأكيد الحذف</p>','حذف',()=>{LA(b?'حذف فاتورة شراء':'حذف فاتورة بيع','فاتورة #'+no,fv(no,b).total);rv(fv(no,b),b);S();R()})}
/* ---------- الأصناف ---------- */
V.items=()=>`<div class="card"><div class="row"><input placeholder="بحث بالاسم أو الباركود" oninput="iq=this.value;ib()" value="${E(iq)}"><button class="r" onclick="iform()">+ صنف جديد</button><button class="g" onclick="ix()">استيراد / تصدير Excel</button></div></div><div class="card tw" id="itb"></div>`;
function ib(){const qq=iq.toLowerCase(),all=DB.items.filter(i=>!qq||(i.name+i.barcode).toLowerCase().includes(qq)),per=50,np=Math.max(1,Math.ceil(all.length/per));if(pgT>np-1)pgT=np-1;const pgL=all.slice(pgT*per,pgT*per+per);$('#itb').innerHTML=`<table><tr><th>الباركود</th><th>الصنف</th><th>القسم</th><th>الشراء</th><th>البيع</th><th>الربح</th><th>الكمية</th><th></th></tr>${pgL.map(i=>`<tr><td>${E(i.barcode)}</td><td>${E(i.name)}</td><td>${E(i.cat)}</td><td>${F(i.buy)}</td><td>${F(i.sell)}</td><td>${F(i.sell-i.buy)}</td><td class="${lowq(i)?'lw':''}">${F(i.qty)}</td><td class="ac"><button class="sm g" onclick="iform(${i.id})">تعديل</button><button class="sm g" onclick="jr(${i.id})">جرد</button><button class="sm g" onclick="lab(${i.id})">ملصق</button><button class="sm r" onclick="idel(${i.id})">حذف</button></td></tr>`).join('')}</table>${np>1?pgnv(np,pgT,'pgT'):''}`}
function iform(id){if(!me||me.r!='m')return T('للمدير فقط');const i=DB.items.find(x=>x.id==id)||{name:'',cat:'',barcode:'',buy:'',sell:'',qty:0,min:''};M(id?'تعديل صنف':'صنف جديد',L('fn','اسم الصنف',i.name)+L('fc','القسم',i.cat).replace('<input','<input list="cl" autocomplete="off"')+'<datalist id="cl">'+[...new Set(DB.items.map(x=>String(x.cat||'').trim()).filter(Boolean))].map(c=>'<option value="'+E(c)+'">').join('')+'</datalist>'+`<label class="lb">الباركود</label><div class="row"><input id="fb" value="${E(i.barcode)}"><button class="g" onclick="$('#fb').value=gen()">توليد</button></div>`+L('fp','سعر الشراء',i.buy,'number')+L('fs','سعر البيع',i.sell,'number')+L('fq','الكمية الحالية',i.qty,'number')+L('fm','حد التنبيه',i.min,'number'),'حفظ',g=>{const n=g('fn').trim(),bc=g('fb').trim();if(!n){T('اكتب اسم الصنف');return false}if(bc&&DB.items.some(x=>x.barcode==bc&&x.id!=id)){T('الباركود مستخدم لصنف آخر');return false}const o=DB.items.find(x=>x.id==id)||(DB.items.push({id:nid()}),DB.items.at(-1));Object.assign(o,{name:n,cat:g('fc').trim(),barcode:bc,buy:+g('fp')||0,sell:+g('fs')||0,qty:+g('fq')||0,min:g('fm')===''?null:+g('fm')});LA(id?'تعديل صنف':'إضافة صنف',n+(g('fc').trim()?' ('+g('fc').trim()+')':''));S();R()})}
function idel(id){if(!me||me.r!='m')return T('للمدير فقط');M('حذف الصنف؟','<p>تأكيد الحذف</p>','حذف',()=>{const it=DB.items.find(x=>x.id==id);if(it)LA('حذف صنف',it.name);DB.items=DB.items.filter(x=>x.id!=id);S();R()})}
function jr(id){if(!me||me.r!='m')return T('للمدير فقط');const i=DB.items.find(x=>x.id==id);M('جرد: '+E(i.name),`<p>الكمية في النظام: <b>${F(i.qty)}</b></p>`+L('ja','الكمية الفعلية','','number'),'اعتماد',g=>{if(g('ja')==='')return false;const n=+g('ja');DB.log.unshift({d:Date.now(),n:i.name,o:i.qty,w:n});LA('جرد صنف',i.name+': '+F(i.qty)+' ← '+F(n),(n-i.qty)*i.buy);i.qty=n;S();R()})}
/* ---------- الجرد العام ---------- */
V.cnt=()=>`<div class="card"><div class="row"><h3 style="flex:1">الجرد العام</h3><button class="r" onclick="capply()">اعتماد الجرد</button></div><input placeholder="بحث بالاسم أو القسم" oninput="cf(this.value)" style="margin-bottom:10px"><div class="tw"><table id="ctb"><tr><th>الصنف</th><th>القسم</th><th>سعر الشراء</th><th>المخزون</th><th>مبلغ الشراء</th><th>الفعلي</th><th>مبلغ الفعلي</th><th>الفرق</th><th>مبلغ الفرق</th></tr>${DB.items.map(i=>`<tr data-s="${E((i.name+' '+(i.cat||'')).toLowerCase())}"><td>${E(i.name)}</td><td>${E(i.cat)}</td><td>${F(i.buy)}</td><td>${F(i.qty)}</td><td>${F(i.qty*i.buy)}</td><td style="width:110px"><input id="c${i.id}" type="number" oninput="cu()"></td><td id="v${i.id}"></td><td id="d${i.id}"></td><td id="m${i.id}"></td></tr>`).join('')}<tr style="font-weight:700;background:var(--sf)"><td colspan="3">الإجمالي</td><td id="tq">${F(DB.items.reduce((a,i)=>a+i.qty,0))}</td><td id="tv">${F(DB.items.reduce((a,i)=>a+i.qty*i.buy,0))}</td><td id="aq">0</td><td id="av">0</td><td id="dq">0</td><td id="dv">0</td></tr></table></div></div><div class="card"><h3>آخر عمليات الجرد</h3><table>${DB.log.slice(0,15).map(l=>`<tr><td>${D(l.d)}</td><td>${E(l.n)}</td><td>${F(l.o)} ← ${F(l.w)}</td><td class="${l.w<l.o?'lw':''}">${F(l.w-l.o)}</td></tr>`).join('')||'<tr><td class="emp">لا يوجد</td></tr>'}</table></div>`;
function cu(){let aq=0,av=0,dq=0,dv=0;DB.items.forEach(i=>{const e=$('#c'+i.id);if(!e)return;const has=e.value!=='',w=+e.value||0;$('#v'+i.id).textContent=has?F(w*i.buy):'';$('#d'+i.id).textContent=has?F(w-i.qty):'';$('#m'+i.id).textContent=has?F((w-i.qty)*i.buy):'';if(has){aq+=w;av+=w*i.buy;dq+=w-i.qty;dv+=(w-i.qty)*i.buy}});$('#aq').textContent=F(aq);$('#av').textContent=F(av);$('#dq').textContent=F(dq);$('#dv').textContent=F(dv)}
function cf(v){v=v.toLowerCase();document.querySelectorAll('#ctb tr[data-s]').forEach(r=>r.style.display=r.dataset.s.includes(v)?'':'none')}
function capply(){let n=0;DB.items.forEach(i=>{const e=$('#c'+i.id);if(e&&e.value!==''){const w=+e.value;if(w!=i.qty){DB.log.unshift({d:Date.now(),n:i.name,o:i.qty,w});LA('جرد عام',i.name+': '+F(i.qty)+' ← '+F(w),(w-i.qty)*i.buy);i.qty=w;n++}}});S();R();T('تم تعديل '+n+' صنف')}
/* ---------- العملاء والموردين ---------- */
V.cust=()=>PV('cust');V.supp=()=>PV('supp');
const PV=k=>{const c=k=='cust',day=ZDF[k],IN=c?DB.sales:DB.buys;
const act=p=>IN.some(s=>s.pid==p.id&&Zin(s.date,k))||DB.pays.some(x=>x.p==p.id&&x.k==k&&Zin(x.d,k));
const mv=p=>({i:IN.filter(s=>s.pid==p.id&&Zin(s.date,k)).reduce((a,s)=>a+s.total-s.retVal,0),y:DB.pays.filter(x=>x.p==p.id&&x.k==k&&Zin(x.d,k)).reduce((a,x)=>a+Math.abs(x.a),0)});
const list=day?DB[k].filter(act):DB[k];
const tin=IN.filter(s=>Zin(s.date,k)).reduce((a,s)=>a+s.total-s.retVal,0),tpy=DB.pays.filter(x=>x.k==k&&Zin(x.d,k)).reduce((a,x)=>a+Math.abs(x.a),0);
return Zbar(k)+`<div class="card"><div class="row"><h3 style="flex:1">${c?'العملاء':'الموردين'}</h3><button class="g" onclick="pex('${k}')">⬇ تصدير Excel</button><button class="g" onclick="pim('${k}')">⬆ استيراد Excel</button><button class="r" onclick="pf('${k}')">+ إضافة</button></div>${day?`<div class="rl" style="display:inline-block;margin-bottom:10px">${c?'فواتير البيع':'فواتير الشراء'}: ${F(tin)} ج · ${c?'تحصيل':'سداد'}: ${F(tpy)} ج</div>`:''}<div class="tw"><table><tr><th>الاسم</th><th>التليفون</th><th>${c?'متبقي عليه':'متبقي له'}</th>${day?'<th>حركة اليوم</th>':''}<th></th></tr>${list.map(p=>{const m=mv(p);return `<tr><td>${E(p.name)}</td><td>${E(p.phone)}</td><td class="${p.bal>0?'lw':''}">${F(p.bal)}</td>${day?`<td><small>فواتير ${F(m.i)} · ${c?'تحصيل':'سداد'} ${F(m.y)}</small></td>`:''}<td class="ac"><button class="sm g" onclick="py('${k}',${p.id})">${c?'تحصيل':'سداد'}</button><button class="sm g" onclick="pinc('${k}',${p.id})">${c?'+ زيادة عليه':'+ زيادة علينا'}</button><button class="sm g" onclick="st('${k}',${p.id})">كشف</button><button class="sm g" onclick="pf('${k}',${p.id})">تعديل</button><button class="sm r" onclick="pdel('${k}',${p.id})">حذف</button></td></tr>`}).join('')||`<tr><td class="emp" colspan="${day?5:4}">لا يوجد</td></tr>`}</table></div></div>`};
function pf(k,id){if(!me||me.r!='m')return T('للمدير فقط');const p=DB[k].find(x=>x.id==id)||{name:'',phone:''};M('بيانات',L('pn','الاسم',p.name)+L('pp','التليفون',p.phone),'حفظ',g=>{if(!g('pn').trim()){T('اكتب الاسم');return false}const o=DB[k].find(x=>x.id==id)||(DB[k].push({id:nid(),bal:0}),DB[k].at(-1));LA((id?'تعديل ':'إضافة ')+(k=='cust'?'عميل':'مورد'),g('pn').trim()+' '+g('pp').trim());o.name=g('pn').trim();o.phone=g('pp').trim();S();R()})}
function py(k,id){const p=DB[k].find(x=>x.id==id);M((k=='cust'?'تحصيل من ':'سداد إلى ')+E(p.name),`<p>الرصيد الحالي: <b>${F(p.bal)}</b></p>`+L('pa','المبلغ','','number'),'تأكيد',g=>{const a=+g('pa');if(!a)return false;p.bal=r2(p.bal-a);DB.pays.unshift({d:Date.now(),k,p:id,a:k=='cust'?a:-a});LA(k=='cust'?'تحصيل من عميل':'سداد لمورد',p.name,a);S();R()})}
function pdel(k,id){if(!me||me.r!='m')return T('للمدير فقط');M('حذف؟','<p>هل أنت متأكد؟</p>','حذف',()=>{const pp=DB[k].find(x=>x.id==id);if(pp)LA('حذف '+(k=='cust'?'عميل':'مورد'),pp.name);DB[k]=DB[k].filter(x=>x.id!=id);S();R()})}
/* ---------- المصروفات ---------- */
V.exp=()=>{const ex=DB.exp.filter(e=>Zin(e.d,'exp')),tot=ex.reduce((a,e)=>a+e.a,0);return Zbar('exp')+`<div class="card"><div class="row"><input id="ed" placeholder="البند (إيجار، كهرباء...)"><input id="ea" type="number" placeholder="المبلغ"><button class="r" onclick="aex()">إضافة</button></div></div><div class="card"><div class="row"><h3 style="flex:1">${ZDF.exp?Zlab(ZDF.exp):'كل المصروفات'}</h3><span class="rl">${ex.length} بند · ${F(tot)} ج</span></div><table><tr><th>التاريخ</th><th>البند</th><th>المبلغ</th><th></th></tr>${ex.map(e=>`<tr><td>${D(e.d)}</td><td>${E(e.t)}</td><td>${F(e.a)}</td><td><button class="sm r" onclick="xdel(${e.id})">حذف</button></td></tr>`).join('')||'<tr><td class="emp" colspan="4">لا توجد مصروفات في هذا اليوم</td></tr>'}</table></div>`};
function aex(){const t=$('#ed').value.trim(),a=+$('#ea').value;if(!t||!a)return T('اكتب البند والمبلغ');DB.exp.unshift({id:nid(),d:Date.now(),t,a});LA('مصروف',t,a);S();R()}
/* ---------- التقارير ---------- */
V.rep=()=>{
const w1=ZR.a?Zdk(ZR.a):0,w2=ZR.b?(Zdk(ZR.b)+864e5):Infinity,inR=d=>d>=w1&&d<w2;
const ss=DB.sales.filter(s=>inR(s.date)),sales=ss.reduce((a,s)=>a+s.total-s.retVal,0),
 cost=ss.reduce((a,s)=>a+s.lines.reduce((x,l)=>x+(l.q-l.r)*l.cost,0),0),
 ex=DB.exp.filter(e=>inR(e.d)).reduce((a,e)=>a+e.a,0),
 sv=f=>DB.items.reduce((a,i)=>a+i.qty*i[f],0),
 dc=DB.cust.reduce((a,p)=>a+Math.max(0,p.bal),0),ds=DB.supp.reduce((a,p)=>a+Math.max(0,p.bal),0),
 low=DB.items.filter(i=>lowq(i));
const span=(w1&&w2!==Infinity)?(w2-w1):0;let pS=0,pE=0,pN=0;
if(span>0){const ps=DB.sales.filter(s=>s.date>=w1-span&&s.date<w1);pS=ps.reduce((a,s)=>a+s.total-s.retVal,0);pN=ps.length;pE=DB.exp.filter(e=>e.d>=w1-span&&e.d<w1).reduce((a,e)=>a+e.a,0)}
const chg=(cur,prev)=>{if(!span||!prev)return '';const v=Math.round((cur-prev)/Math.abs(prev)*100);return ` <small style="color:${v>=0?'#1a8f5a':'var(--rd)'}">${v>0?'+':''}${v}%</small>`};
const K=(l,v,extra)=>`<div><small>${l}</small><b>${F(v)}</b>${extra||''}</div>`;
const age=(arr,list)=>{const out=list.filter(p=>p.bal>0).map(p=>{const inv=arr.filter(s=>s.pid==p.id).sort((a,b)=>a.date-b.date);let need=p.bal,d=null;for(const s of inv){const net=r2(s.total-(s.retVal||0)-(s.paid||0));if(net<=0)continue;need-=net;d=s.date;if(need<=0)break}return{p,days:d?Math.max(0,Math.floor((Date.now()-d)/864e5)):0}});return out.sort((a,b)=>b.days-a.days)};
const agc=age(DB.sales,DB.cust),ags=age(DB.buys,DB.supp);
const buck=(a,f)=>{const lo=f[0],hi=f[1];return a.filter(x=>x.days>=lo&&x.days<hi).reduce((s,x)=>s+x.p.bal,0)};
const B=(a)=>[['0-30',buck(a,[0,31])],['31-60',buck(a,[31,61])],['61-90',buck(a,[61,91])],['أكثر من 90',buck(a,[91,1e9])]];
const top=agc.slice(0,8);
return ZbarR()+`<div class="row" style="margin-bottom:10px"><button class="g" onclick="window.print()">🖨 طباعة التقرير</button><button class="g" onclick="rexp()">⬇ تصدير التقرير CSV</button></div><h3>${span?('من '+Zfd(ZR.a)+' إلى '+Zfd(ZR.b)):'كل الفترات'}</h3>
<div class="k">${K('مبيعات صافية',sales,chg(sales,pS))}${K('عدد الفواتير',ss.length,chg(ss.length,pN))}${K('تكلفة البضاعة',cost)}${K('إجمالي الربح',sales-cost)}${K('مصروفات',ex,chg(ex,pE))}${K('صافي الربح',sales-cost-ex)}</div>
${span?'<p style="color:var(--mu);font-size:12.5px">النسب مقارنة بالفترة السابقة بنفس الطول.</p>':''}
<h3>المخزن والحسابات</h3><div class="k">${K('قيمة المخزون بالشراء',sv('buy'))}${K('قيمة المخزون بالبيع',sv('sell'))}${K('مستحق من العملاء',dc)}${K('مستحق للموردين',ds)}</div>
<div class="card"><h3>أعمار ديون العملاء</h3><div class="k">${B(agc).map(([l,v])=>K(l+' يوم',v)).join('')}</div>${top.length?`<div class="tw" style="margin-top:10px"><table><tr><th>العميل</th><th>المتبقي</th><th>عمر الدين</th></tr>${top.map(x=>`<tr><td>${E(x.p.name)}</td><td class="${x.p.bal>0?'lw':''}">${F(x.p.bal)}</td><td>${x.days} يوم</td></tr>`).join('')}</table></div>`:'<p class="emp">لا توجد ديون</p>'}</div>
<div class="card"><h3>أعمار مستحقات الموردين</h3><div class="k">${B(ags).map(([l,v])=>K(l+' يوم',v)).join('')}</div></div>
<div class="card"><h3>أصناف تحت حد التنبيه (${low.length})</h3>${low.map(i=>`<span class="lw">${E(i.name)} <bdi>${F(i.qty)}</bdi></span>`).join('')||'<span class="emp" style="padding:6px">لا يوجد</span>'}</div>
<div class="card"><h3>إعدادات ونسخ احتياطي</h3>${L('sh','اسم المحل',DB.shop).replace('<input','<input onchange="DB.shop=this.value;S();R()"')}<label class="lb">لون البرنامج</label><select onchange="sk(this.value)"><option value="cobalt" ${(lsg('kp_skin')||'cobalt')=='cobalt'?'selected':''}>أزرق</option><option value="emerald" ${lsg('kp_skin')=='emerald'?'selected':''}>أخضر</option><option value="tangerine" ${lsg('kp_skin')=='tangerine'?'selected':''}>برتقالي</option></select><label class="lb">صوت الكاشير</label><select onchange="lss('kp_snd',this.value)"><option value="1" ${snd()?'selected':''}>مفعّل</option><option value="0" ${snd()?'':'selected'}>صامت</option></select><label class="lb">شعار المحل</label><input type="file" accept="image/*" onchange="lg(this)"><div class="row" style="margin-top:10px"><button class="g" onclick="us()">المستخدمين</button><button class="g" onclick="cpm()">صلاحيات الكاشير</button><button class="g" onclick="ix()">استيراد/تصدير أصناف</button><button class="g" onclick="zbak()">نسخ تلقائية</button><button class="g" onclick="bk()">نسخ احتياطي</button><button class="g" onclick="rs()">استعادة نسخة</button><button class="dz" onclick="rz()">إعادة التهيئة</button></div></div>`+alog()};
const bk=()=>{if(!me||me.r!='m')return T('للمدير فقط');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(DB)],{type:'application/json'}));a.download='backup-'+new Date().toISOString().slice(0,10)+'.json';a.click()};
const rs=()=>M('استعادة نسخة احتياطية',`<p style="color:var(--rd);font-weight:700">الاستعادة هتستبدل كل البيانات الحالية.</p><p>هناخد نسخة تلقائية من بياناتك الحالية الأول، وتقدر ترجعها من زرار "نسخ تلقائية".</p><input type="file" id="rf" accept=".json">`,'استعادة',()=>{const f=$('#rf').files[0];if(!f){T('اختر الملف');return false}const r=new FileReader;r.onload=async()=>{try{const d=JSON.parse(r.result);if(!d||!Array.isArray(d.items)||!Array.isArray(d.sales)||!Array.isArray(d.cust))throw 0;try{await ZiPut('bak:pre-'+Ziso(Date.now())+'-'+Math.floor(Math.random()*900+100),{t:Date.now(),s:JSON.stringify(DB)})}catch(e){}DB=Object.assign({held:[],pays:[],shifts:[],users:[],lastClose:0,exp:[],cust:[],supp:[],buys:[],act:[],log:[],adj:[]},d);S();me=null;R();T('تمت الاستعادة')}catch(e){T('الملف غير صالح')}};r.readAsText(f);return false});
const rz=()=>{if(!me||me.r!='m')return T('للمدير فقط');M('⚠ إعادة التهيئة','<p style="color:var(--rd);font-weight:700">سيتم مسح كل البيانات نهائياً: الأصناف، الفواتير، العملاء، الموردين، المصروفات، المستخدمين. لا يمكن التراجع.</p><p>يُفضّل عمل <b>نسخ احتياطي</b> أولاً.</p><label class="lb">للتأكيد اكتب كلمة: مسح</label><input id="rz1" autocomplete="off">','مسح كل شيء',g=>{if(g('rz1').trim()!=='مسح'){T('اكتب كلمة مسح للتأكيد');return false}const done=()=>{try{localStorage.removeItem('pos2');localStorage.removeItem('kp_auto')}catch(e){}const go=()=>location.reload();try{if(ZIDB){const t=ZIDB.transaction('kv','readwrite');t.objectStore('kv').clear();t.oncomplete=go;t.onerror=go}else go()}catch(e){go()}};if(window.cpDel)window.cpDel(['pos2','kp_auto'],done);else done();return false})};
/* ---------- المعلقة ---------- */
function hold(){if(!cart.length)return T('السلة فارغة');DB.held.push({id:nid(),cart,party,disc,paid,t:Date.now(),n:cart.reduce((s,l)=>s+l.q*l.p,0)-disc});cart=[];party='';disc=0;paid='';S();R();T('تم تعليق الفاتورة')}
function hl(){M('الفواتير المعلقة',`<table>${DB.held.map(h=>`<tr><td>${D(h.t)}</td><td>${F(h.n)}</td><td class="ac"><button class="sm g" onclick="hres(${h.id})">استكمال</button><button class="sm r" onclick="hdel(${h.id})">حذف</button></td></tr>`).join('')||'<tr><td class="emp">لا توجد فواتير معلقة</td></tr>'}</table>`)}
function hres(id){if(cart.length)return T('أنهِ الفاتورة الحالية أولاً');const h=DB.held.find(x=>x.id==id);({cart,party,disc,paid}=h);DB.held=DB.held.filter(x=>x!==h);mode='sale';tab='sale';C();S();R()}
function hdel(id){DB.held=DB.held.filter(x=>x.id!=id);S();C();R();hl()}
/* ---------- إقفال الوردية ---------- */
const KK=(l,v)=>`<div><small>${l}</small><b>${F(v)}</b></div>`;
V.shift=()=>{const s=DB.lastClose,ss=DB.sales.filter(x=>x.date>=s),sm=m=>ss.filter(x=>x.pm==m||(!x.pm&&m=='cash')).reduce((a,x)=>a+x.paid,0),pa=DB.pays.filter(p=>p.d>=s).reduce((a,p)=>a+p.a,0),rtn=DB.pays.filter(p=>p.d>=s&&p.k=='ret'&&p.a<0).reduce((a,p)=>a-p.a,0),col=DB.pays.filter(p=>p.d>=s&&p.k=='cust').reduce((a,p)=>a+p.a,0),sup=DB.pays.filter(p=>p.d>=s&&p.k=='supp').reduce((a,p)=>a-p.a,0),bp=DB.buys.filter(x=>x.date>=s).reduce((a,x)=>a+x.paid,0),xp=DB.exp.filter(e=>e.d>=s).reduce((a,e)=>a+e.a,0),ob=+DB.openBal||0,ex=r2(ob+sm('cash')+pa-bp-xp);window.shx=ex;
return `<p>الوردية من: ${s?D(s):'البداية'}</p><div class="k">${KK('رصيد الدرج',ob)}${KK('كاش',sm('cash'))}${KK('محفظة',sm('wallet'))}${KK('إنستا باي',sm('insta'))}${KK('فيزا',sm('card'))}${KK('تحصيل من العملاء',col)}${KK('سداد للموردين',sup)}${KK('مرتجعات نقدية',rtn)}${KK('مشتريات مدفوعة',bp)}${KK('مصروفات',xp)}${KK('المفروض في الدرج',ex)}</div><div class="card">${L('ac','المبلغ الفعلي في الدرج','','number')}<button class="r" style="margin-top:10px" onclick="cs()">إقفال الوردية</button> <button class="g" style="margin-top:10px" onclick="obe()">تعديل رصيد الدرج</button><p class="mu">المبلغ الفعلي اللي تكتبه عند الإقفال بيتحول تلقائياً كرصيد للدرج في الوردية الجاية.</p></div><div class="card"><h3>آخر الورديات</h3><table>${DB.shifts.slice(0,10).map(x=>`<tr><td>${D(x.d)}</td><td>${F(x.e)}</td><td>${F(x.a)}</td><td class="${x.a<x.e?'lw':''}">${F(x.a-x.e)}</td></tr>`).join('')||'<tr><td class="emp">لا يوجد</td></tr>'}</table></div>${alog()}`};
function cs(){const a=$('#ac').value;if(a==='')return T('اكتب المبلغ الفعلي');LA('إقفال وردية','المفروض '+F(window.shx)+' / الفعلي '+F(+a),+a-window.shx);DB.shifts.unshift({d:Date.now(),e:window.shx,a:+a});DB.openBal=r2(+a);DB.lastClose=Date.now();S();R();T('تم إقفال الوردية')}
/* ---------- المستخدمين وتسجيل الدخول ---------- */
let me=null;DB.users=DB.users||[];const TB=()=>me.r=='m'?tabs:tabs.filter(t=>['sale','inv','cust'].includes(t[0]));



function udel(id){const u=DB.users.find(x=>x.id==id);if(u===me||(u.r=='m'&&DB.users.filter(x=>x.r=='m').length<2))return T('لا يمكن حذف هذا المستخدم');DB.users=DB.users.filter(x=>x!==u);S();C();us()}
function lg(el){const f=el.files[0];if(!f)return;if(f.size>4000000)return T('الصورة كبيرة جداً');const fr=new FileReader;fr.onload=()=>{const img=new Image;img.onload=()=>{try{const mx=256;let w=img.width,hh=img.height;if(w>hh&&w>mx){hh=Math.round(hh*mx/w);w=mx}else if(hh>mx){w=Math.round(w*mx/hh);hh=mx}const c=document.createElement('canvas');c.width=w;c.height=hh;c.getContext('2d').drawImage(img,0,0,w,hh);DB.logo=c.toDataURL('image/jpeg',0.82)}catch(e){DB.logo=fr.result}S();R()};img.onerror=()=>{DB.logo=fr.result;S();R()};img.src=fr.result};fr.readAsDataURL(f)}
/* ---------- كشف الحساب ---------- */
function st(k,id){const c=k=='cust',p=DB[k].find(x=>x.id==id),r=[...(c?DB.sales:DB.buys).filter(x=>x.pid==id).map(x=>[x.date,'فاتورة #'+x.no,x.total-x.retVal,x.paid]),...(DB.adj||[]).filter(x=>x.p==id&&x.k==k).map(x=>[x.d,'زيادة على الحساب'+(x.n?' - '+x.n:''),x.a,0]),...DB.pays.filter(x=>x.p==id&&x.k==k).map(x=>[x.d,c?'تحصيل':'سداد',0,Math.abs(x.a)])].sort((a,b)=>b[0]-a[0]);M('كشف حساب: '+E(p.name),`<p>الرصيد: <b>${F(p.bal)}</b></p><table><tr><th>التاريخ</th><th>البيان</th><th>فاتورة</th><th>مدفوع</th></tr>${r.map(x=>`<tr><td>${D(x[0])}</td><td>${x[1]}</td><td>${F(x[2])}</td><td>${F(x[3])}</td></tr>`).join('')||'<tr><td class="emp" colspan="4">لا توجد حركات</td></tr>'}</table>`)}
/* ---------- استيراد وتصدير الأصناف (إكسل) ---------- */
function dlf(n,t,y){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:y}));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
const HD=['الاسم','القسم','الباركود','سعر الشراء','سعر البيع','الكمية','حد التنبيه'],cq=v=>{let s=String(v??'');if((/^[=+@\t\r]/.test(s)&&!/^="/.test(s))||(/^-/.test(s)&&!/^-?\d/.test(s)))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'},AD=x=>String(x??'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/٫/g,'.').trim();
function exi(blank){const r=blank?[]:DB.items.map(i=>[i.name,i.cat,i.barcode?'="'+i.barcode+'"':'',i.buy,i.sell,i.qty,i.min]);dlf(blank?'items-template.csv':'items.csv','\ufeff'+[HD,...r].map(x=>x.map(cq).join(',')).join('\r\n'),'text/csv;charset=utf-8')}
function pcsv(t){t=t.replace(/^\ufeff/,'');const l1=t.split('\n')[0],d=[',',';','\t'].map(c=>[c,l1.split(c).length]).sort((a,b)=>b[1]-a[1])[0][0],r=[];let row=[],c='',q=false;for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch=='"'){if(t[i+1]=='"'){c+='"';i++}else q=false}else c+=ch}else if(ch=='"')q=true;else if(ch==d){row.push(c);c=''}else if(ch=='\n'||ch=='\r'){if(ch=='\r'&&t[i+1]=='\n')i++;row.push(c);r.push(row);row=[];c=''}else c+=ch}if(c!==''||row.length){row.push(c);r.push(row)}return r}
const xe=x=>x.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&#(\d+);/g,(m,n)=>String.fromCharCode(n)).replace(/&amp;/g,'&');
async function pxl(buf){const u=new Uint8Array(buf),dv=new DataView(buf),TD=new TextDecoder();let e=u.length-22;while(e>=0&&dv.getUint32(e,true)!=0x06054b50)e--;if(e<0)throw 0;const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const F={};for(let k=0;k<n;k++){const m=dv.getUint16(p+10,true),cs=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true);F[TD.decode(u.subarray(p+46,p+46+nl))]={m,cs,lo};p+=46+nl+xl+cl}
const rd=async nm=>{const f=F[nm];if(!f)return '';const l=f.lo,st=l+30+dv.getUint16(l+26,true)+dv.getUint16(l+28,true),d=u.subarray(st,st+f.cs);if(f.m==0)return TD.decode(d);const ds=new DecompressionStream('deflate-raw'),w=ds.writable.getWriter();w.write(d);w.close();return TD.decode(await new Response(ds.readable).arrayBuffer())};
const sh=Object.keys(F).filter(k=>/^xl\/worksheets\/sheet\d+\.xml$/.test(k)).sort()[0];if(!sh)throw 0;const ss=[...(await rd('xl/sharedStrings.xml')).matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g)].map(m=>xe([...m[1].matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map(x=>x[1]).join('')));
const rows=[];for(const rm of (await rd(sh)).matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)){const row=[];for(const cm of rm[1].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)){const at=cm[1],ref=(at.match(/\br="([A-Z]+)(\d+)"/)||[]),ty=(at.match(/\bt="(\w+)"/)||[])[1],v=((cm[2]||'').match(/<v>([\s\S]*?)<\/v>/)||[])[1],is=((cm[2]||'').match(/<is>([\s\S]*?)<\/is>/)||[])[1];if(!ref[1])continue;let ci=0;for(const ch of ref[1])ci=ci*26+ch.charCodeAt(0)-64;ci--;row[ci]=ty=='s'?ss[+v]:ty=='inlineStr'?xe([...(is||'').matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map(x=>x[1]).join('')):v===undefined?'':xe(v)}rows.push([...row].map(x=>x??''))}return rows}
function imp(rows){const K={name:['الاسم','اسم الصنف','الصنف','name'],cat:['القسم','التصنيف','cat'],barcode:['الباركود','باركود','barcode'],buy:['سعر الشراء','الشراء','التكلفة','buy','cost'],sell:['سعر البيع','البيع','sell','price'],qty:['الكمية','المخزون','الرصيد','qty'],min:['حد التنبيه','الحد الأدنى','min']},h=rows[0]||[];let map={},st=0;Object.keys(K).forEach(k=>{const ix=h.findIndex(x=>K[k].includes(AD(x).toLowerCase()));if(ix>=0)map[k]=ix});if(map.name!==undefined)st=1;else map={name:0,cat:1,barcode:2,buy:3,sell:4,qty:5,min:6};
let add=0,upd=0,bad=0,dupb=0;rows.slice(st).forEach(r=>{const g=k=>map[k]===undefined?undefined:AD(r[map[k]]).replace(/^="?|"$/g,'').trim(),name=g('name');if(!name)return;const bc=g('barcode')||'';if(/e\+/i.test(bc)){bad++;return}const ct=(g('cat')||'').toLowerCase(),nk=name.toLowerCase();let o=bc?DB.items.find(i=>i.barcode==bc&&String(i.name).trim().toLowerCase()==nk&&String(i.cat||'').trim().toLowerCase()==ct):null;if(!o){o=DB.items.find(i=>String(i.name).trim().toLowerCase()==nk&&String(i.cat||'').trim().toLowerCase()==ct)}const rec={name};['cat','barcode'].forEach(k=>{const v=g(k);if(v)rec[k]=v});['buy','sell','qty','min'].forEach(k=>{const v=g(k);if(v!==undefined&&v!==''){const n=parseFloat(v);if(isFinite(n)&&n>=0)rec[k]=n}});if(rec.barcode&&DB.items.some(i=>i!==o&&i.barcode==rec.barcode)){delete rec.barcode;dupb++}if(o){Object.assign(o,rec);upd++}else{DB.items.push({id:nid(),cat:'',barcode:'',buy:0,sell:0,qty:0,min:null,...rec});add++}});S();R();return{add,upd,bad,dupb}}
function ix(){if(!me||me.r!='m')return T('للمدير فقط');M('استيراد وتصدير الأصناف',`<div class="row" style="margin-bottom:14px"><button class="g" onclick="exi()">⬇ تصدير الأصناف إلى Excel</button><button class="g" onclick="exi(1)">⬇ نموذج فارغ</button></div><label class="lb">استيراد من ملف Excel أو CSV</label><input type="file" id="xf" accept=".xlsx,.csv,.txt">`,'استيراد',()=>{const f=$('#xf').files[0];if(!f){T('اختر الملف');return false}ldf(f);return false})}
async function ldf(f){try{if(/\.xls$/i.test(f.name))return T('احفظ الملف بصيغة xlsx أو csv');const rows=/\.xlsx$/i.test(f.name)?await pxl(await f.arrayBuffer()):pcsv(await f.text()),r=imp(rows);LA('استيراد أصناف','جديد '+r.add+' / محدّث '+r.upd);S();M('تم الاستيراد',`<p>أصناف جديدة: <b>${r.add}</b></p><p>أصناف محدّثة: <b>${r.upd}</b></p>${r.bad?`<p class="lw">أسطر مرفوضة: ${r.bad}</p>`:''}${r.dupb?`<p class="lw">أصناف باركودها مكرر (اتسجلت بدون باركود): ${r.dupb}</p>`:''}`)}catch(e){T('تعذر قراءة الملف')}}
/* ---------- التفعيل (نفس خوارزمية النسخة القديمة) ---------- */
const lsg=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lss=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
function h(s){let a=0xdeadbeef,b=0x41c6ce57;for(let i=0,c;i<s.length;i++){c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return 4294967296*(2097151&b)+(a>>>0)}
function mk(id){id=id.replace(/[^A-Z0-9]/gi,'').toUpperCase();const n=h('KP|pro|'+id+'|x7Dv2Qm8Ls').toString(36).toUpperCase().padStart(10,'0').slice(-10);return n.slice(0,5)+'-'+n.slice(5)}
let dev=lsg('kp_dev');if(!dev){dev=Array.from({length:8},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random()*32|0]).join('');lss('kp_dev',dev)}
const devShow=dev.slice(0,4)+'-'+dev.slice(4),licOk=()=>lsg('kp_lic')===mk(dev);
let ts=+lsg('kp_trial');if(!ts){ts=Date.now();lss('kp_trial',ts)}let seen=+lsg('kp_seen')||0;
const trialLeft=()=>{const n=Date.now();if(n<seen-36e5)return 0;return Math.max(0,Math.ceil((ts+7*864e5-n)/864e5))};
function ACT(){const ex=!trialLeft();$('#md').innerHTML=`<div class="ov" style="${ex?'background:var(--bg)':''}"><div class="dg"><h3>🔑 تفعيل البرنامج</h3><p>${ex?'انتهت الفترة التجريبية. ':''}أرسل كود الجهاز للحصول على مفتاح التفعيل.</p><label class="lb">كود الجهاز</label><div class="code">${devShow}</div>${L('lk','مفتاح التفعيل')}<div class="row" style="margin-top:12px"><button class="r" onclick="actv()">تفعيل</button>${ex?'':'<button class="g" onclick="C()">رجوع للتجربة</button>'}</div></div></div>`}
function actv(){const k=$('#lk').value.trim().toUpperCase();if(k==mk(dev)){lss('kp_lic',k);C();T('تم التفعيل ✅');R()}else T('المفتاح غير صحيح')}
/* ---------- واجهة الكاشير ---------- */
const hu=s=>Math.abs([...String(s)].reduce((a,c)=>(a*31+c.charCodeAt(0))|0,7))%360;
function tick(){const e=$('#clk');if(e)e.textContent=new Date().toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'})}setInterval(tick,30000);

V.sale=V.buy=()=>{const b=mode=='buy',ps=b?DB.supp:DB.cust;pend=0;hi=0;return `<div class="pos"><section><div class="sbar"><span class="bc">┃▌┃▌┃</span><input id="q" autocomplete="off" value="${E(q)}" placeholder="باركود / اسم الصنف" oninput="q=this.value;hi=0;gr();qh()" onkeydown="if(event.key=='Enter')sc()"><button class="g" onclick="cam()">📷</button><button class="g" onclick="hl()">⏸ المعلقة (${DB.held.length})</button></div><div id="qb"></div><div class="kh"><span><kbd>Enter</kbd> بيع نقدي</span><span><kbd>Ctrl</kbd><kbd>Enter</kbd> دفع بطريقة أخرى</span><span>اكتب رقم ثم <kbd>Enter</kbd> للكمية</span></div><div class="cats" id="cs"></div><div class="grid" id="gr"></div></section><aside class="rcp"><div class="rh">${DB.shop?`<div class="shp"><b>${E(DB.shop)}</b><small>${D(Date.now())}</small></div>`:''}<div class="inv"><b>${b?'فاتورة شراء':'فاتورة بيع'} #${editNo||DB.seq}${editNo?' (تعديل)':''}</b><small>${E(me.n)}</small></div><select onchange="party=this.value"><option value="">${b?'بدون مورد':'عميل نقدي'}</option>${ps.map(p=>`<option value="${p.id}" ${p.id==party?'selected':''}>${E(p.name)}</option>`).join('')}</select></div><div id="ct" style="display:flex;flex-direction:column;min-height:0;flex:1"></div><div class="stub"><i class="bars"></i><small>#${editNo||DB.seq}</small></div></aside></div>`};

function uc(){const t=Math.max(0,cart.reduce((s,l)=>s+l.q*l.p,0)-disc),r=paid===''?t:+paid;$('#chg').textContent=F(Math.max(0,r-t))}

const EL=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'],EG=['0100111','0110011','0011011','0100001','0011101','0111001','0000101','0010001','0001001','0010111'],PR=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];
function ean(c){const d=[...c].map(Number),p=PR[d[0]];let x='101';for(let i=1;i<7;i++)x+=p[i-1]=='L'?EL[d[i]]:EG[d[i]];x+='01010';for(let i=7;i<13;i++)x+=[...EL[d[i]]].map(y=>y^1).join('');return x+'101'}
function lab(id){const i=DB.items.find(x=>x.id==id);if(!/^\d{13}$/.test(i.barcode))return T('الباركود يجب أن يكون 13 رقماً');M('ملصقات: '+E(i.name),L('lc','عدد الملصقات',10,'number'),'طباعة',g=>{const n=Math.max(1,Math.min(500,+g('lc')||1)),x=ean(i.barcode),bars=[...x].map((y,k)=>y=='1'?`<rect x="${k}" y="0" width="1" height="36"/>`:'').join(''),one=`<div class="lbl"><b>${E(i.name)}</b><svg viewBox="0 0 95 36" preserveAspectRatio="none" style="width:42mm;height:12mm"><g fill="#000">${bars}</g></svg><div>${i.barcode}</div><b>${F(i.sell)} ج</b></div>`;$('#rc').className='lab';$('#rc').innerHTML=one.repeat(n);setTimeout(()=>window.print(),150)})}

/* ---------- الرئيسية والواجهة ---------- */
const MENU=[['home','🏠','الرئيسية',''],['sale','🛒','البيع','إصدار فواتير البيع'],['buy','📦','الشراء','فواتير الموردين وزيادة المخزن'],['inv','🧾','الفواتير','عرض وتعديل ومرتجع'],['items','🏷️','الأصناف','الأسعار والباركود والمخزون'],['cnt','📋','الجرد','الجرد العام وجرد الأصناف'],['cust','👥','العملاء','الحسابات والتحصيل'],['supp','🚚','الموردين','الحسابات والسداد'],['exp','💸','المصروفات','تسجيل المصروفات'],['shift','🔒','إقفال الوردية','الدرج والمطابقة'],['rep','📊','التقارير','المبيعات والأرباح والإعدادات']],OKC=['home','sale','inv','cust'];
const th=v=>{if(v)lss('kp_theme',v);const t=lsg('kp_theme');if(t)document.documentElement.setAttribute('data-theme',t)};
const sk=v=>{if(v)lss('kp_skin',v);const k=lsg('kp_skin');if(k&&k!='cobalt')document.documentElement.setAttribute('data-skin',k);else document.documentElement.removeAttribute('data-skin')};const gt=()=>{const h=new Date().getHours();return (h>=5&&h<12?'صباح الخير':h>=12&&h<18?'نهارك سعيد':'مساء الخير')+' يا '+me.n};const tg=()=>{const d=document.documentElement,c=d.getAttribute('data-theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');th(c=='dark'?'light':'dark')};
const sg=e=>[...e.parentNode.children].forEach(x=>x.classList.toggle('on',x===e));
th();sk();tab='home';

V.home=()=>{const t0=new Date().setHours(0,0,0,0),ss=DB.sales.filter(s=>s.date>=t0),sl=ss.reduce((a,s)=>a+s.total-s.retVal,0),ex=DB.exp.filter(e=>e.d>=t0).reduce((a,e)=>a+e.a,0),lw=DB.items.filter(i=>lowq(i)).length,dc=DB.cust.reduce((a,p)=>a+Math.max(0,p.bal),0),adm=me.r=='m',n=MENU.slice(1).filter(m=>adm||OKC.includes(m[0])).length;
return `${adm?`<div class="k">${KK('مبيعات اليوم',sl)}${KK('فواتير اليوم',ss.length)}${KK('مصروفات اليوم',ex)}${KK('أصناف تحت حد التنبيه',lw)}${KK('مديونيات العملاء',dc)}</div>`:''}<div class="tiles" style="--c:${n};--cm:${n>=6?2:Math.min(n,3)}">${MENU.slice(1).filter(m=>adm||OKC.includes(m[0])).map(m=>`<button class="tl${m[0]=='sale'?' pri':''}" onclick="go('${m[0]}')"><i class="ti">${m[1]}</i><b>${m[2]}</b><small>${m[3]}</small></button>`).join('')}</div>`};
V.sale=V.buy=()=>{const b=mode=='buy',ps=b?DB.supp:DB.cust;pend=0;hi=0;return `<div class="pos"><section><div class="row sbar"><span class="bc">▌▌▐▌▐</span><input id="q" autocomplete="off" value="${E(q)}" placeholder="باركود / اسم الصنف / رقم للكمية" oninput="q=this.value;hi=0;gr();qh()" onkeydown="kq(event)"><button class="g" onclick="cam()">📷</button>${b?'<button class="r" onclick="nip()">+ صنف جديد</button>':''}<button class="g" onclick="hl()">⏸ المعلقة (${DB.held.length})</button></div><div id="qb"></div><div class="kh"><span><kbd>Enter</kbd> بيع نقدي</span><span><kbd>Ctrl</kbd><kbd>Enter</kbd> دفع بطريقة أخرى</span><span>اكتب رقم ثم <kbd>Enter</kbd> للكمية</span></div><div class="cats" id="cs"></div><div class="grid" id="gr"></div></section><aside class="rcp"><div class="rh">${DB.shop?`<div class="shp"><b>${E(DB.shop)}</b><small>${D(Date.now())}</small></div>`:''}<div class="inv"><b>${b?'فاتورة شراء':'فاتورة بيع'} #${editNo||DB.seq}${editNo?' (تعديل)':''}</b><small>${E(me.n)}</small></div><select onchange="party=this.value"><option value="">${b?'بدون مورد':'عميل نقدي'}</option>${ps.map(p=>`<option value="${p.id}" ${p.id==party?'selected':''}>${E(p.name)}</option>`).join('')}</select></div><div id="ct" style="display:flex;flex-direction:column;min-height:0;flex:1"></div><div class="stub"><i class="bars"></i><small>#${editNo||DB.seq}</small></div></aside></div>`};

function gr(){const b=mode=='buy',cs=[...new Set(DB.items.map(i=>i.cat).filter(Boolean))];$('#cs').innerHTML=['',...cs].map(c=>`<button class="${cat==c?'on':''}" ${c?`style="--h:${hu(c)}"`:''} onclick="cat='${E(c)}';gr()">${E(c)||'الكل'}</button>`).join('');$('#gr').innerHTML=fl().map(i=>`<button class="it" style="--h:${hu(i.cat)}" onclick="sel(${i.id})"><i class="mg">${E([...String(i.name).trim()][0]||'')}</i><b>${E(i.name)}${i.cat?`<em style="display:block;font:400 11.5px var(--fb);color:var(--mu)">${E(i.cat)}</em>`:''}</b><span>${F(b?i.buy:i.sell)} ج</span><small class="${lowq(i)?'lw':''}">المخزون: ${F(i.qty)}</small></button>`).join('')||'<div class="emp">لا توجد أصناف</div>';if(q)hh()}
function cx(){if(!cart.length&&!editNo)return;M('إلغاء الفاتورة؟','<p>تأكيد إلغاء الفاتورة الحالية</p>','إلغاء الفاتورة',()=>{cart=[];disc=0;paid='';editNo=0;editDt=0;party='';R()})}
function pu(){const t=Math.max(0,r2(cart.reduce((s,l)=>s+l.q*l.p,0)-disc)),v=$('#pv').value,r=v===''?t:+v;$('#pch').textContent=F(Math.max(0,r-t));$('#pdu').innerHTML=r<t?`<span>آجل (متبقي)</span><b>${F(t-r)}</b>`:''}
function pk(e){if(e.key=='Enter'){e.preventDefault();e.stopPropagation();$('#mok').click()}}
function pay(){if(!cart.length)return T('السلة فارغة');const b=mode=='buy',t=Math.max(0,r2(cart.reduce((s,l)=>s+l.q*l.p,0)-disc));M(b?'حفظ فاتورة الشراء':'الدفع',`<div class="tbox"><small>المطلوب</small><span>${F(t)}</span></div>${L('pv','المبلغ المستلم',paid,'number').replace('<input','<input onkeydown="pk(event)" oninput="pu()" placeholder="'+F(t)+'"')}<div class="qk" style="margin-top:8px">${[...new Set([t,50,100,200,500])].filter(a=>a>0).map(a=>`<button class="g" onclick="$('#pv').value=${a};pu()">${F(a)}</button>`).join('')}</div><div class="sr big" style="margin-top:10px"><span>الباقي للعميل</span><b id="pch">0</b></div><div class="sr lw" id="pdu"></div>${b?'':`<div class="seg" style="margin-top:8px">${[['cash','💵 كاش'],['wallet','📲 محفظة'],['insta','📱 إنستا باي'],['card','💳 فيزا']].map(([v,n])=>`<button class="${pm==v?'on':''}" onclick="pm='${v}';sg(this)">${n}</button>`).join('')}</div><label class="ck"><input type="checkbox" id="ap" ${DB.ap!==false?'checked':''}> طباعة الإيصال تلقائياً</label>`}<button class="dz" style="width:100%;margin-top:10px" onclick="crd()">📒 آجل (${b?'على مورد':'على عميل'})</button>`,'تأكيد',g=>{paid=g('pv');const c=$('#ap');if(c){DB.ap=c.checked;pa=c.checked}fin();pa=false;return false});const e=$('#mok');if(e)e.innerHTML='تأكيد <kbd>Enter</kbd>';$('#pv').focus();pu()}
let ck=0;
document.addEventListener('mousedown',()=>{ck=0});
document.addEventListener('keydown',e=>{if(!me||(!licOk()&&!trialLeft()))return;ck=e.key=='Control'?1:0;const open=$('#md').innerHTML!=='',s=tab=='sale'||tab=='buy';
if(e.key=='Escape'){if(open){C();const q=$('#q');q&&q.focus();return}if(pend){qcx();return}}
if(e.key=='Delete'&&s&&!open&&cart.length&&document.activeElement&&document.activeElement.id=='q'&&!$('#q').value){cart.pop();rc();T('تم حذف آخر صنف')}
if(e.key=='Enter'){if(open){if(!document.querySelector('#md input,#md select,#md textarea')){e.preventDefault();C();const q=$('#q');q&&q.focus()}return}
if(s&&cart.length){const a=document.activeElement,t=a&&(a.tagName=='SELECT'||a.tagName=='BUTTON'||(a.tagName=='INPUT'&&a.id!='q'));if(!t&&(e.ctrlKey||!$('#q').value)){e.preventDefault();e.ctrlKey?pay():qs()?qpay():pay()}}}});
document.addEventListener('keyup',e=>{if(e.key=='Control'&&ck&&me&&tab=='sale'&&$('#md').innerHTML===''&&cart.length&&!editNo){ck=0;hold()}});

/* ---------- لوحة المفاتيح والكمية ---------- */
let au=null;const snd=()=>lsg('kp_snd')!=='0',bp=(f,d,t,w)=>{if(!snd())return;setTimeout(()=>{try{au=au||new(window.AudioContext||window.webkitAudioContext)();const o=au.createOscillator(),g=au.createGain();o.type=t||'square';o.frequency.value=f;g.gain.value=.04;o.connect(g);g.connect(au.destination);o.start();o.stop(au.currentTime+d)}catch(e){}},w||0)},vb=n=>{if(snd()&&navigator.vibrate)try{navigator.vibrate(n)}catch(e){}};let pend=0,hi=0,pa=false;const aq=()=>false,r3=x=>Math.round((+x||0)*1000)/1000;
const tq=()=>{DB.aq=!aq();S();R()};
function clr(){q='';const e=$('#q');e.value='';hi=0;gr();qh();if(matchMedia('(pointer:fine)').matches)e.focus()}
function addq(id,n){const i=DB.items.find(x=>x.id==id),b=mode=='buy',l=cart.find(x=>x.id==id);if(!(n>0))return T('كمية غير صحيحة');const nq=r3((l?l.q:0)+n);if(!b&&!editNo&&nq>i.qty)return T('الكمية غير كافية في المخزن');if(!cart.length)pm='cash';if(l)l.q=nq;else cart.push({id,name:i.name,q:r3(n),p:b?i.buy:i.sell,cost:i.buy});lid=id;rc();bp(1500,.07);vb(12);return true}
function sel(id){if(!aq()){if(addq(id,1))clr();return}pend=id;qb()}
function qb(){const e=$('#qb');if(!pend){e.innerHTML='';return}const i=DB.items.find(x=>x.id==pend),b=mode=='buy';e.innerHTML=`<div class="qb"><b>${E(i.name)} - ${F(b?i.buy:i.sell)} ج</b><label>الكمية</label><input id="qy" type="number" step="any" value="1" onkeydown="qk(event)"><button class="r" onclick="qok()">إضافة <kbd>Enter</kbd></button></div>`;const y=$('#qy');y.focus();y.select()}
function qk(e){if(e.key=='Enter'){e.preventDefault();e.stopPropagation();qok()}else if(e.key=='Escape'){e.stopPropagation();qcx()}}
function qok(){if(addq(pend,+$('#qy').value)){pend=0;qb();clr()}}
const _fin=fin;fin=function(){const n=DB.sales.length+DB.buys.length;_fin.apply(this,arguments);if(DB.sales.length+DB.buys.length>n){bp(880,.09,'sine');bp(1320,.16,'sine',100);vb([20,40,20])}};
function qcx(){pend=0;qb();$('#q').focus()}
function hh(){const g=[...document.querySelectorAll('#gr .it')];g.forEach((b,k)=>b.classList.toggle('hi',k==hi));const t=g[hi];if(t&&t.scrollIntoView)t.scrollIntoView({block:'nearest'})}
function kq(e){if(e.key=='Enter'&&e.target.value){e.stopPropagation();e.preventDefault();sc()}else if(e.key=='ArrowDown'||e.key=='ArrowUp'){e.preventDefault();const n=fl().length;if(n){hi=(hi+(e.key=='ArrowDown'?1:n-1))%n;hh()}}}
function sc(){const qn=qnum();if(qn){const l=cart.find(x=>x.id==lid),it=DB.items.find(x=>x.id==lid);if(mode=='sale'&&!editNo&&it&&qn>it.qty)return T('الكمية غير كافية في المخزن');l.q=r3(qn);rc();clr();return}let t=q.trim(),n=1,px=0;const m=t.match(/^(\d+(?:\.\d+)?)\s*\*\s*(.+)$/);if(m){n=+m[1];t=m[2].trim();px=1}const x=DB.items.find(i=>i.barcode&&i.barcode==t);if(x){if(addq(x.id,n))clr();return}
const l=DB.items.filter(i=>(!cat||i.cat==cat)&&(i.name+' '+i.barcode+' '+(i.cat||'')).toLowerCase().includes(t.toLowerCase()));if(!l.length)return T('لا يوجد صنف');const i=l[Math.min(hi,l.length-1)];if(px){if(addq(i.id,n))clr()}else sel(i.id)}
async function cam(){if(!('BarcodeDetector' in window))return T('قراءة الباركود بالكاميرا غير مدعومة في هذا المتصفح، استخدم جهاز الباركود');let st;try{if(!navigator.mediaDevices)throw{name:'NotAllowedError'};st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}})}catch(e){return T(e.name=='NotFoundError'?'لا توجد كاميرا في هذا الجهاز':'الكاميرا محجوبة هنا، افتح الملف في المتصفح واسمح بالكاميرا')}const d=new BarcodeDetector();M('مسح بالكاميرا','<video id="vd" autoplay playsinline style="width:100%;border-radius:8px"></video>');const v=$('#vd');v.srcObject=st;const w=ms=>new Promise(r=>setTimeout(r,ms));while($('#vd')){try{const r=await d.detect(v),x=r[0]&&DB.items.find(i=>i.barcode==r[0].rawValue);if(x){addq(x.id,1);T('تمت إضافة '+x.name);await w(1200)}}catch(e){}await w(250)}st.getTracks().forEach(t=>t.stop())}

/* ---------- الأيقونات والواجهة الفاخرة ---------- */
const IC={home:'<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',sale:'<path d="M3 4h2l2.4 11h10.2l2-8H6.2"/><circle cx="9" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/>',buy:'<path d="M3 9l9-5 9 5v11H3z"/><path d="M8 20v-6h8v6M8 17h8"/>',inv:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',items:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5L12 12l8-4.5M12 12v9"/>',cnt:'<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>',cust:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.5 3.3-5.5 6.5-5.5s5.9 2 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.8c1.7.7 2.8 2.3 3 4.7"/>',supp:'<path d="M2 6h11v10H2zM13 9h4l4 4v3h-8"/><circle cx="6.5" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',exp:'<path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2z"/><circle cx="16.5" cy="14.5" r="1.2"/>',shift:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',act:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',rep:'<path d="M4 20V4M4 20h16"/><path d="M8 16v-5M12 16V8M16 16v-8"/>'};
const ic=(k,z=20)=>`<svg viewBox="0 0 24 24" width="${z}" height="${z}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex:none">${IC[k]||''}</svg>`;
const can=k=>me.r=='m'||!!(DB.cp&&DB.cp[k]);
function R(){if(Date.now()>seen){seen=Date.now();lss('kp_seen',seen)}if(!licOk()&&!trialLeft())return ACT();if(!me)return LG();const fx=tab=='sale'||tab=='buy',adm=me.r=='m',mn=MENU.filter(m=>adm||OKC.includes(m[0]));$('.app').classList.toggle('fx',fx);$('#sn').textContent=DB.shop||'Cashiro';$('.brand i').innerHTML=DB.logo?'<img src="'+DB.logo+'" style="width:42px;height:42px;border-radius:12px;object-fit:contain;background:#fff">':'<img src="icon-192.png" style="width:42px;height:42px;border-radius:12px;display:block">';
$('#nav').innerHTML=mn.map(m=>`<button class="${tab==m[0]?'on':''}" onclick="go('${m[0]}')">${ic(m[0])}<span>${m[2]}</span></button>`).join('');
const cur=MENU.find(m=>m[0]==tab),ttl=tab=='sale'?'فاتورة بيع':tab=='buy'?'فاتورة شراء':tab=='home'?gt():cur[2];
$('#ttl').innerHTML=`<span class="ht">${tab!='home'?`<button class="g" onclick="go('home')">${ic('home',18)} الرئيسية</button>`:''}<span>${ttl}</span></span><span class="tb">${licOk()?'':`<a class="trial" onclick="ACT()">تجربة: باقي ${trialLeft()} يوم - تفعيل</a>`}<span class="rl">${adm?'مدير':'كاشير'} · ${E(me.n)}</span><button class="sm g" onclick="tg()">🌓</button><button class="sm g" onclick="me=null;R()">خروج</button></span>`;$('#v').innerHTML=V[tab]();if(fx){gr();rc();$('#q').focus()}if(tab=='items')ib()}
V.home=()=>{const t0=new Date().setHours(0,0,0,0),ss=DB.sales.filter(s=>s.date>=t0),sl=ss.reduce((a,s)=>a+s.total-s.retVal,0),ex=DB.exp.filter(e=>e.d>=t0).reduce((a,e)=>a+e.a,0),lw=DB.items.filter(i=>lowq(i)).length,dc=DB.cust.reduce((a,p)=>a+Math.max(0,p.bal),0),adm=me.r=='m',ls=MENU.slice(1).filter(m=>adm||OKC.includes(m[0])),n=ls.length;
return `<div class="hv">${adm?`<div class="k">${KK('مبيعات اليوم',sl)}${KK('فواتير اليوم',ss.length)}${KK('مصروفات اليوم',ex)}${KK('أصناف تحت حد التنبيه',lw)}${KK('مديونيات العملاء',dc)}</div>`:''}<div class="tiles" style="--c:${n};--cm:${n>=6?2:Math.min(n,3)}">${ls.map((m,k)=>`<button class="tl${m[0]=='sale'?' pri':''}" style="--i:${k}" onclick="go('${m[0]}')"><i class="ti">${ic(m[0],24)}</i><b>${m[2]}</b><small>${m[3]}</small><i class="ar">‹</i><span class="wm">${ic(m[0],108)}</span></button>`).join('')}</div></div>`};
/* ---------- الحسابات والدخول التلقائي للكاشير ---------- */
function LG(){const f=!DB.users.length;$('#md').innerHTML=`<div class="lgx"><div class="box"><img class="lgo2" src="${DB.logo||'icon-192.png'}"><div class="lgw">Cash<span class="di">ı</span>ro</div><div class="lgt">إدارة المبيعات والمخزون والحسابات</div><h2>${f?'إعداد البرنامج':'تسجيل الدخول'}</h2>${DB.shop?`<div class="sub">${E(DB.shop)}</div>`:''}${f?L('lsh','اسم المحل','')+L('ln','اسم المدير')+L('lp','الرقم السري للمدير','','password')+L('lcn','اسم الكاشير (اختياري)')+L('lc','الرقم السري للكاشير (اختياري)','','password'):`<label class="lb">المستخدم</label><select id="lu">${DB.users.map(u=>`<option value="${u.id}">${E(u.n)} (${u.r=='m'?'مدير':'كاشير'})</option>`).join('')}</select>${L('lp','الرقم السري','','password')}`}<button class="r" style="width:100%;margin-top:14px;padding:13px;font-size:16px" onclick="lgn()">${f?'حفظ وبدء':'دخول'}</button></div></div>`;const p=$('#lp');p.onkeydown=e=>{if(e.key=='Enter')lgn()};p.focus()}
function lgn(){const p=$('#lp').value;if(!DB.users.length){const n=$('#ln').value.trim(),c=$('#lc').value,cn=$('#lcn').value.trim();if(!n||p.length<4)return T('اكتب الاسم ورقم سري 4 أرقام على الأقل');if((c||cn)&&(!cn||c.length<4))return T('اكتب اسم الكاشير ورقم سري 4 أرقام على الأقل، أو سيبهم فاضيين');const sh=$('#lsh').value.trim();if(!sh)return T('اكتب اسم المحل');DB.shop=sh;DB.users.push({id:nid(),n,p:h('P|'+p),r:'m'});if(c)DB.users.push({id:nid(),n:cn,p:h('P|'+c),r:'c'});S();me=DB.users[0]}else{const u=DB.users.find(x=>x.id==$('#lu').value);if(!u||u.p!=h('P|'+p))return T('الرقم السري غير صحيح');me=u;if(u.r=='c')lss('kp_auto',JSON.stringify({id:u.id,p:u.p}))}C();tab='home';R()}
function autoLogin(){try{const a=JSON.parse(lsg('kp_auto')||'null'),u=a&&DB.users.find(x=>x.id==a.id&&x.r=='c'&&x.p==a.p);if(u)me=u}catch(e){}}
function us(){if(!me||me.r!='m')return T('للمدير فقط');M('المستخدمين',`<table>${DB.users.map(u=>`<tr><td>${E(u.n)}</td><td>${u.r=='m'?'مدير':'كاشير'}</td><td class="ac"><button class="sm g" onclick="upw(${u.id})">الرقم السري</button><button class="sm r" onclick="udel(${u.id})">حذف</button></td></tr>`).join('')}</table>${L('un','الاسم')}${L('up','الرقم السري','','password')}<label class="lb">الصلاحية</label><select id="ur"><option value="c">كاشير</option><option value="m">مدير</option></select>`,'إضافة',g=>{if(!g('un').trim()||g('up').length<4){T('اكتب الاسم ورقم سري 4 أرقام على الأقل');return false}DB.users.push({id:nid(),n:g('un').trim(),p:h('P|'+g('up')),r:g('ur')});S()})}
function upw(id){const u=DB.users.find(x=>x.id==id);C();M('الرقم السري: '+E(u.n),L('np','الرقم السري الجديد','','password'),'حفظ',g=>{if(g('np').length<4){T('4 أرقام على الأقل');return false}u.p=h('P|'+g('np'));S();T('تم تغيير الرقم السري')})}
function cpm(){if(!me||me.r!='m')return T('للمدير فقط');const c=DB.cp||{};M('صلاحيات الكاشير',[['disc','السماح بالخصم'],['price','السماح بتعديل سعر البيع'],['ret','السماح بالمرتجع']].map(([k,n])=>`<label class="ck"><input type="checkbox" id="cp_${k}" ${c[k]?'checked':''}> ${n}</label>`).join(''),'حفظ',()=>{DB.cp={};['disc','price','ret'].forEach(k=>DB.cp[k]=$('#cp_'+k).checked);S()})}
const IV=b=>{const L=LST(b).filter(s=>Zin(s.date,'inv')&&(!iq2||String(s.no).includes(iq2)||String(nm(PRT(b),s.pid)||'').includes(iq2))),tt=L.reduce((a,s)=>a+s.total-s.retVal,0),per=50,np=Math.max(1,Math.ceil(L.length/per)),pg=Math.min(b?pgB:pgS,np-1),LP=L.slice(pg*per,pg*per+per);return `<div class="card"><h3>${b?'فواتير الشراء (مردود للمورد)':'فواتير البيع'} <small>(${L.length} - ${F(tt)} ج)</small></h3><div class="tw"><table><tr><th>#</th><th>التاريخ</th><th>${b?'المورد':'العميل'}</th><th>الصافي</th><th>مرتجع</th><th></th></tr>${LP.map(s=>`<tr><td>${s.no}</td><td>${D(s.date)}</td><td>${E(nm(PRT(b),s.pid)||'-')}</td><td>${F(s.total-s.retVal)}</td><td>${s.retVal?F(s.retVal):'-'}</td><td class="ac"><button class="sm g" onclick="vw(${s.no},${b})">عرض</button><button class="sm g" style="background:#1f8f5f" onclick="shimg(${s.no},${b})">مشاركة</button>${b||me.r!='m'?'':`<button class="sm g" onclick="ed(${s.no})">تعديل</button>`}${can('ret')?`<button class="sm g" onclick="rt(${s.no},${b})">${b?'مردود':'مرتجع'}</button>`:''}${s.retVal&&can('ret')?`<button class="sm g" onclick="urt(${s.no},${b})">إلغاء ${b?'المردود':'المرتجع'}</button>`:''}${me.r=='m'?`<button class="sm r" onclick="dl(${s.no},${b})">حذف</button>`:''}</td></tr>`).join('')||'<tr><td class="emp" colspan="6">لا توجد فواتير</td></tr>'}${np>1?pgnv(np,pg,b?'pgB':'pgS'):''}</table></div></div>`};
V.inv=()=>Zbar('inv')+'<div class="card"><div class="row"><input placeholder="بحث بالعميل أو رقم الفاتورة" value="'+E(iq2)+'" oninput="iq2=this.value;pgS=0;pgB=0;R()"><button class="sm g" onclick="iq2=\'\';R()">مسح</button></div></div>'+IV(false)+(me.r=='m'?IV(true):'');
V.cust=()=>me.r=='m'?PV('cust'):PV('cust').replace(/<button class="sm [gr]" onclick="(?:pf|pdel)\([^"]*\)">[^<]*<\/button>/g,'');
function rc1(){const b=mode=='buy',sub=cart.reduce((s,l)=>s+l.q*l.p,0),tot=Math.max(0,r2(sub-disc)),cp=can('price'),cd=can('disc');$('#ct').innerHTML=`<div class="cl">${cart.map((l,k)=>`<div class="ln"><div><b>${E(l.name)}</b><div class="mu">${cp?`<input class="pi" type="number" value="${l.p}" onchange="cart[${k}].p=Math.max(0,+this.value||0);rc()"> ج`:F(l.p)+' ج'}</div></div><div class="qc"><button onclick="qt(${k},-1)">−</button><input class="qn" type="number" step="any" min="0" inputmode="decimal" value="${l.q}" onfocus="this.select()" onkeydown="if(event.key=='Enter'){event.stopPropagation();this.blur()}" onchange="qset(${k},this.value)"><button onclick="qt(${k},1)">+</button></div><div class="lt">${F(l.q*l.p)}</div><button class="x" onclick="cart.splice(${k},1);rc()">✕</button></div>`).join('')||'<div class="emp" style="font-size:44px">🛒</div>'}</div><div class="ft"><div class="sr"><span>عدد القطع</span><b>${cart.reduce((s,l)=>s+l.q,0)}</b></div>${cd?`<div class="sr"><span>خصم</span><input class="pi" type="number" value="${disc||''}" onchange="disc=Math.max(0,+this.value||0);rc()"></div>`:''}<div class="tbox"><small>الإجمالي</small><span>${F(tot)}</span></div>${qs()&&!b&&!editNo?`<button class="pay" onclick="qpay()">بيع نقدي <kbd>Enter</kbd></button><button class="g" style="width:100%" onclick="pay()">محفظة / إنستا / آجل <kbd>Ctrl+Enter</kbd></button>`:`<button class="pay" onclick="pay()">${b?'حفظ الشراء':'دفع'} <kbd>Enter</kbd></button>`}<div class="row2">${b||editNo?'':'<button class="g" onclick="hold()">تعليق <kbd>Ctrl</kbd></button>'}<button class="g" onclick="cx()">إلغاء الفاتورة</button></div></div>`}
autoLogin();
const lowq=i=>i.min!=null&&i.min!==''&&i.qty<=i.min;
let lid=0;
const qnum=()=>{const t=q.trim();if(!/^\d+(\.\d+)?$/.test(t)||+t<=0||+t>9999)return 0;if(DB.items.some(i=>i.barcode&&i.barcode==t))return 0;return cart.some(l=>l.id==lid)?+t:0};
function qh(){const e=$('#qb');if(!e||pend)return;const n=qnum();if(n){const l=cart.find(x=>x.id==lid);e.innerHTML=`<div class="qb"><b>${E(l.name)}</b><span>الكمية ← ${F(n)}</span><kbd>Enter</kbd></div>`}else e.innerHTML=''}
const qs=()=>true,tqs=()=>{};
function qpay(){if(!cart.length)return T('السلة فارغة');if(mode!='sale'||editNo||party)return pay();paid='';pm='cash';pa=DB.ap!==false;fin();pa=false;if(!cart.length){const v=DB.sales[0];C();T('تم البيع #'+v.no+' - '+F(v.total)+' ج')}}

/* ---------- آجل: اختيار عميل / إضافة عميل جديد ---------- */
let cr=null;
function crd(){const b=mode=='buy',k=b?'supp':'cust',t=Math.max(0,r2(cart.reduce((s,l)=>s+l.q*l.p,0)-disc)),v=$('#pv')?$('#pv').value:'',a=v===''?0:Math.max(0,+v||0);if(a>=t)return T('المبلغ المستلم يغطي الإجمالي، مفيش آجل');cr={k,a:r2(a),b};C();cpk()}
function cpk(){const k=cr.k,c=k=='cust',t=Math.max(0,r2(cart.reduce((s,l)=>s+l.q*l.p,0)-disc));M('آجل '+(c?'على عميل':'لمورد')+' - المتبقي '+F(t-cr.a),`<input id="cs2" placeholder="بحث بالاسم أو الرقم" oninput="cpl()" autocomplete="off"><div id="cpl" style="max-height:230px;overflow:auto;margin:8px 0"></div><h3 style="font-size:16px;margin:10px 0 0">${c?'عميل جديد':'مورد جديد'}</h3>${L('cn2','الاسم (مطلوب)')}${L('cp2','رقم التليفون (مطلوب)','','tel')}<button class="r" style="width:100%;margin-top:10px" onclick="cnw()">حفظ وتسجيل آجل</button>`);cpl()}
function cpl(){const k=cr.k,v=($('#cs2').value||'').toLowerCase();$('#cpl').innerHTML=DB[k].filter(p=>(p.name+' '+(p.phone||'')).toLowerCase().includes(v)).map(p=>`<button class="g" style="width:100%;text-align:right;margin-bottom:5px;display:flex;justify-content:space-between" onclick="cpick(${p.id})"><span>${E(p.name)} <small>${E(p.phone||'')}</small></span><small>${p.bal>0?F(p.bal):''}</small></button>`).join('')||'<div class="emp" style="padding:10px">لا يوجد - أضف جديد بالأسفل</div>'}
function cnw(){const n=$('#cn2').value.trim(),ph=$('#cp2').value.trim();if(!n||!ph)return T('اكتب الاسم ورقم التليفون');let p=DB[cr.k].find(x=>x.phone&&x.phone==ph);if(!p){p={id:nid(),name:n,phone:ph,bal:0};DB[cr.k].push(p);LA('إضافة '+(cr.k=='cust'?'عميل':'مورد'),n+' '+ph)}cpick(p.id)}
function cpick(id){if(!cr)return;party=id;paid=cr.a;const b=cr.b;cr=null;C();pa=!b&&DB.ap!==false;fin();pa=false}
/* ---------- صنف جديد من شاشة الشراء ---------- */
function nip(){const cs=[...new Set(DB.items.map(x=>String(x.cat||'').trim()).filter(Boolean))];M('صنف جديد',L('nn','اسم الصنف')+L('nc','القسم',cat).replace('<input','<input list="cl2" autocomplete="off"')+'<datalist id="cl2">'+cs.map(c=>'<option value="'+E(c)+'">').join('')+`</datalist><label class="lb">الباركود (اختياري)</label><div class="row"><input id="nb"><button class="g" onclick="$('#nb').value=gen()">توليد</button></div>`+L('np2','سعر الشراء','','number')+L('ns','سعر البيع','','number')+L('nq2','الكمية المشتراة',1,'number')+L('nm2','حد التنبيه','','number'),'حفظ وإضافة للفاتورة',g=>{const n=g('nn').trim(),bc=g('nb').trim(),ct=g('nc').trim();if(!n){T('اكتب اسم الصنف');return false}if(bc&&DB.items.some(x=>x.barcode==bc)){T('الباركود مستخدم لصنف آخر');return false}if(DB.items.some(x=>String(x.name).trim().toLowerCase()==n.toLowerCase()&&String(x.cat||'').trim().toLowerCase()==ct.toLowerCase())){T('الصنف موجود بالفعل في نفس القسم');return false}const it={id:nid(),name:n,cat:ct,barcode:bc,buy:+g('np2')||0,sell:+g('ns')||0,qty:0,min:g('nm2')===''?null:+g('nm2')};DB.items.push(it);LA('إضافة صنف (من الشراء)',n+(ct?' ('+ct+')':''));S();const q=+g('nq2');if(q>0)addq(it.id,q);R();T('تمت إضافة الصنف: '+n)})}

/* ---------- زيادة يدوية على حساب عميل / مورد ---------- */
function pinc(k,id){if(!me||me.r!='m')return T('للمدير فقط');const p=DB[k].find(x=>x.id==id),c=k=='cust';M((c?'زيادة مديونية على ':'زيادة مستحق للمورد ')+E(p.name),`<p>الرصيد الحالي: <b>${F(p.bal)}</b></p><p class="mu">${c?'تُضاف إلى ما عليه (بدون فاتورة)، ويمكن تحصيلها لاحقاً':'تُضاف إلى ما علينا له (بدون فاتورة)، ويمكن سدادها لاحقاً'}</p>`+L('ia','المبلغ','','number')+L('in','ملاحظة (اختياري)'),'تأكيد',g=>{const a=r2(+g('ia'));if(!(a>0)){T('اكتب مبلغاً صحيحاً');return false}p.bal=r2(p.bal+a);(DB.adj=DB.adj||[]).unshift({d:Date.now(),k,p:id,a,n:g('in').trim()});LA(c?'زيادة على عميل':'زيادة علينا لمورد',p.name,a);S();R();T('تمت الزيادة: '+F(a))})}

function obe(){M('رصيد الدرج الحالي',`<p>المبلغ اللي في الدرج دلوقتي: <b>${F(DB.openBal||0)}</b></p>`+L('ob2','الرصيد الجديد',DB.openBal||0,'number'),'حفظ',g=>{const v=g('ob2');if(v===''||+v<0){T('اكتب رصيداً صحيحاً');return false}LA('تعديل رصيد الدرج',F(DB.openBal||0)+' ← '+F(+v),+v);DB.openBal=r2(+v);S();R();T('تم تحديث رصيد الدرج')})}

/* ---------- سجل العمليات ---------- */
const LA=(t,x,a)=>{(DB.act=DB.act||[]).unshift({d:Date.now(),u:me?me.n:'',t,x:x||'',a:a==null||a===''?'':r2(a)});if(DB.act.length>5000)DB.act.length=5000};
let aq2='',at2='',ad3='';
function arows(){const q=aq2.toLowerCase();return (DB.act||[]).filter(e=>(!at2||e.t==at2)&&(!ad3||Ziso(e.d)==ad3)&&(!q||(e.t+' '+e.x+' '+e.u).toLowerCase().includes(q))).slice(0,300).map(e=>`<tr><td>${D(e.d)}</td><td>${E(e.u)}</td><td><b>${E(e.t)}</b></td><td style="white-space:normal">${E(e.x)}</td><td>${e.a===''?'':F(e.a)}</td></tr>`).join('')||'<tr><td class="emp" colspan="5">لا توجد عمليات</td></tr>'}
function afl(){$('#atb').innerHTML=arows()}
const alog=()=>{const ts=[...new Set((DB.act||[]).map(e=>e.t))];return `<div class="card"><h3>سجل العمليات</h3><div class="row"><select onchange="at2=this.value;afl()"><option value="">كل الأنواع</option>${ts.map(t=>`<option ${t==at2?'selected':''}>${E(t)}</option>`).join('')}</select><input type="date" value="${ad3}" onchange="ad3=this.value;afl()" style="max-width:170px"><button class="sm g" onclick="ad3='';afl()">كل الأيام</button><input placeholder="بحث" value="${E(aq2)}" oninput="aq2=this.value;afl()"></div><div class="tw" style="margin-top:8px"><table><tr><th>التاريخ</th><th>المستخدم</th><th>العملية</th><th>التفاصيل</th><th>المبلغ</th></tr><tbody id="atb">${arows()}</tbody></table></div></div>`};
function xdel(id){if(!me||me.r!='m')return T('للمدير فقط');const e=DB.exp.find(x=>x.id==id);if(e)LA('حذف مصروف',e.t,e.a);DB.exp=DB.exp.filter(x=>x.id!=id);S();R()}
/* ---------- إلغاء مرتجع / مردود ---------- */
function urt(no,b){const v=fv(no,b);if(!v||!v.retVal)return T('مفيش مرتجع على الفاتورة دي');
if(!b){for(const l of v.lines){if(!l.r)continue;const i=DB.items.find(x=>x.id==l.id);if(i&&i.qty<l.r)return T('المخزون الحالي أقل من كمية المرتجع: '+l.name)}}
M('إلغاء '+(b?'المردود':'المرتجع')+' - فاتورة #'+no,`<p>هيتم التراجع عن ${b?'المردود':'المرتجع'} بقيمة <b>${F(v.retVal)}</b> وترجع الكميات والحساب زي ما كانوا قبله.</p>`,'تأكيد الإلغاء',()=>{
v.lines.forEach(l=>{if(!l.r)return;const i=DB.items.find(x=>x.id==l.id);if(i)i.qty=r3(i.qty+(b?l.r:-l.r));l.r=0});
const p=PRT(b).find(x=>x.id==v.pid),dc=v.dc||0,cr=r2(v.retVal-dc);
if(p)p.bal=r2(p.bal+dc);if(cr)DB.pays.unshift({d:Date.now(),k:'ret',a:b?-cr:cr});
LA(b?'إلغاء مردود':'إلغاء مرتجع','فاتورة #'+no,v.retVal);v.retVal=0;v.dc=0;S();R();T('تم إلغاء '+(b?'المردود':'المرتجع'))})}
if('serviceWorker' in navigator&&/^https?:/.test(location.protocol))addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));

/* ---------- تحسينات الموبايل: شريط الفاتورة + زر الرجوع ---------- */
const isMob=()=>matchMedia('(max-width:900px)').matches;
function mbar(){let e=$('#mb');if(!e){e=document.createElement('div');e.id='mb';document.body.appendChild(e)}const on=isMob()&&me&&(tab=='sale'||tab=='buy')&&cart.length;e.className=on?'on':'';document.body.style.paddingBottom=on?'74px':'';if(on){const t=Math.max(0,r2(cart.reduce((s,l)=>s+l.q*l.p,0)-disc)),n=cart.reduce((s,l)=>s+l.q,0);e.innerHTML=`<div><small>${n} قطعة</small><b>${F(t)} ج</b></div><button class="g" onclick="document.querySelector('.rcp').scrollIntoView({behavior:'smooth'})">الفاتورة</button><button class="r" onclick="pay()">${mode=='buy'?'حفظ الشراء':'دفع'}</button>`}}
{const _R=R;R=function(){_R.apply(this,arguments);mbar()};const _rc=rc;rc=function(){_rc.apply(this,arguments);mbar()}}
if(matchMedia('(pointer:coarse)').matches&&history.pushState){let arm=0;history.replaceState({g:'base'},'');history.pushState({g:'app'},'');
addEventListener('popstate',()=>{const open=$('#md').innerHTML!=='',lock=!me||(!licOk()&&!trialLeft());
if(open&&!lock){C();const q=$('#q');q&&q.focus()}
else if(me&&tab!='home'){go('home')}
else{if(arm){arm=0;history.back();return}arm=1;T('اضغط رجوع مرة تانية للخروج');setTimeout(()=>arm=0,2200)}
history.pushState({g:'app'},'')})}
R();

let _rn=0;
function rc(){const o=document.querySelector('.cl'),y=o?o.scrollTop:0;rc1();const n=document.querySelector('.cl');if(n)n.scrollTop=cart.length>_rn?n.scrollHeight:y;_rn=cart.length}
function qset(k,v){const l=cart[k];if(!l)return;const n=Math.round((+v||0)*1000)/1000;if(!(n>0)){cart.splice(k,1);rc();return}const i=DB.items.find(x=>x.id==l.id);if(mode=='sale'&&!editNo&&i&&n>i.qty){T('الكمية غير كافية');rc();return}l.q=n;rc()}

/* ===== استيراد وتصدير العملاء والموردين ===== */
function pex(k){const c=k=='cust',H=['الاسم','التليفون','الرصيد'],r=DB[k].map(p=>[p.name,p.phone||'',p.bal||0]);dlf((c?'customers':'suppliers')+'.csv','\ufeff'+[H,...r].map(x=>x.map(cq).join(',')).join('\r\n'),'text/csv;charset=utf-8')}
function pim(k){const c=k=='cust';M('استيراد '+(c?'العملاء':'الموردين')+' من Excel',`<p>الأعمدة: <b>الاسم</b> - التليفون - الرصيد (اختياري). الصف الأول عناوين.</p><p style="color:var(--mu)">لو الاسم أو التليفون موجود، بيتحدّث الرصيد بدل ما يتكرر.</p><input type="file" id="pif" accept=".xlsx,.csv,.txt">`,'استيراد',()=>{const f=$('#pif').files[0];if(!f){T('اختر الملف');return false}ldp(k,f);return false})}
async function ldp(k,f){try{
 if(/\.xls$/i.test(f.name)&&!/\.xlsx$/i.test(f.name))return T('احفظ الملف بصيغة xlsx أو csv');
 const rows=/\.xlsx$/i.test(f.name)?await pxl(await f.arrayBuffer()):pcsv(await f.text());
 const c=k=='cust',H=rows[0]||[],norm=x=>String(x==null?'':x).trim().replace(/\s+/g,'');
 let iN=0,iP=-1,iB=-1;
 H.forEach((h,i)=>{const t=norm(h);if(/اسم|name/i.test(t))iN=i;else if(/تليفون|هاتف|موبايل|phone|tel/i.test(t))iP=i;else if(/رصيد|متبقي|balance|مديون/i.test(t))iB=i});
 let add=0,upd=0;
 rows.slice(1).forEach(r=>{const name=String(r[iN]==null?'':r[iN]).trim();if(!name)return;
  const phone=iP>=0?String(r[iP]==null?'':r[iP]).trim():'';
  const bal=iB>=0?(+String(r[iB]==null?'':r[iB]).replace(/[^0-9.\-]/g,'')||0):0;
  const ex=DB[k].find(p=>norm(p.name)==norm(name)||(phone&&p.phone&&p.phone==phone));
  if(ex){ex.name=name;if(phone)ex.phone=phone;ex.bal=r2(bal);upd++}else{DB[k].push({id:nid(),name,phone,bal:r2(bal)});add++}});
 LA('استيراد '+(c?'عملاء':'موردين'),'جديد '+add+' / محدّث '+upd);S();R();
 M('تم الاستيراد',`<p>جديد: <b>${add}</b></p><p>محدّث: <b>${upd}</b></p>`)
}catch(e){T('تعذر قراءة الملف')}}
setTimeout(()=>{try{Zboot()}catch(e){}},700);
