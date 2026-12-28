const rust=matchMedia('(prefers-reduced-motion:reduce)').matches,$=s=>[...document.querySelectorAll(s)],een=s=>document.querySelector(s),en=document.documentElement.lang==='en',taal=(nl,eng)=>en?eng:nl;
const luister=(f,...n)=>n.forEach(x=>addEventListener(x,f,{passive:true}));

// veer: loopt vloeiend naar een doel, even snel op een scherm van 60 als van 144 beelden per seconde. k = traagheid in ms
const veer=(k,doe)=>{let nu=0,doel=0,loopt=false,t0=0;const stap=t=>{nu+=(doel-nu)*(1-Math.exp(-Math.min(50,Math.max(0,t-t0))/k));t0=t;if(Math.abs(doel-nu)<.001)nu=doel;doe(nu);if(nu!==doel)requestAnimationFrame(stap);else loopt=false};
 return{naar(d){doel=d;if(!loopt&&nu!==d){loopt=true;t0=performance.now();requestAnimationFrame(stap)}},zet(d){nu=doel=d;doe(d)}}};
// volgt de muis, zonder randen: de beweging hangt enkel af van waar de muis staat. Voorbij de rand van het vak dooft ze uit over 'rand' pixels,
// dus er is nergens een sprong, ook niet als je er snel overheen gaat, scrolt of het venster verlaat. x en y gaan van -1 tot 1
const muis=!rust&&matchMedia('(hover:hover) and (pointer:fine)').matches,volgers=[];
let mx=0,my=0,binnen=false,gepland=false;
const grens=(v,a,b)=>Math.min(b,Math.max(a,v));
const zoek=()=>{gepland=false;for(const v of volgers){if(!v.zicht||!v.mag())continue;let tx=0,ty=0;
 if(binnen){const r=v.vak.getBoundingClientRect(),[a,b]=v.vak.style.translate.split(' ').map(parseFloat),l=r.left-(a||0),t=r.top-(b||0);
  const ver=Math.hypot(Math.max(l-mx,0,mx-l-r.width),Math.max(t-my,0,my-t-r.height)),q=grens(1-ver/v.rand,0,1),s=q*q*(3-2*q);
  if(r.width&&r.height){tx=grens((mx-l)/r.width*2-1,-1,1)*s;ty=grens((my-t)/r.height*2-1,-1,1)*s}}
 v.naar(tx,ty)}};
const plan=()=>{if(!gepland){gepland=true;requestAnimationFrame(zoek)}};
if(muis){addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;mx=e.clientX;my=e.clientY;binnen=true;plan()},{passive:true});
 const uit=()=>{binnen=false;plan()};document.documentElement.addEventListener('pointerleave',uit);addEventListener('blur',uit);luister(plan,'scroll','resize')}
const volgMuis=(vak,k,rand,doe,mag=()=>true)=>{if(!muis)return;
 // 2 veren na elkaar: de beweging start zacht en stopt zacht, hoe snel de muis ook gaat
 let x=0,y=0,ax=0,ay=0,dx=0,dy=0,loopt=false,t0=0;
 const stap=t=>{const f=1-Math.exp(-grens(t-t0,0,50)/k);t0=t;ax+=(dx-ax)*f;ay+=(dy-ay)*f;x+=(ax-x)*f;y+=(ay-y)*f;
  if(Math.abs(dx-x)+Math.abs(dy-y)+Math.abs(dx-ax)+Math.abs(dy-ay)<.002){x=ax=dx;y=ay=dy;loopt=false}doe(x,y);if(loopt)requestAnimationFrame(stap)};
 const v={vak,rand,mag,zicht:false,naar(a,b){dx=a;dy=b;if(!loopt&&(x!==a||y!==b)){loopt=true;t0=performance.now();requestAnimationFrame(stap)}}};volgers.push(v);
 new IntersectionObserver(l=>{v.zicht=l.at(-1).isIntersecting;if(v.zicht)plan();else v.naar(0,0)},{rootMargin:'100px'}).observe(vak);
 addEventListener('resize',()=>doe(x,y))};

