{
/* ---------- Durum ---------- */
const cv=$('#cv'),g=cv.getContext('2d'),mk=()=>document.createElement('canvas'),bgC=mk(),ly=mk(),L=ly.getContext('2d');
const KEY0='kar-atolyesi-1';let KEY=KEY0;
let th='kar',mode='free',tool='draw',scenes={},items=[],hist=[],fut=[],sel=null,dirty=true,sound=true;
let ci=0,gi=-1,si=1,sym=1,cw=1,ch=1,dpr=1,sc=1,vw=1600,fall=[],fly=[],deb=[],wind=0,gust=0,cur=null,bgImg=null;
let ptr={x:0,y:-999,vx:0,vy:0,down:false},tr=null,targets=[],shapeN={},won=false;
const t=()=>T[th], SIZE=[11,17,27];
const round=v=>Math.round(v*100)/100;

/* ---------- Resim önbelleği ---------- */
const cache={};
function sprite(id,src,px){let c=cache[id];if(!c){c=cache[id]=mk();c.width=c.height=px;const im=new Image;im.onload=()=>{c.getContext('2d').drawImage(im,0,0,px,px);dirty=true};im.src=uri(src())}return c}
const GL=(i,c,h=th)=>sprite(h+'g'+i+c,()=>svg(T[h].gl[i].replaceAll('@c',c)),96);
const ST=(i,h=th)=>sprite(h+'s'+i,()=>svg(T[h].st[i][1]),340);
const BL=(c,h=th)=>sprite(h+'b'+c,()=>svg(`<defs><radialGradient id="r" cx=".34" cy=".28" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="#fff" stop-opacity=".15"/><stop offset=".7" stop-color="${T[h].deep}" stop-opacity=".12"/><stop offset="1" stop-color="${T[h].deep}" stop-opacity=".55"/></radialGradient></defs><circle cx="50" cy="50" r="49" fill="${c}"/>${T[h].ball}<circle cx="50" cy="50" r="49" fill="url(#r)"/>`),420);

/* ---------- Parça geometrisi ---------- */
const xf=(i,d)=>{const c=Math.cos(i.a),s=Math.sin(i.a);return[i.x+(d.x*c-d.y*s)*i.s,i.y+(d.x*s+d.y*c)*i.s]};
const rad=i=>i.k=='b'?i.r*i.s:i.k=='s'?50*i.s:(i.R||30)*i.s;
function put(c,im,x,y,w,a,f){c.save();c.translate(x,y);if(a)c.rotate(a);if(f)c.scale(-1,1);c.drawImage(im,-w/2,-w/2,w,w);c.restore()}
function dot(c,i,d){const[x,y]=xf(i,d);put(c,GL(d.g,d.c),x,y,d.r*2*i.s,d.a+i.a)}
function paint(c,i){if(i.k=='b')put(c,BL(i.c),i.x,i.y,i.r*2*i.s,i.a);else if(i.k=='s')put(c,ST(i.n),i.x,i.y,100*i.s,i.a,i.f);else for(const d of i.d)if(!d.f)dot(c,i,d)}
const cam=c=>c.setTransform(dpr*sc,0,0,dpr*sc,dpr*cw/2,0);
function redraw(){L.setTransform(1,0,0,1,0,0);L.clearRect(0,0,ly.width,ly.height);cam(L);for(const i of mode=='free'?items:tr?[tr]:[])paint(L,i);dirty=false}
function center(i){if(!i.d.length)return;let a=1e9,b=-1e9,c=1e9,e=-1e9;for(const d of i.d){a=Math.min(a,d.x);b=Math.max(b,d.x);c=Math.min(c,d.y);e=Math.max(e,d.y)}
 const X=(a+b)/2,Y=(c+e)/2;for(const d of i.d){d.x=round(d.x-X);d.y=round(d.y-Y)}i.x+=X;i.y+=Y;i.R=Math.max(...i.d.map(d=>Math.hypot(d.x,d.y)+d.r))}
const hit=(x,y)=>items.findLast(i=>i.k=='d'?i.d.some(d=>{const[a,b]=xf(i,d);return Math.hypot(a-x,b-y)<d.r*i.s+12}):Math.hypot(i.x-x,i.y-y)<Math.max(22,rad(i)*.92));

/* ---------- Geçmiş ve kayıt ---------- */
const snap=()=>items.map(i=>({...i}));
let sv;
function keep(){hist.push(snap());if(hist.length>40)hist.shift();fut=[]}
function changed(){scenes[th]={items,touched:1};dirty=true;clearTimeout(sv);sv=setTimeout(store,500);btns()}
const state=()=>({th,scenes});
function store(){try{localStorage.setItem(KEY,JSON.stringify(state(),(k,v)=>k=='f'&&v===2?undefined:v))}catch{}}
function step(a,b){if(!a.length)return;b.push(snap());items=a.pop();sel=null;fly=fly.filter(f=>!f.d);items.forEach(i=>i.d?.forEach(d=>delete d.f));changed();dock()}
function starter(){return T[th].start.map(([k,...v])=>k=='b'?{k,x:v[0],y:v[1],r:v[2],c:t().cols[v[3]],s:1,a:0}:{k,n:v[0],x:v[1],y:v[2],s:v[3],a:0,f:v[4]||0})}

/* ---------- Ses ---------- */
let AC,last=0;const NOTE=[0,2,4,7,9,12,14,16,19,21,24];
function ping(n,v=.05,len=.35,type='sine'){if(!sound)return;try{AC??=new AudioContext;if(AC.state=='suspended')AC.resume();const o=AC.createOscillator(),q=AC.createGain(),w=AC.currentTime;o.type=type;o.frequency.value=330*2**(n/12);q.gain.setValueAtTime(v,w);q.gain.exponentialRampToValueAtTime(.0001,w+len);o.connect(q).connect(AC.destination);o.start();o.stop(w+len)}catch{}}
function tune(y){const n=performance.now();if(n-last<75)return;last=n;ping(NOTE[Math.max(0,Math.min(10,10-Math.floor(y/82)))])}
const fanfare=()=>[0,4,7,12,16].forEach((n,i)=>setTimeout(()=>ping(n,.09,.6,'triangle'),i*110));

/* ---------- Yağış ---------- */
const top0=()=>t().dir>0?R(-420,-20):R(920,1320);
function drop(p={},any){p.x=R(-vw/2,vw/2);p.y=any?R(0,900):top0();p.z=R(.45,1);p.g=R(0,1)*t().gl.length|0;p.c=th=='kar'&&Math.random()<.75?t().cols[Math.random()*2|0]:pick(t().cols);p.r=R(7,17)*p.z;p.a=R(0,TAU);p.va=R(-1,1);p.h=R(0,TAU);p.vx=p.vy=0;return p}
function refill(){fall=Array.from({length:Math.min(260,Math.max(90,vw*.16))|0},()=>drop({},1))}
/* en yakın yağan parçayı çağırıp hedefe uçurur */
function summon(it,d,sx,sy){const[x,y]=d?xf(it,d):[it.x,it.y];let b=null,m=1e9;if(sx==null){for(const p of fall){const q=(p.x-x)**2+(p.y-y)**2;if(q<m){m=q;b=p}}sx=b.x;sy=b.y}
 const f={sx,sy,t:0,it,d,g:d?d.g:b?b.g:0,c:d?d.c:b?b.c:'#fff',r:b?b.r:14};if(d)d.f=2;fly.push(f);if(b)drop(b)}
const newDot=(x,y,r)=>({x:round(x),y:round(y),r,g:gi<0?Math.random()*t().gl.length|0:gi,c:t().cols[ci],a:round(R(-.5,.5))});
function burst(x,y,n,im){for(let i=0;i<n;i++){const a=R(0,TAU),v=R(80,460);deb.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-160,im:im||GL(R(0,1)*t().gl.length|0,pick(t().cols)),w:R(18,40),a:R(0,TAU),va:R(-5,5)})}}

