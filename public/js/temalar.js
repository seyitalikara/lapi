/* Lapi temaları: yağan parçacıklar, süsler, fikirler, şekiller ve arka planlar.
   Yeni tema eklemek için T ve BG nesnelerine aynı adla birer kayıt ekleyin. */
const $=s=>document.querySelector(s), TAU=Math.PI*2, R=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const svg=(b,w=100,h=100)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w*3}" height="${h*3}">${b}</svg>`;
const uri=s=>'data:image/svg+xml,'+encodeURIComponent(s);
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const spin=(n,b)=>rep(n,i=>`<g transform="rotate(${i*360/n} 50 50)">${b}</g>`);
const STAR='M50 6 63 37 96 40 71 62 79 95 50 77 21 95 29 62 4 40 37 37Z';

/* ---------- Parçacıklar: @c seçilen renktir ---------- */
const line=(w,b)=>`<g fill="none" stroke="@c" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${b}</g>`;
const eye=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x}" cy="${y}" r="${r*.55}" fill="#231d55"/>`;
const T={
kar:{name:'Kar',deep:'#2a2467',mid:'#4a3f9c',acc:'#f0445f',dir:1,speed:62,
 cols:['#ffffff','#a9dcff','#ff7d92','#ffd35c','#b7a5ff','#7fe3bd'],
 gl:[line(6,spin(6,'<path d="M50 50V8M38 14 50 27 62 14"/>')),
  `<circle cx="50" cy="50" r="38" fill="@c"/><circle cx="60" cy="62" r="24" fill="#4a5bb0" opacity=".13"/><circle cx="38" cy="36" r="10" fill="#fff" opacity=".8"/>`,
  line(7,spin(6,'<path d="M50 50V10"/>')+'<path d="M50 28 69 39V61L50 72 31 61V39Z"/>'),
  `<path d="${STAR}" fill="@c" stroke="@c" stroke-width="6" stroke-linejoin="round"/>`,
  spin(6,'<path d="M50 50 41 26 50 6 59 26Z" fill="@c"/>')],
 ball:'<circle cx="34" cy="70" r="4" fill="#8fa3e0" opacity=".3"/><circle cx="62" cy="34" r="3" fill="#8fa3e0" opacity=".3"/><circle cx="66" cy="66" r="5" fill="#8fa3e0" opacity=".25"/><path d="M22 52q8 6 16 1M50 84q9 1 15-4" stroke="#8fa3e0" stroke-width="2.5" fill="none" opacity=".35" stroke-linecap="round"/>',
 st:[['Havuç','<path d="M14 40Q8 58 24 64L94 56 24 34Q17 33 14 40Z" fill="#ff8a2b"/><path d="M12 56Q16 63 24 64L94 56 50 58Z" fill="#d95f10"/><path d="M34 38v9M52 43v8" stroke="#d95f10" stroke-width="4" stroke-linecap="round"/>'],
  ['Göz','<circle cx="50" cy="50" r="30" fill="#231d55"/><circle cx="40" cy="38" r="10" fill="#fff"/><circle cx="61" cy="60" r="5" fill="#fff" opacity=".7"/>'],
  ['Gülüş','<path d="M12 36Q50 96 88 36" fill="none" stroke="#231d55" stroke-width="9" stroke-linecap="round"/>'],
  ['Şapka','<path d="M26 16h48l-4 54H30Z" fill="#30295f"/><path d="M58 16h16l-4 54H60Z" fill="#1f1945"/><path d="M29 52h42l-1 14H30Z" fill="#f0445f"/><rect x="6" y="66" width="88" height="14" rx="7" fill="#30295f"/>'],
  ['Bere','<path d="M16 66Q16 22 50 22T84 66Z" fill="#20a39e"/><path d="M50 22Q84 22 84 66H66Q66 30 50 22Z" fill="#14807c"/><rect x="10" y="62" width="80" height="20" rx="10" fill="#ffd35c"/><circle cx="50" cy="17" r="13" fill="#fff"/>'],
  ['Atkı','<path d="M62 44 80 92 58 96 46 48Z" fill="#c22b45"/><path d="M6 30Q50 52 94 30L96 50Q50 74 4 50Z" fill="#f0445f"/><path d="M24 38v21M50 43v22M76 38v21M56 74l17-4" stroke="#fff" stroke-width="6"/>'],
  ['Dal kol','<path d="M6 78 60 44 92 38M60 44 78 14M42 55 40 32" fill="none" stroke="#7a4a2b" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'],
  ['Düğme','<circle cx="50" cy="50" r="28" fill="#20a39e"/><circle cx="50" cy="50" r="19" fill="none" stroke="#14807c" stroke-width="4"/><circle cx="43" cy="50" r="4" fill="#0c4f4c"/><circle cx="57" cy="50" r="4" fill="#0c4f4c"/>'],
  ['Çam','<rect x="43" y="78" width="14" height="18" fill="#7a4a2b"/><path d="M50 4 72 34H62L80 58H68L88 82H12L32 58H20L38 34H28Z" fill="#1f8a6b"/><path d="M50 4 72 34H62L80 58H68L88 82H56Z" fill="#156a55"/><path d="M50 4 61 19Q50 27 39 19Z" fill="#fff"/>']],
 ideas:['Kardan bir ejderha yap. Kanatlarını unutma!','Kardan adamın evcil hayvanı nasıl olurdu?','Penguenlere kardan bir okul yap.','Kendi kar taneni tasarla: Ayna düğmesini 6 yap!','Uçan bir kızak çiz.'],
 say:'Kardan adamın burnu eksik! Süs düğmesine bas, havucu sürükle.',
 start:[['b',0,665,140,0],['b',0,468,100,0],['b',0,318,72,0],['s',6,150,440,1.5],['s',6,-150,440,1.5,1],['s',3,0,228,1.75],['s',1,-26,302,.36],['s',1,26,302,.36],['s',2,0,342,.6],['s',5,4,400,1.5],['s',7,0,490,.42],['s',7,0,535,.42]],
 shapes:[['Yıldız',STAR],['Kardan adam','M50 34A15 15 0 1 1 50.1 34M50 34A28 28 0 1 1 49.9 34M36 8H64M41 8V-6H59V8'],['Çam ağacı','M50 2 74 36H62L84 64H68L92 90H8L32 64H16L38 36H26Z']]},
tek:{name:'Teknoloji',deep:'#4a0f33',mid:'#7a1d4f',acc:'#0a93a8',dir:1,speed:80,
 cols:['#5ff0e0','#ffffff','#ffd84d','#ff8fb8','#a5f26b','#8fb4ff'],
 gl:[`<g stroke="@c" stroke-width="6" stroke-linecap="round"><path d="M34 6v88M50 6v88M66 6v88M6 34h88M6 50h88M6 66h88"/></g><rect x="20" y="20" width="60" height="60" rx="9" fill="@c"/><rect x="34" y="34" width="32" height="32" rx="4" fill="#3b0a28" opacity=".75"/>`,
  spin(8,'<rect x="42" y="4" width="16" height="24" rx="4" fill="@c"/>')+'<circle cx="50" cy="50" r="24" fill="none" stroke="@c" stroke-width="18"/>',
  line(10,'<path d="M10 40Q50 4 90 40M25 57Q50 34 75 57"/>')+'<circle cx="50" cy="78" r="10" fill="@c"/>',
  `<rect x="6" y="28" width="78" height="46" rx="10" fill="none" stroke="@c" stroke-width="8"/><rect x="87" y="42" width="9" height="18" rx="3" fill="@c"/><path d="M19 40h12v22H19zM38 40h12v22H38zM57 40h12v22H57z" fill="@c"/>`,
  `<path d="M24 8 80 56 54 59 68 90 54 96 41 65 24 82Z" fill="@c" stroke="@c" stroke-width="5" stroke-linejoin="round"/>`,
  line(10,'<path d="M30 24 8 50 30 76M70 24 92 50 70 76M58 16 42 84"/>')],
 ball:'<path d="M4 50h92M50 4v92" stroke="#000" opacity=".22" stroke-width="2.5"/><g fill="#000" opacity=".3"><circle cx="50" cy="16" r="3"/><circle cx="50" cy="84" r="3"/><circle cx="16" cy="50" r="3"/><circle cx="84" cy="50" r="3"/></g>',
 st:[['Anten','<path d="M50 94V36" stroke="#dfe6f5" stroke-width="8" stroke-linecap="round"/><path d="M34 94h32" stroke="#8b96b5" stroke-width="12" stroke-linecap="round"/><circle cx="50" cy="24" r="15" fill="#f0445f"/><circle cx="45" cy="19" r="5" fill="#fff"/>'],
  ['Işık göz','<circle cx="50" cy="50" r="38" fill="#20182e"/><circle cx="50" cy="50" r="27" fill="#5ff0e0"/><circle cx="50" cy="50" r="12" fill="#0a5d66"/><circle cx="40" cy="38" r="7" fill="#fff"/>'],
  ['Ekran ağız','<rect x="6" y="30" width="88" height="40" rx="12" fill="#20182e"/><path d="M16 50h12l7-10 10 20 9-20 9 20 7-10h14" fill="none" stroke="#5ff0e0" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>'],
  ['Kıskaç kol','<path d="M6 82 46 56" stroke="#8b96b5" stroke-width="15" stroke-linecap="round"/><circle cx="48" cy="54" r="13" fill="#dfe6f5"/><path d="M52 50Q50 18 78 12L76 28Q66 32 66 44Q78 44 84 34L96 44Q82 64 52 58Z" fill="#dfe6f5"/><path d="M66 44Q78 44 84 34L96 44Q82 64 52 58Z" fill="#aeb9d4"/>'],
  ['Tekerlek','<circle cx="50" cy="50" r="44" fill="#20182e"/><circle cx="50" cy="50" r="27" fill="#dfe6f5"/><circle cx="50" cy="50" r="9" fill="#0a93a8"/>'+spin(5,'<circle cx="50" cy="32" r="4.500" fill="#8b96b5"/>')],
  ['Kulaklık','<path d="M16 62V50a34 34 0 0 1 68 0v12" fill="none" stroke="#ffd84d" stroke-width="10"/><rect x="6" y="54" width="22" height="34" rx="10" fill="#0a93a8"/><rect x="72" y="54" width="22" height="34" rx="10" fill="#077283"/>'],
  ['Ampul','<path d="M50 6a32 32 0 0 1 18 58l-2 10H34l-2-10A32 32 0 0 1 50 6Z" fill="#ffd84d"/><path d="M40 40l10 10 10-10M50 50v22" fill="none" stroke="#c98a00" stroke-width="4"/><rect x="34" y="76" width="32" height="8" rx="4" fill="#dfe6f5"/><rect x="39" y="87" width="22" height="7" rx="3" fill="#8b96b5"/>'],
  ['Düğme paneli','<rect x="8" y="22" width="84" height="56" rx="12" fill="#dfe6f5"/><circle cx="28" cy="42" r="9" fill="#f0445f"/><circle cx="50" cy="42" r="9" fill="#ffd84d"/><circle cx="72" cy="42" r="9" fill="#0a93a8"/><path d="M22 64h56" stroke="#8b96b5" stroke-width="6" stroke-linecap="round"/>'],
  ['Pervane','<path d="M50 50Q26 26 4 46 24 62 50 50ZM50 50Q74 26 96 46 76 62 50 50Z" fill="#8fb4ff"/><circle cx="50" cy="50" r="9" fill="#20182e"/><path d="M50 58v36" stroke="#dfe6f5" stroke-width="8"/>']],
 ideas:['Ödev yapan değil, kurabiye pişiren bir robot yap.','Geleceğin arabasını tasarla. Tekerleği olmasa da olur!','Robotun köpeği nasıl görünürdü?','Dişlilerden bir kelebek yap.','Uzaktan kumandalı bir ev çiz.'],
 say:'Robotun anteni kayıp! Süs düğmesine bas, anteni başına tak.',
 start:[['b',0,615,135,1],['b',0,410,98,0],['s',3,185,560,1.7],['s',3,-185,560,1.7,1],['s',1,-38,390,.6],['s',1,38,390,.6],['s',2,0,450,.95],['s',7,0,610,1.25],['s',4,-74,745,1],['s',4,74,745,1]],
 shapes:[['Kalp','M50 90Q4 56 8 30 14 4 36 10 47 14 50 28 53 14 64 10 86 4 92 30 96 56 50 90Z'],['Robot','M28 14H72V46H28ZM50 14V0M22 52H78V88H22ZM22 58H8V78M78 58H92V78M34 88V100M66 88V100'],['Oyun kolu','M28 26H72Q92 26 96 58 98 84 84 84 74 84 66 66H34Q26 84 16 84 2 84 4 58 8 26 28 26ZM24 46H40M32 38V54']]},
uzay:{name:'Uzay',deep:'#17102e',mid:'#33215f',acc:'#e0407e',dir:1,speed:46,
 cols:['#fff3b8','#ffffff','#ff9d6b','#8fe8ff','#d7a2ff','#9df0a5'],
 gl:[`<path d="${STAR}" fill="@c" stroke="@c" stroke-width="6" stroke-linejoin="round"/>`,
  `<circle cx="50" cy="50" r="26" fill="@c"/><path d="M52 24a26 26 0 0 1-8 51 34 34 0 0 0 8-51Z" fill="#17102e" opacity=".25"/><ellipse cx="50" cy="50" rx="45" ry="13" fill="none" stroke="@c" stroke-width="6" transform="rotate(-20 50 50)"/>`,
  `<path d="M64 8A44 44 0 1 0 92 66 36 36 0 0 1 64 8Z" fill="@c"/>`,
  `<path d="M94 6 50 66 34 50Z" fill="@c" opacity=".55"/><circle cx="34" cy="66" r="22" fill="@c"/>`,
  `<path d="M50 2Q74 24 68 70H32Q26 24 50 2Z" fill="@c"/><path d="M32 48 14 78 32 72ZM68 48 86 78 68 72ZM40 76h20L50 98Z" fill="@c"/><circle cx="50" cy="36" r="9" fill="#17102e"/>`,
  '<path d="M50 4Q54 46 96 50 54 54 50 96 46 54 4 50 46 46 50 4Z" fill="@c"/>'],
 ball:'<path d="M8 34Q50 48 92 34M4 54Q50 70 96 54M14 74Q50 88 86 74" stroke="#17102e" stroke-width="6" opacity=".17" fill="none"/><circle cx="34" cy="60" r="6" fill="#17102e" opacity=".2"/><circle cx="64" cy="28" r="4" fill="#17102e" opacity=".2"/>',
 st:[['Uzaylı gözü','<ellipse cx="50" cy="50" rx="42" ry="36" fill="#fff"/><circle cx="50" cy="52" r="22" fill="#e0407e"/><circle cx="50" cy="52" r="11" fill="#17102e"/><circle cx="42" cy="42" r="6" fill="#fff"/>'],
  ['Kocaman ağız','<path d="M8 32H92Q86 82 50 82T8 32Z" fill="#5a1038"/><path d="M20 32h14l-7 15ZM66 32h14l-7 15Z" fill="#fff"/><path d="M28 72Q50 52 72 72 50 90 28 72Z" fill="#ff7aa8"/>'],
  ['Antenler','<path d="M38 94Q34 50 18 26M62 94Q66 50 82 26" fill="none" stroke="#9df0a5" stroke-width="7" stroke-linecap="round"/><circle cx="17" cy="20" r="12" fill="#e0407e"/><circle cx="83" cy="20" r="12" fill="#e0407e"/>'],
  ['Halka','<ellipse cx="50" cy="50" rx="46" ry="14" fill="none" stroke="#ffcf70" stroke-width="8"/><ellipse cx="50" cy="50" rx="36" ry="8" fill="none" stroke="#e0407e" stroke-width="3"/>'],
  ['Alev','<path d="M50 98Q10 60 26 10 38 26 50 8 62 26 74 10 90 60 50 98Z" fill="#ff7a3c"/><path d="M50 82Q30 56 40 28 46 38 50 30 54 38 60 28 70 56 50 82Z" fill="#fff3b8"/>'],
  ['Kanat','<path d="M6 90 14 40Q40 8 94 8L64 90Z" fill="#c9cdf0"/><path d="M6 90 34 48 94 8 64 90Z" fill="#9398cf"/><path d="M12 90h50" stroke="#e0407e" stroke-width="9"/>'],
  ['Pencere','<circle cx="50" cy="50" r="42" fill="#c9cdf0"/><circle cx="50" cy="50" r="30" fill="#2f63c4"/><path d="M28 56A24 24 0 0 1 52 28" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>'],
  ['Bayrak','<path d="M20 6V96" stroke="#c9cdf0" stroke-width="7" stroke-linecap="round"/><path d="M24 10Q46 0 62 12T94 14V54Q78 62 62 52T24 50Z" fill="#e0407e"/><path d="M58 18l5 10 11 1-8 7 2 11-10-6-10 6 2-11-8-7 11-1Z" fill="#fff"/>'],
  ['Uzaylı','<ellipse cx="50" cy="42" rx="34" ry="36" fill="#9df0a5"/><path d="M28 78h44l6 20H22Z" fill="#5fb877"/><ellipse cx="36" cy="44" rx="9" ry="13" fill="#17102e" transform="rotate(-18 36 44)"/><ellipse cx="64" cy="44" rx="9" ry="13" fill="#17102e" transform="rotate(18 64 44)"/><path d="M42 65q8 6 16 0" fill="none" stroke="#17102e" stroke-width="4" stroke-linecap="round"/>']],
 ideas:['Kimsenin bilmediği bir gezegen yap ve adını koy.','Dondurma satan bir uzay gemisi tasarla.','Yıldızlardan yeni bir takımyıldız çiz.','Üç gözlü bir uzaylı ailesi yap.','Ayda bir oyun parkı kur.'],
 say:'Bu gezegen göremiyor! Süs düğmesine bas, ona göz tak. Bir tane, belki üç tane?',
 start:[['b',0,470,165,4],['s',3,0,580,4.2],['s',2,0,262,1.7],['s',1,0,490,1.2],['b',-240,245,46,2],['s',7,120,265,1.05]],
 shapes:[['Ay','M62 6A46 46 0 1 0 94 66 38 38 0 0 1 62 6Z'],['Roket','M50 0Q76 26 70 76H30Q24 26 50 0ZM30 52 10 86 30 78M70 52 90 86 70 78M40 82 50 100 60 82M50 28A9 9 0 1 1 49.900 28'],['Uçan daire','M30 40Q32 12 50 12T70 40M4 54Q8 40 50 40T96 54Q92 70 50 70T4 54M34 72 22 98M66 72 78 98']]},
deniz:{name:'Deniz',deep:'#053e63',mid:'#0a6f9c',acc:'#e8552d',dir:-1,speed:58,
 cols:['#d5fbff','#ffd35c','#ff9a7a','#ff9ed0','#8ff5cf','#c5b8ff'],
 gl:[`<circle cx="50" cy="50" r="40" fill="@c" opacity=".3"/><circle cx="50" cy="50" r="40" fill="none" stroke="@c" stroke-width="7"/><path d="M26 46A26 26 0 0 1 44 26" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`,
  `<path d="M66 50 96 24V76Z" fill="@c"/><ellipse cx="42" cy="50" rx="38" ry="27" fill="@c"/><circle cx="24" cy="44" r="6" fill="#053e63"/><path d="M42 38q10 12 0 24" stroke="#053e63" stroke-width="4" fill="none" opacity=".5"/>`,
  `<path d="M50 90 10 52Q8 14 50 10 92 14 90 52Z" fill="@c"/><path d="M50 86V18M44 82 26 26M56 82 74 26" stroke="#053e63" stroke-width="4" opacity=".4"/>`,
  `<path d="${STAR}" fill="@c" stroke="@c" stroke-width="12" stroke-linejoin="round"/><g fill="#053e63" opacity=".35"><circle cx="50" cy="52" r="5"/><circle cx="50" cy="28" r="4"/><circle cx="30" cy="46" r="4"/><circle cx="70" cy="46" r="4"/></g>`,
  '<path d="M50 4Q84 48 80 66A31 31 0 0 1 20 66Q16 48 50 4Z" fill="@c"/><path d="M34 66q2 14 14 16" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/>'],
 ball:'<g fill="none" stroke="#053e63" stroke-width="3" opacity=".2"><path d="M30 30q10 10 20 0t20 0M20 48q10 10 20 0t20 0 20 0M30 66q10 10 20 0t20 0"/></g>',
 st:[['Balık gözü','<circle cx="50" cy="50" r="38" fill="#fff"/><circle cx="55" cy="52" r="21" fill="#053e63"/><circle cx="47" cy="42" r="8" fill="#fff"/>'],
  ['Kuyruk','<path d="M6 50Q36 40 92 6 76 50 92 94 36 60 6 50Z" fill="#e8552d"/><path d="M6 50Q44 54 80 50 84 78 92 94 36 60 6 50Z" fill="#b93a18"/>'],
  ['Yüzgeç','<path d="M8 88Q20 20 84 8 66 46 92 88Z" fill="#e8552d"/><path d="M30 80Q36 48 60 30M54 82Q56 62 68 46" stroke="#b93a18" stroke-width="5" fill="none" stroke-linecap="round"/>'],
  ['Öpücük','<path d="M50 48Q36 24 18 38 24 50 50 50 76 50 82 38 64 24 50 48Z" fill="#ff5f8f"/><path d="M18 40Q26 76 50 76T82 40Q66 54 50 54T18 40Z" fill="#d93a6e"/>'],
  ['Taç','<path d="M8 26 30 50 50 14 70 50 92 26 84 84H16Z" fill="#ffd35c"/><path d="M50 14 70 50 92 26 84 84H50Z" fill="#edb02c"/><circle cx="50" cy="66" r="7" fill="#e8552d"/><circle cx="28" cy="68" r="5" fill="#0a6f9c"/><circle cx="72" cy="68" r="5" fill="#0a6f9c"/>'],
  ['Yosun','<g fill="none" stroke-linecap="round" stroke-width="12"><path d="M36 96Q18 76 36 56T34 12" stroke="#1fa37a"/><path d="M64 96Q84 80 66 62T72 32" stroke="#137a5b"/></g>'],
  ['Kabuk','<path d="M50 92 10 54Q8 14 50 10 92 14 90 54Z" fill="#ff9ed0"/><path d="M50 88V16M43 82 26 26M57 82 74 26" stroke="#c95a96" stroke-width="5"/>'],
  ['Kol','<path d="M8 20Q60 10 58 46T86 82" fill="none" stroke="#c5b8ff" stroke-width="18" stroke-linecap="round"/><g fill="#8b76e0"><circle cx="30" cy="22" r="4"/><circle cx="52" cy="34" r="4"/><circle cx="60" cy="56" r="4"/><circle cx="74" cy="74" r="4"/></g>'],
  ['Şnorkel','<path d="M80 6V52Q80 88 50 88" fill="none" stroke="#ffd35c" stroke-width="10" stroke-linecap="round"/><rect x="4" y="30" width="66" height="38" rx="17" fill="#e8552d"/><rect x="12" y="38" width="50" height="22" rx="11" fill="#bdf2ff"/>']],
 ideas:['Denizin dibinde yaşayan nazik bir canavar yap.','Baloncuklardan bir denizaltı tasarla.','Ahtapota kaç kol lazım? Sen karar ver!','Balıklar için bir şato yap.','Yunusla kedi karışımı bir canlı çiz.'],
 say:'Balığın kuyruğu kopmuş! Süs düğmesine bas, kuyruğu yerine tak.',
 start:[['b',0,430,150,1],['s',2,40,268,1.5],['s',0,-78,390,.75],['s',3,-138,475,.6],['s',5,-250,720,2],['s',5,270,730,1.700],['s',4,-52,262,1]],
 shapes:[['Damla','M50 2Q90 52 84 72A35 35 0 0 1 16 72Q10 52 50 2Z'],['Balık','M4 50Q34 14 70 46L96 24V76L70 54Q34 86 4 50ZM24 42A4 4 0 1 1 23.900 42'],['Yelkenli','M4 72H96L80 94H20ZM48 66V4L12 66ZM56 66V16L88 66Z']]}};