// menubalk: smaller en van glas zodra je scrolt; witte letters enkel als hij volledig boven groen of zwart hangt
const kop=een('.kop'),vlakken=$('[data-vlak]');
const onder=y=>vlakken.filter(v=>{const r=v.getBoundingClientRect();return r.top<=y&&r.bottom>=y}).at(-1)?.dataset.vlak;
const stand=()=>{const r=kop.getBoundingClientRect();kop.classList.toggle('compact',scrollY>24);kop.classList.toggle('licht',!(onder(r.top+2)==='donker'&&onder(r.bottom)==='donker'))};
luister(stand,'scroll','resize');stand();
const pops=$('.pop'),dicht=(op,terug)=>pops.forEach(d=>{if(d.open&&d!==op){d.open=false;if(terug)d.firstElementChild.focus()}});
document.addEventListener('click',e=>dicht(e.target.closest('.paneel a')?null:e.target.closest('.pop')));
addEventListener('keydown',e=>{if(e.key==='Escape')dicht(null,true)});
// menu op gsm vult het scherm: de pagina erachter is dan niet bereikbaar, en op een breed scherm sluit het vanzelf
const menu=een('.menu');if(menu){menu.addEventListener('toggle',()=>$('main,footer,.balk').forEach(e=>e.inert=menu.open));matchMedia('(max-width:900px)').addEventListener('change',()=>menu.open=false)}

// wisselende woorden: blijven wisselen zolang ze in beeld zijn. Tijd per beurt in ms, de beweging van 700 ms zit erin
// wil de bezoeker minder beweging (op Windows: animatie-effecten uit), dan wisselen ze ook, maar vervagen ze ter plaatse (stijl.css)
$('[data-wissel]').forEach(w=>{const l=[...w.children],hero=w.classList.contains('rolvak');let n=0,klok=0;
 const breed=()=>{if(hero)w.style.width=l[n].offsetWidth+'px'};document.fonts.ready.then(breed);luister(breed,'resize');
 const volgende=()=>{if(document.hidden)return;const oud=l[n],b=l[n=(n+1)%l.length];l.forEach(x=>{if(x!==oud&&x.classList.contains('weg1')){x.style.transition='none';x.classList.remove('weg1');x.offsetWidth;x.style.transition=''}});oud.classList.replace('aan','weg1');b.classList.add('aan');breed()};
 // hero: vast ritme. Titel onderaan: een langere zin blijft iets langer staan, de eerste iets korter want die staat er al
 const duur=()=>hero?2500:2300+28*l[n].textContent.length,plan=t=>klok=setTimeout(()=>{volgende();plan(duur())},t);
 new IntersectionObserver(e=>{clearTimeout(klok);if(e.at(-1).isIntersecting)plan(duur()-(hero?0:500))},{threshold:.4}).observe(w)});

// kmo of innovatieteam: 1 keuze voor de hele pagina, ze blijft bewaard in de browser. Nog niets gekozen: kmo
const SL='ante-groep',wortel=document.documentElement;let gekozen=null;try{gekozen=localStorage.getItem(SL)}catch{}
const toonKeuze=()=>{$('[data-groep]:not(html)').forEach(b=>b.setAttribute('aria-pressed',b.dataset.groep===(wortel.dataset.groep||'k')));$('[data-naar]').forEach(a=>a.dataset.naar===gekozen?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))};
const kies=k=>{const anders=k!==(wortel.dataset.groep||'k');gekozen=k;try{localStorage.setItem(SL,k)}catch{}wortel.dataset.groep=k;toonKeuze();
 if(anders){dispatchEvent(new Event('resize'));if(!rust)$(`[data-voor=${k}]:not(.drie)`).forEach(e=>e.animate({opacity:[0,1],transform:['translateY(10px)','none']},{duration:420,easing:'cubic-bezier(.22,1,.36,1)'}))}};
$('[data-groep]:not(html)').forEach(b=>b.addEventListener('click',()=>kies(b.dataset.groep)));$('[data-naar]').forEach(a=>a.addEventListener('click',()=>kies(a.dataset.naar)));toonKeuze();