/* ---------- Oyun alanı girişi ---------- */
const W=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left-cw/2)/sc,(e.clientY-b.top)/sc]};
const CX=0,CY=430;
function brush(x,y){const r=SIZE[si],P=[];if(sym<6){P.push([x,y]);if(sym==2)P.push([-x,y])}else for(let k=0;k<6;k++)for(const m of[1,-1]){const a=k*TAU/6,X=(x-CX)*m,Y=y-CY;P.push([CX+X*Math.cos(a)-Y*Math.sin(a),CY+X*Math.sin(a)+Y*Math.cos(a)])}
 for(const[a,b]of P){const d=newDot(a,b,r);cur.d.push(d);summon(cur,d)}tune(y)}
function erase(x,y,first){const r=[26,44,72][si];let ch=false;
 items=items.filter(i=>{if(i.k=='d'){const k=i.d.filter(d=>{const[a,b]=xf(i,d),o=Math.hypot(a-x,b-y)>r;if(!o)deb.push({x:a,y:b,vx:R(-60,60),vy:R(-120,0),im:GL(d.g,d.c),w:d.r*2*i.s,a:d.a,va:R(-4,4)});return o});if(k.length<i.d.length){i.d=k;ch=true}return k.length}return true});
 if(first){const i=hit(x,y);if(i&&i.k!='d'){items=items.filter(o=>o!=i);if(i.k=='b')burst(i.x,i.y,26);else deb.push({x:i.x,y:i.y,vx:R(-90,90),vy:-220,im:ST(i.n),w:100*i.s,a:i.a,va:R(-3,3)});ch=true}}
 if(ch){dirty=true;tune(800)}}
