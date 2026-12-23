// Openingsanimatie van de startpagina. Aan of uit: intro.json, daarna python3 scripts/en.py.
// Alle woorden komen uit de pagina zelf (titel, tegels, stappen), dus ook de vertaling. Er wordt niets bewaard op het toestel.
(()=>{
const LAND=9200,html=document.documentElement,nav=performance.getEntriesByType?.('navigation')[0]?.type;
const eigen=()=>{try{return new URL(document.referrer).hostname.replace(/^www\./,'')===location.hostname.replace(/^www\./,'')}catch{return false}};
// enkel bij herladen of als je van buiten de site komt. Niet bij vorige/volgende, een anker of verminderde beweging
if(location.hash||!(nav==='reload'||nav==='navigate'&&!eigen())||matchMedia('(prefers-reduced-motion:reduce)').matches||!('inert' in html))return;
html.classList.add('opening-aan');
let laag,klaar=false,klokken=[],dicht=[],bewegingen=[];
const later=(f,ms)=>klokken.push(setTimeout(f,ms));
// bij herladen zet de browser je terug waar je was: tijdens de animatie blijft de pagina bovenaan staan
const boven=()=>{if(scrollY)scrollTo({top:0,behavior:'instant'})};
const einde=()=>{if(klaar)return;klaar=true;klokken.forEach(clearTimeout);dicht.forEach(e=>e.inert=false);bewegingen.forEach(b=>b.cancel());
 removeEventListener('keydown',toets,true);removeEventListener('scroll',boven);removeEventListener('resize',meet);
 html.classList.remove('opening-aan','opening-landt');laag?.remove()};
// overslaan: de laag is meteen weg. De plek van de knop vangt nog even een dubbele klik op, anders klik je op wat eronder staat
const over=()=>{if(klaar)return;const k=laag?.querySelector('.over-knop'),r=k?.getBoundingClientRect();einde();if(!r)return;
 const s=document.createElement('i');s.style.cssText=`position:fixed;z-index:1000;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;document.body.append(s);setTimeout(()=>s.remove(),400)};
const toets=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();over()}
 else if(/^(Arrow|Page|Home|End)/.test(e.key)||e.key===' '&&!e.target.closest?.('button'))e.preventDefault()};
// waar een deel van de pagina staat, zonder de beweging waarmee het zelf binnenkomt
const plaats=e=>{const r=e.getBoundingClientRect();return{x:r.left,y:r.top-new DOMMatrix(getComputedStyle(e).transform).m42,w:r.width,h:r.height}};
let meet=()=>{};
const bouw=()=>{const een=s=>document.querySelector(s),alle=s=>[...document.querySelectorAll(s)];
 laag=een('.opening');const h1=een('.hero h1'),wie=een('.overlap h2'),held=een('.plak'),vel=een('.vel'),logo=een('.kop .logo svg'),tegels=alle('.veld>*'),stappen=alle('.stappen ol>li');
 if(getComputedStyle(laag).position!=='fixed'||!h1||!wie||!held||!vel||!logo||tegels.length!==15||stappen.length!==3)throw 0;
 const maak=(soort,klas,...in_)=>{const e=document.createElement(soort);e.className=klas;e.append(...in_);return e},tekst=e=>e.textContent.trim();
 // woord per woord, vanaf een vast moment (in seconden)
 const woorden=(zin,van)=>maak('span','',...zin.split(/\s+/).flatMap((w,i)=>{const x=maak('i','',w);x.style.animationDelay=van+i*.08+'s';return i?[' ',x]:[x]}));
 // 15 tegels zoals verderop op de pagina, met enkel 4 kernwoorden en het product in het midden. Elke tegel is een vast vlak waarvan enkel
 // de uitsnede beweegt: niets verspringt, dus geen 'layout shift' voor Google. kant = afstand tot de rand, m = marge, g = tussenruimte
 const hoog=innerHeight>innerWidth,kol=hoog?3:5,rijen=15/kol,g=hoog?8:12;
 const som=l=>l.reduce((x,y)=>x+y,0),kant=(fr,i,m,g)=>{const d=som(fr.slice(0,i))/som(fr);return `calc(${(m+i*g-(2*m+(fr.length-1)*g)*d).toFixed(2)}px + ${(d*100).toFixed(3)}%)`};
 const zijden=(R,K,i,m,g)=>{const r=i/kol|0,k=i%kol;return[kant(R,r,m,g),kant([...K].reverse(),kol-1-k,m,g),kant([...R].reverse(),rijen-1-r,m,g),kant(K,k,m,g)]};
 const gelijk=n=>Array(n).fill(1),smal=hoog?[[.3,.3,5,.3,.3],[.24,5,.24]]:[[.3,3,.3],[.2,.2,5,.2,.2]],weg=hoog?[[0,0,1,0,0],[0,1,0]]:[[0,1,0],[0,0,1,0,0]];
 const rooster=maak('div','tegels',...tegels.flatMap((t,i)=>{const p=i===7,d=maak('div',p?'groen':''),rond=hoog?(p?28:16):p?36:24;
  const snij=(R,K,m,g,r=rond)=>`inset(${zijden(R,K,i,m,g).join(' ')} round ${r}px)`,start=snij(gelijk(rijen),gelijk(kol),12,g),half=snij(...smal,12,g),vol=snij(...weg,-48,0),e='cubic-bezier(.6,0,.15,1)';
  d.animate([[0,vol],[3500,vol,e],[4500,start],[5900,start,e],[6900,half],[7800,half,e],[8700,vol]].map(([t,clipPath,easing='linear'])=>({offset:t/8700,clipPath,easing})),{duration:8700,fill:'both'});
  if(![0,4,7,10,14].includes(i))return[d];
  const w=maak(p?'b':'span',p?'a':'',tekst(t)),z=zijden(gelijk(rijen),gelijk(kol),i,12,g);w.style.left=`calc(${z[3]} + var(--in))`;w.style.bottom=`calc(${z[2]} + var(--in))`;w.style.maxWidth=`calc(100% - ${z[1]} - ${z[3]} - 2*var(--in))`;
  w.animate({opacity:[0,1,1,0],offset:[0,.16,.86,1]},{duration:2000,delay:4200,fill:'both'});return[d,w]}));
 const belofte=maak('div','belofte',maak('p','titel',...[...h1.children].map((r,i)=>woorden(tekst(r),i?8:6.45))));
 const aanpak=maak('div','scene aanpak',maak('p','titel',woorden(tekst(wie),.25)),maak('div','rij',maak('i','streep'),...stappen.map((s,i)=>{const d=maak('div','',maak('b','a nr',tekst(s.querySelector('.nr'))),maak('strong','',tekst(s.querySelector('h3'))));d.style.setProperty('--s',1+i*.5+'s');return d})));
 const merk=logo.cloneNode(true);merk.setAttribute('class','merk-i');
 const doek=maak('div','doek',rooster,maak('i','mat rand'),merk,aanpak,belofte);doek.setAttribute('aria-hidden','true');
 // de titel, het raster en het logo liggen precies op die van de pagina: de titel van de animatie wordt zo de titel van de site
 meet=()=>{const zet=(n,e)=>{const p=plaats(e);for(const k in p)doek.style.setProperty(`--${n}${k}`,p[k]+'px')};zet('t',h1);zet('v',held);zet('l',logo)};
 meet();document.fonts.ready.then(()=>klaar||meet());addEventListener('resize',meet);
 laag.prepend(doek);
 const pagina=[...document.body.children].filter(e=>/^(A|P|HEADER|MAIN|FOOTER)$/.test(e.tagName));dicht=pagina;dicht.forEach(e=>e.inert=true);
 laag.querySelector('.over-knop').onclick=over;
 ['wheel','touchmove'].forEach(s=>laag.addEventListener(s,e=>e.preventDefault(),{passive:false}));
 // de site opent rond de titel: de witte balk zakt binnen, het witte vel schuift van onder naar boven, de rest van de kop komt erbij
 const land=()=>{html.classList.add('opening-landt');const duur=900,easing='cubic-bezier(.3,0,.1,1)',balk=een('.balk'),beweeg=(e,k,o)=>bewegingen.push(e.animate(k,{duration:duur,easing,fill:'both',...o}));
  if(balk)beweeg(balk,{transform:['translateY(-100%)','none']});
  beweeg(vel,{transform:[`translateY(${Math.max(0,innerHeight-plaats(vel).y)}px)`,'none']});
  alle('.plak .volg,.kop>ul,.kop .rechts').forEach(e=>beweeg(e,{opacity:[0,1]},{duration:500,delay:300}));
  alle('.hero>:not(h1)').forEach((e,i)=>beweeg(e,{opacity:[0,1],transform:['translateY(24px)','none']},{duration:600,delay:200+i*80}));
  later(einde,1000)};
 addEventListener('scroll',boven);boven();
 laag.classList.add('loopt');later(land,LAND)};
const start=()=>{if(klaar)return;if(document.hidden)return document.addEventListener('visibilitychange',start,{once:true});
 later(einde,LAND+2500);try{bouw()}catch{einde()}};
addEventListener('keydown',toets,true);
addEventListener('pagehide',einde);
// is de pagina na 2,5 seconden nog niet binnen, dan is de verbinding traag en komt er geen intro
const traag=setTimeout(einde,2500);
document.addEventListener('DOMContentLoaded',()=>{clearTimeout(traag);start()});
})();