// beelden die iets uitleggen spelen 1 keer af zodra ze in beeld zijn
const kijk=(sel,opt)=>{const io=new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),opt);$(sel).forEach(e=>io.observe(e))};
kijk('.kijk:not(.plaats,.overlap)',{threshold:.35});

// hero blijft hangen terwijl het witte vel erover schuift
const plak=()=>$('.plak').forEach(e=>e.style.setProperty('--plak',innerHeight-e.offsetHeight+'px'));luister(plak,'resize');plak();document.fonts.ready.then(plak);

// missie: 1 harde lijn over de tekst, regel na regel
const zin=een('.zin');if(zin){let regels=[],breed=innerWidth;
 const woorden=[...zin.childNodes].flatMap(n=>n.textContent.trim().split(/\s+/).filter(Boolean).map(w=>[w,n.nodeName==='B']));
 const splits=()=>{zin.innerHTML=woorden.map(([w])=>`<i>${w}</i>`).join(' ');const r=[];let y=null;[...zin.children].forEach((w,n)=>{if(w.offsetTop!==y){y=w.offsetTop;r.push([])}r.at(-1).push(woorden[n])});
  zin.innerHTML=r.map(l=>`<span class="regel">${l.map(([w,s])=>s?`<b>${w}</b>`:w).join(' ')}</span>`).join(' ');regels=[...zin.children];
  // waar de streep onder deze regel begint en stopt
  regels.forEach(e=>{const s=e.querySelectorAll('b'),v=e.getBoundingClientRect(),d=x=>(x-v.left)/v.width*100+'%';if(s.length){e.style.setProperty('--ga',d(s[0].getBoundingClientRect().left));e.style.setProperty('--gb',d(s[s.length-1].getBoundingClientRect().right))}})};
 // de lijn start als de zin goed in beeld komt en is klaar terwijl ze nog volledig zichtbaar is. Alles hangt af van de hoogte van het scherm en van de zin zelf
 const lijn=veer(90,p=>{let op=p*regels.reduce((s,e)=>s+e.offsetWidth,0);regels.forEach(e=>{e.style.setProperty('--p1',Math.min(100,Math.max(0,op/e.offsetWidth*100))+'%');op-=e.offsetWidth})});
 const waar=()=>{const r=zin.getBoundingClientRect(),van=innerHeight*.8,tot=Math.max(104,innerHeight*.62-r.height);return rust?1:Math.min(1,Math.max(0,(van-r.top)/(van-tot)))},lees=()=>lijn.naar(waar());
 luister(lees,'scroll');luister(()=>{if(innerWidth!==breed){breed=innerWidth;splits()}lijn.zet(waar())},'resize');document.fonts.ready.then(()=>{splits();lijn.zet(waar())})}