function near(p,a,b){const vx=b[0]-a[0],vy=b[1]-a[1],l=vx*vx+vy*vy,k=l?Math.max(0,Math.min(1,((p.x-a[0])*vx+(p.y-a[1])*vy)/l)):0;return Math.hypot(p.x-a[0]-k*vx,p.y-a[1]-k*vy)}
function follow(a,b){if(!tr||won)return;for(const p of tr.p)if(!p.on&&near(p,a,b)<30)fill(p)}
function fill(p,x,y){p.on=1;const d=newDot(p.x,p.y,15);tr.d.push(d);summon(tr,d,x,y);tune(p.y);prog();if(tr.p.every(q=>q.on))win()}
let lp=[0,0],grab=null;
cv.onpointerdown=e=>{if(ptr.down||e.button)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch{}const[x,y]=lp=W(e);Object.assign(ptr,{x,y,down:true,id:e.pointerId});hush();
 if(mode=='trace')return follow(lp,lp);
 if(mode=='hunt'){const q=targets.find(o=>Math.hypot(o.x-x,o.y-y)<o.r+16);if(q&&!won)caught(q);return}
 if(tool=='draw'){keep();cur={k:'d',x:0,y:0,s:1,a:0,d:[]};items.push(cur);brush(x,y)}
 else if(tool=='ball'){keep();cur={k:'b',x,y,r:14,c:t().cols[ci],s:1,a:0,hold:1};items.push(cur);dirty=true}
 else if(tool=='erase'){keep();erase(x,y,1)}
 else if(tool=='sticker'||tool=='move'){const i=hit(x,y);sel=i||null;if(i){keep();grab=[x-i.x,y-i.y]}if(tool=='sticker'&&i)setTool('move');else dock()}};
cv.onpointermove=e=>{const[x,y]=W(e);if(ptr.down&&e.pointerId!=ptr.id)return;ptr.vx=(x-ptr.x)*.5+ptr.vx*.5;ptr.vy=(y-ptr.y)*.5+ptr.vy*.5;ptr.x=x;ptr.y=y;if(!ptr.down)return;
 if(mode=='trace'){follow(lp,[x,y]);lp=[x,y];return}if(mode!='free')return;
 if(tool=='draw'&&cur){const g0=SIZE[si]*1.25;let D=Math.hypot(x-lp[0],y-lp[1]);while(D>=g0){lp=[lp[0]+(x-lp[0])*g0/D,lp[1]+(y-lp[1])*g0/D];brush(...lp);D=Math.hypot(x-lp[0],y-lp[1])}}
 else if(tool=='ball'&&cur){cur.r=Math.min(165,cur.r+Math.hypot(x-cur.x,y-cur.y)*.05);cur.x=x;cur.y=y;dirty=true}
 else if(tool=='erase')erase(x,y);
 else if(sel&&grab){sel.x=x-grab[0];sel.y=y-grab[1];dirty=true}};
const up=e=>{if(!ptr.down||e.pointerId!=ptr.id)return;ptr.down=false;if(mode!='free')return;
 if(cur){delete cur.hold;if(cur.k=='d')center(cur);else ping(-5,.1,.3,'triangle');cur=null;changed()}
 else if(tool=='erase'||grab){grab=null;changed()}};
