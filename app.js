/* Servis kol – prototyp k Ú6 (OMO1, CECH_20). Statická SPA, data v localStorage. Bez knihoven. */
(function(){
'use strict';
const KEY='servis_kola_v5';
const ST={NEW:'Přijato',WAIT:'Čeká na schválení',READY:'Připraveno k převzetí',REP:'V opravě',PARTS:'Čeká na díly',WAITX:'Čeká na dodatečné schválení',PICK:'Připraveno k vyzvednutí',PAID:'Zaplaceno',REJ:'Zamítnuto'};
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const kc=n=>Number(n).toLocaleString('cs-CZ')+' Kč';
const now=()=>{const d=new Date();return {date:d.toLocaleDateString('cs-CZ'),time:d.toLocaleTimeString('cs-CZ',{hour:'2-digit',minute:'2-digit'})}};
const stamp=()=>{const n=now();return n.date+' '+n.time};
const cls=s=>String(s).replace(/ /g,'-');

/* ---------- Data (simulace IF01 zákaznický účet, IF02 dodavatel, IF03 pokladna) ---------- */
const PART_SVC={p1:['s2','s7'],p2:['s3','s17'],p3:['s4','s18'],p4:['s4','s18'],p5:['s9','s7'],p6:['s11','s7'],p7:['s10','s8'],p8:['s2','s12','s7'],p9:['s11','s12','s7'],p10:['s12'],p11:['s3','s17'],p12:['s10','s8'],p13:['s8','s9'],p14:['s15'],p15:['s4','s18'],p16:['s4','s18'],p17:['s4','s18'],p18:['s4','s18'],p19:['s9','s8'],p20:['s9','s7'],p21:['s13'],p22:['s13'],p23:['s14'],p24:['s21'],p25:['s14']};
function seed(){return{
 seq:{order:1,invoice:1,sup:1},
 customers:[
  {id:'DEC-1001',name:'Petr Novák',phone:'777 123 456',email:'petr.novak@example.cz',bikes:[{name:'Rockrider ST 100',serial:'RR100-5521',type:'horske'},{name:'Riverside 500',serial:'RS500-1187',type:'mestske'}]},
  {id:'DEC-1002',name:'Eva Dvořáková',phone:'602 555 010',email:'eva.d@example.cz',bikes:[{name:'Triban RC 120',serial:'TR120-9034',type:'silnicni'}]},
  {id:'DEC-1003',name:'Martin Svoboda',phone:'731 222 333',email:'martin.svoboda@example.cz',bikes:[{name:'Rockrider E-ST 100',serial:'EST100-3301',type:'elektro'},{name:'Elops 520',serial:'EL520-7745',type:'mestske'}]}],
 services:[
  {id:'s1',name:'Základní seřízení',price:490,min:30,icon:'tune'},
  {id:'s2',name:'Výměna brzdových destiček',price:290,min:30,icon:'brake'},
  {id:'s3',name:'Výměna řetězu',price:250,min:30,icon:'chain'},
  {id:'s4',name:'Výměna pláště / duše',price:190,min:30,icon:'tyre'},
  {id:'s5',name:'Centrování kola',price:390,min:60,icon:'wheel'},
  {id:'s6',name:'Generální servis',price:1490,min:180,icon:'full'},
  {id:'s7',name:'Seřízení brzd',price:190,min:20,icon:'brake'},
  {id:'s8',name:'Seřízení řazení',price:190,min:20,icon:'tune'},
  {id:'s9',name:'Výměna lanka brzdy / řazení',price:250,min:30,icon:'cable'},
  {id:'s10',name:'Výměna kazety',price:290,min:30,icon:'chain'},
  {id:'s11',name:'Výměna brzdového kotouče',price:290,min:30,icon:'brake'},
  {id:'s12',name:'Odvzdušnění hydraulických brzd',price:490,min:45,icon:'brake'},
  {id:'s13',name:'Montáž světel',price:150,min:15,icon:'light'},
  {id:'s14',name:'Montáž blatníků / nosiče',price:250,min:30,icon:'full'},
  {id:'s15',name:'Výměna pedálů',price:150,min:15,icon:'chain'},
  {id:'s16',name:'Servis vidlice / odpružení',price:890,min:90,icon:'fork'},
  {id:'s17',name:'Čištění a promazání kola',price:390,min:45,icon:'clean'},
  {id:'s18',name:'Kontrola a nahuštění pneumatik',price:0,min:10,icon:'tyre'},
  {id:'s19',name:'Výměna ráfku a přeplétání',price:990,min:120,icon:'wheel'},
  {id:'s20',name:'Sezónní prohlídka',price:690,min:60,icon:'tune'},
  {id:'s21',name:'Montáž doplňků (zvonek, držák, košík)',price:90,min:10,icon:'light'}],
 bikeTypes:[{id:'horske',name:'Horské kolo',k:1},{id:'silnicni',name:'Silniční kolo',k:1},{id:'mestske',name:'Městské / trekingové',k:0.9},{id:'elektro',name:'Elektrokolo',k:1.5},{id:'detske',name:'Dětské kolo',k:0.6},{id:'skladaci',name:'Skládací kolo',k:1.1}],
 models:[['Rockrider ST 100','horske'],['Rockrider ST 520','horske'],['Rockrider XC 100','horske'],['Riverside 100','mestske'],['Riverside 500','mestske'],['Elops 120','mestske'],['Elops 520','mestske'],['Triban RC 120','silnicni'],['Triban RC 520','silnicni'],['Triban GRVL 120','silnicni'],['Rockrider E-ST 100','elektro'],['Riverside 500 E','elektro'],['Elops 920 E','elektro'],['B\'Twin Tilt 500','skladaci'],['B\'Twin Tilt 100','skladaci'],['Rockrider ST 500 (20")','detske'],['B\'Twin Racing Boy 500','detske'],['B\'Twin 500 (16")','detske']],
 parts:[
  {id:'p1',name:'Brzdové destičky',cat:'Brzdy',kind:'Originální díl',code:'4364083',stock:4,reserved:0,price:180},
  {id:'p2',name:'Řetěz 9r',cat:'Převody',kind:'Originální díl',code:'5521102',stock:2,reserved:0,price:320},
  {id:'p3',name:'Duše 28"',cat:'Duše / pláště',kind:'Kompatibilní díl',code:'4215205',stock:10,reserved:0,price:120},
  {id:'p4',name:'Plášť 28"',cat:'Duše / pláště',kind:'Originální díl',code:'4215777',stock:1,reserved:0,price:450},
  {id:'p5',name:'Brzdové lanko',cat:'Lanka',kind:'Kompatibilní díl',code:'5593567',stock:3,reserved:0,price:60},
  {id:'p6',name:'Brzdový kotouč 160 mm',cat:'Brzdy',kind:'Kompatibilní díl',code:'5744518',stock:0,reserved:0,price:279},
  {id:'p7',name:'Kazeta 9r',cat:'Převody',kind:'Originální díl',code:'5798257',stock:1,reserved:0,price:389},
  {id:'p8',name:'Brzdové destičky hydraulické',cat:'Brzdy',kind:'Originální díl',code:'8346120',stock:6,reserved:0,price:229},
  {id:'p9',name:'Brzdový kotouč 180 mm',cat:'Brzdy',kind:'Kompatibilní díl',code:'5744519',stock:2,reserved:0,price:329},
  {id:'p10',name:'Brzdová kapalina 100 ml',cat:'Brzdy',kind:'Originální díl',code:'8120055',stock:5,reserved:0,price:149},
  {id:'p11',name:'Řetěz 11r',cat:'Převody',kind:'Originální díl',code:'8554301',stock:3,reserved:0,price:449},
  {id:'p12',name:'Kazeta 11r',cat:'Převody',kind:'Originální díl',code:'8554890',stock:1,reserved:0,price:899},
  {id:'p13',name:'Přehazovačka zadní',cat:'Převody',kind:'Originální díl',code:'8190772',stock:2,reserved:0,price:690},
  {id:'p14',name:'Pedály (pár)',cat:'Převody',kind:'Kompatibilní díl',code:'8014433',stock:4,reserved:0,price:249},
  {id:'p15',name:'Duše 26"',cat:'Duše / pláště',kind:'Kompatibilní díl',code:'4215206',stock:8,reserved:0,price:110},
  {id:'p16',name:'Duše 29"',cat:'Duše / pláště',kind:'Kompatibilní díl',code:'4215207',stock:6,reserved:0,price:130},
  {id:'p17',name:'Plášť 26"',cat:'Duše / pláště',kind:'Originální díl',code:'4215778',stock:2,reserved:0,price:420},
  {id:'p18',name:'Plášť 29"',cat:'Duše / pláště',kind:'Originální díl',code:'4215779',stock:0,reserved:0,price:480},
  {id:'p19',name:'Řadicí lanko',cat:'Lanka',kind:'Kompatibilní díl',code:'5593568',stock:5,reserved:0,price:55},
  {id:'p20',name:'Bowden brzdový / řadicí',cat:'Lanka',kind:'Kompatibilní díl',code:'5593570',stock:4,reserved:0,price:79},
  {id:'p21',name:'Přední světlo LED',cat:'Doplňky',kind:'Originální díl',code:'8670012',stock:7,reserved:0,price:299},
  {id:'p22',name:'Zadní světlo LED',cat:'Doplňky',kind:'Originální díl',code:'8670013',stock:7,reserved:0,price:199},
  {id:'p23',name:'Blatníky (sada)',cat:'Doplňky',kind:'Kompatibilní díl',code:'8670101',stock:3,reserved:0,price:349},
  {id:'p24',name:'Zvonek',cat:'Doplňky',kind:'Kompatibilní díl',code:'8670220',stock:9,reserved:0,price:59},
  {id:'p25',name:'Nosič zavazadel',cat:'Doplňky',kind:'Originální díl',code:'8670330',stock:2,reserved:0,price:599}],
 orders:[],supplier:[],invoices:[],
 sim:{invoiceError:false,registerDown:false,cardDeclined:false,noConfirm:false}
};}
let S;
function load(){try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){S=null} if(!S){S=seed();save()} return S}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
let user=(()=>{try{return sessionStorage.getItem('user')||'Zaměstnanec'}catch(e){return 'Zaměstnanec'}})();
const USERS=['Zaměstnanec','Technik 1','Technik 2'];
const isEmp=()=>user==='Zaměstnanec', isTech=()=>!isEmp();
const btype=id=>S.bikeTypes.find(b=>b.id===id);
const priceOf=(sv,t)=>Math.round(sv.price*(btype(t)?btype(t).k:1)/10)*10;
const part=id=>S.parts.find(p=>p.id===id), svc=id=>S.services.find(s=>s.id===id);
const ord=id=>S.orders.find(o=>o.id===id);
const log=(o,t)=>o.history.push({t:stamp(),by:user,text:t});
function toast(m,err){const t=$('#toast');t.textContent=m;t.className='show'+(err?' err':'');clearTimeout(toast.h);toast.h=setTimeout(()=>t.className='',3500)}
const avail=p=>p.stock-p.reserved;

/* ---------- Pomocné funkce domény ---------- */
function reserveItems(items){ // rezervace skladu, zbytek = chybí
  items.forEach(it=>{const p=part(it.partId);const need=it.qty-it.reserved;if(need<=0)return;const take=Math.max(0,Math.min(need,avail(p)));p.reserved+=take;it.reserved+=take;});
}
const missing=it=>it.qty-it.reserved-(it.ordered||0);
const stillMissing=it=>it.qty-it.reserved; // chybí fyzicky (objednáno nebo ne)
function allItems(o){return (o.diag?o.diag.parts:[]).concat(o.extra&&o.extra.approved===true?o.extra.parts:[])}
function quoteOf(o){
  const items=[];const d=o.diag;
  o.items.forEach(i=>items.push({text:i.name+(i.qty>1?' ×'+i.qty:'')+' (ceník)',amount:i.price*i.qty}));
  d.parts.forEach(it=>{const p=part(it.partId);items.push({text:p.name+' ×'+it.qty,amount:p.price*it.qty})});
  const total=items.reduce((a,b)=>a+b.amount,0);
  return {items,total:d.warranty?0:total,rawTotal:total};
}
function invoiceItems(o){
  const q=quoteOf(o);const items=q.items.map(i=>({text:i.text,amount:o.diag.warranty?0:i.amount}));
  if(o.diag.warranty)items.push({text:'Záruční oprava – bez poplatku',amount:0});
  if(o.extra&&o.extra.approved===true)items.push({text:'Dodatečná oprava: '+o.extra.desc,amount:o.extra.price});
  return items;
}
function setStatus(o,s,why){const old=o.status;o.status=s;log(o,'Stav: '+old+' → '+s+(why?' ('+why+')':''))}
function track(o){return o.diag?o.diag.track:'—'}

/* ---------- Obrázky (inline SVG) ---------- */
function bikeSvg(t){
  const w=(x,r,th)=>'<circle cx="'+x+'" cy="40" r="'+r+'" fill="none" stroke="#1c2430" stroke-width="'+th+'"/>';
  let r=60,th=3,extra='',frame='<path d="M30 40 L50 20 L70 20 L90 40 M50 20 L58 40 L30 40 M58 40 L70 20" fill="none" stroke="#0b5cad" stroke-width="3"/><path d="M46 16h10M68 14l6 6" stroke="#1c2430" stroke-width="3"/>';
  let rad=15;
  if(t==='horske'){th=5;extra='<path d="M66 14h12" stroke="#1c2430" stroke-width="3"/>'}
  if(t==='silnicni'){th=2;rad=16;extra='<path d="M70 18q10 0 10 10" fill="none" stroke="#1c2430" stroke-width="3"/>'}
  if(t==='mestske'){extra='<rect x="72" y="8" width="16" height="10" fill="#cfd6df" stroke="#1c2430"/>'}
  if(t==='elektro'){extra='<rect x="52" y="24" width="12" height="9" fill="#1b7f3b"/>'}
  if(t==='detske'){rad=10;frame='<path d="M34 40 L50 24 L68 24 L86 40 M50 24 L56 40 L34 40" fill="none" stroke="#b26a00" stroke-width="3"/>'}
  const l=t==='detske'?34:30,rx=t==='detske'?86:90;
  return '<svg viewBox="0 0 120 56" width="96" height="45" role="img" aria-label="'+t+'">'+(t==='detske'?w(34,rad,th)+w(86,rad,th):'<circle cx="30" cy="40" r="'+rad+'" fill="none" stroke="#1c2430" stroke-width="'+th+'"/><circle cx="90" cy="40" r="'+rad+'" fill="none" stroke="#1c2430" stroke-width="'+th+'"/>')+frame+extra+'</svg>';
}
function partSvg(c){
  const g={'Brzdy':'<circle cx="30" cy="30" r="18" fill="none" stroke="#1c2430" stroke-width="3"/><circle cx="30" cy="30" r="5" fill="#6a7585"/><path d="M30 12v8M30 40v8M12 30h8M40 30h8" stroke="#6a7585" stroke-width="2"/>',
   'Převody':'<circle cx="30" cy="30" r="16" fill="none" stroke="#1c2430" stroke-width="6" stroke-dasharray="5 3"/><circle cx="30" cy="30" r="4" fill="#3b3fb5"/>',
   'Lanka':'<path d="M8 40C22 40 22 18 32 18s12 22 22 22" fill="none" stroke="#1c2430" stroke-width="4"/><circle cx="8" cy="40" r="4" fill="#3b3fb5"/>',
   'Doplňky':'<rect x="14" y="20" width="32" height="20" rx="6" fill="#cfd6df" stroke="#1c2430" stroke-width="3"/><circle cx="30" cy="30" r="5" fill="#3b3fb5"/>',
   'Duše / pláště':'<circle cx="30" cy="30" r="20" fill="none" stroke="#1c2430" stroke-width="8"/><circle cx="30" cy="30" r="9" fill="none" stroke="#6a7585" stroke-width="2"/>'}[c]||'';
  return '<svg viewBox="0 0 60 60" width="48" height="48" aria-hidden="true">'+g+'</svg>';
}
function svcSvg(i){
  const g={tune:'<path d="M12 18h36M12 30h36M12 42h36" stroke="#1c2430" stroke-width="3"/><circle cx="22" cy="18" r="5" fill="#0b5cad"/><circle cx="38" cy="30" r="5" fill="#0b5cad"/><circle cx="26" cy="42" r="5" fill="#0b5cad"/>',
   brake:'<circle cx="30" cy="30" r="18" fill="none" stroke="#1c2430" stroke-width="4"/><rect x="26" y="4" width="8" height="14" fill="#b3261e"/><rect x="26" y="42" width="8" height="14" fill="#b3261e"/>',
   chain:'<ellipse cx="30" cy="30" rx="22" ry="12" fill="none" stroke="#1c2430" stroke-width="4" stroke-dasharray="6 3"/><circle cx="14" cy="30" r="6" fill="#0b5cad"/><circle cx="46" cy="30" r="6" fill="#0b5cad"/>',
   tyre:'<circle cx="30" cy="30" r="22" fill="none" stroke="#1c2430" stroke-width="8"/><circle cx="30" cy="30" r="4" fill="#0b5cad"/>',
   wheel:'<circle cx="30" cy="30" r="22" fill="none" stroke="#1c2430" stroke-width="3"/><path d="M30 8v44M8 30h44M14 14l32 32M46 14L14 46" stroke="#6a7585" stroke-width="1.5"/>',
   cable:'<path d="M8 44C20 44 20 16 32 16s12 28 22 28" fill="none" stroke="#1c2430" stroke-width="4"/><circle cx="8" cy="44" r="4" fill="#3b3fb5"/><circle cx="54" cy="44" r="4" fill="#3b3fb5"/>',
   light:'<circle cx="26" cy="30" r="12" fill="#ffe08a" stroke="#1c2430" stroke-width="3"/><path d="M42 24h14M42 30h14M42 36h14" stroke="#b26a00" stroke-width="3"/>',
   clean:'<path d="M30 8c8 12 14 18 14 26a14 14 0 0 1-28 0c0-8 6-14 14-26z" fill="#9ec9f0" stroke="#1c2430" stroke-width="3"/>',
   fork:'<path d="M20 8v30a10 10 0 0 0 20 0V8" fill="none" stroke="#1c2430" stroke-width="5"/><circle cx="30" cy="48" r="5" fill="#3b3fb5"/>',
   full:'<path d="M14 46L38 22M38 22a9 9 0 1 1 8-8l-6 2-3 5z" fill="none" stroke="#1c2430" stroke-width="5"/><path d="M44 44l6 6" stroke="#0b5cad" stroke-width="5"/>'}[i]||'';
  return '<svg viewBox="0 0 60 60" width="44" height="44" aria-hidden="true">'+g+'</svg>';
}

/* ---------- Code 39 čárový kód (SVG) ---------- */
const C39={'0':'nnnwwnwnn','1':'wnnwnnnnw','2':'nnwwnnnnw','3':'wnwwnnnnn','4':'nnnwwnnnw','5':'wnnwwnnnn','6':'nnwwwnnnn','7':'nnnwnnwnw','8':'wnnwnnwnn','9':'nnwwnnwnn','A':'wnnnnwnnw','B':'nnwnnwnnw','C':'wnwnnwnnn','D':'nnnnwwnnw','E':'wnnnwwnnn','F':'nnwnwwnnn','G':'nnnnnwwnw','H':'wnnnnwwnn','I':'nnwnnwwnn','J':'nnnnwwwnn','K':'wnnnnnnww','L':'nnwnnnnww','M':'wnwnnnnwn','N':'nnnnwnnww','O':'wnnnwnnwn','P':'nnwnwnnwn','Q':'nnnnnnwww','R':'wnnnnnwwn','S':'nnwnnnwwn','T':'nnnnwnwwn','U':'wwnnnnnnw','V':'nwwnnnnnw','W':'wwwnnnnnn','X':'nwnnwnnnw','Y':'wwnnwnnnn','Z':'nwwnwnnnn','-':'nwnnnnwnw','.':'wwnnnnwnn',' ':'nwwnnnwnn','*':'nwnnwnwnn'};
function barcode(text){
  const s='*'+String(text).toUpperCase()+'*';let x=10,bars='';const n=2,w=5,h=60;
  for(const ch of s){const p=C39[ch];if(!p)continue;for(let i=0;i<9;i++){const wd=p[i]==='w'?w:n;if(i%2===0)bars+='<rect x="'+x+'" y="0" width="'+wd+'" height="'+h+'" fill="#000"/>';x+=wd}x+=n}
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+(x+10)+' '+(h+16)+'" width="'+Math.min(360,x+10)+'" data-barcode="'+esc(text)+'" aria-label="čárový kód '+esc(text)+'">'+bars+'<text x="'+(x/2+5)+'" y="'+(h+13)+'" font-size="12" text-anchor="middle" font-family="monospace">'+esc(text)+'</text></svg>';
}

/* ---------- Layout ---------- */
const IC={
 home:'<path d="M4 11l8-7 8 7v9H4z"/>',list:'<path d="M5 7h14M5 12h14M5 17h14"/>',wrench:'<path d="M14 6a4 4 0 0 0 5 5l-9 9-3-3 9-9a4 4 0 0 1-2-2z"/>',
 box:'<path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"/>',cash:'<rect x="3" y="7" width="18" height="10" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
 stock:'<path d="M5 20V10M12 20V4M19 20v-7"/>',queue:'<path d="M4 6h16M4 12h10M4 18h6"/>',pick:'<path d="M6 8h12l-1 11H7zM9 8a3 3 0 0 1 6 0"/>'};
const NAV={Zaměstnanec:[['#/home','Domů','home'],['#/orders','Servisní úkony','wrench'],['#/pickup','K vyzvednutí','pick'],['#/register','Pokladna','cash'],['#/stock','Sklad','stock']],
 Technik:[['#/queue','Fronta','queue'],['#/orders','Servisní úkony','wrench'],['#/stock','Sklad','stock']]};
function shell(){
  const nav=(isEmp()?NAV.Zaměstnanec:NAV.Technik);const cur=location.hash||'#/home';
  $('#nav').innerHTML=nav.map(n=>'<a href="'+n[0]+'" class="'+(cur.startsWith(n[0])||(n[0]==='#/home'&&cur==='#/new')?'on':'')+'"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+IC[n[2]]+'</svg><span>'+n[1]+'</span></a>').join('');
  $('#userSel').innerHTML=USERS.map(u=>'<option'+(u===user?' selected':'')+'>'+u+'</option>').join('');
}
function badge(s){return '<span class="badge s-'+cls(s)+'">'+esc(s)+'</span>'}
function orderRow(o){return '<tr><td><a href="#/o/'+o.id+'">'+o.id+'</a></td><td>'+esc(o.customer.name)+'<div class="mut small">'+esc(o.customer.phone)+'</div></td><td>'+esc(o.bike.name)+'<div class="mut small">'+esc(o.bike.serial)+'</div></td><td>'+esc(o.task)+'</td><td>'+(o.diag?'<span class="badge t-'+o.diag.track+'">'+o.diag.track+'</span>':'')+'</td><td>'+badge(o.status)+'</td></tr>'}
function ordersTable(list){
  if(!list.length)return '<p class="mut">Žádné zakázky.</p>';
  return '<table><thead><tr><th>ID</th><th>Zákazník / telefon</th><th>Kolo</th><th>Servisní úkon</th><th>Fronta</th><th>Stav</th></tr></thead><tbody>'+list.map(orderRow).join('')+'</tbody></table>';
}

/* ---------- Stránky ---------- */
let draft=null;
function newDraft(){return{step:'start',tab:'code',codeQ:'',custQ:'',msg:'',found:null,cust:null,noAcc:false,name:'',phone:'',email:'',bikeIdx:'',manualBike:false,bname:'',bserial:'',btype:'',items:{},defect:'',err:[],ctab:'svc',modal:null,msel:{},agree:true}}
function curBike(d){if(d.cust&&!d.manualBike){return d.cust.bikes[d.bikeIdx]||null}return d.bname||d.bserial||d.btype?{name:d.bname,serial:d.bserial,type:d.btype}:null}
function curType(d){const b=curBike(d);return b?b.type:''}
function draftParts(){return Object.entries(tmpParts.n||{}).filter(e=>e[1]>0)}
function draftTotal(d){const t=curType(d);return S.services.reduce((a,sv)=>a+(d.items[sv.id]||0)*priceOf(sv,t),0)+draftParts().reduce((a,[id,q])=>a+q*part(id).price,0)}
function draftMinutes(d){return S.services.reduce((a,sv)=>a+(d.items[sv.id]||0)*sv.min,0)}
const mins=m=>m>=60?Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':''):m+' min';
function readDraft(){
  const g=id=>{const e=document.getElementById(id);return e?e.value:null};
  const d=draft;if(!d)return;
  ['codeQ','custQ','name','phone','email','bname','bserial','defect'].forEach(k=>{const v=g(k);if(v!==null)d[k]=v});
  const ag=document.getElementById('agree');if(ag)d.agree=ag.checked;
}
function bikeTiles(act,sel){return '<div class="tiles">'+S.bikeTypes.map(b=>'<div class="tile'+(sel===b.id?' sel':'')+'" data-act="'+act+'" data-id="'+b.id+'" tabindex="0">'+bikeSvg(b.id)+'<b>'+b.name+'</b></div>').join('')+'</div>'}
function custBar(d){
  if(!d.cust&&!d.noAcc)return '';
  return '<div class="card row between"><div><b>'+esc(d.cust?d.cust.name:(d.name||'Zákazník bez účtu'))+'</b>'+(d.cust?' · věrnostní karta / účet '+esc(d.cust.id):' · bez účtu')+'</div><button class="pill" data-act="restart">Změnit zákazníka</button></div>';
}
function pageNew(){
  if(!isEmp())return '<div class="card notice">Zakázku zakládá zaměstnanec. Přepněte roli vpravo nahoře.</div>';
  if(!draft){draft=newDraft();tmpParts.n={};tmpCat.n=''}const d=draft;
  if(d.step==='start')return stepStart(d);
  if(d.step==='bike')return stepBike(d);
  if(d.step==='catalog')return stepCatalog(d);
  return stepSummary(d);
}
function stepStart(d){
  const tabs=[['code','Kód produktu'],['cust','Zákazník'],['cat','Katalog']];
  let h='<div class="hero"><h1>Vytvořit servisní úkon</h1><p>prodloužit životnost oblíbených sportovních produktů našich zákazníků</p></div><div class="panel wide"><div class="tabs">'+tabs.map(t=>'<a href="#" data-act="tab" data-id="'+t[0]+'" class="'+(d.tab===t[0]?'on':'')+'">'+t[1]+'</a>').join('')+'</div><div class="pbody">';
  if(d.tab==='code'){
    h+='<b>Naskenujte nebo zadejte sériové číslo kola, abyste ušetřili čas</b><p class="mut small">Např. RR100-5521 nebo TR120-9034 (kola z účtu zákazníka)</p><div class="search"><input id="codeQ" placeholder="sériové číslo" value="'+esc(d.codeQ)+'"><button data-act="findcode">Hledat</button></div>';
  }else if(d.tab==='cust'){
    h+='<b>Vyhledat zákazníka</b><label>Telefonní číslo / věrnostní karta / e-mail</label><div class="search"><input id="custQ" placeholder="Např. 777123456, DEC-1001, jméno@doména.cz" value="'+esc(d.custQ)+'"><button data-act="findcust">Hledat</button></div>';
    if(d.found&&d.found.length)h+='<div class="tiles" style="margin-top:10px">'+d.found.map(c=>'<div class="tile" data-act="pick" data-id="'+c.id+'" tabindex="0"><b>'+esc(c.name)+'</b><span class="mut small">'+esc(c.phone)+'</span><span class="mut small">'+esc(c.id)+'</span></div>').join('')+'</div>';
    if(d.found&&!d.found.length)h+='<div class="notice">Nepodařilo se vám najít zákazníka? <button class="pill" data-act="manualcust">Zadat zákazníka ručně (bez účtu)</button></div>';
  }else{
    h+='<b>Vyberte kategorii kola</b><p class="mut small">Zákazník musí být vybrán nejdřív (záložka Zákazník).</p>'+bikeTiles('tilecat',d.btype);
  }
  if(d.msg)h+='<div class="notice err">'+esc(d.msg)+'</div>';
  h+='</div></div><h2 class="sec">Časté služby</h2><div class="chips">'+S.services.map(sv=>'<button class="chip" data-act="chip" data-id="'+sv.id+'">'+esc(sv.name)+(d.items[sv.id]?' ×'+d.items[sv.id]:'')+'</button>').join('')+'</div>';
  return h;
}
function stepBike(d){
  let h=custBar(d);
  if(d.noAcc&&!d.cust)h+='<div class="card"><h2>Kontakt na zákazníka (bez účtu)</h2><div class="grid"><div><label>Jméno a příjmení</label><input id="name" value="'+esc(d.name)+'"></div><div><label>Telefon *</label><input id="phone" value="'+esc(d.phone)+'"></div></div></div>';
  h+='<div class="card"><h2>Kolo</h2>';
  if(d.cust&&!d.manualBike){
    h+='<p class="mut small">Kola z účtu zákazníka (nabídka podle dřívějších nákupů)</p><div class="tiles">'+d.cust.bikes.map((b,i)=>'<div class="tile" data-act="bikepick" data-i="'+i+'" tabindex="0">'+bikeSvg(b.type)+'<b>'+esc(b.name)+'</b><span class="mut small">'+esc(b.serial)+' · '+esc(btype(b.type).name)+'</span></div>').join('')+'</div><p><button class="pill" data-act="manualbike">Kolo není v účtu</button></p>';
  }else{
    h+='<div class="grid"><div><label>Název kola *</label><input id="bname" value="'+esc(d.bname)+'"></div><div><label>Sériové číslo / identifikace *</label><input id="bserial" value="'+esc(d.bserial)+'"></div></div><label>Kategorie kola *</label>'+bikeTiles('btypepick',d.btype);
    h+='<label>Modely z nabídky'+(d.btype?' – '+esc(btype(d.btype).name):'')+'</label><div class="chips">'+S.models.filter(m=>!d.btype||m[1]===d.btype).map(m=>'<button class="chip" data-act="model" data-n="'+esc(m[0])+'" data-t="'+m[1]+'">'+esc(m[0])+'</button>').join('')+'</div>';
    if(d.cust)h+='<p><button class="pill" data-act="accbike">Vybrat z účtu</button></p>';
    h+='<p><button data-act="bikecontinue">Pokračovat</button></p>';
  }
  if(d.err.length)h+='<div class="notice err" id="errs">'+d.err.map(esc).join('<br>')+'</div>';
  return h+'</div>';
}
function bar(d,btn){
  const n=Object.values(d.items).reduce((a,b)=>a+b,0);
  return '<div class="bar"><div><span class="mut small">Zákazník</span><b>'+esc(d.cust?d.cust.name:(d.name||'bez účtu'))+'</b></div><div><span class="mut small">Celkem</span><b>'+kc(draftTotal(d))+'</b></div><div><span class="mut small">Předpokládaný čas</span><b>'+mins(draftMinutes(d))+'</b></div><div><span class="mut small">Služby</span><b>'+n+'</b></div><div><span class="mut small">Náhradní díly</span><b>'+draftParts().reduce((a,e)=>a+e[1],0)+'</b></div>'+btn+'</div>';
}
function stepCatalog(d){
  const b=curBike(d),t=curType(d);
  let h='<p class="crumb">Proces › Cyklistika › '+esc(btype(t).name)+' › Služby</p><div class="card prod">'+bikeSvg(t)+'<div><span class="mut small">Název produktu</span><b>'+esc(b.name)+'</b><br><span class="mut small">Sériové číslo: '+esc(b.serial)+'</span></div><button class="pill" data-act="backbike">Změnit kolo</button></div>';
  h+='<div class="tabs"><a href="#" data-act="ctab" data-id="parts" class="'+(d.ctab==='parts'?'on':'')+'">Náhradní díly</a><a href="#" data-act="ctab" data-id="svc" class="'+(d.ctab!=='parts'?'on':'')+'">Služby</a></div>';
  if(d.ctab==='parts')return h+'<h2 class="sec">NÁHRADNÍ DÍLY</h2><p class="mut small">Po výběru dílu se nabídnou servisní úkony, které k němu patří.</p>'+partsEditor('n')+modalHtml(d)+bar(d,'<button class="big" data-act="tosummary">Vytvořit zakázku</button>');
  h+='<h2 class="sec">SLUŽBY – ceník pro '+esc(btype(t).name)+'</h2><div class="cards">';
  h+=S.services.map(sv=>{const q=d.items[sv.id]||0;return '<div class="pcard'+(q?' on':'')+'" data-svc="'+sv.id+'"><div class="ph"><span class="badge">'+mins(sv.min)+'</span></div><div class="pb">'+svcSvg(sv.icon)+'<div><b>'+esc(sv.name)+'</b><br><b>'+kc(priceOf(sv,t))+'</b></div></div><div class="pf"><div class="qty"><button data-act="svcminus" data-id="'+sv.id+'" aria-label="odebrat '+esc(sv.name)+'"'+(q?'':' disabled')+'>−</button><span>'+q+'</span><button data-act="svcplus" data-id="'+sv.id+'" aria-label="přidat '+esc(sv.name)+'">+</button></div></div></div>'}).join('')+'</div>';
  return h+modalHtml(d)+bar(d,'<button class="big" data-act="tosummary">Vytvořit zakázku</button>');
}
function modalHtml(d){
  if(!d.modal)return '';const p=part(d.modal),t=curType(d);
  return '<div class="overlay"><div class="modal" role="dialog" aria-label="Servisní úkony k dílu"><h2>Servisní úkony k dílu</h2><div class="line">'+partSvg(p.cat)+'<div><b>'+esc(p.name)+'</b><br><span class="mut small">'+p.code+' · '+kc(p.price)+'</span></div></div><p class="small mut">Vyberte úkony, které se k tomuto dílu mají přidat do zakázky:</p>'+PART_SVC[p.id].map(id=>{const sv=svc(id);return '<label class="opt"><input type="checkbox" data-act="mtoggle" data-id="'+id+'"'+(d.msel[id]?' checked':'')+'><span class="grow"><b>'+esc(sv.name)+'</b><br><span class="mut small">'+mins(sv.min)+'</span></span><b>'+kc(priceOf(sv,t))+'</b></label>'}).join('')+'<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="pill" data-act="modalskip">Jen díl, bez úkonů</button><button data-act="modalok">Přidat vybrané úkony</button></div></div></div>';
}
function stepSummary(d){
  const b=curBike(d),t=curType(d);const items=S.services.filter(sv=>d.items[sv.id]>0);
  const due=new Date(Date.now()+2*864e5).toLocaleDateString('cs-CZ');
  let h='<div class="two"><div class="card"><h2>Servisní úkony</h2>'+items.map(sv=>'<div class="line">'+svcSvg(sv.icon)+'<div class="grow"><b>'+esc(sv.name)+'</b><br><b>'+kc(priceOf(sv,t))+'</b></div><div class="qty"><button class="sec" data-act="svcminus" data-id="'+sv.id+'" aria-label="odebrat '+esc(sv.name)+'">'+(d.items[sv.id]===1?'🗑':'−')+'</button><span>'+d.items[sv.id]+'</span><button data-act="svcplus" data-id="'+sv.id+'" aria-label="přidat '+esc(sv.name)+'">+</button></div></div>').join('')+draftParts().map(([id,q])=>{const p=part(id);return '<div class="line">'+partSvg(p.cat)+'<div class="grow"><b>'+esc(p.name)+'</b><br><span class="mut small">'+p.kind+' · '+p.code+'</span><br><b>'+kc(p.price)+'</b></div><div class="qty"><button class="sec" data-act="partminus" data-prefix="n" data-id="'+id+'">−</button><span>'+q+'</span><button data-act="partplus" data-prefix="n" data-id="'+id+'">+</button></div></div>'}).join('')+(items.length?'':'<p class="mut">Žádné úkony – vraťte se do katalogu.</p>')+'<p><button class="pill" data-act="backcat">← Katalog služeb</button></p></div>';
  h+='<div class="card"><h2>Informace týkající se úkonu</h2><div class="line">'+bikeSvg(t)+'<div><b>'+esc(b.name)+'</b><br><span class="mut small">Sériové číslo: '+esc(b.serial)+'<br>Kategorie: '+esc(btype(t).name)+'</span></div></div>';
  h+='<label>Zákazník</label><div class="small"><b>'+esc(d.cust?d.cust.name:(d.name||'bez účtu'))+'</b>'+(d.cust?' · '+esc(d.cust.id):'')+'</div><label>Telefon zákazníka *</label><input id="phone" value="'+esc(d.phone)+'"><label>Cena pro zákazníka (úkony + díly)</label><div><b>'+kc(draftTotal(d))+'</b></div><div class="inl" style="margin-top:6px"><input type="checkbox" id="agree"'+(d.agree?' checked':'')+'><label for="agree" style="color:inherit">Zákazník souhlasí s cenou (potvrzeno při příjmu)</label></div><label>Typ úkonu</label><div class="small">Standard (třídění se určí při posouzení)</div><label>Popis závady *</label><textarea id="defect" rows="3" placeholder="Soukromý komentář / popis závady">'+esc(d.defect)+'</textarea>';
  h+='<div class="small mut" style="margin-top:8px">Datum závazku: '+due+' · Stav: <b>VYTVÁŘENÍ</b></div>';
  if(d.err.length)h+='<div class="notice err" id="errs">'+d.err.map(esc).join('<br>')+'</div>';
  return h+'</div></div>'+bar(d,'<button class="big" data-act="saveorder">Uložit zakázku</button>');
}
function pageOrders(){
  const f=window._f||'',q=(window._q||'').toLowerCase();
  const cnt=s=>S.orders.filter(o=>o.status===s).length;
  const col=(title,sub,sts)=>'<div class="col"><div class="colh">'+title+(sub?'<br><small>'+sub+'</small>':'')+'</div>'+sts.map(s=>'<a href="#" data-act="flt" data-s="'+s+'" class="'+(f===s?'on':'')+'">'+s+' <span class="n">'+cnt(s)+'</span></a>').join('')+'</div>';
  let list=S.orders.slice().reverse().filter(o=>(!f||o.status===f)&&(!q||(o.id+o.customer.name+o.customer.phone+o.bike.name+o.bike.serial).toLowerCase().includes(q)));
  return '<h1>Hledat servisní úkon(y)</h1><div class="cols">'+col('PROBÍHAJÍCÍ SERVISNÍ ÚKONY','nové a posuzované',[ST.NEW,ST.WAIT,ST.READY])+col('PROBÍHAJÍCÍ SERVISNÍ ÚKONY','v dílně',[ST.REP,ST.PARTS,ST.WAITX,ST.PICK])+col('DOKONČENÉ SERVISNÍ ÚKONY','',[ST.PAID,ST.REJ])+'</div><div class="card"><div class="row between"><b>'+(f?esc(f):'Všechny zakázky')+(q?' · hledání „'+esc(window._q)+'“':'')+'</b>'+((f||q)?'<button class="pill" data-act="fltclear">Zrušit filtr</button>':'')+'</div>'+ordersTable(list)+'</div>';
}
function callsHtml(o,kind){
  const c=o.calls.filter(x=>!kind||x.kind===kind);
  if(!c.length)return '<p class="mut small">Zatím žádný záznam o kontaktu.</p>';
  return '<table><thead><tr><th>Datum</th><th>Čas</th><th>Účel</th><th>Výsledek</th><th>Kdo</th></tr></thead><tbody>'+c.map(x=>'<tr><td>'+x.date+'</td><td>'+x.time+'</td><td>'+esc(x.kind)+'</td><td>'+esc(x.result)+'</td><td>'+esc(x.by)+'</td></tr>').join('')+'</tbody></table>';
}
function callForm(o,kind,extraBtns){
  return '<div class="notice"><b>Zavolejte zákazníkovi: '+esc(o.customer.name)+', tel. '+esc(o.customer.phone)+'</b></div><label>Výsledek hovoru – '+esc(kind)+'</label><div class="row">'+extraBtns+'</div>';
}
function pageDetail(id){
  const o=ord(id);if(!o)return '<div class="card">Zakázka nenalezena.</div>';
  let h='<p><a href="#/orders">← Zakázky</a></p><h1>Zakázka '+o.id+' '+badge(o.status)+'</h1>';
  h+='<div class="grid"><div class="card"><h2>Zákazník a kolo</h2><p>'+esc(o.customer.name)+(o.customer.account?' · účet '+esc(o.customer.account):' · bez účtu')+'<br>Tel.: <b>'+esc(o.customer.phone)+'</b><br>Kolo: '+esc(o.bike.name)+' ('+esc(o.bike.serial)+')</p></div><div class="card"><h2>Úkon</h2><p>'+esc(o.task)+'<br><span class="mut">'+esc(o.defect)+'</span><br>Přijato: '+o.created+(o.agreedPrice!=null?'<br>Cena potvrzená při příjmu: <b>'+kc(o.agreedPrice)+'</b>':'<br>Cena při příjmu nepotvrzena')+(o.technician?'<br>Technik: '+esc(o.technician):'')+(o.diag?'<br>Fronta: <span class="badge t-'+o.diag.track+'">'+o.diag.track+'</span>':'')+'</p></div></div>';
  h+=panel(o);
  if(o.diag){const q=quoteOf(o);h+='<div class="card"><h2>Posouzení a nabídka</h2><p>Příčina: '+esc(o.diag.cause)+' · Záruka: <b>'+(o.diag.warranty?'ano':'ne')+'</b></p><table><tbody>'+q.items.map(i=>'<tr><td>'+esc(i.text)+'</td><td>'+kc(i.amount)+'</td></tr>').join('')+'<tr><td><b>Celkem'+(o.diag.warranty?' (záruka – zákazník neplatí)':'')+'</b></td><td><b>'+kc(q.total)+'</b></td></tr></tbody></table>'+partsStatus(o.diag.parts)+'</div>';}
  if(o.extra)h+='<div class="card"><h2>Dodatečná závada</h2><p>'+esc(o.extra.desc)+' · cena '+kc(o.extra.price)+' · '+(o.extra.approved===true?'<span class="ok">schváleno</span>':o.extra.approved===false?'<span class="bad-t">neschváleno</span>':'čeká na schválení')+'</p>'+partsStatus(o.extra.parts)+'</div>';
  if(o.calls.length)h+='<div class="card"><h2>Kontakt se zákazníkem (telefon)</h2>'+callsHtml(o)+'</div>';
  if(o.invoiceId)h+='<div class="card"><h2>Faktura</h2><a class="btn sec" href="#/invoice/'+o.invoiceId+'">Zobrazit / vytisknout '+o.invoiceId+'</a></div>';
  h+='<div class="card"><h2>Historie zakázky</h2><table><tbody>'+o.history.slice().reverse().map(e=>'<tr><td class="mut small" style="white-space:nowrap">'+e.t+'</td><td class="small">'+esc(e.by)+'</td><td class="small">'+esc(e.text)+'</td></tr>').join('')+'</tbody></table></div>';
  return h;
}
function partsStatus(items){
  if(!items.length)return '<p class="mut small">Bez dílů.</p>';
  return '<table><thead><tr><th>Díl</th><th>Požadováno</th><th>Rezervováno</th><th>Chybí</th><th>Objednáno</th></tr></thead><tbody>'+items.map(it=>{const m=stillMissing(it);return '<tr><td>'+esc(part(it.partId).name)+'</td><td>'+it.qty+'</td><td>'+it.reserved+'</td><td class="'+(m?'warn':'')+'">'+m+'</td><td>'+(it.ordered||0)+'</td></tr>'}).join('')+'</tbody></table>';
}
const tmpParts={},tmpCat={};
function partsEditor(prefix){
  const q=tmpParts[prefix]||{};const cat=tmpCat[prefix]||'';
  const cats=[...new Set(S.parts.map(p=>p.cat))];
  const list=S.parts.filter(p=>!cat||p.cat===cat);
  return '<div class="partsbox"><div class="pside"><b class="small">NÁHRADNÍ DÍLY</b><a href="#" data-act="pcat" data-prefix="'+prefix+'" data-c="" class="'+(!cat?'on':'')+'">Všechny</a>'+cats.map(c=>'<a href="#" data-act="pcat" data-prefix="'+prefix+'" data-c="'+esc(c)+'" class="'+(cat===c?'on':'')+'">'+esc(c)+'</a>').join('')+'</div><div class="cards">'+list.map(p=>{const n=q[p.id]||0,av=avail(p);return '<div class="pcard'+(n?' on':'')+'" data-part="'+p.id+'"><div class="ph '+(p.kind==='Originální díl'?'orig':'comp')+'">'+p.kind+'</div><div class="pb">'+partSvg(p.cat)+'<div class="small"><b>'+esc(p.name)+'</b><br><span class="mut">'+p.code+'</span><br><b>'+kc(p.price)+'</b></div></div><div class="pf"><div class="qty"><button data-act="partminus" data-prefix="'+prefix+'" data-id="'+p.id+'" aria-label="odebrat '+esc(p.name)+'"'+(n?'':' disabled')+'>−</button><span>'+n+'</span><button data-act="partplus" data-prefix="'+prefix+'" data-id="'+p.id+'" aria-label="přidat '+esc(p.name)+'">+</button></div><span class="stk">Skladem '+av+' <i class="dot '+(av>0?'g':'r')+'"></i></span></div></div>'}).join('')+'</div></div>';
}
function partsFrom(prefix){return Object.entries(tmpParts[prefix]||{}).filter(e=>e[1]>0).map(([partId,qty])=>({partId,qty,reserved:0,ordered:0}))}
function panel(o){
  let h='<div class="card"><h2>Akce</h2>';
  const S1=o.status;
  if(S1===ST.NEW){
    if(!isEmp())return h+'<p class="mut">Posouzení závady provádí zaměstnanec.</p></div>';
    if(tmpParts.dFor!==o.id){tmpParts.d={};(o.reqParts||[]).forEach(r=>{tmpParts.d[r.partId]=r.qty});tmpParts.dFor=o.id}
    h+='<p><b>Posouzení závady a nabídka (UC02)</b></p><p class="small mut">Ceny úkonů jsou dané ceníkem pro typ kola ('+esc(btype(o.bike.type).name)+'): '+esc(o.task)+'.</p><label>Příčina závady *</label><input id="dcause">';
    h+='<div class="inl" style="margin-top:8px"><input type="checkbox" id="dwar"><label for="dwar" style="color:inherit">Záruční oprava</label><input type="checkbox" id="dexp" style="margin-left:18px"><label for="dexp" style="color:inherit">Expresní</label></div>'+partsEditor('d');
    h+='<p><button data-act="diag" data-id="'+o.id+'">Zkontrolovat sklad a sestavit nabídku</button></p>';
  }else if(S1===ST.WAIT){
    if(!isEmp())return h+'<p class="mut">Zákazníka kontaktuje zaměstnanec.</p></div>';
    h+='<p>'+(o.agreedPrice!=null?'Cena po posouzení ('+kc(quoteOf(o).total)+') je vyšší než cena potvrzená při příjmu ('+kc(o.agreedPrice)+').':'Cena nebyla při příjmu potvrzena.')+' Zavolejte zákazníkovi a zapište výsledek hovoru.</p>'+callForm(o,'nabídka opravy','<button data-act="call" data-id="'+o.id+'" data-kind="nabídka opravy" data-res="dovoláno">Dovoláno</button><button class="sec" data-act="call" data-id="'+o.id+'" data-kind="nabídka opravy" data-res="nedovoláno">Nedovoláno (zkusit znovu)</button>');
    const reached=o.calls.some(c=>c.kind==='nabídka opravy'&&c.result==='dovoláno');
    h+='<div class="row" style="margin-top:10px"><button data-act="approve" data-id="'+o.id+'"'+(reached?'':' disabled')+'>Zákazník souhlasí s nabídkou</button><button class="bad" data-act="decline" data-id="'+o.id+'"'+(reached?'':' disabled')+'>Zákazník nesouhlasí</button></div>'+(reached?'':'<p class="mut small">Rozhodnutí zákazníka lze zapsat až po úspěšném hovoru.</p>');
  }else if(S1===ST.READY){
    if(!isTech())return h+'<p class="mut">Zakázka čeká ve frontě na převzetí technikem.</p></div>';
    h+='<p>Zakázka čeká ve frontě. <button data-act="take" data-id="'+o.id+'" data-ver="'+o.status+'">Převzít do opravy</button></p>';
  }else if([ST.REP,ST.PARTS,ST.WAITX].includes(S1)){
    if(!isTech()||o.technician!==user)return h+'<p class="mut">Zakázku opravuje: '+esc(o.technician||'—')+'. Akce provádí přiřazený technik.</p></div>';
    h+='<p><b>Provedené úkony</b></p><table><tbody>'+o.tasks.map((t,i)=>'<tr><td><input type="checkbox" data-act="done" data-id="'+o.id+'" data-i="'+i+'"'+(t.done?' checked':'')+(S1===ST.PARTS?' disabled':'')+'></td><td>'+esc(t.text)+'</td></tr>').join('')+'</tbody></table>';
    if(S1===ST.PARTS)h+='<div class="notice">Chybějící díly jsou objednané u dodavatele (viz Sklad & dodavatel). Po doručení se zakázka vrátí do stavu „V opravě“.</div>';
    if(S1===ST.REP&&!o.extra)h+='<details style="margin-top:10px"><summary>Zjištěna další závada</summary><div class="grid"><div><label>Popis závady *</label><input id="xdesc"></div><div><label>Cena opravy (Kč) *</label><input id="xprice" type="number" min="0" value="300"></div></div>'+partsEditor('x')+'<p><button data-act="extra" data-id="'+o.id+'">Odeslat ke schválení zákazníkem</button></p></details>';
    if(S1===ST.WAITX){h+='<div class="notice">Dodatečná oprava čeká na schválení. Zavolejte zákazníkovi: <b>'+esc(o.customer.name)+', tel. '+esc(o.customer.phone)+'</b></div><div class="row"><button data-act="call" data-id="'+o.id+'" data-kind="dodatečná oprava" data-res="dovoláno – schválil">Dovoláno – schválil</button><button class="bad" data-act="call" data-id="'+o.id+'" data-kind="dodatečná oprava" data-res="dovoláno – neschválil">Dovoláno – neschválil</button><button class="sec" data-act="call" data-id="'+o.id+'" data-kind="dodatečná oprava" data-res="nedovoláno">Nedovoláno</button></div>'}
    h+='<p style="margin-top:12px"><button data-act="close" data-id="'+o.id+'">Uzavřít opravu</button></p>';
  }else if(S1===ST.PICK){
    h+='<p>Kolo je připravené k vyzvednutí.</p>';
    if(isEmp())h+=callForm(o,'vyzvednutí kola','<button data-act="call" data-id="'+o.id+'" data-kind="vyzvednutí kola" data-res="dovoláno">Dovoláno</button><button class="sec" data-act="call" data-id="'+o.id+'" data-kind="vyzvednutí kola" data-res="nedovoláno">Nedovoláno</button>');
    if(!o.invoiceId)h+='<div class="notice err">Faktura zatím nebyla vytvořena. <button data-act="mkinv" data-id="'+o.id+'">Vytvořit fakturu znovu</button></div>';
    else h+='<p><a class="btn" href="#/invoice/'+o.invoiceId+'">Tisk faktury '+o.invoiceId+'</a> <a class="btn sec" href="#/register">Pokladna</a></p>';
  }else if(S1===ST.PAID){
    h+='<p class="ok">Zakázka je zaplacena.</p>'+(o.paymentRef?'<a class="btn sec" href="#/receipt/'+o.id+'">Zobrazit účtenku</a>':'');
  }else h+='<p class="mut">Zakázka byla uzavřena bez opravy (zákazník nesouhlasil).</p>';
  return h+'</div>';
}
function pageQueue(){
  if(!isTech())return '<div class="card notice">Prioritní frontu vidí technik. Přepněte roli.</div>';
  const rank={'Záruční':0,'Expresní':1,'Standardní':2};
  const l=S.orders.filter(o=>o.status===ST.READY).sort((a,b)=>rank[a.diag.track]-rank[b.diag.track]||a.id.localeCompare(b.id));
  return '<h1>Prioritní fronta</h1><p class="mut">Pořadí: záruční → expresní → standardní.</p><div class="card">'+(l.length?'<table><thead><tr><th>ID</th><th>Fronta</th><th>Kolo</th><th>Úkon</th><th></th></tr></thead><tbody>'+l.map(o=>'<tr><td><a href="#/o/'+o.id+'">'+o.id+'</a></td><td><span class="badge t-'+o.diag.track+'">'+o.diag.track+'</span></td><td>'+esc(o.bike.name)+'</td><td>'+esc(o.task)+'</td><td><button data-act="take" data-id="'+o.id+'" data-ver="'+o.status+'">Převzít</button></td></tr>').join('')+'</tbody></table>':'<p class="mut">Fronta je prázdná.</p>')+'</div><h2>Moje rozpracované zakázky</h2><div class="card">'+ordersTable(S.orders.filter(o=>o.technician===user&&[ST.REP,ST.PARTS,ST.WAITX].includes(o.status)))+'</div>';
}
function pagePickup(){
  if(!isEmp())return '<div class="card notice">Přehled k vyzvednutí je pro zaměstnance.</div>';
  const l=S.orders.filter(o=>o.status===ST.PICK);
  return '<h1>Připraveno k vyzvednutí</h1><div class="card">'+(l.length?'<table><thead><tr><th>ID</th><th>Zákazník</th><th>Telefon</th><th>Kolo</th><th>Faktura</th><th></th></tr></thead><tbody>'+l.map(o=>'<tr><td><a href="#/o/'+o.id+'">'+o.id+'</a></td><td>'+esc(o.customer.name)+'</td><td><b>'+esc(o.customer.phone)+'</b></td><td>'+esc(o.bike.name)+'</td><td>'+(o.invoiceId||'<span class="bad-t">chybí</span>')+'</td><td><a class="btn sec" href="#/o/'+o.id+'">Zavolat / otevřít</a></td></tr>').join('')+'</tbody></table>':'<p class="mut">Žádná kola k vyzvednutí.</p>')+'</div>';
}
function pageInvoice(id){
  const inv=S.invoices.find(i=>i.id===id);if(!inv)return '<div class="card">Faktura nenalezena.</div>';
  const o=ord(inv.orderId);
  return '<p class="noprint"><a href="#/o/'+o.id+'">← Zakázka</a></p><div class="invoice"><h2>Faktura '+inv.id+'</h2><p>Zakázka '+o.id+' · '+esc(o.customer.name)+'<br>'+esc(o.bike.name)+' ('+esc(o.bike.serial)+')<br>Vystaveno: '+inv.created+'</p><table><tbody>'+inv.items.map(i=>'<tr><td>'+esc(i.text)+'</td><td>'+kc(i.amount)+'</td></tr>').join('')+'<tr><td><b>K úhradě</b></td><td><b>'+kc(inv.total)+'</b></td></tr></tbody></table>'+barcode(inv.id)+'<p class="small mut">Stav: '+(inv.paid?'zaplaceno':'nezaplaceno')+' · tisk č. '+(inv.prints||0)+'</p></div><p class="noprint"><button data-act="print" data-id="'+inv.id+'">Vytisknout (znovu)</button></p>';
}
let regState={inv:null,msg:'',err:false,method:'hotovost'};
function pageRegister(){
  if(!isEmp())return '<div class="card notice">Pokladnu obsluhuje zaměstnanec.</div>';
  const inv=regState.inv?S.invoices.find(i=>i.id===regState.inv):null;
  let h='<h1>Pokladna (simulace IF03)</h1><div class="card"><label>Načtení faktury čtečkou čárového kódu – zadejte / vložte ID z kódu</label><div class="row"><input id="scan" placeholder="FA20260001" style="max-width:260px"><button data-act="scan">Načíst</button></div>';
  if(regState.msg)h+='<div class="notice'+(regState.err?' err':'')+'" id="regmsg">'+esc(regState.msg)+'</div>';
  if(inv){
    const o=ord(inv.orderId);
    h+='<h2>Faktura '+inv.id+' – '+esc(o.customer.name)+'</h2><table><tbody>'+inv.items.map(i=>'<tr><td>'+esc(i.text)+'</td><td>'+kc(i.amount)+'</td></tr>').join('')+'<tr><td><b>K úhradě</b></td><td><b>'+kc(inv.total)+'</b></td></tr></tbody></table>';
    if(inv.paid)h+='<p class="ok">Faktura je již zaplacena.</p><a class="btn sec" href="#/receipt/'+o.id+'">Účtenka</a>';
    else h+='<div class="row" style="margin-top:10px"><label style="margin:0">Způsob platby</label><select id="method" style="max-width:180px"><option'+(regState.method==='hotovost'?' selected':'')+'>hotovost</option><option'+(regState.method==='karta'?' selected':'')+'>karta</option></select><button data-act="pay">Zaplatit</button></div>';
  }
  return h+'</div>';
}
function pageReceipt(id){
  const o=ord(id);if(!o||!o.paymentRef)return '<div class="card">Účtenka není k dispozici.</div>';
  const inv=S.invoices.find(i=>i.id===o.invoiceId);
  return '<p class="noprint"><a href="#/o/'+o.id+'">← Zakázka</a></p><div class="invoice"><h2>Účtenka</h2><p>Faktura '+inv.id+' · zakázka '+o.id+'<br>Zaplaceno: '+kc(inv.total)+' ('+esc(o.paymentRef.method)+')<br>Čas platby: '+o.paymentRef.at+'</p><p class="ok">Děkujeme.</p></div>';
}
function pageStock(){
  let h='<h1>Sklad a dodavatel</h1><div class="card"><h2>Sklad dílů (simulace skladového systému)</h2><table><thead><tr><th>Díl</th><th>Skladem</th><th>Rezervováno</th><th>Volné</th><th>Cena</th></tr></thead><tbody>'+S.parts.map(p=>'<tr><td>'+esc(p.name)+'</td><td>'+p.stock+'</td><td>'+p.reserved+'</td><td>'+avail(p)+'</td><td>'+kc(p.price)+'</td></tr>').join('')+'</tbody></table></div>';
  h+='<div class="card"><h2>Objednávky u dodavatele (simulace IF02)</h2>'+(S.supplier.length?'<table><thead><tr><th>ID</th><th>Zakázka</th><th>Díl</th><th>Počet</th><th>Stav / dodání</th><th></th></tr></thead><tbody>'+S.supplier.map(s=>'<tr><td>'+s.id+'</td><td><a href="#/o/'+s.orderId+'">'+s.orderId+'</a></td><td>'+esc(part(s.partId).name)+'</td><td>'+s.qty+'</td><td>'+(s.delivered?'doručeno '+s.delivered:'objednáno, dodání '+s.eta)+'</td><td>'+(s.delivered?'':'<button data-act="deliver" data-id="'+s.id+'">Simulovat doručení</button>')+'</td></tr>').join('')+'</tbody></table>':'<p class="mut">Žádné objednávky.</p>')+'</div>';
  if(isEmp()||true)h+='<div class="card"><h2>Simulace chyb (pro testování výjimek)</h2>'+[['invoiceError','Selže vytvoření faktury'],['registerDown','Pokladna nedostupná'],['cardDeclined','Platební karta zamítnuta'],['noConfirm','Platba nebude potvrzena']].map(x=>'<div class="inl"><input type="checkbox" id="sim_'+x[0]+'" data-act="sim" data-k="'+x[0]+'"'+(S.sim[x[0]]?' checked':'')+'><label for="sim_'+x[0]+'" style="color:inherit">'+x[1]+'</label></div>').join('')+'<p><button class="bad" data-act="reset">Smazat všechna data a vrátit ukázková</button></p></div>';
  return h;
}

/* ---------- Akce ---------- */
function validateDraft(){
  const d=draft,e=[];const phone=(d.phone||'').replace(/\D/g,'');
  if(!d.cust&&!d.noAcc)e.push('Vyberte zákazníka.');
  if(phone.length<9)e.push('Telefon zákazníka je povinný (min. 9 číslic).');
  if(!curBike(d)||!curBike(d).serial)e.push('Identifikace kola je povinná.');
  if(!Object.values(d.items).some(q=>q>0))e.push('Vyberte alespoň jeden servisní úkon.');
  if(!d.defect.trim())e.push('Popis závady je povinný.');
  return e;
}
const A={
 tab(t){readDraft();draft.tab=t.dataset.id;draft.msg='';draft.found=null;rerender()},
 findcode(t){readDraft();const d=draft,v=d.codeQ.trim().toLowerCase();let hit=null;
  S.customers.forEach(c=>c.bikes.forEach((b,i)=>{if(v&&b.serial.toLowerCase()===v)hit={c,i}}));
  if(!hit){d.msg='Kolo s tímto sériovým číslem nebylo nalezeno. Najděte zákazníka v záložce Zákazník a zadejte kolo ručně.';return rerender()}
  d.cust=hit.c;d.phone=hit.c.phone;d.bikeIdx=String(hit.i);d.manualBike=false;d.noAcc=false;d.msg='';d.step='catalog';rerender()},
 findcust(t){readDraft();const d=draft,v=d.custQ.trim().toLowerCase(),dg=v.replace(/\D/g,'');d.msg='';
  d.found=v?S.customers.filter(c=>c.id.toLowerCase()===v||c.email.toLowerCase()===v||c.name.toLowerCase().includes(v)||(dg.length>=6&&c.phone.replace(/\D/g,'').includes(dg))):[];rerender()},
 pick(t){readDraft();const d=draft,c=S.customers.find(x=>x.id===t.dataset.id);d.cust=c;d.phone=c.phone;d.noAcc=false;d.manualBike=false;d.bikeIdx='';d.step='bike';d.msg='';rerender()},
 manualcust(){readDraft();const d=draft;d.noAcc=true;d.cust=null;d.manualBike=true;d.step='bike';rerender()},
 restart(){readDraft();const d=draft;d.cust=null;d.noAcc=false;d.step='start';d.tab='cust';d.found=null;d.bikeIdx='';d.err=[];rerender()},
 tilecat(t){readDraft();const d=draft;if(!d.cust&&!d.noAcc){d.msg='Nejdřív vyberte zákazníka (záložka Zákazník).';return rerender()}d.btype=t.dataset.id;d.manualBike=true;d.step='bike';rerender()},
 chip(t){readDraft();const d=draft,id=t.dataset.id;d.items[id]=(d.items[id]||0)+1;d.msg='';if(!d.cust&&!d.noAcc){d.tab='cust';d.msg='Úkon přidán. Nejdřív najděte zákazníka.'}rerender()},
 bikepick(t){readDraft();draft.bikeIdx=t.dataset.i;draft.err=[];draft.step='catalog';rerender()},
 btypepick(t){readDraft();draft.btype=t.dataset.id;rerender()},
 manualbike(){readDraft();draft.manualBike=true;rerender()},
 accbike(){readDraft();draft.manualBike=false;rerender()},
 bikecontinue(){readDraft();const d=draft,e=[];
  if(d.noAcc&&(d.phone||'').replace(/\D/g,'').length<9)e.push('Telefon zákazníka je povinný (min. 9 číslic).');
  if(!d.bname.trim()||!d.bserial.trim())e.push('Identifikace kola (název a sériové číslo) je povinná.');if(!d.btype)e.push('Vyberte kategorii kola.');
  d.err=e;if(!e.length)d.step='catalog';rerender()},
 model(t){readDraft();draft.bname=t.dataset.n;draft.btype=t.dataset.t;rerender()},
 backbike(){readDraft();draft.step='bike';draft.err=[];rerender()},
 backcat(){readDraft();draft.step='catalog';rerender()},
 svcplus(t){readDraft();const d=draft;d.items[t.dataset.id]=(d.items[t.dataset.id]||0)+1;rerender()},
 svcminus(t){readDraft();const d=draft;d.items[t.dataset.id]=Math.max(0,(d.items[t.dataset.id]||0)-1);rerender()},
 tosummary(){readDraft();const d=draft;if(!Object.values(d.items).some(q=>q>0))return toast('Vyberte alespoň jeden servisní úkon.',true);d.step='summary';d.err=[];rerender()},
 saveorder(){
  readDraft();const d=draft;const e=validateDraft();d.err=e;if(e.length){rerender();return}
  const n=now();const id='Z'+String(S.seq.order++).padStart(4,'0');
  const bike=curBike(d);
  const items=S.services.filter(sv=>d.items[sv.id]>0).map(sv=>({id:sv.id,name:sv.name,qty:d.items[sv.id],price:priceOf(sv,bike.type)}));
  const agreed=d.agree?draftTotal(d):null;
  const o={agreedPrice:agreed,id,created:n.date+' '+n.time,due:new Date(Date.now()+2*864e5).toLocaleDateString('cs-CZ'),customer:{name:d.cust?d.cust.name:(d.name.trim()||'(bez jména)'),phone:d.phone.trim(),account:d.cust?d.cust.id:null},bike:{name:bike.name,serial:bike.serial,type:bike.type},items,reqParts:draftParts().map(([partId,qty])=>({partId,qty})),task:items.map(i=>i.name+(i.qty>1?' ×'+i.qty:'')).join(', '),defect:d.defect.trim(),status:ST.NEW,history:[],calls:[],tasks:[],diag:null,extra:null,technician:null,invoiceId:null,paymentRef:null};
  log(o,'Zakázka založena, stav Přijato'+(agreed!=null?'; zákazník potvrdil cenu '+agreed+' Kč při příjmu':'; cena při příjmu nepotvrzena')+(o.reqParts.length?'; díly vybrané při příjmu: '+o.reqParts.map(r=>part(r.partId).name+' ×'+r.qty).join(', '):''));S.orders.push(o);save();draft=null;tmpParts.n={};toast('Zakázka '+id+' uložena');location.hash='#/o/'+id;
 },
 pcat(t){tmpCat[t.dataset.prefix]=t.dataset.c;keepFields();rerender();restoreFields()},
 ctab(t){readDraft();draft.ctab=t.dataset.id;rerender()},
 mtoggle(t){draft.msel[t.dataset.id]=t.checked},
 modalok(){const d=draft;Object.keys(d.msel).filter(k=>d.msel[k]).forEach(k=>{d.items[k]=Math.max(1,d.items[k]||0)});d.modal=null;d.msel={};rerender()},
 modalskip(){draft.modal=null;draft.msel={};rerender()},
 partplus(t){const p=t.dataset.prefix,m=(tmpParts[p]=tmpParts[p]||{}),before=m[t.dataset.id]||0;m[t.dataset.id]=before+1;
  if(p==='n'&&before===0&&draft&&PART_SVC[t.dataset.id]){readDraft();draft.modal=t.dataset.id;draft.msel={};PART_SVC[t.dataset.id].forEach((k,i)=>{draft.msel[k]=i===0?true:false});rerender();return}
  keepFields();rerender();restoreFields()},
 partminus(t){const p=t.dataset.prefix,m=(tmpParts[p]=tmpParts[p]||{});m[t.dataset.id]=Math.max(0,(m[t.dataset.id]||0)-1);keepFields();rerender();restoreFields()},
 flt(t){window._f=window._f===t.dataset.s?'':t.dataset.s;rerender()},
 fltclear(){window._f='';window._q='';const e=document.getElementById('tsearch');if(e)e.value='';rerender()},
 diag(t){
  const o=ord(t.dataset.id);if(o.status!==ST.NEW)return toast('Zakázka už byla posouzena',true);
  const cause=$('#dcause').value.trim();
  if(!cause)return toast('Vyplňte příčinu závady',true);
  const war=$('#dwar').checked,exp=$('#dexp').checked;
  const parts=partsFrom('d');reserveItems(parts);
  o.diag={cause,warranty:war,parts,track:war?'Záruční':exp?'Expresní':'Standardní'};tmpParts.d={};
  const miss=parts.filter(i=>stillMissing(i)>0).map(i=>part(i.partId).name+' (chybí '+stillMissing(i)+')');
  log(o,'Posouzení: '+cause+'; záruka '+(war?'ano':'ne')+'; fronta '+o.diag.track+(miss.length?'; sklad: '+miss.join(', '):'; díly skladem'));
  if(war){setStatus(o,ST.READY,'záruka – přímo do prioritní fronty')}
  else if(o.agreedPrice!=null&&quoteOf(o).total<=o.agreedPrice)setStatus(o,ST.READY,'cena '+quoteOf(o).total+' Kč nepřevyšuje cenu potvrzenou při příjmu ('+o.agreedPrice+' Kč), telefonát není nutný');
  else setStatus(o,ST.WAIT,o.agreedPrice!=null?'cena vzrostla z '+o.agreedPrice+' Kč na '+quoteOf(o).total+' Kč, je nutné zavolat zákazníkovi':'cena nebyla potvrzena při příjmu, čeká na telefonát');
  save();toast('Nabídka sestavena');rerender();
 },
 call(t){
  const o=ord(t.dataset.id);const n=now();const kind=t.dataset.kind,res=t.dataset.res;
  o.calls.push({date:n.date,time:n.time,kind,result:res,by:user});log(o,'Telefonát ('+kind+'): '+res);
  if(kind==='dodatečná oprava'&&res!=='nedovoláno'){
    if(res.endsWith('neschválil')){o.extra.approved=false;setStatus(o,ST.REP,'dodatečná oprava neschválena');}
    else{o.extra.approved=true;reserveItems(o.extra.parts);o.tasks.push({text:'Dodatečná oprava: '+o.extra.desc,done:false});
      o.extra.parts.forEach(it=>o.tasks.push({text:'Montáž: '+part(it.partId).name+' ×'+it.qty,done:false}));
      const miss=o.extra.parts.filter(i=>stillMissing(i)>0);
      if(miss.length){orderMissing(o,o.extra.parts);setStatus(o,ST.PARTS,'chybí díly k dodatečné opravě')}else setStatus(o,ST.REP,'dodatečná oprava schválena')}
  }
  save();toast('Hovor zapsán: '+res);rerender();
 },
 approve(t){const o=ord(t.dataset.id);setStatus(o,ST.READY,'zákazník souhlasil s nabídkou');save();rerender()},
 decline(t){const o=ord(t.dataset.id);o.diag.parts.forEach(it=>{part(it.partId).reserved-=it.reserved;it.reserved=0});setStatus(o,ST.REJ,'zákazník nesouhlasil, rezervace zrušeny');save();rerender()},
 take(t){
  load(); // čerstvá data – ochrana proti dvojímu převzetí (UC03 A5)
  const o=ord(t.dataset.id);
  if(o.status!==ST.READY){toast('Zakázku již převzal '+(o.technician||'jiný technik')+' – vyberte jinou.',true);rerender();return}
  if(!isTech())return toast('Zakázku přebírá technik',true);
  o.technician=user;
  o.tasks=o.items.map(i=>({text:i.name+(i.qty>1?' ×'+i.qty:''),done:false})).concat(o.diag.parts.map(it=>({text:'Montáž: '+part(it.partId).name+' ×'+it.qty,done:false})));
  const miss=o.diag.parts.filter(i=>stillMissing(i)>0);
  if(miss.length){orderMissing(o,o.diag.parts);setStatus(o,ST.PARTS,'převzal '+user+'; chybějící díly objednány u dodavatele')}
  else setStatus(o,ST.REP,'převzal '+user);
  save();toast('Zakázka '+o.id+' převzata');location.hash='#/o/'+o.id;
 },
 done(t){const o=ord(t.dataset.id);o.tasks[+t.dataset.i].done=t.checked;log(o,(t.checked?'Hotovo: ':'Zrušeno: ')+o.tasks[+t.dataset.i].text);save()},
 extra(t){
  const o=ord(t.dataset.id);const desc=$('#xdesc').value.trim(),price=parseFloat($('#xprice').value);
  if(!desc||!(price>=0))return toast('Vyplňte popis a cenu dodatečné opravy',true);
  const parts=partsFrom('x');tmpParts.x={};
  o.extra={desc,price,parts,approved:null};setStatus(o,ST.WAITX,'zjištěna další závada: '+desc);save();rerender();
 },
 close(t){
  const o=ord(t.dataset.id);
  if(o.status===ST.WAITX)return toast('Nelze uzavřít – čeká se na schválení dodatečné opravy.',true);
  if(o.status===ST.PARTS)return toast('Nelze uzavřít – čeká se na díly.',true);
  const open=o.tasks.filter(x=>!x.done);
  if(open.length)return toast('Nelze uzavřít – nehotové úkony: '+open.map(x=>x.text).join('; '),true);
  setStatus(o,ST.PICK,'všechny schválené úkony provedeny');
  mkInvoice(o);save();rerender();
 },
 mkinv(t){const o=ord(t.dataset.id);mkInvoice(o);save();rerender()},
 print(t){const i=S.invoices.find(x=>x.id===t.dataset.id);i.prints=(i.prints||0)+1;save();toast('Faktura '+i.id+' odeslána na tiskárnu (stejné ID i kód)');rerender();try{window.print()}catch(e){}},
 scan(){
  const v=($('#scan').value||'').trim().toUpperCase();
  if(S.sim.registerDown){regState={inv:null,msg:'Pokladna je nedostupná. Faktura zůstává uložena v systému; zkuste to později.',err:true,method:'hotovost'};return rerender()}
  const inv=S.invoices.find(i=>i.id===v);
  regState=inv?{inv:inv.id,msg:'Faktura načtena podle čárového kódu.',err:false,method:'hotovost'}:{inv:null,msg:'Faktura s ID „'+v+'“ nenalezena.',err:true,method:'hotovost'};rerender();
 },
 pay(){
  const inv=S.invoices.find(i=>i.id===regState.inv);const o=ord(inv.orderId);const m=$('#method').value;regState.method=m;
  if(m==='karta'&&S.sim.cardDeclined){regState.msg='Karta byla zamítnuta. Zákazník může zkusit znovu nebo zvolit hotovost.';regState.err=true;log(o,'Platba kartou zamítnuta');save();return rerender()}
  if(S.sim.noConfirm){regState.msg='Platba nebyla potvrzena platebním terminálem – zakázka zůstává nezaplacena.';regState.err=true;log(o,'Platba ('+m+') bez potvrzení – nezaplaceno');save();return rerender()}
  inv.paid=true;o.paymentRef={method:m,at:stamp()};setStatus(o,ST.PAID,'platba '+m+' potvrzena');
  regState.msg='Platba potvrzena, vytištěna účtenka.';regState.err=false;save();rerender();
 },
 deliver(t){
  const s=S.supplier.find(x=>x.id===t.dataset.id);s.delivered=stamp();const p=part(s.partId);p.stock+=s.qty;
  const o=ord(s.orderId);const it=allItems(o).find(i=>i.partId===s.partId&&(i.ordered||0)>0);
  if(it){const k=Math.min(it.ordered,s.qty);it.ordered-=k;const take=Math.min(k,avail(p));p.reserved+=take;it.reserved+=take}
  log(o,'Dodavatel doručil: '+p.name+' ×'+s.qty);
  if(o.status===ST.PARTS&&allItems(o).every(i=>stillMissing(i)<=0))setStatus(o,ST.REP,'všechny díly doručeny');
  save();toast('Dodávka přijata na sklad');rerender();
 },
 sim(t){S.sim[t.dataset.k]=t.checked;save()},
 reset(){if(confirm('Opravdu smazat všechna data?')){S=seed();save();draft=null;regState={inv:null,msg:'',err:false,method:'hotovost'};location.hash='#/home';rerender()}}
};
function orderMissing(o,items){
  items.forEach(it=>{const m=it.qty-it.reserved-(it.ordered||0);if(m>0){
    const id='OBJ'+String(S.seq.sup++).padStart(3,'0');const eta=new Date(Date.now()+3*864e5).toLocaleDateString('cs-CZ');
    S.supplier.push({id,orderId:o.id,partId:it.partId,qty:m,eta,delivered:null});it.ordered=(it.ordered||0)+m;
    log(o,'Automaticky objednáno u dodavatele: '+part(it.partId).name+' ×'+m+' ('+id+', dodání '+eta+')')}});
}
function mkInvoice(o){
  if(o.invoiceId)return; // žádné duplicity
  if(S.sim.invoiceError){log(o,'Vytvoření faktury selhalo (simulovaná chyba) – lze zopakovat');toast('Vytvoření faktury selhalo – zkuste znovu.',true);return}
  const id='FA'+new Date().getFullYear()+String(S.seq.invoice++).padStart(4,'0');
  const items=invoiceItems(o);
  S.invoices.push({id,orderId:o.id,items,total:items.reduce((a,b)=>a+b.amount,0),created:stamp(),paid:false,prints:0});
  o.invoiceId=id;log(o,'Vytvořena faktura '+id+' s čárovým kódem');
}
let keep={};
function keepFields(){keep={};document.querySelectorAll('#app input[id],#app textarea[id],#app select[id]').forEach(e=>{keep[e.id]=e.type==='checkbox'?e.checked:e.value})}
function restoreFields(){Object.keys(keep).forEach(k=>{const e=document.getElementById(k);if(!e)return;if(e.type==='checkbox')e.checked=keep[k];else e.value=keep[k]});const d=document.querySelector('details');if(d&&(keep.xdesc||Object.values(tmpParts.x||{}).some(q=>q>0)))d.open=true}

/* ---------- Router ---------- */
function rerender(){
  load();shell();let h=location.hash;if(!h)h=isEmp()?'#/home':'#/queue';let html;
  if(h.startsWith('#/o/'))html=pageDetail(h.slice(4));
  else if(h.startsWith('#/invoice/'))html=pageInvoice(h.slice(10));
  else if(h.startsWith('#/receipt/'))html=pageReceipt(h.slice(10));
  else if(h==='#/home')html=pageNew()
  else if(h==='#/new')html=pageNew();else if(h==='#/queue')html=pageQueue();else if(h==='#/pickup')html=pagePickup();
  else if(h==='#/register')html=pageRegister();else if(h==='#/stock')html=pageStock();else html=pageOrders();
  $('#app').innerHTML=html;
}
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-act]');if(!t||t.tagName==='INPUT'&&t.type==='checkbox')return;
  if(t.tagName==='A')e.preventDefault();
  load();const f=A[t.dataset.act];if(f)f(t);
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset&&t.dataset.act&&t.type==='checkbox'){load();A[t.dataset.act](t);return}
  if(t.id==='userSel'){user=t.value;try{sessionStorage.setItem('user',user)}catch(x){}rerender()}
});
document.addEventListener('keydown',e=>{
  if(e.target.id==='tsearch'&&e.key==='Enter'){window._q=e.target.value;window._f='';location.hash='#/orders';rerender()}
  else if(e.key==='Enter'&&e.target.classList&&e.target.classList.contains('tile'))e.target.click();
  else if(e.key==='Enter'&&(e.target.id==='codeQ'||e.target.id==='custQ')){const b=e.target.parentNode.querySelector('button');if(b)b.click()}
});
window.addEventListener('hashchange',()=>{if(location.hash==='#/home')draft=null;rerender()});
document.addEventListener('click',e=>{const a=e.target.closest('#nav a[href="#/home"]');if(a&&location.hash==='#/home'){draft=null;rerender()}});
window.addEventListener('storage',rerender);
window.__app={get state(){return load()},ST};
rerender();
})();