// cases: de band schuift hier beeld per beeld, niet met een CSS-animatie: die tekent Safari onregelmatig terwijl je scrolt.
// Laptop: 1 ronde in 60 s. Gsm en tablet: 45 px per seconde. Traag bij hover met de muis, stil bij toetsenbord.
// Tijdens het scrollen blijft de snelheid gelijk, pas als de pagina stilstaat telt waar de muis staat
const strook=een('#cases');if(strook&&!rust){const baan=een('.baan'),band=een('.band'),smal=matchMedia('(hover:none),(max-width:760px)');
 let x=0,rond=0,tempo=1,over=false,focus=false,scrolt=0,veeg=0,raak=false,zicht=false,loopt=false,t0=0;
 const meet=()=>{rond=band.firstElementChild.getBoundingClientRect().width},toon=()=>band.style.transform=`translate3d(${-x}px,0,0)`;
 const stap=t=>{if(!zicht){loopt=false;return}const dt=grens(t-t0,0,50);t0=t;if(!scrolt)tempo+=((focus||veeg?0:over?.3:1)-tempo)*(1-Math.exp(-dt/200));
  if(rond){x=(x+tempo*dt*(smal.matches?.045:rond/60000))%rond;toon()}requestAnimationFrame(stap)};
 // met de vinger geveegd: tel dat bij de plaats van de band zodra het vegen stopt, dan kan je blijven vegen. Tijdens het vegen staat de band zelf stil
 const neem=()=>{veeg=0;if(raak||focus||!baan.scrollLeft||!rond)return;x=(x+baan.scrollLeft)%rond;toon();baan.scrollLeft=0};
 band.style.animation='none';band.style.willChange='transform';meet();luister(meet,'resize');
 luister(()=>{clearTimeout(scrolt);scrolt=setTimeout(()=>scrolt=0,150)},'scroll');
 baan.addEventListener('scroll',()=>{clearTimeout(veeg);veeg=setTimeout(neem,200)},{passive:true});
 baan.addEventListener('touchstart',()=>{raak=true},{passive:true});['touchend','touchcancel'].forEach(n=>baan.addEventListener(n,()=>{raak=false;clearTimeout(veeg);veeg=setTimeout(neem,200)},{passive:true}));
 baan.onpointerenter=e=>{over=e.pointerType!=='touch'};baan.onpointerleave=()=>{over=false};
 baan.addEventListener('focusin',e=>{focus=e.target.matches(':focus-visible')});baan.addEventListener('focusout',()=>{focus=false;neem()});
 new IntersectionObserver(l=>{zicht=l.at(-1).isIntersecting;if(zicht&&!loopt){loopt=true;t0=performance.now();requestAnimationFrame(stap)}},{rootMargin:'100px'}).observe(baan)}

// snijmat licht op rond de muis
const buiten=new IntersectionObserver(l=>l.forEach(x=>x.target.classList.toggle('weg',!x.isIntersecting)));
$('.groenvlak').forEach(v=>{const k=v.querySelector('.volg');buiten.observe(v);v.addEventListener('pointermove',e=>{const r=k.getBoundingClientRect();v.classList.add('muis');k.style.setProperty('--x',e.clientX-r.left+'px');k.style.setProperty('--y',e.clientY-r.top+'px')});v.addEventListener('pointerleave',()=>v.classList.remove('muis'))});

// herkenning: staat het laatste punt op gelijke hoogte met de titel, dan maakt de titel woord per woord plaats voor de volgende. Het scrollen stuurt de beweging
const herken=een('.herken');if(herken){const tw=een('.tweeling'),koppen=[...tw.children],zinnen=koppen.map(k=>k.textContent.trim()),lijst=herken.querySelector('ul'),laatste=lijst.lastElementChild;let rollen=[[],[]],nu=0,breed=0;
 const splits=()=>{const groot=innerWidth>900;koppen.forEach((k,n)=>{if(!groot){k.textContent=zinnen[n];rollen[n]=[];return}
   k.innerHTML=zinnen[n].split(/\s+/).map(w=>`<span class="woord">${w}</span>`).join(' ');rollen[n]=[...k.children]});
  laatste.style.setProperty('--hoog',Math.max(...koppen.map(k=>k.offsetHeight))+'px');herken.classList.add('klaar')};
 // eerst verdwijnt de oude lijn, dan pas komt de nieuwe: op elk moment leesbaar, ook als je stopt met scrollen
 const zacht=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
 const teken=()=>rollen.forEach((l,n)=>l.forEach((e,i)=>{const q=n?1-zacht((nu-.3-i/l.length*.5)/.2):zacht((nu-i/l.length*.45)/.13);
  e.style.opacity=1-q;e.style.transform=q?`translateY(${(n?.3:-.3)*q}em)`:'';e.style.filter=q?`blur(${q*6}px)`:''}));
 const rol=veer(96,v=>{nu=v;teken()});
 const lees=()=>{if(!rollen[0].length)return;const reis=parseFloat(getComputedStyle(lijst,'::after').height)||400,boven=parseFloat(getComputedStyle(tw).top)||0;
  const p=(boven+laatste.offsetHeight+reis-lijst.getBoundingClientRect().bottom)/(reis*.72);if(rust)rol.zet(+(p>.5));else rol.naar(Math.min(1,Math.max(0,p)))};
 const klaar=()=>{if(breed!==innerWidth){breed=innerWidth;splits()}lees();teken()};document.fonts.ready.then(klaar);luister(lees,'scroll');luister(klaar,'resize')}