cv.onpointerup=cv.onpointercancel=up;cv.onpointerleave=()=>{if(!ptr.down)ptr.y=-999};
cv.addEventListener('wheel',e=>{if(sel){e.preventDefault();act(e.deltaY<0?'big':'small')}},{passive:false});
cv.oncontextmenu=e=>e.preventDefault();

/* süsü tepsiden sürükleyerek takma */
function pull(e,n){if(e.button)return;e.preventDefault();hush();keep();const i={k:'s',n,x:0,y:380,s:n==1?.8:1.3,a:0,f:0},b0=cv.getBoundingClientRect();let inn=false;const id=e.pointerId;
 const mv=v=>{if(v.pointerId!=id)return;if(!inn&&v.clientY<b0.bottom){inn=true;items.push(i);sel=i}if(inn){[i.x,i.y]=W(v);dirty=true}};
 const end=v=>{if(v.pointerId!=id)return;removeEventListener('pointermove',mv);removeEventListener('pointerup',end);removeEventListener('pointercancel',end);
  if(v.type=='pointercancel'&&!inn){hist.pop();return}
  if(inn&&v.clientY>b0.bottom+10){items=items.filter(o=>o!=i);hist.pop();sel=null}else{if(!inn){i.x=R(-90,90);items.push(i)}sel=i;ping(9,.09,.25,'triangle')}changed()};
 addEventListener('pointermove',mv);addEventListener('pointerup',end);addEventListener('pointercancel',end)}

/* ---------- Şekil modları ---------- */
function sample(path){const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',path);const S=Math.min(560,vw-190)/100,l=p.getTotalLength(),n=Math.round(l*S/25),o=[];
 for(let i=0;i<n;i++){const q=p.getPointAtLength(i*l/n),x=(q.x-50)*S,y=(q.y-50)*S+440;if(!o.some(a=>Math.hypot(a.x-x,a.y-y)<13))o.push({x,y,on:0})}return o}
function newShape(){const s=t().shapes,k=th+mode;shapeN[k]=((shapeN[k]??(mode=='hunt'?0:-1))+1)%s.length;const[name,path]=s[shapeN[k]];tr={k:'d',x:0,y:0,s:1,a:0,d:[],p:sample(path),name};won=false;fly=[];$('#win').hidden=true;dirty=true;
 targets=mode=='hunt'?Array.from({length:5},(_,i)=>aim({},i)):[];tell(mode=='trace'?'Basılı tut ve noktaların üstünden geç.':'Parlayan büyük parçalara tıkla. Gizli şekli bul!');dock()}
function aim(o,i=0){o.r=46;o.x=R(-.5,.5)*Math.max(200,vw-240);o.y=t().dir>0?-60-i*170:960+i*170;o.v=R(95,150)*(calm?.6:1);o.g=R(0,1)*t().gl.length|0;o.c=pick(t().cols);o.h=R(0,TAU);return o}
function caught(q){burst(q.x,q.y,8);const free=tr.p.filter(p=>!p.on),n=Math.ceil(tr.p.length/16);free.slice(0,n).forEach(p=>fill(p,q.x,q.y));aim(q)}
function prog(){const b=$('.bar span');if(b)b.style.width=tr.p.filter(p=>p.on).length/tr.p.length*100+'%'}
function win(){won=true;setTimeout(()=>{if(!won)return;fanfare();for(let i=0;i<5;i++)burst(R(-260,260),R(200,480),14);$('#wt').textContent=mode=='hunt'?`Sürpriz: ${tr.name}!`:`Harika bir ${tr.name.toLocaleLowerCase('tr')}!`;$('#win').hidden=false;hush()},650)}
$('#deco').onclick=()=>{const i={k:'d',x:0,y:0,s:1,a:0,d:tr.d};i.d.forEach(d=>delete d.f);fly=[];center(i);setMode('free');keep();if(!scenes[th]?.touched)items=[];items.push(i);changed();setTool('sticker')};
$('#more').onclick=newShape;

