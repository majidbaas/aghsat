const PLAN=[14051106,14060106,14060306,14060506,14060706,14060906].map(d=>({d,a:37600000}));
const M='فروردین اردیبهشت خرداد تیر مرداد شهریور مهر آبان آذر دی بهمن اسفند'.split(' ');
const KEY='aghsat-v1';let pays=[],page='home',edit=null;
try{pays=JSON.parse(localStorage.getItem(KEY))||[]}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(pays))}catch(e){alert('ذخیره نشد!')}};
const fa=n=>n.toLocaleString('fa-IR'),T=n=>fa(n)+' تومان',plain=n=>String(n).replace(/\d/g,c=>'۰۱۲۳۴۵۶۷۸۹'[c]);
const en=s=>s.replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776).replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/\D/g,'');
const date=d=>`${plain(d%100)} ${M[Math.floor(d/100)%100-1]} ${plain(Math.floor(d/10000))}`;
function today(){const p={};new Intl.DateTimeFormat('en-US-u-ca-persian',{year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date()).forEach(x=>p[x.type]=parseInt(x.value));return p.year*10000+p.month*100+p.day}
function calc(){const paid=pays.reduce((s,p)=>s+p.a,0),total=PLAN.reduce((s,p)=>s+p.a,0);let left=paid;const now=today();
const rows=PLAN.map((p,i)=>{const got=Math.min(left,p.a);left-=got;const rem=p.a-got,late=rem>0&&p.d<now;
return{...p,n:i+1,rem,cls:!rem?'done':late?'late':got?'part':'wait',st:!rem?'تسویه شده':(got?'پرداخت ناقص':'در انتظار')+(late?' (سررسید گذشته)':'')}});
return{paid,total,rows,debt:Math.max(total-paid,0),extra:left,done:rows.filter(r=>!r.rem).length}}
function report(){const c=calc();return['گزارش وضعیت اقساط','',`مبلغ کل قرارداد: ${T(c.total)}`,`مجموع پرداختی: ${T(c.paid)}`,`مانده کل بدهی: ${T(c.debt)}`,c.extra?`اضافه‌پرداخت: ${T(c.extra)}`:null,'',
...c.rows.map(r=>`قسط ${fa(r.n)} (${date(r.d)}): ${r.st}`+(r.rem&&r.rem<r.a?`، مانده ${T(r.rem)}`:'')),'',`اقساط تسویه‌شده: ${fa(c.done)} از ${fa(c.rows.length)}`,`تاریخ گزارش: ${date(today())}`].filter(x=>x!==null).join('\n')}
async function copy(t){try{await navigator.clipboard.writeText(t);alert('کپی شد')}catch(e){prompt('متن را کپی کنید',t)}}
const opts=(a,s)=>a.map(([v,l])=>`<option value="${v}"${v==s?' selected':''}>${l}</option>`).join('');
const seq=(a,b)=>Array.from({length:b-a+1},(_,i)=>[a+i,plain(a+i)]);
function render(){const c=calc(),v=document.getElementById('v');
document.querySelectorAll('nav button').forEach(b=>b.className=b.dataset.p==page?'on':'');
if(page=='home'){v.innerHTML=`<div class="hero">مانده کل بدهی<b>${T(c.debt)}</b>پرداخت‌شده: ${T(c.paid)}<br>تسویه‌شده: ${fa(c.done)} از ${fa(c.rows.length)}${c.extra?'<br>اضافه‌پرداخت: '+T(c.extra):''}</div><h2>اقساط</h2>`+
c.rows.map(r=>`<div class="row ${r.cls}"><div>قسط ${fa(r.n)}<small>${date(r.d)}</small></div><div>${r.st}<small>مانده: ${T(r.rem)}</small></div></div>`).join('')+
`<button id="rep">خلاصه حساب (کپی)</button><button class="alt" id="sh">ارسال با پیام‌رسان</button><pre>${report()}</pre>`;
rep.onclick=()=>copy(report());sh.onclick=()=>navigator.share?navigator.share({text:report()}).catch(()=>{}):copy(report())}
else if(page=='add'){const p=edit!==null?pays[edit]:null,d=p?p.d:today();
v.innerHTML=`<h2>${p?'اصلاح واریزی':'ثبت واریزی'}</h2>تاریخ (روز، ماه، سال)<div class="g"><select id="dd">${opts(seq(1,31),d%100)}</select><select id="mm">${opts(M.map((m,i)=>[i+1,m]),Math.floor(d/100)%100)}</select><select id="yy">${opts(seq(1404,1410),Math.floor(d/10000))}</select></div>مبلغ (تومان)<input id="am" inputmode="numeric" value="${p?fa(p.a):''}"><button id="ok">ذخیره واریزی</button>`;
am.oninput=()=>{const x=en(am.value);am.value=x?fa(+x):''};
ok.onclick=()=>{const a=+en(am.value),m=+mm.value,day=+dd.value;if(!a)return alert('مبلغ را وارد کنید');if(day>(m<7?31:30))return alert('این ماه چنین روزی ندارد');
const item={d:+yy.value*10000+m*100+day,a};if(p)pays[edit]=item;else pays.push(item);pays.sort((x,y)=>x.d-y.d);edit=null;save();page='home';render()}}
else{v.innerHTML='<h2>سوابق پرداخت</h2>'+(pays.length?pays.map((p,i)=>`<div class="row"><div>${T(p.a)}<small>${date(p.d)}</small></div><div><button class="sm alt" data-e="${i}">اصلاح</button><button class="sm alt" data-x="${i}">حذف</button></div></div>`).join(''):'<p>هنوز واریزی ثبت نشده. از «ثبت واریزی» شروع کنید.</p>')+
`<h2>پشتیبان</h2><button class="alt" id="bk">کپی متن پشتیبان</button><textarea id="rs" rows="3" placeholder="متن پشتیبان را اینجا بچسبانید"></textarea><button class="alt" id="lo">بازیابی</button>`;
v.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{edit=+b.dataset.e;page='add';render()});
v.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{if(confirm('این واریزی حذف شود؟')){pays.splice(+b.dataset.x,1);save();render()}});
bk.onclick=()=>copy(JSON.stringify(pays));
lo.onclick=()=>{try{const x=JSON.parse(rs.value);if(!Array.isArray(x)||!x.every(p=>p.a>0&&p.d>14000000))throw 0;if(confirm('واریزی‌های فعلی جایگزین شوند؟')){pays=x;save();render()}}catch(e){alert('متن پشتیبان معتبر نیست')}}}}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{page=b.dataset.p;edit=null;render()});
render();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