// 2 grote bewegingen: 1 keer, pas als de bezoeker er echt bij stilstaat (het beeld staat midden in het scherm). Daarna volgen ze heel licht de muis
const speelAf=(vak,beeld,duur,doe,tot=.66)=>{if(rust){vak.classList.add('in');return}let wacht=0,los=false;
 const goed=()=>{const r=beeld.getBoundingClientRect(),m=(r.top+r.height/2)/innerHeight;return m>.18&&m<tot};
 const kijken=()=>{if(!goed()){clearTimeout(wacht);wacht=0}else if(!wacht)wacht=setTimeout(()=>{wacht=0;if(!goed())return;vak.classList.add('in');['scroll','resize'].forEach(n=>removeEventListener(n,kijken));setTimeout(()=>{los=true;vak.classList.add('los');plan()},duur)},120)};
 luister(kijken,'scroll','resize');kijken();volgMuis(beeld,130,220,doe,()=>los)};
const veld=een('.veld');if(veld)speelAf(een('.plaats'),veld,1700,(x,y)=>{const f=v=>v.toFixed(4)+'fr',smal=innerWidth<=760,r=smal?.6:.55,k=smal?[1]:[1,1];
 veld.style.gridTemplate=x||y?`${f(r+.17*y)} 4fr ${f(r-.17*y)}/${k.map(v=>f(v+.16*x)).join(' ')} ${smal?6:5}fr ${k.map(v=>f(v-.16*x)).join(' ')}`:''},.8);
const venn=een('.venn');if(venn){const g=n=>[...venn.querySelectorAll(n)],zet=(l,x,y)=>l.forEach(e=>e.style.transform=x||y?`translate(${x.toFixed(2)}px,${y.toFixed(2)}px)`:''),L=g('.links'),R=g('.rechts'),S=g('.samen'),M=g('.merk');
 speelAf(een('.overlap'),venn,2400,(x,y)=>{zet(L,x*8,y*6);zet(R,x*22,y*16);zet(S,x*14,y*10);zet(M,x*15,y*11)})}

// knoppen bewegen een paar pixels mee met de muis, de tekst iets meer dan de knop
$('.knop').forEach(k=>{const t=k.firstElementChild;volgMuis(k,55,28,(x,y)=>{k.style.translate=x||y?`${(x*5).toFixed(2)}px ${(y*4).toFixed(2)}px`:'';if(t)t.style.translate=x||y?`${(x*3).toFixed(2)}px ${(y*2).toFixed(2)}px`:''})});

// vragen schuiven open en dicht
$('.vragen details').forEach(d=>{const s=d.firstElementChild,v=d.querySelector('.antw'),t=v.firstElementChild;let a;
 s.addEventListener('click',e=>{if(rust)return;e.preventDefault();const open=!d.open||d.classList.contains('toe'),van=d.open?v.offsetHeight:0;a?.cancel();d.open=true;d.classList.toggle('toe',!open);const vol=v.scrollHeight,duur={duration:open?380:280,easing:'cubic-bezier(.22,1,.36,1)'};
  a=v.animate({height:[van+'px',(open?vol:0)+'px']},duur);t.animate(open?{transform:['translateY(-12px)','none'],opacity:[van/vol,1]}:{transform:['none','translateY(-12px)'],opacity:[1,0]},duur);
  a.onfinish=()=>{if(!open){d.open=false;d.classList.remove('toe')}}})});

// 3 stappen: de lijn loopt mee met het scrollen
const stappen=een('.stappen');if(stappen){const lijn=een('.lijn'),nrs=[...stappen.querySelectorAll('.nr')];
 const loop=()=>{const s=stappen.getBoundingClientRect(),m=nrs.map(n=>{const r=n.getBoundingClientRect();return r.top+r.height/2}),van=m[0],tot=m.at(-1);lijn.style.top=van-s.top+'px';lijn.style.height=tot-van+'px';
  const p=rust?1:Math.min(1,Math.max(0,(innerHeight*.6-van)/(tot-van)));lijn.style.setProperty('--v',p);nrs.forEach((n,i)=>n.parentElement.classList.toggle('aan',rust||m[i]<=innerHeight*.6+1))};
 luister(loop,'scroll','resize');document.fonts.ready.then(loop);addEventListener('load',loop);loop()}

