/* "Waar begin jij met AI?": de vragentool onderaan de contactpagina.
   Alle tekst staat in INHOUD, per taal. Keuzes worden als nummer bewaard en altijd in het Nederlands verstuurd, dan telt de spreadsheet ze samen.
   Hou de lijsten in beide talen dus even lang en in dezelfde volgorde. Versturen gebeurt via site.js (anteStuur). */
(()=>{const INHOUD={nl:{
 wie:{v:'Wat past bij jou?',o:['Kmo','Innovatieteam'],g:'Met hoeveel werken jullie?',m:['1 tot 9','10 tot 29','30 tot 49','50 tot 249','250 of meer']},
 werk:{
  kmo:{v:'Welk werk ben je het liefst kwijt?',k:'Dit ben je liefst kwijt',o:[
   ['Offertes en facturen maken','Klok 5 offertes. Noteer waar het wachten begint: bij jou, bij een collega of bij de klant.'],
   ['Gegevens overtypen','Volg 1 gegeven van begin tot einde. Tel hoe vaak iemand het opnieuw intypt.'],
   ['Info en bestanden zoeken','Kies 1 soort document. Spreek er 1 vaste plek en 1 vaste naam voor af.'],
   ['Mails beantwoorden','Schrijf de 5 vragen op die het vaakst terugkomen, met bij elke vraag 1 goed antwoord.'],
   ['Telkens hetzelfde uitleggen','Neem 1 uitleg op met je gsm. Laat AI er een stappenplan van maken en lees het na.'],
   ['Overleg zonder beslissing','Sluit elk overleg af met 2 vragen: wat beslisten we, en wie doet wat?']]},
  team:{v:'Waar verliezen jullie de meeste tijd?',k:'Hier verliezen jullie tijd',o:[
   ['Kiezen tussen ideeën','Laat 3 collega’s elk apart een top 3 maken. Leg ze naast elkaar.'],
   ['Uitzoeken wat de klant wil','Vraag 3 klanten waar ze tijd verliezen met je product. Vermeld AI niet.'],
   ['Prototypes maken en testen','Schrijf voor je volgende test in 1 zin op wat je wilt weten, en wanneer je stopt.'],
   ['Documenten bijwerken','Tel bij de volgende wijziging hoeveel documenten iemand moet aanpassen.'],
   ['Oude resultaten terugvinden','Geef je laatste 10 tests een datum en een besluit van 1 zin. Zet ze op 1 plek.'],
   ['Iedereen op 1 lijn krijgen','Laat 3 collega’s los van elkaar in 1 zin opschrijven wat het moet worden.']]}},
 winst:{v:'Wat wil je winnen?',k:'Dit wil je winnen',o:['Tijd','Geld','Energie','Toekomst']},
 ai:{v:'Wat doen jullie vandaag met AI?',k:'AI vandaag',
  kmo:['Nog niets','ChatGPT, Copilot of iets gelijkaardigs','Een tool die we kochten','Iets op maat','Een proef die stilviel','Dat weet ik eigenlijk niet'],
  team:['Nog niets','ChatGPT, Copilot of iets gelijkaardigs','Een tool die we kochten','Iets op maat','Een proef die stilviel','AI in ons eigen product']},
 open:{v:'Vertel het in je eigen woorden',
  kmo:[['Welk werk ligt stil als 1 collega 2 weken weg is?','Bv. de planning'],['Welke tool kochten jullie die bijna niemand gebruikt?','Bv. een CRM'],['Wat moet er over een jaar anders zijn?','Bv. geen werk in het weekend']],
  team:[['Welk goed idee ligt al te lang stil?','Bv. een slimme sensor'],['Welke AI-proef raakte nooit af?','Bv. een chatbot voor support'],['Wat wil je over een jaar kunnen, wat nu niet lukt?','Bv. elke week iets testen']]},
 tools:{verkoper:'5 vragen voor je AI-verkoper',bottleneck:'Vind je bottleneck',brein:'Begin je eigen bedrijfsbrein',prompts:'Betere prompts in 4 stappen',nieuws:'AI-nieuws van de maand'},
 t:{meer:'Kies er 1 of meer',vrij:'Vul in wat je wilt',volgende:'Volgende',over:'Sla over',kies:'Kies je tools',stuur:'Vraag ze aan',nog:n=>`Kies er nog ${n}`,terug:'Terug',vraag:n=>`Vraag ${n} van 5`,
  akkoord:'We bewaren je antwoorden na elke vraag. We gebruiken ze voor het gesprek en, zonder je naam, voor onderzoek.',privacy:'Lees het privacybeleid',privacyUrl:'/privacy/',
  bewaard:'Bewaard',overzicht:'Jouw overzicht',gratis:n=>`Gratis tool ${n}`,waar:'Waar mogen we het naartoe sturen?',waarom:'Binnen 1 werkdag mailen we je eerste stappen en 2 gratis tools.',
  mail:'E-mail',naam:'Naam (niet verplicht)',tel:'Telefoon (niet verplicht)',fout:'Vul een geldig e-mailadres in, zoals naam@bedrijf.be.',brief:'Schrijf me in voor de nieuwsbrief',of:'Of',gesprek:'plan meteen een gesprek',
  toolkop:'Je overzicht staat klaar.<br>Kies nog 2 gratis tools.',blad:n=>n===1?'1 pagina':`${n} pagina’s`,onderweg:'Onderweg naar Anté',
  klaar:n=>`Klaar${n}.<br>Download alles hier al.`,verstuurd:m=>`Binnen 1 werkdag mailen we je eerste stappen naar ${m}.`,mislukt:n=>`Klaar${n}.<br>Download alles hier.`,misluktUitleg:'Je aanvraag raakte niet verstuurd. Je overzicht en je tools staan hieronder. Lukt er iets niet? Mail naar hello@antedesign.be.',
  bekijk:'Bekijk',download:'Download',samen:'Samen bekijken?',duur:'30 minuten, gratis.',plan:'Plan een gesprek',pdf:'Bewaar als pdf',sluit:'Sluit',
  titel:'Waar begin jij met AI?',jullie:'Jullie',mensen:'mensen',begin:'Begin hier',standaard:'Kies 1 taak die elke week terugkomt. Klok ze 5 keer, dan weet je wat ze echt kost.',
  geen:'Dit zijn vaste tips bij je antwoorden, geen analyse van je bedrijf.',verder:'Wil je verder? Dan werken we de belangrijkste kans samen met je team uit. Je krijgt uitgewerkte documenten en een programma op maat. antedesign.be/contact'}},
en:{
 wie:{v:'Which one are you?',o:['SME','Innovation team'],g:'How many people work with you?',m:['1 to 9','10 to 29','30 to 49','50 to 249','250 or more']},
 werk:{
  kmo:{v:'Which work would you most like to lose?',k:'Work you want to lose',o:[
   ['Making quotes and invoices','Time 5 quotes. Note where the waiting starts: with you, with a colleague or with the customer.'],
   ['Retyping data','Follow 1 piece of data from start to finish. Count how often someone types it again.'],
   ['Looking for info and files','Pick 1 type of document. Agree on 1 fixed place and 1 fixed name for it.'],
   ['Answering emails','Write down the 5 questions that come back most often, with 1 good answer for each.'],
   ['Explaining the same thing again','Record 1 explanation on your phone. Let AI turn it into a step-by-step plan and check it.'],
   ['Meetings without a decision','End every meeting with 2 questions: what did we decide, and who does what?']]},
  team:{v:'Where do you lose the most time?',k:'Where you lose time',o:[
   ['Choosing between ideas','Have 3 colleagues each make a top 3 on their own. Put them side by side.'],
   ['Finding out what customers want','Ask 3 customers where they lose time with your product. Do not mention AI.'],
   ['Building and testing prototypes','Before your next test, write down in 1 sentence what you want to know, and when you stop.'],
   ['Updating documents','At the next change, count how many documents someone has to update.'],
   ['Finding old results','Give your last 10 tests a date and a 1-sentence conclusion. Put them in 1 place.'],
   ['Getting everyone aligned','Have 3 colleagues each write down in 1 sentence what it should become.']]}},
 winst:{v:'What do you want to gain?',k:'What you want to gain',o:['Time','Money','Energy','Future']},
 ai:{v:'What do you do with AI today?',k:'AI today',
  kmo:['Nothing yet','ChatGPT, Copilot or something similar','A tool we bought','Something custom-made','A trial that stalled','I don’t really know'],
  team:['Nothing yet','ChatGPT, Copilot or something similar','A tool we bought','Something custom-made','A trial that stalled','AI in our own product']},
 open:{v:'Tell us in your own words',
  kmo:[['Which work stops if 1 colleague is away for 2 weeks?','E.g. the planning'],['Which tool did you buy that hardly anyone uses?','E.g. a CRM'],['What should be different a year from now?','E.g. no work at weekends']],
  team:[['Which good idea has been waiting too long?','E.g. a smart sensor'],['Which AI trial was never finished?','E.g. a support chatbot'],['What do you want to be able to do in a year that you can’t do now?','E.g. test something every week']]},
 tools:{verkoper:'5 questions for your AI vendor',bottleneck:'Find your bottleneck',brein:'Start your own company brain',prompts:'Better prompts in 4 steps',nieuws:'AI news of the month'},
 t:{meer:'Choose 1 or more',vrij:'Fill in what you like',volgende:'Next',over:'Skip',kies:'Choose your tools',stuur:'Request them',nog:n=>`Choose ${n} more`,terug:'Back',vraag:n=>`Question ${n} of 5`,
  akkoord:'We save your answers after every question. We use them for the call and, without your name, for research.',privacy:'Read the privacy policy',privacyUrl:'/en/privacy/',
  bewaard:'Saved',overzicht:'Your overview',gratis:n=>`Free tool ${n}`,waar:'Where can we send it?',waarom:'Within 1 working day we email you your first steps and 2 free tools.',
  mail:'Email',naam:'Name (optional)',tel:'Phone (optional)',fout:'Enter a valid email address, like name@company.com.',brief:'Sign me up for the newsletter',of:'Or',gesprek:'book a call right away',
  toolkop:'Your overview is ready.<br>Choose 2 free tools.',blad:n=>(n===1?'1 page':`${n} pages`)+', in Dutch',onderweg:'On its way to Anté',
  klaar:n=>`Done${n}.<br>Download it all now.`,verstuurd:m=>`Within 1 working day we email your first steps to ${m}.`,mislukt:n=>`Done${n}.<br>Download it all here.`,misluktUitleg:'Your request could not be sent. Your overview and your tools are below. Something not working? Email hello@antedesign.be.',
  bekijk:'View',download:'Download',samen:'Go through it together?',duur:'30 minutes, free.',plan:'Book a call',pdf:'Save as PDF',sluit:'Close',
  titel:'Where do you start with AI?',jullie:'You',mensen:'people',begin:'Start here',standaard:'Pick 1 task that comes back every week. Time it 5 times, then you know what it really costs.',
  geen:'These are fixed tips based on your answers, not an analysis of your company.',verder:'Want to go further? We work out the most important opportunity together with your team. You get worked-out documents and a custom programme. antedesign.be/en/contact'}}};
// de downloads: naam van het bestand (pdf in /assets/downloads/tool/, beeld in /beeld/tool/) en het aantal pagina's. Het nieuws wisselt elke maand
const PDF={verkoper:['5-vragen-voor-je-ai-verkoper',1],bottleneck:['vind-je-bottleneck',2],brein:['begin-je-eigen-bedrijfsbrein',2],prompts:['betere-prompts-in-4-stappen',2],
 nieuwsKmo:['ai-nieuws-december-2026-kmo',2],nieuwsTeam:['ai-nieuws-december-2026-innovatieteam',2]};
const BEELD={kmo:'<svg aria-hidden="true" viewBox="35 51 350 267"><g transform="translate(0 -22)"><path pathLength="1" d="M70 176h150v92H70zM220 132h84v136h-84z"/><path pathLength="1" d="M70 176l36-24h114M220 132l36-24h84l-36 24M340 108v136l-36 24"/><path pathLength="1" d="M90 200h64v68H90zM90 217h64M90 234h64M90 251h64M172 200h30v26h-30z"/><path pathLength="1" d="M238 154h48v36h-48zM262 154v36M244 214h36v54h-36z"/><path pathLength="1" d="M40 268h340M70 298h150M70 290v16M220 290v16"/></g></svg>',
 team:'<svg aria-hidden="true" viewBox="60 14 320 310"><path pathLength="1" d="M130 60l170-34v120H130zM130 74l170-34M288 146L150 262h150M272 146L132 262"/><circle pathLength="1" cx="312" cy="284" r="28"/><circle pathLength="1" cx="312" cy="284" r="7"/><path pathLength="1" d="M132 262v50h24v-50M70 312h300M88 60v202M80 60h16M80 262h16"/></svg>'},
 TEKEN=['<circle cx="32" cy="32" r="21"/><path d="M32 19v13l8 5"/>','<path d="M11 47l15-15 9 8 18-23M41 17h12v12"/>','<path d="M36 11L17 36h14l-3 17 19-26H33z"/>','<path d="M9 45h46M18 45a14 14 0 0128 0M32 16v8M14 25l5 5M50 25l-5 5"/>'];
const kaart=document.getElementById('t-kaart');
if(kaart){
const I=INHOUD[document.documentElement.lang==='en'?'en':'nl'],NL=INHOUD.nl,T=I.t,rust=matchMedia('(prefers-reduced-motion:reduce)').matches,
 $=(s,e=kaart)=>e.querySelector(s),$$=(s,e=kaart)=>[...e.querySelectorAll(s)],esc=t=>{const d=document.createElement('div');d.textContent=t;return d.innerHTML},wacht=ms=>new Promise(r=>setTimeout(r,ms));
const pijl=(d,k='')=>`<svg class="t-pijl${k}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`,VOORUIT='M4 12h16M14 6l6 6-6 6',TERUG='M20 12H4M10 6l-6 6 6 6',
 LOGO='<svg viewBox="0 0 228.7 72.3" role="img" aria-label="Anté" fill="currentColor"><use href="#woordmerk"/></svg>',VINK='<span class="t-vink"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.5 3.5L13 4.5"/></svg></span>';
// n = scherm: 0 tot 4 vragen, 5 bewaard en e-mail, 6 tools kiezen, 7 klaar. ver = het verste scherm, zo zien we waar iemand stopt
const S={n:0,ver:0,wie:'',maat:-1,werk:[],winst:[],ai:[],open:['','',''],mail:'',tel:'',naam:'',brief:false,tools:[]};let bezig=null,straksNog=false,vers=false,zend=null,gelukt=true,vorige='',straks;
const G=()=>S.wie||'kmo',pdf=id=>{const [f,n]=PDF[id==='nieuws'?(G()==='kmo'?'nieuwsKmo':'nieuwsTeam'):id];return{url:`/assets/downloads/tool/${f}.pdf`,bestand:f+'.pdf',beeld:`/beeld/tool/${f}.webp`,n}},
 titel=(v,meer)=>`<div class="t-titel"><h3 tabindex="-1">${v}</h3>${meer?`<span class="t-meer">${meer}</span>`:''}</div>`,druk=(b,aan)=>b.setAttribute('aria-pressed',aan);
kaart.innerHTML=`<div id="t-scherm"></div><div class="t-onder"><button class="t-terug a" type="button" aria-label="${T.terug}">${pijl(TERUG)}</button><div class="t-stappen" role="img">${'<i></i>'.repeat(5)}</div><button class="t-verder a" type="button"><span></span>${pijl(VOORUIT)}</button></div><p class="t-akkoord" hidden>${T.akkoord} <a href="${T.privacyUrl}" target="_blank" rel="noopener">${T.privacy}</a></p>`;
const scherm=$('#t-scherm'),venster=document.createElement('dialog');venster.className='t-venster';venster.setAttribute('aria-label',T.overzicht);
venster.innerHTML=`<div class="t-knoppen"><button type="button">${T.pdf}</button><button type="button">${T.sluit}</button></div><div id="t-blad"></div>`;document.body.append(venster);
{const [druk1,dicht]=$$('button',venster);druk1.onclick=()=>print();dicht.onclick=()=>venster.close();venster.onclick=e=>{if(e.target===venster)venster.close()}}

// versturen. Tekst gaat altijd in het Nederlands, wat iemand zelf typt blijft zoals het is
const antwoorden=()=>({stap:Math.min(S.ver,6),taal:document.documentElement.lang,groep:S.wie?NL.wie.o[S.wie==='kmo'?0:1]:'',maat:NL.wie.m[S.maat]||'',werk:S.werk.map(i=>NL.werk[G()].o[i][0]),winst:S.winst.map(i=>NL.winst.o[i]),ai:S.ai.map(i=>NL.ai[G()][i]),open:S.open.map((a,i)=>({vraag:NL.open[G()][i][0],antwoord:a}))});
const stuur=(soort,extra={})=>window.anteStuur?window.anteStuur(soort,{tool:{...antwoorden(),...extra}}):Promise.resolve(false);
const gegevens=()=>({email:S.mail,naam:S.naam,telefoon:S.tel,nieuwsbrief:S.brief});
// na elke vraag, en ook als iemand de pagina halverwege verlaat. Het e-mailadres gaat pas mee nadat iemand het zelf bevestigde (scherm 6)
const bewaar=meteen=>{if(!S.wie||S.n>6)return;const wie=S.ver>5&&goed()?gegevens():{},nu=JSON.stringify([antwoorden(),wie]);if(nu===vorige)return;if(bezig&&!meteen){straksNog=true;return}vorige=nu;
 bezig=stuur('tool-antwoorden',wie).catch(()=>{vorige=''}).then(()=>{bezig=null;if(straksNog){straksNog=false;bewaar()}})};
// 1 bericht tegelijk: is er nog een onderweg, dan wacht de aanvraag daar even op. Lukt ze niet, dan nog 1 keer. Het script mailt nooit dubbel
const vraagAan=async extra=>{straksNog=false;const mee=()=>stuur('tool-versturen',extra);if(bezig)await Promise.race([bezig,wacht(3000)]);try{return await mee()}catch{return mee()}};
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')bewaar(true)});
// wat in onze mail naar de bezoeker komt, in de taal van de bezoeker
const voorMail=()=>{const q=I.werk[G()],stappen=S.werk.slice(0,3).map(i=>q.o[i][1]);return{stappen:stappen.length?stappen:[T.standaard],overzicht:[[q.k,S.werk.map(i=>q.o[i][0])],[I.winst.k,S.winst.map(i=>I.winst.o[i])],[I.ai.k,S.ai.map(i=>I.ai[G()][i])]].filter(r=>r[1].length).map(([k,l])=>[k,l.join(', ')])}};

// de terugknop van de browser gaat naar de vorige vraag. Na herladen is alles leeg, dan begint de tool bij vraag 1. Andere sprongen op de pagina laten de tool met rust
function naar(n){if(n===S.n)return;clearTimeout(straks);scherm.style.setProperty('--kant',n>S.n?1:-1);vers=n===5&&S.n===4;S.ver=Math.max(S.ver,n);
 if(n===7)zend=vraagAan({...gegevens(),mail:voorMail(),tools:S.tools.map(id=>({naam:NL.tools[id],titel:I.tools[id],bestand:pdf(id).bestand}))}).catch(()=>false);
 S.n=n;bewaar();history.pushState({tool:n},'');teken(true)}
if(history.state?.tool!==0)history.replaceState({tool:0},'');
addEventListener('popstate',e=>{let n=e.state?.tool;if(n===undefined)return;if(!S.wie||S.maat<0)n=0;if(n===S.n)return;clearTimeout(straks);scherm.style.setProperty('--kant',n>S.n?1:-1);S.n=n;vers=false;zend=null;teken(true)});
const knop={5:T.kies,6:T.stuur};
function balk(){const n=S.n,v=$('.t-verder'),ok=[S.wie&&S.maat>=0,S.werk.length,S.winst.length,S.ai.length,true,true,S.tools.length===2][n];
 $('span',v).textContent=n===6&&!ok?T.nog(2-S.tools.length):n>0&&n<4&&!ok?T.over:knop[n]||T.volgende;v.setAttribute('aria-disabled',(n===0||n===6)&&!ok);v.style.visibility=n===0&&!ok?'hidden':'';
 $('.t-terug').style.visibility=n?'':'hidden';$$('.t-stappen i').forEach((e,i)=>e.classList.toggle('t-aan',i<=n));$('.t-stappen').hidden=n>4;$('.t-stappen').setAttribute('aria-label',T.vraag(Math.min(n+1,5)));
 $('.t-onder').classList.toggle('t-kort',n>4);$('.t-onder').hidden=n>6;$('.t-akkoord').hidden=n>4;kaart.classList.toggle('t-slot',n===7)}
function teken(focus){scherm.className='';void scherm.offsetWidth;[wie,werk,winst,ai,open,bewaard,tools,klaar][S.n]();if(S.n!==5)scherm.className='t-in';balk();
 if(focus){const t=kaart.getBoundingClientRect().top;if(Math.abs(t-104)>24)scrollTo({top:scrollY+t-104,behavior:rust?'auto':'smooth'});$('h3',scherm)?.focus({preventScroll:true})}}

// vraag 1: 1 antwoord per keuze, zodra beide ingevuld zijn vanzelf naar de volgende
const vanzelf=()=>{clearTimeout(straks);if(S.wie&&S.maat>=0)straks=setTimeout(()=>S.n===0&&naar(1),550)};
function wie(){const w=I.wie;scherm.innerHTML=titel(w.v)+`<div class="t-wie t-rond">${['kmo','team'].map((id,i)=>`<button type="button" data-id="${id}" aria-pressed="${S.wie===id}"><span class="t-beeld">${BEELD[id]}</span><span class="t-groot">${w.o[i]}</span>${VINK}</button>`).join('')}</div><div class="t-grootte"><h4>${w.g}</h4><div>${w.m.map((m,i)=>`<button class="a" type="button" aria-pressed="${S.maat===i}">${m}</button>`).join('')}</div></div>`;
 const b1=$$('.t-wie button'),b2=$$('.t-grootte button');
 b1.forEach(b=>b.onclick=()=>{if(S.wie!==b.dataset.id){S.werk=[];S.ai=[];S.open=['','','']}S.wie=b.dataset.id;b1.forEach(x=>druk(x,x===b));balk();vanzelf()});
 b2.forEach((b,i)=>b.onclick=()=>{S.maat=i;b2.forEach(x=>druk(x,x===b));balk();vanzelf()})}
// meerdere antwoorden mogelijk. alleen = het nummer van een antwoord dat niet samengaat met de andere
function meer(sleutel,alleen=-1){const l=$$('button[data-w]',scherm);l.forEach(b=>b.onclick=()=>{const w=+b.dataset.w,s=S[sleutel];S[sleutel]=s.includes(w)?s.filter(x=>x!==w):w===alleen?[w]:[...s.filter(x=>x!==alleen),w].sort((x,y)=>x-y);l.forEach(x=>druk(x,S[sleutel].includes(+x.dataset.w)));balk()})}
const lijst=(o,s)=>`<div class="t-keuzes">${o.map((t,i)=>`<button class="a" type="button" data-w="${i}" aria-pressed="${S[s].includes(i)}"><span>${t}</span>${VINK}</button>`).join('')}</div>`;
function werk(){const q=I.werk[G()];scherm.innerHTML=titel(q.v,T.meer)+lijst(q.o.map(x=>x[0]),'werk');meer('werk')}
function winst(){scherm.innerHTML=titel(I.winst.v,T.meer)+`<div class="t-winst">${I.winst.o.map((t,i)=>`<button class="a" type="button" data-w="${i}" aria-pressed="${S.winst.includes(i)}"><svg class="t-teken" viewBox="0 0 64 64" aria-hidden="true">${TEKEN[i]}</svg><span class="t-groot">${t}</span>${VINK}</button>`).join('')}</div>`;meer('winst')}
function ai(){scherm.innerHTML=titel(I.ai.v,T.meer)+lijst(I.ai[G()],'ai');meer('ai',0)}
function open(){scherm.innerHTML=titel(I.open.v,T.vrij)+`<div class="t-open">${I.open[G()].map(([q,vb])=>`<label class="a">${q}<textarea rows="1" maxlength="600" placeholder="${vb}"></textarea></label>`).join('')}</div>`;$$('textarea',scherm).forEach((t,i)=>{t.value=S.open[i];t.oninput=()=>S.open[i]=t.value.trim()})}

// bewaard, en waar het naartoe mag
// dezelfde controle als in het Google-script
const goed=()=>/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/.test(S.mail);
function bewaard(){const v=vers&&!rust;scherm.innerHTML=`<div class="t-bewaar ${v?'t-vol t-nieuw':''}"><div class="t-paneel a"><div class="t-zegel" role="status"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32"/><path d="M19 33l9 9 17-19"/></svg><span class="t-groot">${T.bewaard}</span></div><div class="t-waaier" aria-hidden="true"><div class="t-vel">${LOGO}<b>${T.overzicht}</b><i class="t-g"></i><i></i><i style="width:70%"></i><i class="t-g" style="width:85%;margin-top:14px"></i><i></i><i style="width:55%"></i></div><div class="t-vel t-leeg">${T.gratis(1)}</div><div class="t-vel t-leeg">${T.gratis(2)}</div></div></div>
 <form class="t-vorm" novalidate><h3 tabindex="-1">${T.waar}</h3><p class="t-waarom">${T.waarom}</p><label for="t-mail">${T.mail}</label><input id="t-mail" type="email" autocomplete="email" maxlength="150" required aria-describedby="t-mf"><p class="t-fout" id="t-mf" role="alert" hidden>${T.fout}</p><label for="t-naam">${T.naam}</label><input id="t-naam" type="text" autocomplete="name" maxlength="100"><label for="t-tel">${T.tel}</label><input id="t-tel" type="tel" autocomplete="tel" maxlength="40"><label class="t-brief"><input id="t-brief" type="checkbox">${VINK}${T.brief}</label><p class="t-of">${T.of} <a href="#plan">${T.gesprek}</a></p><button hidden></button></form></div>`;
 ['mail','naam','tel'].forEach(k=>{const e=$('#t-'+k);e.value=S[k];e.oninput=()=>{S[k]=e.value.trim();if(k==='mail'&&goed()){$('#t-mf').hidden=true;e.removeAttribute('aria-invalid')}}});
 const b=$('#t-brief');b.checked=S.brief;b.onchange=()=>S.brief=b.checked;$('form').onsubmit=e=>{e.preventDefault();verder()};
 if(v){const o=$('.t-onder');o.style.visibility='hidden';setTimeout(()=>{$('.t-bewaar')?.classList.remove('t-vol');o.style.visibility=''},1500)}vers=false}

function tools(){scherm.innerHTML=titel(T.toolkop)+`<ul class="t-tools">${Object.entries(I.tools).map(([id,t])=>{const p=pdf(id);return`<li><button class="a" type="button" data-id="${id}"><span class="t-stapel ${p.n>1?'t-dubbel':''}"><img src="${p.beeld}" alt="" width="437" height="618"></span><span class="t-tekst"><span class="t-groot">${t}</span><span class="t-tel">${T.blad(p.n)}</span></span>${VINK}</button></li>`}).join('')}</ul>`;
 const l=$$('.t-tools button'),bij=()=>{l.forEach(b=>{const aan=S.tools.includes(b.dataset.id);druk(b,aan);S.tools.length===2&&!aan?b.setAttribute('aria-disabled',true):b.removeAttribute('aria-disabled')});balk()};
 l.forEach(b=>b.onclick=()=>{const id=b.dataset.id;if(S.tools.includes(id))S.tools=S.tools.filter(x=>x!==id);else if(S.tools.length<2)S.tools.push(id);bij()});bij()}

// eerst de brief die vertrekt, ondertussen wordt er verstuurd. Lukt dat niet, dan staat alles er om te downloaden
function klaar(){if(zend){const z=zend,v='<i class="t-g"></i><i></i><i style="width:70%"></i><i></i>',vel=`<div class="t-vel">${LOGO}${v}</div>`;zend=null;
 scherm.innerHTML=`<div class="t-zend a" role="status"><div class="t-brievenbus" aria-hidden="true"><div class="t-rug"></div>${vel.repeat(3)}<svg class="t-klep" viewBox="0 0 240 100"><path d="M18 0h204a18 18 0 0114 29l-101 65a26 26 0 01-30 0L4 29A18 18 0 0118 0z"/></svg><svg class="t-zak" viewBox="0 0 240 160"><path d="M0 30l106 70a26 26 0 0028 0l106-70v112a18 18 0 01-18 18H18a18 18 0 01-18-18z"/></svg></div><p class="t-groot">${T.onderweg}</p></div>`;
 Promise.all([z,wacht(rust?0:2950)]).then(([ok])=>{gelukt=ok;if(S.n===7)teken(true)});return}
 const n=S.naam?', '+esc(S.naam.split(' ')[0]):'';
 scherm.innerHTML=`<div class="t-klaar"><div class="t-links"><h3 tabindex="-1">${gelukt?T.klaar(n):T.mislukt(n)}</h3><p>${gelukt?T.verstuurd(esc(S.mail)):T.misluktUitleg}</p><div class="t-pakket"><button class="a t-over" type="button"><span class="t-mini">${LOGO}<i></i><i></i><i style="width:60%"></i><i class="t-g"></i><i></i><i style="width:70%"></i></span><span class="t-groot">${T.overzicht}</span><small>${T.bekijk}</small></button>${S.tools.map(id=>{const p=pdf(id);return`<a class="a" href="${p.url}" download="${p.bestand}"><img src="${p.beeld}" alt="" width="437" height="618"><span class="t-groot">${I.tools[id]}</span><small>${T.download}</small></a>`}).join('')}</div></div>
 <div class="t-plan a"><div><h4>${T.samen}</h4><p>${T.duur}</p><a class="a" href="#plan">${T.plan} ${pijl(VOORUIT)}</a></div></div></div>`;
 $('.t-over').onclick=()=>{overzicht();venster.showModal();venster.scrollTop=0}}
function overzicht(){const q=I.werk[G()],r=(k,l)=>l.length?`<div class="t-r"><span>${k}</span><p>${l.map(esc).join('<br>')}</p></div>`:'',stap=S.werk.slice(0,3).map(i=>q.o[i][1]);
 $('#t-blad',venster).innerHTML=`${LOGO}<h3>${T.titel}</h3>${r(T.jullie,[`${I.wie.o[G()==='kmo'?0:1]}, ${I.wie.m[S.maat]} ${T.mensen}`])}${r(q.k,S.werk.map(i=>q.o[i][0]))}${r(I.winst.k,S.winst.map(i=>I.winst.o[i]))}${r(I.ai.k,S.ai.map(i=>I.ai[G()][i]))}${I.open[G()].map(([v],i)=>S.open[i]?r(v,[S.open[i]]):'').join('')}<div class="t-eerst"><h4>${T.begin}</h4>${stap.length?`<ul>${stap.map(s=>`<li>${s}</li>`).join('')}</ul>`:`<p>${T.standaard}</p>`}</div><p class="t-voet">${T.geen}</p><p class="t-voet">${T.verder}</p>`}
function verder(){if($('.t-verder').getAttribute('aria-disabled')==='true')return;if(S.n===5){const m=$('#t-mail'),ok=goed();$('#t-mf').hidden=ok;if(!ok){m.setAttribute('aria-invalid','true');return m.focus()}}naar(S.n+1)}
$('.t-verder').onclick=verder;$('.t-terug').onclick=()=>history.back();teken()}})();