/* ---------- Sahneler (1600x900) ---------- */
const dots=(n,f,h,a=1)=>rep(n,()=>`<circle cx="${R(0,1600)|0}" cy="${R(0,h)|0}" r="${R(1,3).toFixed(1)}" fill="${f}" opacity="${(R(.3,1)*a).toFixed(2)}"/>`);
const grad=(id,...s)=>`<linearGradient id="${id}" x2="0" y2="1">${s.map((c,i)=>`<stop offset="${i/(s.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const pine=(x,y,s,a,b)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-150 34-96H20L50-50H32L66 0H-66L-32-50H-50L-20-96H-34Z" fill="${a}"/><path d="M0-150 34-96H20L50-50H32L66 0H8Z" fill="${b}"/><path d="M0-150 17-122Q0-108-17-122Z" fill="#fff"/></g>`;
const hut=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-80 0V-70H80V0Z" fill="#8c3f63"/><path d="M20 0V-70H80V0Z" fill="#6f2c50"/><path d="M40-150h24v60H40Z" fill="#6f2c50"/><path d="M-104-62 0-146 104-62Q92-50 78-62 60-48 44-62 20-46 0-62-22-46-44-62-62-48-78-62-94-50-104-62Z" fill="#fff"/><path d="M-56-46h34v28h-34ZM34-46h32v28H34Z" fill="#ffd98a"/><path d="M-10 0V-44H18V0Z" fill="#4a1c3a"/></g>`;
const BG={
kar:()=>grad('a','#2b2a78','#6a479f','#d9709a')+grad('b','#ffffff','#b9c4f5')+grad('c','#9c93de','#7f73c9')+`<rect width="1600" height="900" fill="url(#a)"/>${dots(90,'#fff',420)}<circle cx="1180" cy="170" r="70" fill="#fff4dc"/><circle cx="1206" cy="156" r="62" fill="#41347f"/>
<path d="M0 640 180 430 300 540 470 360 660 590 830 440 990 580 1190 380 1380 560 1500 460 1600 550V900H0Z" fill="#7a5fb0"/><path d="M470 360 540 445 490 435 455 470 420 416ZM1190 380 1262 452 1210 446 1170 480 1138 440ZM180 430 232 477 190 480 146 470Z" fill="#e9dcff"/>
<path d="M0 670Q260 560 560 660T1120 640 1600 620V900H0Z" fill="url(#c)"/>${[60,150,1010,1090,1540].map((x,i)=>pine(x,680,.7+i%2*.25,'#4b4a9c','#3b3a86')).join('')}${hut(400,700,.85)}${hut(1270,690,1)}
<path d="M0 770Q340 660 760 745T1600 700V900H0Z" fill="url(#b)"/>${pine(120,800,1.35,'#1f7a7a','#145e64')}${pine(1490,790,1.6,'#1f7a7a','#145e64')}<path d="M0 860Q500 800 900 850T1600 830V900H0Z" fill="#fff"/>`,
tek:()=>grad('a','#3d0a2b','#8a2358')+`<rect width="1600" height="900" fill="url(#a)"/><g fill="none" stroke="#b53b78" stroke-width="6" stroke-linejoin="round" opacity=".75">${rep(16,i=>{const x=40+i*102,y=120+(i*137)%360,d=i%2?60:-60;return `<path d="M${x} 0V${y}l${d} 60v${110+(i*61)%130}"/><circle cx="${x+d}" cy="${y+182+(i*61)%130}" r="11"/>`})}</g>
<g transform="translate(300 300)"><rect x="-120" y="-90" width="240" height="180" rx="22" fill="#5c1640"/><rect x="-100" y="-72" width="200" height="144" rx="12" fill="#0a6f80"/><path d="M-70-30H20M-70 0H50M-70 30H-10" stroke="#5ff0e0" stroke-width="10" stroke-linecap="round"/></g>
<g transform="translate(1310 330)"><rect x="-70" y="-120" width="140" height="240" rx="24" fill="#5c1640"/><rect x="-56" y="-100" width="112" height="190" rx="10" fill="#c8447f"/><circle cy="-10" r="34" fill="#ffd84d"/><path d="M-10-26 18-10-10 8Z" fill="#5c1640"/></g>
<path d="M0 720H1600V900H0Z" fill="#2b0620"/><path d="M0 720H1600V742H0Z" fill="#e8649f"/>${rep(12,i=>`<rect x="${30+i*134}" y="${600+i*53%60}" width="96" height="${120-i*53%60}" rx="8" fill="#4a0f35"/>${rep(3,j=>`<rect x="${44+i*134+j*26}" y="${616+i*53%60}" width="14" height="14" rx="3" fill="${['#5ff0e0','#ffd84d','#ff8fb8'][(i+j)%3]}"/>`)}`)}<g stroke="#7a1d4f" stroke-width="5">${rep(17,i=>`<path d="M${i*100} 742 ${(i-8)*190+800} 900"/>`)}<path d="M0 790H1600M0 846H1600"/></g>`,
uzay:()=>grad('a','#120b29','#3a2068','#7a2f7c')+grad('p','#ffb35c','#e0567a')+grad('g','#8c5fb8','#4a2c78')+`<rect width="1600" height="900" fill="url(#a)"/>${dots(240,'#fff',760)}<path d="M-50 420Q500 120 1650 260L1650 330Q600 260-50 560Z" fill="#c86bd0" opacity=".16"/>
<circle cx="1270" cy="270" r="150" fill="url(#p)"/><path d="M1128 222Q1270 262 1412 222M1120 280Q1270 330 1420 280M1142 348Q1270 384 1398 348" stroke="#b8385f" stroke-width="16" opacity=".5" fill="none"/><path d="M1290 121A150 150 0 0 1 1230 415 190 190 0 0 0 1290 121Z" fill="#3a1048" opacity=".3"/><ellipse cx="1270" cy="280" rx="245" ry="46" fill="none" stroke="#ffd9a0" stroke-width="14" transform="rotate(-14 1270 280)" stroke-dasharray="560 340" stroke-dashoffset="-40"/>
<circle cx="270" cy="230" r="62" fill="#5fb8c9"/><path d="M270 168A62 62 0 0 1 250 289 84 84 0 0 0 270 168Z" fill="#17305e" opacity=".4"/><circle cx="246" cy="214" r="11" fill="#3a8a9f"/><circle cx="278" cy="256" r="8" fill="#3a8a9f"/>
<path d="M0 760 220 660 420 740 640 680 900 750 1180 660 1400 740 1600 690V900H0Z" fill="#5a3388"/><path d="M0 810Q420 720 860 790T1600 770V900H0Z" fill="url(#g)"/>${[[180,840,70],[520,820,40],[980,850,90],[1380,830,56]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.24}" fill="#38205f"/><ellipse cx="${x}" cy="${y+4}" rx="${r*.86}" ry="${r*.16}" fill="#2a1749"/>`).join('')}`,
deniz:()=>grad('a','#17b0c4','#0a74a8','#073c72')+grad('s','#f3cf8e','#c98f56')+`<rect width="1600" height="900" fill="url(#a)"/><g fill="#d5fbff" opacity=".12"><path d="M180 0H330L160 900H-160ZM620 0H700L760 900H480ZM1020 0H1200L1500 900H1160Z"/></g>
<path d="M0 640Q160 520 330 620T640 640 980 600 1300 590 1600 640V900H0Z" fill="#0b5a8c"/><g transform="translate(1260 610)" fill="#084a78"><path d="M-150 60V-90H-110V-40H-60V-150L0-210 60-150V-40H110V-90H150V60Z"/><path d="M-20 60V0Q0-26 20 0V60Z" fill="#17b0c4"/><circle cy="-110" r="16" fill="#17b0c4"/></g>
<path d="M0 790Q400 710 820 775T1600 750V900H0Z" fill="url(#s)"/>${[[90,800,'#e8552d'],[210,790,'#e0508e'],[1420,790,'#e8552d'],[1540,790,'#8b5fd0']].map(([x,y,c],i)=>`<g transform="translate(${x} ${y}) scale(${1+i%2*.3})" stroke="${c}" stroke-width="22" stroke-linecap="round" fill="none"><path d="M0 0V-110M0-30Q-46-40-44-92M0-50Q44-60 42-120M-44-60Q-70-66-68-96"/></g>`).join('')}<g fill="none" stroke="#1fa37a" stroke-width="16" stroke-linecap="round"><path d="M330 800Q300 740 330 690T322 580M370 804Q400 760 372 716T384 640M1330 800Q1300 750 1330 700T1318 610"/></g><ellipse cx="560" cy="850" rx="60" ry="20" fill="#a8703f" opacity=".5"/><ellipse cx="1080" cy="840" rx="80" ry="22" fill="#a8703f" opacity=".5"/>`};