// contact: 5 vragen, daarna meteen de agenda met bovenaan de schakelaar naar opgebeld worden
const vak=een('.vraagvak');if(vak){const st=[...vak.querySelectorAll('.stap')],rail=een('.rail'),terug=een('.terug'),over=een('.over'),teller=een('.teller'),weg=[];let nu=0,bezig=false;
 const welk=p=>st.findIndex(s=>s.dataset.p===p),titels={afspraak:taal('Je gesprek','Your call'),klaar:taal('Klaar','Done')},vloei='cubic-bezier(.22,1,.36,1)';
 const kopje=()=>{const p=st[nu].dataset.p,vraag=p[0]==='v';teller.textContent=vraag?taal(`Vraag ${nu+1} van 5`,`Question ${nu+1} of 5`):titels[p];terug.classList.toggle('weg',!weg.length);over.classList.toggle('weg',!vraag);vak.classList.toggle('breed',p==='afspraak');vak.style.setProperty('--deel',vraag?(nu+1)/6:1)};
 const groei=h=>{if(!rust)rail.animate({height:[h+'px',rail.offsetHeight+'px']},{duration:420,easing:vloei})};
 const komt=(l,x)=>{if(!rust)l.forEach((e,i)=>e.animate({opacity:[0,1],transform:[`translateX(${x}px)`,'none']},{duration:420,delay:i*40,easing:vloei,fill:'backwards'}))};
 const naarBoven=()=>{const r=vak.getBoundingClientRect();if(r.top<0)scrollTo({top:scrollY+r.top-104,behavior:rust?'auto':'smooth'})};
 const toon=async(n,kant=1)=>{if(bezig||n===nu)return;bezig=true;const oud=st[nu],nieuw=st[n],h=rail.offsetHeight;
  if(!rust)await oud.animate({opacity:[1,0],transform:['none',`translateX(${-32*kant}px)`]},{duration:180,easing:'ease-in',fill:'forwards'}).finished;
  oud.hidden=true;oud.getAnimations().forEach(x=>x.cancel());nieuw.hidden=false;nu=n;kopje();if(nieuw.dataset.p==='afspraak'){stuurVragen();if(!een('#agendavak').hidden)agenda()}
  groei(h);komt([...nieuw.querySelectorAll('h3,.opties>*,h3~.klein,textarea,.verder,.keuze,[role=tabpanel],h3~p')],40*kant);
  nieuw.querySelector('h3').focus({preventScroll:true});naarBoven();bezig=false};
 const verder=n=>{if(bezig)return;weg.push(nu);if(st[n].dataset.p[0]==='v')stuurVragen('bezig');toon(n)};
 // antwoord kiezen gaat meteen door. Bij "Iets anders" schuift eerst een veld open
 st.forEach((s,i)=>{const knoppen=[...s.querySelectorAll('.opties>button')],eigen=s.querySelector('.eigen');
  knoppen.forEach(b=>b.onclick=()=>{if(bezig)return;knoppen.forEach(x=>x.setAttribute('aria-pressed',x===b));s.querySelector('input[type=hidden]').value=b.dataset.waarde||b.textContent;const h=rail.offsetHeight,anders=b.hasAttribute('data-anders');
   if(eigen&&eigen.hidden===anders){eigen.hidden=!anders;b.setAttribute('aria-expanded',anders);if(anders){groei(h);komt([eigen],0)}}
   if(anders)eigen.querySelector('input').focus();else setTimeout(()=>verder(i+1),rust?0:160)});
  eigen?.querySelector('input').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();verder(i+1)}})});
 vak.querySelectorAll('.verder').forEach(b=>b.onclick=()=>verder(nu+1));
 terug.onclick=()=>{if(!bezig&&weg.length)toon(weg.pop(),-1)};
 over.onclick=()=>{if(bezig)return;const s=st[nu];s.querySelectorAll('.opties>button').forEach(b=>b.setAttribute('aria-pressed',false));const e=s.querySelector('.eigen');if(e){e.hidden=true;e.querySelector('input').value=''}s.querySelectorAll('input[type=hidden],textarea').forEach(f=>f.value='');verder(nu+1)};
 st[0].hidden=false;kopje();
 // schakelaar: zelf een moment kiezen of opgebeld worden
 const tabs=[...vak.querySelectorAll('[role=tab]')],kies=(t,focus)=>{const h=rail.offsetHeight;tabs.forEach(x=>{const aan=x===t;x.setAttribute('aria-selected',aan);x.tabIndex=aan?0:-1;document.getElementById(x.getAttribute('aria-controls')).hidden=!aan});
  een('.keuze').style.setProperty('--kant',tabs.indexOf(t));if(focus)t.focus();groei(h);komt([document.getElementById(t.getAttribute('aria-controls'))],tabs.indexOf(t)?24:-24);if(t===tabs[0])agenda()};
 tabs.forEach((t,i)=>{t.onclick=()=>{if(t.getAttribute('aria-selected')!=='true')kies(t)};t.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();kies(tabs[1-i],true)}}});
 // antwoorden bewaren na elke vraag, alles van 1 bezoeker onder 1 code: naar het Google-script uit de map koppeling. Zolang er geen adres is, wordt er niets verstuurd
 const adres=vak.dataset.koppeling,code=(crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2,10)).slice(0,18);let vorige='',nr=0;
 const waarde=n=>vak.elements[n]?.value.trim()||'';
 const antwoorden=()=>[1,2,3,4].map(i=>({keuze:waarde('vraag-'+i),eigen:waarde('vraag-'+i)==='Iets anders'?waarde('eigen-'+i):''})).concat({keuze:'',eigen:waarde('vraag-5')});
 const stuur=async(soort,extra={})=>{if(!adres)return false;const stop=new AbortController(),t=setTimeout(()=>stop.abort(),15000);
  try{const r=await fetch(adres,{method:'POST',keepalive:true,body:JSON.stringify({soort,code,nr:++nr,website:waarde('website'),antwoorden:antwoorden(),...extra}),signal:stop.signal});if(!(await r.json()).ok)throw Error('geweigerd');return true}finally{clearTimeout(t)}};
 const stuurVragen=(soort='vragen')=>{const a=antwoorden(),nieuw=soort+JSON.stringify(a);if(nieuw===vorige||!a.some(x=>x.keuze||x.eigen))return;vorige=nieuw;stuur(soort).catch(()=>{vorige=''})};
 // na het boeken: de kop en de tekst veranderen, de bevestiging van cal.com blijft eronder staan
 const staatVast=()=>{const s=st[welk('afspraak')],p=een('#agendavak>.tekst');s.querySelector('h3').textContent=taal('Je gesprek staat vast','Your call is booked');p.textContent=taal('Je krijgt een bevestiging per mail. We lezen je antwoorden op voorhand, zodat we meteen kunnen beginnen.','You get a confirmation by email. We read your answers beforehand, so we can start right away.');p.setAttribute('role','status');een('.keuze').hidden=een('#agendavak>.klein').hidden=true;weg.length=0;kopje();naarBoven()};
 // de agenda laadt pas als iemand zover is
 let geladen=false,geboekt=null;const agenda=()=>{if(geladen)return;geladen=true;
  (function(C,A,L){let p=(a,ar)=>a.q.push(ar),d=C.document;C.Cal=C.Cal||function(){let cal=C.Cal,ar=arguments;if(!cal.loaded){cal.ns={};cal.q=cal.q||[];d.head.appendChild(d.createElement('script')).src=A;cal.loaded=true}if(ar[0]===L){const api=function(){p(api,arguments)},n=ar[1];api.q=api.q||[];if(typeof n==='string'){cal.ns[n]=cal.ns[n]||api;p(cal.ns[n],ar);p(cal,['initNamespace',n])}else p(cal,ar);return}p(cal,ar)}})(window,'https://app.cal.com/embed/embed.js','init');
  Cal('init','gesprek',{origin:'https://cal.com'});Cal.ns.gesprek('inline',{elementOrSelector:'#agenda',config:{layout:'month_view',theme:'light',duration:'30'},calLink:vak.dataset.cal});
  Cal.ns.gesprek('ui',{theme:'light',cssVarsPerTheme:{light:{'cal-brand':'#206A5B'}},hideEventTypeDetails:false,layout:'month_view'});
  ['bookingSuccessfulV2','bookingSuccessful'].forEach(action=>Cal.ns.gesprek('on',{action,callback:e=>{const d=e.detail?.data||{},b=d.booking||{},wie=b.attendees?.[0]||{},r=b.responses||{},eerste=!geboekt;geboekt||={};
   // cal.com stuurt 2 berichten: het ene met het moment, het andere met de naam en het e-mailadres. Even wachten en samen bewaren
   const zet=(k,x)=>{if(!geboekt[k]&&typeof x==='string'&&x)geboekt[k]=x};zet('moment',d.startTime||b.startTime||d.date);zet('naam',wie.name||r.name);zet('email',wie.email||r.email);
   if(eerste){staatVast();setTimeout(()=>stuur('geboekt',geboekt).catch(()=>{}),800)}}}))};
 // gegevens nakijken en versturen
 const mis=f=>f.required&&!f.value.trim()||!f.checkValidity(),toonFout=f=>{const m=mis(f);f.toggleAttribute('aria-invalid',m);if(m)f.setAttribute('aria-invalid','true');document.getElementById('fout-'+f.name).hidden=!m;return m};
 const velden=[...vak.querySelectorAll('.veldje input')],status=een('.status'),knop=een('.stuur');velden.forEach(f=>f.oninput=()=>{if(f.hasAttribute('aria-invalid'))toonFout(f)});
 vak.addEventListener('submit',async e=>{e.preventDefault();if(st[nu].dataset.p!=='afspraak'||een('#belvak').hidden||knop.disabled)return;const fout=velden.filter(toonFout);if(fout.length)return fout[0].focus();
  status.textContent=taal('Even geduld, we versturen je gegevens.','One moment, we are sending your details.');knop.disabled=true;
  try{const ok=await stuur('bellen',{...Object.fromEntries(velden.map(f=>[f.name,f.value.trim()])),notitie:waarde('notitie')});if(ok){status.textContent='';weg.length=0;toon(welk('klaar'))}else throw Error('geen koppeling')}
  catch{status.textContent=taal('Het versturen lukte niet. Probeer opnieuw of mail naar hello@antedesign.be.','Sending did not work. Try again or email hello@antedesign.be.')}
  knop.disabled=false});
 een('.alsnog').onclick=()=>{kies(tabs[0]);toon(welk('afspraak'),-1)}}

// balk: de maand springt vanzelf mee. Er staat altijd de volgende maand, dus op de 1e verspringt hij. Enkel bij "case(s) in <maand>"
const maanden=taal('januari februari maart april mei juni juli augustus september oktober november december','January February March April May June July August September October November December').split(' '),
 balk=(een('.wissel>*')||een('.balk'))?.firstChild;if(balk){const m=maanden[(new Date().getMonth()+1)%12];balk.data=balk.data.replace(RegExp('(cases? in )('+maanden.join('|')+')'),'$1'+m)}

// witte balk: wisselt elke 8 seconden rustig tussen 2 berichten. Blijft staan onder de muis, bij toetsenbordgebruik en als de bezoeker geen beweging wil
$('.wissel').forEach(w=>{const l=[...w.children];let n=0;if(rust||l.length<2)return;
 setInterval(()=>{if(document.hidden||w.matches(':hover,:focus-within'))return;l[n].classList.remove('aan');l[n=(n+1)%l.length].classList.add('aan')},8000)});