/* ---------- Arayüz ---------- */
const I={draw:'<path d="M4 20c4 0 5-2 5-4a2.500 2.500 0 0 1 5 0c0 3-4 5-10 4ZM12 13 20 3l1 1-8 10"/>',ball:'<circle cx="12" cy="12" r="9"/><path d="M7 11a5 5 0 0 1 4-4"/>',sticker:'<circle cx="12" cy="12" r="9"/><path d="M9 9v1M15 9v1M8 14q4 4 8 0"/>',move:'<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',erase:'<path d="M9 20H20M4 14 14 4l6 6-10 10H8Z M9 9l6 6"/>',
undo:'<path d="M8 5 3 10l5 5M3 10h11a6 6 0 0 1 0 10h-3"/>',redo:'<path d="m16 5 5 5-5 5M21 10H10a6 6 0 0 0 0 10h3"/>',sym:'<path d="M12 3v18M9 7 3 17h6ZM15 7l6 10h-6Z"/>',wind:'<path d="M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h7"/>',idea:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3 11v1h6v-1a6 6 0 0 0-3-11Z"/>',snd:'<path d="M4 9v6h4l5 4V5L8 9ZM17 9q2 3 0 6M20 6q4 6 0 12"/>',photo:'<path d="M3 7h5l2-3h4l2 3h5v13H3Z"/><circle cx="12" cy="13" r="4"/>',clear:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>'};
const ico=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
$('#tools').innerHTML=[['draw','Çiz'],['ball','Yuvarla'],['sticker','Süs'],['move','Taşı'],['erase','Sil']].map(([k,n])=>`<button data-t="${k}">${ico(k)}${n}</button>`).join('');
$('#acts').innerHTML=[['undo','Geri al'],['redo','İleri al'],['sym','Ayna'],['wind','Rüzgâr'],['idea','Fikir'],['snd','Ses'],['photo','Kaydet'],['clear','Temizle']].map(([k,n])=>`<button id="a-${k}">${ico(k)}<span>${n}</span></button>`).join('');
$('#themes').innerHTML=Object.entries(T).map(([k,v])=>`<button data-h="${k}" title="${v.name}" aria-label="${v.name}" style="background:${v.mid}"><img alt="" src="${uri(svg(v.gl[0].replaceAll('@c',v.cols[0])))}"></button>`).join('');
let hs;function tell(s,ms=9000){const e=$('#say');e.textContent=s;e.hidden=false;clearTimeout(hs);hs=setTimeout(hush,ms)}
function hush(){$('#say').hidden=true}
function press(q,f){document.querySelectorAll(q).forEach(b=>b.setAttribute('aria-pressed',f(b)))}
function btns(){$('#a-undo').disabled=!hist.length;$('#a-redo').disabled=!fut.length;$('#a-clear').disabled=!items.length}
function setTool(k){tool=k;if(k!='move')sel=null;press('#tools button',b=>b.dataset.t==k);dock();cv.style.cursor=k=='move'?'grab':'crosshair'}
function dock(){const c=t().cols.map((c,i)=>`<button class="col" data-c="${i}" aria-label="Renk ${i+1}" aria-pressed="${i==ci}" style="background:${c};--c:${c}"></button>`).join(''),
 gl=`<button class="txt" data-g="-1" aria-pressed="${gi<0}">Karışık</button>`+t().gl.map((s,i)=>`<button class="pic gl" data-g="${i}" aria-label="Parça ${i+1}" aria-pressed="${gi==i}"><img alt="" src="${uri(svg(s.replaceAll('@c',t().cols[ci])))}"></button>`).join(''),
 sz=[12,20,30].map((p,i)=>`<button class="sz" data-s="${i}" aria-label="${['İnce','Orta','Kalın'][i]}" aria-pressed="${si==i}"><span style="width:${p}px;height:${p}px"></span></button>`).join('');
 const m=[['big','Büyüt'],['small','Küçült'],['left','Sola çevir'],['right','Sağa çevir'],['flip','Aynala'],['copy','Çoğalt'],['front','Öne al'],['del','Sil']].filter(b=>b[0]!='flip'||sel?.k=='s').map(([k,n])=>`<button class="txt" data-a="${k}">${n}</button>`).join('');
 $('#dock').innerHTML=mode!='free'?`<div class="bar" role="img" aria-label="İlerleme"><span></span></div><button class="txt" data-a="next">Başka şekil</button><i></i>${c}<i></i>${gl}`:
 tool=='draw'?c+'<i></i>'+sz+'<i></i>'+gl:tool=='ball'?`<span class="hint">Basılı tut: top büyür. Bırak: olduğu yerde kalır.</span><i></i>${c}`:
 tool=='sticker'?t().st.map(([n],i)=>`<button class="st" data-p="${i}" title="${n}" aria-label="${n}"><img style="width:100%;height:100%;pointer-events:none" alt="" src="${uri(svg(t().st[i][1]))}"></button>`).join(''):
 tool=='erase'?`${sz}<i></i><span class="hint">Çizimlerin üstünden geç, dökülsün. Top veya süse bir kez tıkla.</span>`:sel?m:'<span class="hint">Yaptığın bir parçayı tut ve sürükle. Büyütmek için tıkla.</span>';
 if(mode!='free'&&tr)prog()}
$('#dock').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.c)ci=+d.c;else if(d.g)gi=+d.g;else if(d.s)si=+d.s;else if(d.a)return act(d.a);else{if(d.p&&e.detail==0){keep();sel={k:'s',n:+d.p,x:R(-90,90),y:380,s:1.3,a:0,f:0};items.push(sel);changed()}return}const x=$('footer').scrollLeft;dock();$('footer').scrollLeft=x};
$('#dock').onpointerdown=e=>{const b=e.target.closest('.st');if(b)pull(e,+b.dataset.p)};
function act(k){if(k=='next')return newShape();const i=sel;if(!i)return;keep();if(k=='big')i.s=Math.min(6,i.s*1.12);if(k=='small')i.s=Math.max(.2,i.s/1.12);if(k=='left')i.a-=Math.PI/12;if(k=='right')i.a+=Math.PI/12;if(k=='flip')i.f=i.f?0:1;
 if(k=='copy'){sel={...i,x:i.x+50,y:i.y+30};items.push(sel)}if(k=='front')items=[...items.filter(o=>o!=i),i];if(k=='del'){items=items.filter(o=>o!=i);sel=null;dock()}changed()}
