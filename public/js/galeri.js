/* Lapi sergisi: takma adlar, eserler ve oylama.
   Aynı ekranı iki depo besler:
   - Yerel: her şey bu tarayıcıda durur (tek bilgisayar, sırayla oynama).
   - Oda:   server.js çalışıyorsa odadaki herkes birbirini görür. */
{
const $=s=>document.querySelector(s),panel=$('#panel'),SES='lapi-oturum-1',YER='lapi-yerel-1';
const CATS=[['y','Çok yaratıcı','En yaratıcı','<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3 11v1h6v-1a6 6 0 0 0-3-11Z"/>'],['e','Çok eğlenceli','En eğlenceli','<circle cx="12" cy="12" r="9"/><path d="M9 9v1M15 9v1M8 14q4 4 8 0"/>'],['r','Renkleri harika','En güzel renkler','<path d="M12 3a9 9 0 1 0 0 18c2 0 2-2 1-3s0-3 2-3h3a3 3 0 0 0 3-3c0-5-4-9-9-9Z"/><path d="M7.500 12v.1M10 7.500v.1M15 8v.1"/>']];
const AV=['kar-0-1','kar-3-3','kar-4-2','tek-1-2','tek-0-0','tek-4-3','uzay-4-3','uzay-1-2','uzay-0-0','deniz-1-1','deniz-3-2','deniz-2-3'];
const NAME=/^[\p{L}\p{N} ._-]{2,14}$/u;
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const fail=m=>{throw new Error(m)};
const uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('');

/* Kullanıcı yazısı hep metin olarak eklenir, asla HTML olarak değil. */
function el(tag,props={},...kids){const e=document.createElement(tag);for(const[k,v]of Object.entries(props)){if(k.startsWith('aria-')){e.setAttribute(k,String(v));continue}if(v==null||v===false)continue;if(k.startsWith('on'))e[k]=v;else if(k=='class')e.className=v;else if(k=='html')e.innerHTML=v;else e.setAttribute(k,v===true?'':v)}e.append(...kids.flat().filter(k=>k!=null&&k!==false));return e}
const face=a=>{const[h,g,c]=String(a).split('-'),t=Object.hasOwn(T,h)?T[h]:T.kar;return el('img',{alt:'',src:uri(svg((t.gl[g]||t.gl[0]).replaceAll('@c',t.cols[c]||t.cols[0])))})};

/* ---------- Oturum: bu bilgisayardaki oyuncular ---------- */
let ses=Object.assign({room:null,key:null,who:[],me:null},read(SES,{}));
const save=()=>write(SES,ses), me=()=>ses.who.find(p=>p.id==ses.me);

/* ---------- Yerel depo ---------- */
const yerel={
 db:()=>read(YER,{players:[],works:[]}),
 put(d){write(YER,d)||fail('Bu bilgisayarın hafızası doldu. Eski eserlerden birini sil.')},
 async state(){const d=this.db();return{voting:true,players:d.players.map(p=>({...p,online:p.id==ses.me})),works:d.works.map(w=>({...w,votes:Object.fromEntries(CATS.map(([c])=>[c,(w.v[c]||[]).length])),mine:CATS.map(c=>c[0]).filter(c=>w.v[c]?.includes(ses.me))}))}},
 async join(name,avatar){const d=this.db();if(d.players.some(p=>p.name.toLocaleLowerCase('tr')==name.toLocaleLowerCase('tr')))fail('Bu ad alınmış. Başka bir ad dene.');const p={id:uid(),name,avatar};d.players.push(p);this.put(d);return p},
 async add(title,img){const d=this.db();if(d.works.filter(w=>w.by==ses.me).length>=8)fail('En çok 8 eser asabilirsin. Önce birini sil.');d.works.push({id:uid(),by:ses.me,title,img,at:Date.now(),v:{}});this.put(d)},
 async vote(id,c,on){const d=this.db(),w=d.works.find(w=>w.id==id);if(!w||w.by==ses.me)return;w.v[c]=(w.v[c]||[]).filter(p=>p!=ses.me);if(on)w.v[c].push(ses.me);this.put(d)},
 async delWork(id){const d=this.db();d.works=d.works.filter(w=>w.id!=id);this.put(d)},
 async wipe(){this.db().players.forEach(p=>Lapi.forget(p.id));this.put({players:[],works:[]})}};

/* ---------- Oda deposu (server.js) ---------- */
async function call(path,method='GET',body,token){let r,j={};try{r=await fetch('api/'+path,{method,headers:{...(body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{})},body:body&&JSON.stringify(body)})}catch{fail('Sunucuya ulaşılamadı. İnterneti kontrol et.')}
 try{j=await r.json()}catch{}if(!r.ok){const e=new Error(j.error||'Bir şey ters gitti.');e.status=r.status;throw e}return j}
const R0=()=>'rooms/'+ses.room, tok=()=>me()?.token||ses.key;
const oda={
 async state(){const s=await call(R0(),'GET',null,tok());s.works.forEach(w=>w.img=`api/${R0()}/img/${w.id}`);return s},
 join:(name,avatar)=>call(R0()+'/players','POST',{name,avatar}).then(p=>({...p,name,avatar})),
 add:(title,img)=>call(R0()+'/works','POST',{title,img},tok()),
 vote:(id,cat,on)=>call(`${R0()}/works/${id}/vote`,'POST',{cat,on},tok()),
 delWork:id=>call(`${R0()}/works/${id}`,'DELETE',null,ses.key||tok()),
 delPlayer:id=>call(`${R0()}/players/${id}`,'DELETE',null,ses.key),
 setVoting:open=>call(R0()+'/voting','POST',{open},ses.key),
 wipe:()=>call(R0(),'DELETE',null,ses.key)};
const store=()=>ses.room?oda:yerel;

/* ---------- Ekranlar ---------- */
let view=null,st=null,sig='',err='',sort='yeni',server=null,avatar=AV[0],busy=false,draft='',pic='',sure=null;
const btn=(txt,fn,cls,extra={})=>el('button',{class:cls,onclick:fn,...extra},txt);
/* geri alınamayan işler iki tıklama ister */
const twice=(key,txt,fn,cls)=>btn(sure==key?'Emin misin?':txt,()=>{if(sure==key){sure=null;run(fn)}else{sure=key;draw();setTimeout(()=>{if(sure==key){sure=null;draw()}},4000)}},cls,{'data-k':key});
async function run(fn){if(busy)return;busy=true;err='';try{await fn()}catch(e){err=e.message;if(e.status==401||e.status==404&&ses.room)await lost(e)}busy=false;await pull(true)}
async function lost(e){if(e.status==401&&me()){ses.who=ses.who.filter(p=>p.id!=ses.me);ses.me=ses.who[0]?.id||null;Lapi.setPlayer(ses.me)}else leave();save();sig='';if(view)view='who'}
function leave(){ses={room:null,key:null,who:[],me:null};const d=yerel.db();ses.who=d.players;st=null;Lapi.setPlayer(null);save()}
function choose(id){ses.me=id;save();Lapi.setPlayer(id);chip()}
function chip(){const p=me();$('#who').replaceChildren(face(p?.avatar||AV[0]),el('span',{},p?.name||'Oyuncu seç'))}
function open(v){view=v;err='';sure=null;panel.hidden=false;draw();panel.scrollTop=0;panel.focus();pull(true)}
function close(){view=null;panel.hidden=true;$('#show').focus()}
const head=t=>el('div',{class:'top'},el('h2',{},t),btn('Oyuna dön',close));
const oops=()=>err&&el('p',{class:'err',role:'alert'},err);

function whoView(){
 const name=el('input',{id:'ad',maxlength:14,autocomplete:'off',placeholder:'örneğin Kutup Tilkisi',value:draft,oninput:e=>draft=e.target.value});
 const add=e=>{e.preventDefault();const n=name.value.trim().replace(/\s+/g,' ');run(async()=>{NAME.test(n)||fail('Ad 2-14 harf olsun. Harf ve rakam kullan.');const p=await store().join(n,avatar);ses.who=ses.who.filter(o=>o.id!=p.id).concat(p);draft='';choose(p.id);view='show'})};
 const kod=el('input',{id:'kod',maxlength:6,autocomplete:'off',autocapitalize:'characters',placeholder:'6 harfli kod',style:'text-transform:uppercase'});
 const enter=e=>{e.preventDefault();const c=kod.value.trim().toUpperCase();run(async()=>{/^[A-Z2-9]{6}$/.test(c)||fail('Oda kodu 6 karakterdir.');await call(`rooms/${c}/check`);Lapi.setPlayer(null);ses={room:c,key:null,who:[],me:null};st=null;save();chip()})};
 const pass=server?.pass&&el('input',{id:'sifre',type:'password',autocomplete:'off',placeholder:'Öğretmen şifresi'});
 return[head('Kim oynuyor?'),oops(),
  ses.room&&el('div',{class:'box flow'},el('span',{},'Oda'),el('span',{class:'code'},ses.room),twice('out',ses.key?'Odadan çık (yetkin silinir)':'Odadan çık',async()=>{leave();chip()})),
  ses.who.length>0&&el('div',{class:'box'},el('h3',{},'Bu bilgisayardaki oyuncular'),el('div',{class:'flow'},ses.who.map(p=>el('button',{class:'flow','aria-pressed':p.id==ses.me,onclick:()=>{choose(p.id);close()}},el('span',{class:'chip',style:'padding:4px'},face(p.avatar)),p.name)))),
  el('form',{class:'box',onsubmit:add},el('h3',{},'Yeni oyuncu'),el('label',{for:'ad'},'Takma adın'),name,el('p',{class:'small',style:'margin-top:6px'},'Gerçek adını ve soyadını yazma. Hayal gücünü kullan!'),
   el('div',{class:'av',role:'group','aria-label':'Simgen'},AV.map((a,i)=>el('button',{type:'button','data-k':a,'aria-label':'Simge '+(i+1),'aria-pressed':a==avatar,onclick:()=>{avatar=a;draw()}},face(a)))),el('button',{class:'go'},'Hazırım')),
  !ses.room&&(server?el('div',{class:'two'},
    el('form',{class:'box',onsubmit:enter},el('h3',{},'Arkadaşlarının odasına katıl'),el('label',{for:'kod'},'Oda kodu'),el('div',{class:'flow'},kod,el('button',{class:'go'},'Katıl'))),
    el('form',{class:'box',onsubmit:e=>{e.preventDefault();const p=pass?.value;run(async()=>{const r=await call('rooms','POST',{pass:p});Lapi.setPlayer(null);ses={room:r.code,key:r.key,who:[],me:null};st=null;save();chip();view='show'})}},el('h3',{},'Oda kur (öğretmen)'),el('p',{class:'small',style:'margin-bottom:10px'},'Sana bir kod verilir. Kodu yalnızca sınıfınla paylaş.'),pass&&el('div',{style:'margin-bottom:10px'},el('label',{for:'sifre'},'Şifre'),pass),el('button',{class:'go'},'Oda kur')))
   :el('p',{class:'small'},'Şu an tek bilgisayarda oynuyorsun: adını seç, sırayla oynayın. İnternetten birlikte oynamak için Lapi sunucusu gerekir.'))]}

function addView(){const t=el('input',{id:'eser',maxlength:24,autocomplete:'off',placeholder:'örneğin Süper Robot',value:draft,oninput:e=>draft=e.target.value});
 return[head('Eserini sergiye as'),oops(),el('form',{class:'box',onsubmit:e=>{e.preventDefault();const n=t.value.trim();run(async()=>{n||fail('Eserine bir ad ver.');await store().add(n,pic);draft='';view='show';sort='yeni'})}},
  el('img',{class:'shot',alt:'Eserinin resmi',src:pic}),el('label',{for:'eser'},'Eserinin adı'),t,el('div',{class:'flow',style:'margin-top:14px'},el('button',{class:'go'},'Sergiye as'),btn('Vazgeç',()=>{draft='';view='show';draw()},'',{type:'button'})))]}

function showView(){if(!st)return[head('Sergi'),oops()||el('p',{},'Yükleniyor…')];
 const P=Object.fromEntries(st.players.map(p=>[p.id,p])),nm=w=>P[w.by]?.name||'?',my=me(),total=w=>CATS.reduce((a,[c])=>a+w.votes[c],0);
 const list=[...st.works].sort((a,b)=>sort=='yeni'?b.at-a.at:(b.votes[sort]-a.votes[sort])||(b.at-a.at));
 const prizes=CATS.map(([c,,t])=>{const m=Math.max(0,...st.works.map(w=>w.votes[c])),w=st.works.filter(w=>m&&w.votes[c]==m);return w.length&&el('div',{},t,el('b',{},w.length>3?w.length+' eser berabere':w.map(w=>`${w.title} (${nm(w)})`).join(', ')))}).filter(Boolean);
 return[head('Sergi'),oops(),
  el('div',{class:'box'},el('div',{class:'flow',style:'margin-bottom:12px'},ses.room&&el('span',{class:'code','aria-label':'Oda kodu '+ses.room},ses.room),
    btn('Eserimi as',()=>{if(!me()){err='Önce kim olduğunu seç.';view='who';return draw()}if(!Lapi.canShare()){err='Önce "Serbest yap" bölümünde bir şey yap.';return draw()}pic=Lapi.picture();draft='';view='add';err='';draw()},'go',{'data-k':'as'}),btn(my?'Oyuncu değiştir':'Oyuncu seç',()=>{view='who';err='';draw()},'',{'data-k':'w'}),
    ses.key&&btn(st.voting?'Oylamayı kapat':'Oylamayı aç',()=>run(()=>oda.setVoting(!st.voting)),'',{'data-k':'v'}),(ses.key||!ses.room&&st.players.length>0)&&twice('wipe',ses.room?'Odayı sil':'Her şeyi sil',async()=>{await store().wipe();leave();chip();view='who'})),
   el('div',{class:'flow'},st.players.length?st.players.map(p=>el('span',{class:'chip '+(p.online?'on':'off'),title:p.online?'Şu an burada':''},face(p.avatar),p.name,ses.key&&twice('p'+p.id,'Çıkar',()=>oda.delPlayer(p.id)))):'Henüz oyuncu yok. İlk sen ol!')),
  prizes.length>0&&el('div',{class:'prize'},prizes),
  !st.voting&&el('p',{style:'margin-bottom:14px'},'Oylama şu an kapalı.'),
  list.length>1&&el('div',{class:'flow',style:'margin-bottom:14px'},[['yeni','En yeni'],...CATS.map(c=>[c[0],c[2]])].map(([k,n])=>btn(n,()=>{sort=k;draw()},'',{'aria-pressed':sort==k,'data-k':'s'+k}))),
  list.length?el('div',{class:'works'},list.map(w=>{const own=w.by==ses.me&&!!my;return el('article',{class:'work'},el('img',{alt:w.title,src:w.img,loading:'lazy'}),el('b',{},w.title),
    el('div',{class:'by'},face(P[w.by]?.avatar||AV[0]),nm(w)+(own?' (sen)':''),(own||ses.key)&&twice('d'+w.id,'Sil',()=>store().delWork(w.id),'del')),
    own?el('div',{class:'small'},total(w)?'Aldığın oylar: '+CATS.filter(([c])=>w.votes[c]).map(([c,n])=>`${n} ${w.votes[c]}`).join(', '):'Arkadaşların oy verince burada görünecek.'):
    el('div',{class:'votes'},CATS.map(([c,n,,i])=>el('button',{'data-k':w.id+c,'aria-pressed':w.mine.includes(c),disabled:!st.voting,onclick:()=>{if(!me()){err='Oy vermek için önce kim olduğunu seç.';view='who';return draw()}run(()=>store().vote(w.id,c,!w.mine.includes(c)))}},el('span',{html:`<svg viewBox="0 0 24 24" aria-hidden="true">${i}</svg>`}),n,w.votes[c]>0&&el('span',{},String(w.votes[c]))))))})):
   el('p',{},'Duvar boş. Bir eser yap ve "Eserimi as" düğmesine bas!')]}

function draw(){if(!view)return;const k=document.activeElement?.dataset?.k,id=document.activeElement?.id,y=panel.scrollTop;panel.replaceChildren(...(view=='who'?whoView():view=='add'?addView():showView()).filter(Boolean));panel.scrollTop=y;
 const f=k?[...panel.querySelectorAll('[data-k]')].find(e=>e.dataset.k==k):id&&id!='panel'?panel.querySelector('#'+id):null;f?.focus({preventScroll:true})}
async function pull(force){const r=ses.room;if(!r||tok())try{const s=await store().state();if(r!=ses.room)return;const j=JSON.stringify(s);if(j==sig&&!force)return;sig=j;st=s;if(!r){ses.who=s.players.map(({online,...p})=>p);if(!me()&&ses.me){ses.me=null;Lapi.setPlayer(null)}save()}}catch(e){if(e.status==401||e.status==404){await lost(e);err=e.message;chip();return draw()}else if(force)err=e.message}
 else st={voting:true,players:[],works:[]};
 chip();if(force||view=='show')draw()}

panel.addEventListener('keydown',e=>{if(e.key=='Escape')close();if(e.key=='Tab'){const f=[...panel.querySelectorAll('button:not(:disabled),input')],a=f[0],z=f.at(-1);if(e.shiftKey&&(document.activeElement==a||document.activeElement==panel)){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement==z){e.preventDefault();a.focus()}}});
$('#who').onclick=()=>open('who');$('#show').onclick=()=>open('show');
let n=0;setInterval(()=>{if(ses.room&&!busy&&!document.hidden&&(view=='show'||++n%4==0))pull()},2500);
(async()=>{if(location.protocol.startsWith('http'))try{const p=await call('ping');if(p.lapi)server=p}catch{}
 if(ses.room&&!server&&!location.protocol.startsWith('http'))leave();
 if(ses.me)Lapi.setPlayer(ses.me);chip();pull()})();
}