$('#tools').onclick=e=>{const b=e.target.closest('button');if(b)setTool(b.dataset.t)};
$('#modes').onclick=e=>{const b=e.target.closest('button');if(b)setMode(b.dataset.m)};
$('#themes').onclick=e=>{const b=e.target.closest('button');if(b)setTheme(b.dataset.h)};
function setMode(m){mode=m;won=false;tr=null;targets=[];fly.forEach(f=>f.d&&delete f.d.f);fly=[];sel=null;dirty=true;$('#win').hidden=true;$('#tools').hidden=m!='free';['undo','redo','sym','idea','clear'].forEach(k=>$('#a-'+k).hidden=m!='free');press('#modes button',b=>b.dataset.m==m);hush();if(m!='free')newShape();else dock()}
function setTheme(k){th=k;ci=0;gi=-1;hist=[];fut=[];deb=[];const r=document.documentElement.style;r.setProperty('--deep',t().deep);r.setProperty('--mid',t().mid);r.setProperty('--acc',t().acc);
 items=scenes[k]?.items||starter();press('#themes button',b=>b.dataset.h==k);bgImg=new Image;bgImg.onload=backdrop;bgImg.src=uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900">${BG[k]()}</svg>`);
 refill();setMode(mode);btns();if(mode=='free'&&!scenes[k]?.touched)tell(t().say,14000);clearTimeout(sv);sv=setTimeout(store,500)}
$('#a-undo').onclick=()=>step(hist,fut);$('#a-redo').onclick=()=>step(fut,hist);
$('#a-sym').onclick=()=>{sym=sym==1?2:sym==2?6:1;$('#a-sym').setAttribute('aria-pressed',sym>1);$('#a-sym span').textContent=sym>1?'Ayna '+sym:'Ayna';if(tool!='draw')setTool('draw');tell(sym==1?'Ayna kapalı.':sym==2?'Bir tarafa çiz, öbür taraf da çizilsin!':'Kar tanesi gibi 6 köşeli çiz!',4000)};
$('#a-wind').onclick=()=>{gust=(Math.random()<.5?-1:1)*(calm?160:620);ping(-12,.06,.9,'triangle')};
let li=-1;$('#a-idea').onclick=()=>{li=(li+1)%t().ideas.length;tell(t().ideas[li],15000)};
$('#a-snd').onclick=e=>{sound=!sound;e.currentTarget.style.opacity=sound?1:.55;$('#a-snd span').textContent=sound?'Ses':'Sessiz'};
$('#a-clear').onclick=()=>{keep();items.forEach(i=>burst(i.x,i.y,10));items=[];sel=null;changed();dock();tell('Tertemiz! Vazgeçersen "Geri al"a bas.',5000)};
let dl=null;window.claude?.use?.('downloads').then(d=>dl=d).catch(()=>{});
function shot(){if(dirty)redraw();const c=mk();c.width=cv.width;c.height=cv.height;const q=c.getContext('2d');q.drawImage(bgC,0,0);cam(q);for(const p of fall)if(p.z<.75)put(q,GL(p.g,p.c),p.x,p.y,p.r*2,p.a);q.setTransform(1,0,0,1,0,0);q.drawImage(ly,0,0);return c}
$('#a-photo').onclick=()=>{shot().toBlob(async b=>{const f='lapi.png';try{if(dl)await dl.save({filename:f,data:b});else if(!window.claude?.use){const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}else return tell('Bu görünümde resim kaydedilemiyor.');tell('Resmin hazır!',4000)}catch{tell('Resim kaydedilmedi.',4000)}},'image/png')};
addEventListener('keydown',e=>{if(mode!='free'||!$('#panel').hidden)return;const k=e.key;if((e.ctrlKey||e.metaKey)&&k.toLowerCase()=='z'){e.preventDefault();e.shiftKey?step(fut,hist):step(hist,fut)}else if((e.ctrlKey||e.metaKey)&&k.toLowerCase()=='y'){e.preventDefault();step(fut,hist)}
 else if(k>='1'&&k<='5')setTool(['draw','ball','sticker','move','erase'][k-1]);else if(sel&&(k=='Delete'||k=='Backspace'))act('del');
 else if(sel&&k.startsWith('Arrow')){e.preventDefault();if(!e.repeat)keep();sel.x+=k=='ArrowLeft'?-8:k=='ArrowRight'?8:0;sel.y+=k=='ArrowUp'?-8:k=='ArrowDown'?8:0;changed()}});

/* ---------- Çizim döngüsü ---------- */
function backdrop(){const q=bgC.getContext('2d');bgC.width=cv.width;bgC.height=cv.height;if(!bgImg?.complete||!bgImg.naturalWidth)return;const k=Math.max(cv.width/1600,cv.height/900);q.drawImage(bgImg,(cv.width-1600*k)/2,cv.height-900*k,1600*k,900*k)}
function size(){const b=$('#stage').getBoundingClientRect(),o=vw;if(!b.width||!b.height)return;cw=b.width;ch=b.height;dpr=Math.min(devicePixelRatio||1,1.5);sc=Math.min(ch/900,cw/520);
 if(ch/sc>900)sc=ch/900;vw=cw/sc;cv.width=ly.width=cw*dpr;cv.height=ly.height=ch*dpr;backdrop();dirty=true;if(Math.abs(o-vw)>60)refill()}
let pt=0,tick=0;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-pt)/1000||.016);pt=now;tick+=dt;gust*=1-dt*.9;wind=Math.sin(tick*.25)*14+gust;
 const sp=t().speed*(calm?.4:1),dir=t().dir;
 for(const p of fall){const dx=p.x-ptr.x,dy=p.y-ptr.y,q=dx*dx+dy*dy;if(q<19600){const k=(1-q/19600)*5;p.vx+=ptr.vx*k;p.vy+=ptr.vy*k}
  p.vx*=1-dt*2;p.vy*=1-dt*2;p.x+=((wind+Math.sin(tick+p.h)*16)*p.z+p.vx)*dt;p.y+=(sp*p.z*dir+p.vy)*dt;p.a+=p.va*dt;
  if(dir>0?p.y>930:p.y<-30)drop(p);if(p.x>vw/2+30)p.x=-vw/2-20;if(p.x<-vw/2-30)p.x=vw/2+20}
 ptr.vx*=.85;ptr.vy*=.85;
 if(cur?.hold){cur.r=Math.min(165,cur.r+dt*34);dirty=true;if(cur.r<165&&Math.random()<dt*28)summon(cur)}
 if(dirty)redraw();
 g.setTransform(1,0,0,1,0,0);g.drawImage(bgC,0,0);cam(g);
 for(const p of fall)if(p.z<.75)put(g,GL(p.g,p.c),p.x,p.y,p.r*2,p.a);
 g.setTransform(1,0,0,1,0,0);g.drawImage(ly,0,0);cam(g);
 if(mode=='free'&&tool=='draw'&&sym>1){g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=3;g.setLineDash([4,14]);g.lineCap='round';for(let k=0;k<sym/2;k++){const a=sym==2?0:k*Math.PI/3;g.beginPath();g.moveTo(CX-Math.sin(a)*390,CY-Math.cos(a)*390);g.lineTo(CX+Math.sin(a)*390,CY+Math.cos(a)*390);g.stroke()}g.setLineDash([])}
 if(mode=='trace'&&tr){const r=7+Math.sin(tick*4)*1.5;g.fillStyle='#fff';g.strokeStyle=t().deep;g.lineWidth=4;for(const p of tr.p)if(!p.on){g.beginPath();g.arc(p.x,p.y,r,0,TAU);g.stroke();g.fill()}}
 for(const p of fall)if(p.z>=.75)put(g,GL(p.g,p.c),p.x,p.y,p.r*2,p.a);
 fly=fly.filter(f=>{f.t+=dt*3;const k=Math.min(1,f.t),e=1-(1-k)**3,[x,y]=f.d?xf(f.it,f.d):[f.it.x,f.it.y];if(k>=1){if(f.d){delete f.d.f;cam(L);dot(L,f.it,f.d)}return false}
  put(g,GL(f.g,f.c),f.sx+(x-f.sx)*e+Math.sin(k*Math.PI)*24,f.sy+(y-f.sy)*e,(f.r+((f.d?f.d.r:5)-f.r)*e)*2,k*5);return true});
 if(!won)for(const o of targets){o.y+=o.v*dir*dt;o.x+=Math.sin(tick*1.5+o.h)*40*dt;if(dir>0?o.y>960:o.y<-60)aim(o);g.fillStyle='rgba(255,255,255,.28)';g.beginPath();g.arc(o.x,o.y,o.r+12+Math.sin(tick*5+o.h)*5,0,TAU);g.fill();g.fillStyle=t().deep;g.beginPath();g.arc(o.x,o.y,o.r+4,0,TAU);g.fill();g.strokeStyle='#fff';g.lineWidth=5;g.stroke();put(g,GL(o.g,o.c),o.x,o.y,o.r*1.45,Math.sin(tick*2+o.h)*.3)}
 deb=deb.filter(d=>{d.vy+=720*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.a+=d.va*dt;put(g,d.im,d.x,d.y,d.w,d.a);return d.y<1050});
 if(sel&&mode=='free'){g.strokeStyle='#fff';g.lineWidth=5;g.setLineDash([14,12]);g.lineDashOffset=calm?0:-tick*30;g.beginPath();g.arc(sel.x,sel.y,rad(sel)+12,0,TAU);g.stroke();g.setLineDash([])}
 if(ptr.y>0&&mode=='free'&&(tool=='erase'||tool=='draw')){g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.arc(ptr.x,ptr.y,tool=='erase'?[26,44,72][si]:SIZE[si]+4,0,TAU);g.stroke()}}

/* ---------- Başlangıç ---------- */
function load(){scenes={};let s;try{s=JSON.parse(localStorage.getItem(KEY))}catch{}
 if(s?.scenes){scenes=s.scenes;for(const c of Object.values(scenes))c.items?.forEach(i=>{delete i.hold;i.d?.forEach(d=>delete d.f)})}
 return T[s?.th]?s.th:th}
/* galeri.js'in kullandığı kapı */
window.Lapi={
 /* her oyuncunun kendi çizim alanı olur */
 setPlayer(id){const k=id?'lapi-cizim-'+id:KEY0;if(k==KEY)return;clearTimeout(sv);store();KEY=k;const n=load();mode='free';setTheme(n);setMode('free');setTool('draw')},
 forget(id){try{localStorage.removeItem('lapi-cizim-'+id)}catch{}},
 canShare:()=>mode=='free'&&items.length>0,
 /* sergi için küçük resim: en çok 640x480 JPEG */
 picture(){const c=shot(),h=480,w=Math.min(640,Math.round(c.width*h/c.height)),o=mk();o.width=w;o.height=h;const k=h/c.height;o.getContext('2d').drawImage(c,(w-c.width*k)/2,0,c.width*k,h);return o.toDataURL('image/jpeg',.8)}};
size();const ro=new ResizeObserver(size);ro.observe($('#stage'));setTheme(load());setTool('draw');btns();requestAnimationFrame(frame);
addEventListener('pagehide',store);
window.claude?.hot?.snapshot?.(()=>{store();return{}});
}
