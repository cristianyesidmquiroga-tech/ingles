function show(v){['menuView','mapView','keyView','voiceView','dataView','trickView','verbView','learnView','playView','resultView','fixView'].forEach(id=>$(id).hidden=id!==v);window.scrollTo(0,0)}
const OFF=[0,55,85,55,0,-55,-85,-55];
function renderMap(){
 paintStats();
 let html='';
 let un_=0;
 UNITS.forEach((u,ui)=>{
  if(u.g!==guide)return;un_++;
  const ulv=LEVELS.filter(l=>l.u===ui),upass=ulv.filter(l=>(state.stars[l.id]||0)>=1).length;
  html+=`<section class="unit" style="${uvars(UC[ui])}"><div class="unit-head" data-n="${un_}"><div class="eyebrow">Unidad ${un_}</div><h2>${u.t}</h2><p>${u.d}</p><div class="uprog"><div class="bar"><i style="width:${Math.round(100*upass/ulv.length)}%"></i></div>${upass} de ${ulv.length}</div></div><div class="path">`;
  ulv.forEach((lv,j)=>{const i=LEVELS.indexOf(lv),st=state.stars[lv.id]||0,un=unlocked(i),cur=un&&!st;
   html+=`<div class="node-wrap" style="--x:${OFF[j%OFF.length]}px;--d:${j*60}ms">${cur?'<span class="bubble">EMPIEZA</span>':''}<button class="node ${st?'done':''} ${cur?'current':''} ${lv.boss?'boss':''}" data-l="${i}" ${un?'':'disabled'} aria-label="Nivel ${lvNum(LEVELS[i])}: ${esc(lv.title)}${un?', '+skLabel(lv):' (bloqueado)'}${st?`, ${st} estrellas`:''}${repeatSoon(lv)?', repítelo mañana':''}" title="${un?skLabel(lv):'Bloqueado'}${repeatSoon(lv)?' · repítelo mañana':''}">${un?`<span class="skb sk-${primarySkill(lv)}" aria-hidden="true">${SKILLS[primarySkill(lv)].i}</span>`:''}${repeatSoon(lv)?'<span class="soonb" aria-hidden="true"></span>':''}${un?(lv.icon||lvNum(lv)):LOCK}</button><div class="node-label ${un?'':'locked'}">${esc(lv.title)}${un?`<div class="stars-sm" aria-hidden="true"><b>${'★'.repeat(st)}</b>${'★'.repeat(3-st)}</div>`:''}</div></div>`});
  html+='</div></section>'});
 // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
 $('map').innerHTML=html;
 setUnit(UC[LEVELS[currentIndex()].u]);paintGuideBanner();
 $('map').querySelectorAll('.node[data-l]').forEach(b=>b.onclick=()=>openLevel(+b.dataset.l));
}
function currentIndex(){const gl=guideLevels(guide);const f=gl.find(l=>!state.stars[l.id]);return LEVELS.indexOf(f||gl[gl.length-1])}
function paintGuideBanner(){const G=GUIDES[guide],b=$('guideBanner');b.style.cssText=`--u:${G.c[0]};--ud:${G.c[2]};--ui:#FFFFFF;background:linear-gradient(135deg,${G.c[0]},${G.c[1]})`;
 // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
 const gl=guideLevels(guide),pass=gl.filter(l=>(state.stars[l.id]||0)>=1).length;b.innerHTML=`<div class="eyebrow">${G.name}</div><h2>${G.title}</h2><div class="uprog" style="margin-top:.6rem"><div class="bar"><i style="width:${Math.round(100*pass/gl.length)}%"></i></div>${pass} de ${gl.length} niveles</div>`}
function paintStats(){$('sStars').textContent=Object.values(state.stars).reduce((a,b)=>a+b,0);$('sXp').textContent=state.xp;$('sStreak').textContent=state.streak}
function renderMenu(){
 paintStats();setUnit(['#8B5CF6','#5B34C4','#FFFFFF']);renderPlan();
 // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
 $('skills').innerHTML=`<div class="sk-card"><div class="eyebrow">Tus tres notas</div><div class="sk-grid">${Object.entries(SKILLS).map(([k,S_])=>{const p=skillPct(k),lv=skillLevels(k);
  return `<div class="sk-col"><div class="sk-ring" style="--c:${S_.c};--p:${p}" role="img" aria-label="${S_.t}: ${p} por ciento, ${lv.done} de ${lv.total} niveles"><span>${p}%</span></div><div class="sk-lab">${S_.t}</div><div class="sk-mini">${lv.done}/${lv.total}</div></div>`}).join('')}</div></div>`;
 // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
 $('guides').innerHTML=Object.entries(GUIDES).sort(([a1],[b1])=>(a1===GUIA_PRINCIPAL?-1:0)-(b1===GUIA_PRINCIPAL?-1:0)).map(([g,G],k)=>{const gl=guideLevels(g),pass=gl.filter(l=>(state.stars[l.id]||0)>=1).length,stars=gl.reduce((a,l)=>a+(state.stars[l.id]||0),0);const label=pass===0?'Empezar':pass===gl.length?'Repasar':'Continuar';
  return `<button class="guide-card" data-g="${g}" style="--g1:${G.c[0]};--g2:${G.c[1]};--gd:${G.c[2]};--d:${k*90}ms"><span class="eyebrow">${G.name}</span><span class="gtitle">${G.title}</span><span class="gchips">${G.topics.map(t=>`<span>${t}</span>`).join('')}</span><span class="gprog"><span class="bar"><i style="width:${Math.round(100*pass/gl.length)}%"></i></span><span>${pass} de ${gl.length} niveles · ${stars} ★</span></span><span class="gcta">${label} →</span>${g===GUIA_PRINCIPAL?'<span class="rec-badge">Tu parcial</span>':''}</button>`}).join('');
 $('guides').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>openGuide(b.dataset.g));
 const done=fixOpen(),pend=activeMistakes().length;
 // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
 $('menuTiles').innerHTML=`<button class="tile-card fix" id="mFix" style="--u:#FF7A00;--d:200ms" ${done?'':'disabled'}><span class="tc-ic" aria-hidden="true">+</span><span><b>Mejorar</b><small>${done?`${pend} ${pend===1?'pregunta':'preguntas'} por dominar`:`Se abre al terminar una guía, o al decir en la encuesta que tu examen es ya. Llevas ${pend} por dominar.`}</small></span></button><button class="tile-card key" id="mKey" style="--u:#334155;--d:260ms"><span class="tc-ic" aria-hidden="true">✓</span><span><b>Clave de respuestas</b><small>Ejercicios de las guías impresas RAP 4 y RAP 5</small></span></button><button class="tile-card voice" id="mVoice" style="--u:#16A34A;--d:320ms"><span class="tc-ic" aria-hidden="true">${MIC}</span><span><b>Micrófono</b><small>${SR?'Prueba que la app te escuche bien':'Tu navegador no reconoce voz'}</small></span></button><button class="tile-card data" id="mData" style="--u:#4F46E5;--d:380ms"><span class="tc-ic" aria-hidden="true">i</span><span><b>Los datos</b><small>Las cifras y fuentes con las que está armada</small></span></button><button class="tile-card verbs" id="mVerbs" style="--u:#0D9488;--d:500ms"><span class="tc-ic" aria-hidden="true">V</span><span><b>Verbos</b><small>Las dos hojas de verbos, con buscador y práctica</small></span></button><button class="tile-card tricks" id="mTricks" style="--u:#E83F8A;--d:440ms"><span class="tc-ic" aria-hidden="true">!</span><span><b>Trucos</b><small>Cómo saber en segundos qué va en cada espacio</small></span></button>`;
 $('mFix').onclick=openFix;$('mKey').onclick=()=>show('keyView');$('mVoice').onclick=openMic;$('mData').onclick=openData;$('mTricks').onclick=openTricks;$('mVerbs').onclick=openVerbs;
}
const DATOS=[
 {k:'Subir un nivel del MCER, por ejemplo de A2 a B1',v:'Unas 200 horas de estudio guiado',f:'Cambridge University Press and Assessment',u:'https://support.cambridgeenglish.org/hc/en-gb/articles/202838506-Guided-learning-hours',t:'est',tt:'Estimación institucional'},
 {k:'Lo mismo, con rango realista',v:'De A2 a B1: entre 190 y 616 horas. De B1 a B2: entre 380 y 1.109 horas',f:'Pearson, Global Scale of English (2017)',u:'https://www.pearson.com/content/dam/one-dot-com/one-dot-com/pearson-languages/en-gb/blogs/GSE-learning-hours-report.pdf',t:'est',tt:'Estimación documentada'},
 {k:'Práctica diaria con mejora medida',v:'15 minutos al día, 5 días por semana, 12 semanas: 26,8 horas y más de un subnivel en la escala ACTFL',f:'Smith, Jiang y Peters, Language Learning and Technology (2024), 48 personas',u:'https://scholarspace.manoa.hawaii.edu/bitstreams/ea47a53e-da6e-4419-bd55-e72b458294f4/download',t:'emp',tt:'Revisado por pares, con vínculo comercial'},
 {k:'Hablar es lo último que sube',v:'Con unas 200 horas de app hasta terminar A2: lectura en intermedio alto y habla en principiante alto',f:'Duolingo, informe propio (2024), 257 personas',u:'https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_language_read_listen_write_speak_2024.pdf',t:'emp',tt:'Publicado por la empresa'},
 {k:'Micrófono y pronunciación',v:'Efecto global g = 0,69. Con corrección explícita sube a 0,86. Con menos de 4 semanas de uso baja a 0,07, o sea casi nada',f:'Ngo, Chen y Lai, ReCALL (2024), 15 estudios',u:'https://www.cambridge.org/core/journals/recall/article/effectiveness-of-automatic-speech-recognition-in-eslefl-pronunciation-a-metaanalysis/A915444CF252B61D14961D2FE733822D',t:'ind',tt:'Independiente'},
 {k:'Escuchar cuesta más que leer',v:'A nivel mundial, la comprensión oral va más de 20 puntos por debajo de la lectura',f:'EF English Proficiency Index (2025), 2,2 millones de pruebas',u:'https://www.ef.com/assetscdn/WIBIwq6RdJvcD9bc8RMd/cefcom-epi-site/reports/2025/ef-epi-2025-english.pdf',t:'emp',tt:'Empresa, muestra de quien se autoselecciona'},
 {k:'Cuánta gente abandona',v:'29,2% abandona en total y cerca del 43% lo hace en los primeros 3 meses. El uso real promedio es 4,8 sesiones por semana',f:'Studies in Second Language Acquisition (2024), 3.670 usuarios',u:'https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/acceptance-and-engagement-patterns-of-mobileassisted-language-learning-among-nonconventional-adult-l2-learners-a-survival-analysis/C1186B329F808A11DDF2C748E77FD1EE',t:'ind',tt:'Independiente'},
 {k:'Planear y evaluar tu propio avance',v:'Equivale a 8 meses adicionales de progreso escolar, con evidencia amplia',f:'Education Endowment Foundation, 355 estudios',u:'https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/metacognition-and-self-regulation',t:'ind',tt:'Independiente'},
 {k:'Qué nivel te pide el SENA',v:'Un tecnólogo debe llegar a B1, con 360 horas de inglés en dos competencias de 180 horas. Un técnico, a A2 con 180 horas',f:'SENA, Circular 237 de 2017',u:'https://normograma.sena.edu.co/compilacion/docs/circular_sena_0237_2017.htm',t:'ofi',tt:'Documento oficial'},
 {k:'Tu programa',v:'Tecnólogo en Análisis y Desarrollo de Software, código 228118. La competencia de inglés es la 240202501 y está redactada contra el Marco Común Europeo',f:'SENA, ficha del programa',u:'https://zajuna.sena.edu.co/pdfs/titulada/tecgnologias/analisis_desarrollo_software.pdf',t:'ofi',tt:'Documento oficial'},
 {k:'Dónde queda B1 frente al país',v:'En Saber 11 de 2024: 42% en A menos, 28% en A1, 16% en A2, 9% en B1 y 4% en B más. Llegar a B1 te pone por encima de casi nueve de cada diez bachilleres',f:'Fundación Empresarios por la Educación, con datos del ICFES (2024)',u:'https://fundacionexe.org.co/wp-content/uploads/2025/03/Saber-11-2024-1.pdf',t:'ind',tt:'Análisis con datos oficiales'},
 {k:'El promedio en técnicos y tecnólogos',v:'El módulo de inglés de Saber TyT promedió 100 sobre 200 en 2024, justo en el borde inferior de A2. Los rangos oficiales son: Pre A1 hasta 81, A1 de 82 a 99, A2 de 100 a 119, B1 de 120 a 139, B2 de 140 a 200',f:'ICFES, resultados Saber Pro y Saber TyT 2024-II',u:'https://www.icfes.gov.co/wp-content/uploads/2025/07/Resumen_Saber_Pro_Saber_TyT_2024-II.pdf',t:'ofi',tt:'Documento oficial'},
 {k:'Escuchar es lo más débil del país',v:'Colombia puntúa 509 en lectura pero 457 en comprensión oral. El puntaje general fue 480, puesto 76',f:'EF English Proficiency Index, ficha de Colombia (2025)',u:'https://www.ef.com/assetscdn/WIBIwq6RdJvcD9bc8RMd/cefcom-epi-site/fact-sheets/2025/ef-epi-fact-sheet-colombia-english.pdf',t:'emp',tt:'Empresa, muestra de quien se autoselecciona'},
 {k:'Lo que más pesa es la constancia',v:'En un curso colombiano de 120 horas, la proporción en B1 o más subió de 21,6% a 29,3%. Quienes asistieron a más del 90% aprendieron casi el doble que quienes fueron a menos del 60%',f:'Escuela de Gobierno, Universidad de los Andes, documento de trabajo 124',u:'https://gobierno.uniandes.edu.co/wp-content/uploads/DT_124.02.pdf',t:'ind',tt:'Independiente'},
 {k:'Para qué sirve afuera',v:'55% de las vacantes en Colombia piden inglés y solo 2,2% de quienes se postulan declara nivel alto. Las ofertas que lo exigen piden B1 o B2',f:'Informe de Anif, British Council y Universidad de los Andes (2025), citado por prensa',u:'https://www.elcolombiano.com/empleos/contenidos/hablar-ingles-aumenta-posibilidades-empleo-colombia-salarios-IF28963391',t:'est',tt:'Prensa citando el informe'}];
const trickKey=id=>{const e=(TRICK_BY_LEVEL||[]).find(([pre])=>String(id||'').startsWith(pre));return e?e[1]:'mixed'};
const trickFor=id=>{const k=TRICKS[trickKey(id)];return k?{t:k.t,tip:k.items[Math.floor(Math.random()*k.items.length)]}:null};
function openTricks(){
 $('trickView').innerHTML=`<div class="bar-row"><button class="x" id="tkx" aria-label="Volver al menú">✕</button><div class="eyebrow">Menú</div></div>
 <div class="learn-banner" style="--u:#E83F8A;--ud:#A82463;--ui:#FFFFFF"><div class="eyebrow">Para decidir rápido</div><h2>Trucos</h2></div>
 <div class="card"><p class="hint" style="margin:0">Cada truco te dice cómo saber en segundos qué va en el espacio, sin tener que repasar toda la regla. Cuando falles una pregunta, abajo de la corrección te aparece el truco de ese tema.</p></div>
 <div class="eyebrow" style="margin-top:1rem">Guía RAP 5</div>${['modals','conn','phrasal','reading','exam'].map(k=>TRICKS[k]).map(k=>`<div class="trick-card"><h3>${esc(k.t)}</h3><ul>${k.items.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}`;
 show('trickView');setUnit(['#E83F8A','#A82463','#FFFFFF']);
 $('tkx').onclick=goMenu;
}
/* ================= Verbos de las hojas ================= */
const isRegular=v=>v[1]!==v[0]&&/ed$/.test(v[1])&&v[1]===v[2];
let vbState={hoja:1,tipo:'all',q:''};
const iauOf=v=>/i/.test(v[0])&&v[1]===v[0].replace('i','a')&&v[2]===v[0].replace('i','u');
function regRule(v){const b=v[0];
 if(v[1]===b+'d')return 'Regular: termina en e, solo +d';
 if(/[^aeiou]y$/.test(b))return 'Regular: la y cambia a ied';
 if(v[1]===b+b.slice(-1)+'ed')return 'Regular: dobla la última letra y +ed';
 return 'Regular: solo +ed'}
const VB_GROUPS=[
 {k:'same',t:'Las 3 iguales',d:'No cambian nunca. Son un regalo: cut, cut, cut. Ojo con read: se escribe igual, pero en pasado suena red.',test:v=>v[0]===v[1]&&v[1]===v[2]},
 {k:'iau',t:'i → a → u',d:'Cambian la vocal como una canción: drink, drank, drunk. Sing, sang, sung.',test:iauOf},
 {k:'two',t:'Pasado y participio iguales',d:'Aprendes una sola palabra para las columnas 2 y 3. Muchos terminan en -ought o -aught: bought, thought, taught.',test:v=>v[1]===v[2]},
 {k:'back',t:'El participio vuelve al verbo',d:'La columna 3 es igual a la 1: come, came, come. Run, ran, run.',test:v=>v[0]===v[2]},
 {k:'en',t:'El participio termina en -n',d:'Si dudas en la columna 3, casi siempre lleva -n: eaten, taken, written, seen.',test:v=>/n$/.test(v[2])&&!v[1].includes('/')},
 {k:'odd',t:'Los especiales',d:'No siguen ningún patrón, pero son pocos y se usan todo el día: be, go y do. Apréndelos primero.',test:()=>true}];
const groupOf=v=>VB_GROUPS.find(gr=>gr.test(v));
const pistaOf=v=>isRegular(v)?regRule(v):'Irregular · '+groupOf(v).t;
const VB_IRR=(()=>{const m=new Map();[...HOJA2,...HOJA1].forEach(v=>{if(!isRegular(v)&&!m.has(v[0]))m.set(v[0],v)});return[...m.values()]})();
const vbFold=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
function vbList(){
 const src=vbState.hoja===1?HOJA1:HOJA2,q=vbFold(vbState.q.trim());
 return src.filter(v=>(vbState.hoja===2||vbState.tipo==='all'||(vbState.tipo==='reg')===isRegular(v))
  &&(!q||v.slice(0,3).some(x=>vbFold(x).includes(q))||vbFold(v[3]).includes(q)));
}
function paintVerbs(){
 const list=vbList(),h1=vbState.hoja===1;
 document.querySelectorAll('[data-hoja]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.hoja===vbState.hoja)));
 document.querySelectorAll('[data-tipo]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tipo===vbState.tipo)));
 $('vbChips').hidden=!h1;
 $('vbCount').textContent=`${list.length} ${list.length===1?'verbo':'verbos'}`;
 $('vbPractice').disabled=!list.length;
 $('vbPractice').textContent=`Practicar ${Math.min(10,list.length)} de esta lista`;
 // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
 $('vbRows').innerHTML=list.length?list.map(v=>`<div class="vb-row"><div><span class="vb-base">${esc(v[0])}</span><span class="vb-es">${esc(v[3])}</span></div><div><span class="vb-forms">${esc(v[1])}<span class="sep">·</span>${esc(v[2])}</span>${h1?`<br><span class="vb-tag ${isRegular(v)?'reg':'irr'}">${isRegular(v)?'regular':'irregular'}</span>`:''}<span class="vb-pista">${esc(pistaOf(v))}</span></div></div>`).join('')
  :'<div class="vb-empty">No hay verbos con esa búsqueda.</div>';
}
function openVerbs(){
 $('verbView').innerHTML=`<div class="bar-row"><button class="x" id="vbx" aria-label="Volver al menú">✕</button><div class="eyebrow">Menú</div></div>
 <div class="learn-banner" style="--u:#0D9488;--ud:#0F766E;--ui:#FFFFFF"><div class="eyebrow">Tus hojas impresas</div><h2>Verbos</h2></div>
 <div class="card"><h3>Cómo leer la lista</h3>
  <div class="vb-legend">
   <div class="ess-box"><span class="lab">Verbo · hoy</span><p class="ess-ej"><span class="en">I play soccer.</span><span class="es">Juego fútbol.</span></p></div>
   <div class="ess-box"><span class="lab">Pasado · ayer</span><p class="ess-ej"><span class="en">I played soccer yesterday.</span><span class="es">Jugué fútbol ayer.</span></p></div>
   <div class="ess-box"><span class="lab">Participio · va después de have o has</span><p class="ess-ej"><span class="en">I have played soccer many times.</span><span class="es">He jugado fútbol muchas veces.</span></p></div>
   <div class="ess-box"><span class="lab">Regular</span><p>Solo le pones -ed: play → played → played. Fácil.</p></div>
   <div class="ess-box ojo"><span class="lab">Irregular</span><p>Cambia a su manera: go → went → gone. Ese toca aprenderlo de memoria.</p></div>
  </div></div>
 <details class="card vb-card" open><summary>Pistas: qué forma va en cada frase</summary>
  <div class="vb-legend">
   <div class="ess-box"><span class="lab">Forma 1 · verbo normal</span><p>Va después de did, didn't, to, can, must, should y will. También en presente: I play, she plays.</p><p class="ess-ej"><span class="en">Did you eat? · I didn't eat. · I want to eat.</span></p></div>
   <div class="ess-box"><span class="lab">Forma 2 · pasado</span><p>Va cuando la frase dice cuándo pasó: yesterday, last week, two days ago, in 2020. Solo en frases afirmativas.</p><p class="ess-ej"><span class="en">I ate pizza yesterday.</span><span class="es">Comí pizza ayer.</span></p></div>
   <div class="ess-box"><span class="lab">Forma 3 · participio</span><p>Va después de have, has o had. Sus pistas: ever, never, just, already, yet, since y for.</p><p class="ess-ej"><span class="en">I have eaten sushi. · She has never seen snow.</span><span class="es">He comido sushi. · Ella nunca ha visto nieve.</span></p></div>
   <div class="ess-box ojo"><span class="lab">La trampa más común</span><p>Si hay did o didn't, el verbo vuelve a la forma 1. Did you went? está mal. Se dice Did you go?</p></div>
   <div class="ess-box"><span class="lab">Prueba rápida en 3 pasos</span><ol class="vb-steps"><li>¿Hay did o didn't? Forma 1.</li><li>¿Hay have, has o had? Forma 3.</li><li>¿Habla de ayer o de antes y no hay did? Forma 2.</li></ol></div>
  </div></details>
 <details class="card vb-card" open><summary>Cómo descifrar qué significa un verbo</summary>
  <div class="vb-legend">
   <div class="ess-box"><span class="lab">Hack 1 · busca el parecido con el español</span><p>Muchos se escriben casi igual: invent es inventar, visit es visitar, describe es describir, prepare es preparar, discover es descubrir.</p></div>
   <div class="ess-box"><span class="lab">Hack 2 · quita el final</span><p>played → play (quita -ed). studied → study (ied vuelve a ser y). stopped → stop (quita la letra repetida). liked → like.</p></div>
   <div class="ess-box"><span class="lab">Hack 3 · ¿no termina en -ed? Búscalo</span><p>Es irregular. Escribe la palabra en el buscador de abajo: si pones went te sale go, que es ir. Si pones bought te sale buy, que es comprar.</p></div>
   <div class="ess-box"><span class="lab">Hack 4 · mira las palabras de alrededor</span><p>En I bought a new phone se habla de un teléfono nuevo. Entonces bought seguro es algo como compré.</p></div>
   <div class="ess-box ojo"><span class="lab">Palabras que engañan</span><p>miss no es misa: es extrañar o perder (I miss you es te extraño). lie puede ser mentir (lied) o acostarse (lay, lain). rent es alquilar.</p></div>
  </div></details>
 <details class="card vb-card" open><summary>Hacks para memorizarlos por grupos</summary>
  <div class="vb-legend">
   <div class="ess-box"><span class="lab">Regulares · la regla de la -ed</span><ol class="vb-steps"><li>Casi todos: +ed. play → played.</li><li>Si termina en e, solo +d. like → liked.</li><li>Si termina en consonante + y, cambia a ied. study → studied.</li><li>Si es cortico y termina en consonante-vocal-consonante, dobla la última. stop → stopped.</li></ol></div>
   ${VB_GROUPS.map(gr=>{const vs=VB_IRR.filter(v=>groupOf(v)===gr);return vs.length?`<div class="vb-group"><h4>${esc(gr.t)} <span style="color:var(--muted);font-weight:400;font-size:.85rem">· ${vs.length} verbos</span></h4><p>${esc(gr.d)}</p><div class="ej">${vs.slice(0,6).map(v=>esc(v.slice(0,3).join(' · '))).join('<br>')}</div><button class="btn ghost" type="button" data-grupo="${gr.k}">Practicar este grupo</button></div>`:''}).join('')}
  </div></details>
 <div class="vb-tabs"><button class="vb-tab" data-hoja="1" type="button">Hoja 1<small>${HOJA1.length} verbos mezclados</small></button><button class="vb-tab" data-hoja="2" type="button">Hoja 2<small>${HOJA2.length} verbos irregulares</small></button></div>
 <label class="field" for="vbSearch">Buscar en inglés o en español<input type="text" id="vbSearch" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Ejemplo: comer o eat" value="${esc(vbState.q)}"></label>
 <div class="vb-tools"><span id="vbChips" class="vb-tools" style="margin:0"><button class="vb-chip" data-tipo="all" type="button">Todos</button><button class="vb-chip" data-tipo="reg" type="button">Regulares</button><button class="vb-chip" data-tipo="irr" type="button">Irregulares</button></span><span class="vb-count" id="vbCount" aria-live="polite"></span></div>
 <div class="row"><button class="btn big" id="vbPractice" type="button"></button></div>
 <div class="vb-list"><div class="vb-head"><span>Verbo</span><span>Pasado · participio</span></div><div id="vbRows"></div></div>`;
 show('verbView');setUnit(['#0D9488','#0F766E','#FFFFFF']);
 $('vbx').onclick=goMenu;
 document.querySelectorAll('[data-hoja]').forEach(b=>b.onclick=()=>{vbState.hoja=+b.dataset.hoja;paintVerbs()});
 document.querySelectorAll('[data-tipo]').forEach(b=>b.onclick=()=>{vbState.tipo=b.dataset.tipo;paintVerbs()});
 $('vbSearch').oninput=e=>{vbState.q=e.target.value;paintVerbs()};
 $('vbPractice').onclick=()=>practiceVerbs(vbList());
 document.querySelectorAll('[data-grupo]').forEach(b=>b.onclick=()=>{const gr=VB_GROUPS.find(x=>x.k===b.dataset.grupo);practiceVerbs(VB_IRR.filter(v=>groupOf(v)===gr))});
 paintVerbs();
}
function practiceVerbs(pool){
 const items=shuffle(pool).slice(0,10).map(v=>({type:'verb',v:[v[0],v[1],v[2],v[3]],alt:VERB_ALT[v[0]]||[],pista:pistaOf(v),_lv:'ps2'}));
 if(!items.length)return;
 startLevel(-1,items);S.vp=pool;S.vpItems=items;
}
function finishVerbs(){
 const n=S.total,missed=S.missed.size,good=n-missed;state.xp+=good*2;save();
 const fails=[...S.missed].map(k=>S.vpItems[k]).filter(Boolean);
 // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
 $('resultView').innerHTML=`<div class="result"><h2>${good===n?'Todos bien al primer intento':`${good} de ${n} bien al primer intento`}</h2>
  <p>${missed?'Los que fallaste quedaron guardados en Mejorar para repasarlos.':'Sigue con otra ronda para fijarlos.'}</p>
  ${fails.length?`<div class="errs card"><h3 style="font-size:1rem">Repasa estos</h3>${fails.map(it=>`<div><b class="m">${esc(it.v[0])}</b> → <span class="m">${esc(it.v[1])} · ${esc(it.v[2])}</span> <span style="color:var(--muted)">${esc(it.v[3])}</span></div>`).join('')}</div>`:''}
  <div class="row"><button class="btn big" id="vbAgain">Otra ronda</button><button class="btn big ghost" id="vbBack">Volver a Verbos</button></div></div>`;
 const pool=S.vp;show('resultView');if(good===n)setTimeout(()=>celebrate(3),300);bump('stXp');
 $('vbAgain').onclick=()=>practiceVerbs(pool);$('vbBack').onclick=openVerbs;
}
function openData(){
 $('dataView').innerHTML=`<div class="bar-row"><button class="x" id="dx" aria-label="Volver al menú">✕</button><div class="eyebrow">Menú</div></div>
 <div class="learn-banner" style="--u:#4F46E5;--ud:#3730A3;--ui:#FFFFFF"><div class="eyebrow">Con qué datos está armada</div><h2>Los datos</h2></div>
 <div class="card"><p class="hint" style="margin:0">Cada cifra dice de dónde sale y de qué año es, para que la puedas revisar. La etiqueta indica si viene de investigación independiente, de la empresa que vende el producto, o si es una estimación sin estudio publicado detrás.</p></div>
 ${DATOS.map(d=>`<div class="data-row"><b>${esc(d.k)}</b><span class="val">${esc(d.v)}</span><span class="src"><span class="tag ${d.t}">${esc(d.tt)}</span> ${esc(d.f)} · <a href="${esc(d.u)}" target="_blank" rel="noopener noreferrer">ver fuente</a></span></div>`).join('')}
 <div class="card" style="margin-top:1rem"><h3>Tu examen y el país</h3>
  <p>El SENA te pide B1 al terminar el tecnólogo. El promedio nacional de inglés en técnicos y tecnólogos está en el borde de A2, así que el salto que te piden es real, no formal.</p>
  <p>Las dos competencias del programa son comprender textos escritos y orales, y producir textos escritos y orales. Por eso esta app te califica escribir, leer y hablar por separado.</p>
 <div class="card" style="margin-top:1rem"><h3>Lo que no te vamos a prometer</h3>
  <p>No te prometemos un nivel con fecha. Con 15 minutos diarios, pasar de un nivel al siguiente toma entre uno y varios años según la fuente que uses.</p>
  <p>Tampoco vas a ver aquí la frase "tantas horas equivalen a un semestre universitario". Esa cifra sale de estudios pagados por las mismas empresas que venden la app y se mide con una prueba que no evalúa el habla.</p>
  <p>Prepararte para un examen en pocos días sube la nota de ese examen, no tu nivel de inglés.</p></div>`;
 show('dataView');setUnit(['#4F46E5','#3730A3','#FFFFFF']);
 $('dx').onclick=goMenu;
}
function openMic(){
 $('voiceView').innerHTML=`<div class="bar-row"><button class="x" id="vx" aria-label="Volver al menú">✕</button><div class="eyebrow">Menú</div></div>
 <div class="learn-banner" style="--u:#16A34A;--ud:#0F7535;--ui:#FFFFFF"><div class="eyebrow">Ajustes</div><h2>Micrófono</h2></div>
 <div class="card"><h3>La app te escucha</h3>${SR?`<p class="hint">Toca el micrófono y di: <b class="m">Hello, I am ready for my English exam.</b></p><div class="mic-zone"><button class="mic" id="vmic" type="button">${MIC}<span>Probar micrófono</span></button><div class="heard" id="vheard" aria-live="polite"></div></div>`:`<p class="warn" style="color:var(--bad);font-weight:700">${esc(SPEECH_MSG.unsupported)}</p>`}
  <details class="ctx" open><summary>Consejos para que te entienda bien</summary><ul class="tips"><li>Usa Google Chrome o Microsoft Edge. Safari y Firefox no reconocen voz aquí.</li><li>La primera vez el navegador pide permiso para el micrófono. Elige Permitir.</li><li>Habla a ritmo normal, sin gritar, a unos 20 centímetros del micrófono.</li><li>Busca un lugar sin ruido y con buena conexión a internet: el reconocimiento de voz del navegador funciona en línea.</li><li>Si la página publicada no muestra el permiso del micrófono, abre el archivo camino-parcial.html de tu carpeta directamente en Chrome.</li>
  <li>El micrófono ayuda a la pronunciación cuando lo usas varias semanas seguidas. En estudios de 1 a 4 semanas el efecto medido es casi nulo, así que no esperes que te arregle la pronunciación en tres días.</li></ul></details></div>`;
 show('voiceView');setUnit(['#16A34A','#0F7535','#FFFFFF']);
 $('vx').onclick=goMenu;
 if(SR)$('vmic').onclick=()=>micFree($('vmic'),$('vheard'));
}
const MIXES={w:{w:45,l:25,s:30},l:{l:45,w:25,s:30},s:{s:45,l:30,w:25},all:{w:30,l:40,s:30}};
const TIMEP={t10:{min:10,bl:2},t20:{min:20,bl:3},t30:{min:30,bl:4},few:{min:25,bl:3}};
const SPACINGP={tomorrow:{t:'Hoy: repasa y duerme bien',sim:'Haz un simulacro hoy mismo'},week:{t:'Repasa hoy y mañana',sim:'Un simulacro cada día'},weeks:{t:'Repasa cada 2 o 3 días',sim:'Un simulacro por semana'},month:{t:'Repasa cada 4 a 7 días',sim:'Un simulacro cada 10 días'},idk:{t:'Repasa cada 2 o 3 días',sim:'Un simulacro por semana'}};
const MICP={shy:{days:4,t:'Micrófono en unos días'},ok:{days:0,t:'Micrófono en frases cortas'},ready:{days:0,t:'Micrófono desde hoy'}};
const USEP={aprender:{g:'rap4',t:'aprender'},estudiar:{g:'rap4',t:'estudio'},trabajo:{g:'rap5',t:'trabajo'},entrevistas:{g:'rap5',t:'entrevistas'},hobby:{g:'rap4',t:'hobby'},otro:{g:null,t:'otro'}};
const GOALP={
 exam:{t:'Pasar los simulacros',done:()=>LEVELS.filter(l=>l.exam&&(state.stars[l.id]||0)>=1).length,total:()=>1},
 speak:{t:'Hablar un minuto sin trabarte',done:()=>LEVELS.filter(l=>primarySkill(l)==='s'&&(state.stars[l.id]||0)>=1).length,total:()=>6},
 each:{t:'Un nivel de cada habilidad',done:()=>['w','l','s'].filter(k=>skillLevels(k).done>0).length,total:()=>3}};
const GUIA_PRINCIPAL='rap5';
const PLAN_FIJO={weak:'all',time:'t30',exam:'tomorrow',mic:'ready',use:'otro',goal:'exam',err:'later'};
const ans=()=>(state.quiz&&state.quiz.a)||PLAN_FIJO;
const daysSinceQuiz=()=>{const q=state.quiz;if(!q||!q.at)return 99;const d=(new Date(today())-new Date(q.at))/86400000;return isNaN(d)?99:d};
const micAllowed=()=>{const m=MICP[ans().mic];return !m||m.days===0||daysSinceQuiz()>=m.days};
function planActions(){
 const a=ans(),acts=[];
 const first=GUIA_PRINCIPAL;
 const order=first==='rap5'?['rap5','rap4']:['rap4','rap5'];
 if(examMode()){const ex=LEVELS.filter(l=>l.exam&&guideOf(l)===first&&!state.stars[l.id])[0]||LEVELS.filter(l=>l.exam&&!state.stars[l.id])[0];
  if(ex)acts.push({g:guideOf(ex),lv:ex,t:'Simulacro del parcial',d:`${GUIDES[guideOf(ex)].name} · ${ex.title}`})}
 order.forEach(g=>{const gl=guideLevels(g),lv=gl.find(l=>!state.stars[l.id]);
  if(lv&&acts.length<2)acts.push({g,lv,t:`${GUIDES[g].name}: nivel ${lvNum(lv)}`,d:lv.title})});
 const spoken=LEVELS.filter(l=>primarySkill(l)==='s'&&(state.stars[l.id]||0)>=1&&state.doneAt[l.id]!==today());
 if(spoken.length)acts.push({g:guideOf(spoken[spoken.length-1]),lv:spoken[spoken.length-1],t:'Repaso hablando',d:spoken[spoken.length-1].title});
 else if(fixOpen()&&activeMistakes().length)acts.push({fix:true,t:'Mejorar',d:`${activeMistakes().length} preguntas por dominar`});
 return acts.slice(0,3);
}
function renderPlan(){
 const host=$('plan'),a=ans();
 const mix=MIXES[a.weak]||MIXES.all,tp=TIMEP[a.time]||TIMEP.t20,sp=SPACINGP[a.exam]||SPACINGP.idk,gp=GOALP[a.goal]||GOALP.each,mp=MICP[a.mic]||MICP.ok;
 const acts=planActions();
 // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
 host.innerHTML=`<div class="plan-card"><div class="eyebrow">Plan para mañana</div><h3>${esc(gp.t)}</h3>
  <div class="plan-grid">
   <div class="plan-box"><b>${tp.min} min al día</b><span>en ${tp.bl} bloques cortos</span></div>
   <div class="plan-box"><b>${mix.w}/${mix.l}/${mix.s}</b><span>escribir · leer · hablar</span></div>
   <div class="plan-box"><b>15 min × 5 días</b><span>referencia con mejora medida</span></div>
   <div class="plan-box"><b>${esc(sp.t)}</b><span>${esc(sp.sim)}</span></div>
   <div class="plan-box"><b>${gp.done()} de ${gp.total()}</b><span>avance de tu meta</span></div>
   <div class="plan-box"><b>${esc(mp.t)}</b><span>${micAllowed()?'ya está activo':(()=>{const d=Math.max(1,Math.ceil(mp.days-daysSinceQuiz()));return 'se activa en '+d+(d===1?' día':' días')})()}</span></div>
  </div>
  ${acts.map((x,k)=>`<button class="plan-act" data-a="${k}" style="--u:${x.fix?'#FF7A00':GUIDES[x.g].c[0]};--ui:#FFFFFF"><span class="n">${k+1}</span><span><b>${esc(x.t)}</b><span>${esc(x.d)}</span></span></button>`).join('')}
  </div>`;
 host.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const x=acts[+b.dataset.a];if(x.fix)openFix();else openLevel(LEVELS.indexOf(x.lv))});
}
function openGuide(g){guide=g;renderMap();show('mapView')}
function goMenu(){renderMenu();show('menuView')}
$('backMenu').onclick=goMenu;$('backKey').onclick=goMenu;
$('continueBtn').onclick=()=>openLevel(currentIndex());
$('resetBtn').onclick=()=>{if(confirm('¿Borrar todas tus estrellas y errores guardados de las dos guías?')){state=blank();save();renderMenu()}};

const paras=s=>String(s||'').split(/\n\s*\n/).map(p=>`<p>${esc(p.trim())}</p>`).join('');
function openLevel(i){
 const lv=LEVELS[i];if(!lv||!unlocked(i))return;guide=guideOf(lv);
 const t=lv.learn&&T[lv.learn];
 let body='';
 if(t){const pron=lv.learn==='pronunciation';
  body=`${paras(t.explanation_es)}<h3 class="sub">Inglés frente a español</h3><div class="tw"><table><tr><th>Inglés</th><th>${pron?'Suena así':'Español'}</th><th>Fíjate en</th></tr>${t.contrast.map(c=>`<tr><td class="m">${esc(c.en)}</td><td>${esc(c.es)}</td><td>${esc(c.note_es)}</td></tr>`).join('')}</table></div>
  <h3 class="sub">Errores típicos</h3><div class="tw"><table><tr><th>Así no</th><th>Así sí</th><th>Por qué</th></tr>${t.common_errors.map(c=>`<tr><td class="w">${esc(c.wrong)}</td><td class="r">${esc(c.right)}</td><td>${esc(c.why_es)}</td></tr>`).join('')}</table></div>`}
 else if(lv.learn5&&R5L[lv.learn5]){const L5=R5L[lv.learn5];body=L5.paras.map(x=>`<p>${esc(x)}</p>`).join('')
  +(L5.passage?`<div class="passage"><div class="eyebrow" style="margin-bottom:.6rem">Texto de la guía</div><div class="text">${esc(L5.passage)}</div></div>`:'')
  +(L5.examples.length?`<h3 class="sub">Ejemplos</h3><div class="tw"><table><tr><th>Inglés</th><th>Español</th></tr>${L5.examples.map(([en,es_])=>`<tr><td class="m">${esc(en)}</td><td>${esc(es_)}</td></tr>`).join('')}</table></div>`:'')}
 else if(lv.learnOral==='techniques'&&O.oral_techniques){body=O.oral_techniques.map(x=>`<h3 class="sub">${esc(x.name)}</h3><p>${esc(x.how_es)}</p><p style="color:var(--muted);font-size:.92rem">${esc(x.why_es)}</p>`).join('')}
 else if(lv.learnOral==='phrases'&&O.survival_phrases){body=`<p>Si te bloqueas en el oral, usa estas frases. Suenan naturales y te dan segundos para pensar.</p><div class="tw"><table><tr><th>Frase</th><th>Significa</th><th>Cuándo</th></tr>${O.survival_phrases.map(p=>`<tr><td class="m">${esc(p.en)}</td><td>${esc(p.es)}</td><td>${esc(p.when_es)}</td></tr>`).join('')}</table></div>`}
 else if(lv.exam){body=`<p>20 preguntas en 20 minutos: opción múltiple, completar verbos, reescribir o corregir, y tres formas del verbo. No hay corrección hasta el final, como en el examen real. Sin guía.</p>`}
 const seen=state.stars[lv.id];
 const es=ESENCIAL[lv.learn||lv.learn5||lv.easy||''];
 if(!body&&!es){startLevel(i);return}
 const essHtml=es?`<div class="ess">
  <div class="ess-box"><span class="lab">Qué es</span><p>${esc(es.que)}</p></div>
  <div class="ess-box"><span class="lab">${es.ejs===null?'Cómo hacerlo':es.ejs?'La fórmula':'Cómo se arma'}</span><p>${esc(es.arma)}</p>${es.formulas?`<div class="fx">${es.formulas.map(([sub,rows])=>`<div class="fx-g"><span class="fx-sub">${esc(sub)}</span>${rows.map(([lab,ex])=>`<p class="fx-r"><span class="fx-l">${esc(lab)}</span><span class="en">${esc(ex)}</span></p>`).join('')}</div>`).join('')}</div>`:''}</div>
  <div class="ess-box"><span class="lab">Cuándo se usa</span><p>${esc(es.cuando)}</p></div>
  ${es.ej?`<div class="ess-box"><span class="lab">Ejemplo</span><p class="ess-ej"><span class="en">${esc(es.ej[0])}</span><span class="es">${esc(es.ej[1])}</span></p></div>`:''}
  ${es.ejs?`<div class="ess-box"><span class="lab">Ejemplos fáciles</span>${es.ejs.map(([en,s_])=>`<p class="ess-ej"><span class="en">${esc(en)}</span><span class="es">${esc(s_)}</span></p>`).join('')}</div>`:''}
  ${es.sino?`<div class="ess-box"><span class="lab">Así sí · Así no</span>${es.sino.map(([si,no,why])=>`<div class="sn"><p class="sn-si"><b>Así sí</b><span class="en">${esc(si)}</span></p><p class="sn-no"><b>Así no</b><span class="en">${esc(no)}</span></p><p class="sn-why">${esc(why)}</p></div>`).join('')}</div>`:''}
  ${es.ojo?`<div class="ess-box ojo"><span class="lab">Ojo</span><p>${esc(es.ojo)}</p></div>`:''}
 </div>`:'';
 const tkl=TRICKS[trickKey(lv.id)];
 const tricksHtml=tkl?`<h3 class="sub">Trucos para decidir rápido</h3><ul class="tips">${tkl.items.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
 // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
 $('learnView').innerHTML=`<div class="bar-row"><button class="x" id="lx" aria-label="Volver al mapa">✕</button><div class="eyebrow">Nivel ${lvNum(LEVELS[i])} · ${esc(UNITS[lv.u].t)}</div></div>
  <div class="learn-banner"><div class="eyebrow">${esc(UNITS[lv.u].t)}</div><h2>${esc(lv.title)}</h2></div><div class="card learn">${essHtml}${essHtml?(body?`<details><summary>Explicación completa, con tablas y ejemplos</summary>${body}</details>`:''):(seen&&!lv.exam?`<details><summary>Ver la explicación otra vez</summary>${body}</details>`:body)}${tricksHtml}</div>
  <p style="font-size:.93rem;color:var(--muted);margin-top:1rem">${passRule(lv)}</p><div class="row"><button class="btn big" id="lgo">${lv.exam?'Empezar el simulacro':'Empezar ejercicios'}</button></div>`;
 setUnit(UC[lv.u]);show('learnView');$('lx').onclick=()=>{show('mapView');renderMap()};$('lgo').onclick=()=>startLevel(i);
}

/* ================= Mejorar ================= */
function openFix(){
 if(!fixOpen())return;
 const act=activeMistakes();const groups={};act.forEach(m=>(groups[m.lv]=groups[m.lv]||[]).push(m));
 const list=Object.entries(groups).map(([id,ms])=>({lv:LEVELS.find(l=>l.id===id),ms,fails:ms.reduce((a,m)=>a+m.count,0)})).filter(g=>g.lv).sort((a,b)=>b.fails-a.fails);
 let body;
 if(!act.length){body=`<div class="card"><h3>No tienes errores pendientes</h3><p>Dominaste todo lo que habías fallado. Para seguir afinando, repite los simulacros hasta sacar tres estrellas.</p></div>`}
 else{body=`<p>Tienes <b>${act.length}</b> ${act.length===1?'pregunta':'preguntas'} por dominar. Una pregunta queda dominada cuando la aciertas a la primera en dos rondas distintas. Si la vuelves a fallar, empieza de cero. Cada ronda trae también preguntas nuevas de los mismos temas, para que no solo memorices respuestas.</p>
  ${act.every(m=>m.streak>=1&&Date.now()-m.last<600000)?'<p><b>Tus errores están en pausa unos minutos</b> para que el segundo acierto no sea de memoria inmediata. Mientras tanto, la ronda trae preguntas nuevas de esos mismos temas.</p>':''}<button class="btn big" id="fixAll">Practicar mis errores</button>
  <h3 class="sub">Tus puntos débiles</h3>
  <div class="weak">${list.map(g=>{const half=g.ms.reduce((a,m)=>a+(m.streak||0),0)/(g.ms.length*2);return `<div class="card"><div class="eyebrow">${esc(UNITS[g.lv.u].t)}</div><h3>${esc(g.lv.title)}</h3><p style="font-size:.9rem;color:var(--muted);margin:.2rem 0">${g.ms.length} ${g.ms.length===1?'pregunta':'preguntas'} · falladas ${g.fails} ${g.fails===1?'vez':'veces'}</p><div class="meter" aria-label="Avance hacia dominarlas"><i style="width:${Math.round(half*100)}%"></i></div><ul>${g.ms.sort((a,b)=>b.count-a.count).slice(0,3).map(m=>`<li>${esc(m.item.type==='verb'?m.item.v[0]+' · pasado y participio':plain(m.item.q||m.item.text||m.item.es))}</li>`).join('')}</ul><div class="row"><button class="btn ghost" data-fix="${esc(g.lv.id)}">Practicar este tema</button></div></div>`}).join('')}</div>`}
 // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
 $('fixView').innerHTML=`<div class="bar-row"><button class="x" id="fx" aria-label="Volver al mapa">✕</button><div class="eyebrow">Final</div></div><div class="learn-banner"><div class="eyebrow">Final</div><h2>Mejorar</h2></div>${body}`;
 setUnit(FIXC);show('fixView');
 $('fx').onclick=goMenu;
 if($('fixAll'))$('fixAll').onclick=()=>startFix();
 $('fixView').querySelectorAll('[data-fix]').forEach(b=>b.onclick=()=>startFix(b.dataset.fix));
}
function buildFix(lvId){
 const now=Date.now();let act=activeMistakes();if(lvId)act=act.filter(m=>m.lv===lvId);
 const rested=act.filter(m=>!(m.streak>=1&&now-m.last<10*60*1000));
 const pool=rested.sort((a,b)=>(a.streak||0)-(b.streak||0)||b.count-a.count||a.last-b.last);
 const chosen=pool.slice(0,12);
 const items=chosen.map(m=>({...m.item,_lv:m.lv}));
 const known=new Set(Object.keys(state.mistakes));
 const topicIds=[...new Set((chosen.length?chosen:act).map(m=>m.lv))].slice(0,3);
 const fresh=chosen.length?(lvId?4:2):6;
 topicIds.forEach(id=>{const lv=LEVELS.find(l=>l.id===id);if(!lv||lv.exam)return;
  lv.build().filter(it=>GRADED.has(it.type)&&!known.has(itemKey(it))).slice(0,fresh).forEach(it=>items.push({...it,_lv:id}))});
 return shuffle(items);
}
function startFix(lvId){const items=buildFix(lvId);if(!items.length){openFix();return}startLevel(-1,items,lvId)}
function finishFix(){
 const mastered=S.mastered||0,errs=S.errors;state.xp+=mastered*5;save();
 const left=activeMistakes().length;
 // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
 $('resultView').innerHTML=`<div class="result"><h2>${mastered?`Dominaste ${mastered} ${mastered===1?'pregunta':'preguntas'}`:errs?'Sigue practicando':'Ronda limpia'}</h2>
  <p>${errs?`Fallaste ${errs} ${errs===1?'pregunta':'preguntas'} en esta ronda. Quedaron guardadas para la próxima.`:'No fallaste ninguna al primer intento.'}</p>
  <p>Te ${left===1?'queda':'quedan'} <b>${left}</b> por dominar.${left?' Las que acertaste hoy necesitan otro acierto en una ronda posterior, al menos 10 minutos después.':''}</p>
  <div class="row">${left?'<button class="btn big" id="fAgain">Otra ronda</button>':''}<button class="btn big ghost" id="fBack">Ver mis puntos débiles</button><button class="btn big ghost" id="rMap">Menú</button></div></div>`;
 show('resultView');if(mastered){setTimeout(()=>celebrate(2),300);bump('stXp')}
 const fl=S.fixLv;
 if($('fAgain'))$('fAgain').onclick=()=>startFix(fl);
 $('fBack').onclick=openFix;$('rMap').onclick=goMenu;
}


function renderVoice(it,st,head){
 const isSay=it.type==='say',MAXT=3;let tries=0;
 // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
 st.innerHTML=`<div class="card">${head}${isSay
   ?`<p class="q en">${esc(it.text)}</p><p class="hint">${esc(it.es)}</p>`
   :`<p class="q">${esc(it.q)}</p><p class="hint">${esc(it.hint||'')}</p>`}
  <div class="mic-zone"><button class="mic" id="micBtn" type="button" ${SR&&micAllowed()?'':'hidden'}>${MIC}<span id="micLbl">Tocar y hablar</span></button><div class="heard" id="heard" aria-live="polite"></div></div>
  <div class="row" id="selfRow" ${SR&&micAllowed()?'hidden':''}><p class="hint" style="width:100%;margin:0" id="selfMsg">${SR?'':esc(SPEECH_MSG.unsupported)+' Dilo en voz alta y califícate con honestidad.'}</p><button class="btn big good" id="okb">Lo dije bien</button><button class="btn big ghost" id="nob">Lo repito después</button></div>
  <button class="linkish" id="noMicBtn" type="button" ${SR&&micAllowed()?'':'hidden'}>No puedo usar el micrófono ahora</button>${SR&&!micAllowed()?'<button class="linkish" id="micNow" type="button">Activar el micrófono ya</button>':''}
  ${isSay?'':`<details class="ctx"><summary>Ver una respuesta modelo</summary><p class="m">${esc(it.model)}</p></details>`}</div>`;
 const lock=()=>{$('micBtn').disabled=true;$('noMicBtn').hidden=true};
 const toSelf=msg=>{$('micBtn').hidden=true;$('noMicBtn').hidden=true;$('selfRow').hidden=false;$('selfMsg').textContent=msg};
 $('okb').onclick=()=>{$('selfRow').hidden=true;resolve(it,true,'','',isSay?'':'Modelo: <span class="m">'+esc(it.model)+'</span>')};
 $('nob').onclick=()=>{$('selfRow').hidden=true;resolve(it,false,'',isSay?esc(it.text):esc(it.model),'Vuelve a salir al final.')};
 $('noMicBtn').onclick=()=>toSelf('Dilo en voz alta y califícate con honestidad.');
 if($('micNow'))$('micNow').onclick=()=>{state.quiz=state.quiz||{a:{},at:today()};state.quiz.a.mic='ok';save();render(it)};
 $('micBtn').onclick=async()=>{
  const btn=$('micBtn');if(btn.classList.contains('listening')){stopHearing();return}
  btn.classList.add('listening');$('micLbl').textContent='Te escucho… toca para terminar';$('heard').innerHTML='';
  // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
  const res=await hear(t=>{$('heard').innerHTML=`<span class="interim">${esc(t)}</span>`});
  btn.classList.remove('listening');$('micLbl').textContent='Tocar y hablar';
  // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
  if(res.error){const msg=SPEECH_MSG[res.error]||SPEECH_MSG.other;$('heard').innerHTML=`<span class="warn">${esc(msg)}</span>`;if(BLOCKING.includes(res.error))toSelf(msg+' Mientras tanto, dilo en voz alta y califícate.');return}
  tries++;
  if(isSay){
   const best=res.alts.map(a=>({a,m:matchWords(it.text,a)})).sort((x,y)=>(y.m.pass-x.m.pass)||(y.m.score-x.m.score))[0];
   const html=`Te entendí: <span class="m">"${esc(best.a)}"</span><div class="words">${best.m.tokens.map((w,k)=>`<span class="${best.m.hit[k]?'w-ok':'w-miss'}" style="animation-delay:${k*40}ms">${esc(w)}</span>`).join(' ')}</div>`;
   if(best.m.pass){lock();resolve(it,true,best.a,'',html)}
   else if(tries>=MAXT){lock();resolve(it,false,best.a,esc(it.text),html+'Escúchala otra vez en lento y repítela cuando vuelva a salir.')}
   // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
   else $('heard').innerHTML=html+`<p class="hint">Las palabras en rojo no las escuché bien. Lee la frase otra vez y vuelve a intentarlo. Intento ${tries} de ${MAXT}.</p>`;
  }else{
   const best=res.alts.map(a=>({a,c:checkTalk(it,a)})).sort((x,y)=>y.c.score-x.c.score)[0];
   const html=`Te entendí: <span class="m">"${esc(best.a)}"</span>`;
   if(best.c.pass){lock();resolve(it,true,best.a,'',html+'<br>Modelo: <span class="m">'+esc(it.model)+'</span>')}
   else{const why=best.c.missing.length?(it.need?`No escuché ${it.need}.`:`No escuché la estructura pedida: ${best.c.missing.map(g=>g.join(' / ')).join(' y ')}.`):`Tu respuesta fue muy corta. Di al menos ${it.min||4} palabras.`;
    if(tries>=MAXT){lock();resolve(it,false,best.a,esc(it.model),html+'<br>'+esc(why))}
    // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
    else $('heard').innerHTML=html+`<p class="hint">${esc(why)} Intento ${tries} de ${MAXT}.</p>`}
  }
 };
}
/* ================= Sesión ================= */
const GRADED=new Set(['mc','type','verb','tf','order','seq']);
function passRule(lv){if(lv.exam)return '20 preguntas en 20 minutos. Al final ves todo lo que fallaste.';const n=lv.build().filter(it=>GRADED.has(it.type)).length;if(!n)return 'Nivel de práctica oral: lo pasas al completarlo.';return `${n} preguntas. Siempre sigues al siguiente nivel: 3 estrellas sin errores, 2 si aciertas el 80% o más y 1 si aciertas menos. Lo que falles queda en Mejorar.`}
let S=null,timers=[];
const clearTimers=()=>{timers.forEach(clearInterval);timers=[]};
function warmItems(lv){
 if(lv.exam)return[];
 const gl=guideLevels(guideOf(lv)),k=gl.indexOf(lv);
 if(k<=0||k%3!==0)return[];
 const seen=new Set();
 let pool=activeMistakes().filter(m=>{const ml=LEVELS.find(l=>l.id===m.lv);return ml&&guideOf(ml)===guideOf(lv)&&gl.indexOf(ml)<k})
  .sort((a,b)=>b.count-a.count||a.last-b.last).slice(0,3).map(m=>({...m.item,_lv:m.lv}));
 pool.forEach(it=>seen.add(itemKey(it)));
 if(pool.length<3){for(let j=k-1;j>=0&&pool.length<3;j--){const prev=gl[j];let extra=[];
   try{extra=prev.build().filter(it=>GRADED.has(it.type)&&!seen.has(itemKey(it)))}catch(e){}
   shuffle(extra).slice(0,3-pool.length).forEach(it=>{seen.add(itemKey(it));pool.push({...it,_lv:prev.id})})}}
 return pool.map(it=>({...it,_warm:true}));
}
function startLevel(i,fixItems,fixLv){
 const lv=fixItems?{id:'fix',title:'Mejorar',u:-1}:LEVELS[i];const items=[...(fixItems?[]:warmItems(lv)),...(fixItems||lv.build())].filter(Boolean).map((it,k)=>({...it,_k:k}));
 const graded=items.filter(it=>GRADED.has(it.type)&&!it._warm).length;
 S={i,lv,queue:items,total:items.length,done:new Set(),missed:new Set(),answers:[],exam:!!lv.exam,graded,errors:0,wrong:[],fix:!!fixItems,fixLv,mastered:0};
 $('prog').style.width='0%';$('examTimer').hidden=!S.exam;clearTimers();
 if(S.exam){let left=20*60;$('examTimer').textContent=fmt(left);$('examTimer').classList.remove('low');
  const id=setInterval(()=>{left--;$('examTimer').textContent=fmt(left);if(left<=120)$('examTimer').classList.add('low');if(left<=0){clearInterval(id);S.queue.forEach(it=>S.answers.push({it,ok:false,given:'(sin responder)'}));S.queue=[];finish()}},1000);S.examTimerId=id}
 setUnit(S.fix?FIXC:UC[lv.u]);show('playView');next();
}
$('quitBtn').onclick=()=>{stopHearing();if(confirm('¿Salir? Pierdes el avance de este nivel.')){clearTimers();clearInterval(S?.examTimerId);save();if(S?.vp)openVerbs();else if(S?.fix)openFix();else{show('mapView');renderMap()}}};
function progress(){const n=S.exam?S.answers.length:S.fix?S.done.size:S.done.size+S.missed.size;$('prog').style.width=(100*n/S.total)+'%'}
function next(){clearTimers();stopHearing();progress();const it=S.queue.shift();if(!it){finish();return}render(it)}
const lvSkills=lv=>lv._sk||(lv._sk=[...new Set((()=>{try{return lv.build().map(skillOf)}catch(e){return[]}})().filter(Boolean))]);
const skLabel=lv=>{const ks=['w','l','s'].filter(k=>lvSkills(lv).includes(k));
 if(!ks.length)return 'Repaso';
 const names=ks.map((k,i)=>i?SKILLS[k].t.toLowerCase():SKILLS[k].t);
 return names.length>1?names.slice(0,-1).join(', ')+' y '+names[names.length-1]:names[0]};
const primarySkill=lv=>{const ks=lvSkills(lv);return ks.includes('s')?'s':(ks.includes('l')&&!ks.includes('w'))?'l':'w'};
const skRank=lv=>(lv.exam||lv.boss)?3:({l:0,w:1,s:2})[primarySkill(lv)];
function sortLevels(){const idx=new Map(LEVELS.map((l,i)=>[l,i]));LEVELS.sort((a,b)=>a.u-b.u||skRank(a)-skRank(b)||idx.get(a)-idx.get(b))}
const repeatSoon=lv=>primarySkill(lv)==='s'&&(state.stars[lv.id]||0)>=1&&state.doneAt[lv.id]===today();
function skillPct(k){const x=state.sk[k]||{ok:0,n:0};return x.n?Math.round(100*x.ok/x.n):0}
function skillLevels(k){const all=LEVELS.filter(l=>lvSkills(l).includes(k));return{done:all.filter(l=>(state.stars[l.id]||0)>=1).length,total:all.length}}
function trackSkill(it,ok){const k=SKILL_OF[it.type]?skillOf(it):null;if(!k)return;const x=state.sk[k];x.n++;if(ok)x.ok++}
function resolve(it,ok,given,correctHtml,explain){
 if(!S.missed.has(it._k))trackSkill(it,ok);
 if(S.exam){S.answers.push({it,ok,given,correctHtml,explain});next();return}
 const counts=GRADED.has(it.type)&&!S.missed.has(it._k);
 if(counts){if(ok)recordHit(it);else recordMiss(it,S.lv.id)}
 if(ok)S.done.add(it._k);else{if(counts&&!it._warm){S.errors++;S.wrong.push({it,ok:false,given})}S.missed.add(it._k);if(S.fix)S.queue.push(it)}
 progress();
 const tk=it.pista?null:trickFor(it._lv||S.lv.id);
 const fb=document.createElement('div');fb.className='feedback '+(ok?'good':'bad');
 // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
 fb.innerHTML=`<h3><span class="ic" aria-hidden="true">${ok?'✓':'✕'}</span>${ok?pickPraise():'Casi'}</h3>${!ok&&correctHtml?`<p>Respuesta: <b class="m">${correctHtml}</b></p>`:''}${explain?`<p>${explain}</p>`:''}${tk?`<p class="tip"><b>Truco de ${esc(tk.t)}:</b> ${esc(tk.tip)}</p>`:''}${!ok?`<p style="font-size:.88rem;color:var(--muted)">${S.fix?'Esta pregunta volverá a salir al final.':'Quedó guardada en Mejorar para repasarla.'}</p>`:''}<button class="btn big ${ok?'good':''}" id="cont">Continuar</button>`;
 const card=$('stage').querySelector('.card');card.classList.remove('pop','shake');void card.offsetWidth;card.classList.add(ok?'pop':'shake');card.appendChild(fb);$('cont').focus();
 if(ok){const cb=$('cont').getBoundingClientRect();confetti(cb.left+cb.width/2,cb.top,14,1.1)}$('cont').onclick=next;
}
const PRAISE=['¡Bien!','¡Excelente!','¡Eso es!','¡Muy bien!','¡Correcto!','¡Genial!'];
const pickPraise=()=>PRAISE[Math.floor(Math.random()*PRAISE.length)];
const kindLabel={passage:'Lectura',seq:'Ordena los pasos',say:'Lee y repite en voz alta',talk:'Responde hablando',mc:'Elige la respuesta',type:'Escribe la respuesta',verb:'Pasado y participio',tf:'¿Está bien escrita?',order:'Ordena la oración en inglés',speak:'Responde en voz alta',read:'Lee en voz alta',rp:'Role-play'};
function render(it){
 const st=$('stage');const head=`<div class="eyebrow kind">${it._warm?'Repaso rápido · ':''}${kindLabel[it.type]}</div>`;
 if(it.type==='mc'){
  // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
  st.innerHTML=`<div class="card">${head}<p class="q">${it.q}</p>${it.ctx?`<details class="ctx"><summary>Ver el texto</summary><div class="text">${esc(it.ctx)}</div></details>`:''}<div class="opts">${shuffle(it.o).map(o=>`<button class="opt" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div></div>`;
  st.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const ok=b.dataset.v===it.a;st.querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(!S.exam&&x.dataset.v===it.a)x.classList.add('good')});if(!S.exam&&!ok)b.classList.add('bad');resolve(it,ok,b.dataset.v,esc(it.a),esc(it.e))});
  st.querySelector('.opt').focus();
 }else if(it.type==='type'){
  // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
  st.innerHTML=`<div class="card">${head}<p class="q">${it.q}</p><input type="text" id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Respuesta"><div class="row"><button class="btn big" id="chk">Comprobar</button></div></div>`;
  const go=()=>{const v=$('ans').value;if(!v.trim())return;$('ans').disabled=true;$('chk').disabled=true;const ok=it.a.map(norm).includes(norm(v));resolve(it,ok,v,esc(it.a[0]),esc(it.e))};
  $('chk').onclick=go;$('ans').onkeydown=e=>{if(e.key==='Enter')go()};$('ans').focus();
 }else if(it.type==='verb'){
  // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
  const v=it.v;st.innerHTML=`<div class="card">${head}<p class="q"><span class="m" style="font-size:1.6rem;font-weight:600">${esc(v[0])}</span> <span style="color:var(--muted)">${esc(v[3])}</span></p><div class="two"><label>Past simple<input type="text" id="vp" autocomplete="off" autocapitalize="off" spellcheck="false"></label><label>Participle<input type="text" id="vpp" autocomplete="off" autocapitalize="off" spellcheck="false"></label></div>${v[1].includes('/')?'<p style="font-size:.85rem;color:var(--muted)">Si tiene dos formas, sepáralas con /</p>':''}<div class="row"><button class="btn big" id="chk">Comprobar</button></div></div>`;
  const go=()=>{const a=$('vp').value,b=$('vpp').value;if(!a.trim()||!b.trim())return;$('vp').disabled=$('vpp').disabled=$('chk').disabled=true;
   const pa=norm(a).replace(/\s*[\/,]\s*|\s+/g,'/'),pb=norm(b),okA=pa===v[1]||(it.alt||[]).includes(pa),okB=pb===v[2]||(it.alt||[]).includes(pb);resolve(it,okA&&okB,`${a} · ${b}`,esc(`${v[0]} · ${v[1]} · ${v[2]}`),okA&&okB?'':(it.pista?'<b>Pista:</b> '+esc(it.pista)+'. ':'')+'Dilo en voz alta tres veces: '+esc(`${v[0]}, ${v[1]}, ${v[2]}`)+'.')};
  $('chk').onclick=go;$('vp').onkeydown=e=>{if(e.key==='Enter')$('vpp').focus()};$('vpp').onkeydown=e=>{if(e.key==='Enter')go()};$('vp').focus();
 }else if(it.type==='tf'){
  // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
  st.innerHTML=`<div class="card">${head}<div class="sentence">${esc(it.text)}</div><div class="row"><button class="btn big ghost" data-a="1">Está bien</button><button class="btn big ghost" data-a="0">Tiene un error</button></div></div>`;
  st.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{st.querySelectorAll('[data-a]').forEach(x=>x.disabled=true);const ok=(b.dataset.a==='1')===it.ok;resolve(it,ok,b.textContent,it.ok?'Está bien':esc(it.right),it.ok?'':esc(it.e))});
 }else if(it.type==='order'){
  const words=it.en.split(' ');const tiles=shuffle(words.map((w,k)=>({w,k})));
  // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
  st.innerHTML=`<div class="card">${head}<p class="q">${esc(it.es)}</p><div class="answer-line" id="line"></div><div class="bank" id="bank">${tiles.map((t,j)=>`<button class="tile" data-j="${j}">${esc(t.w)}</button>`).join('')}</div><div class="row"><button class="btn big" id="chk" disabled>Comprobar</button></div></div>`;
  // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
  const chosen=[];const paint=()=>{$('line').innerHTML=chosen.map((j,p)=>`<button class="tile" data-p="${p}">${esc(tiles[j].w)}</button>`).join('');$('bank').querySelectorAll('.tile').forEach(b=>b.classList.toggle('used',chosen.includes(+b.dataset.j)));$('chk').disabled=chosen.length!==tiles.length;
   $('line').querySelectorAll('.tile').forEach(b=>b.onclick=()=>{chosen.splice(+b.dataset.p,1);paint()})};
  $('bank').querySelectorAll('.tile').forEach(b=>b.onclick=()=>{const j=+b.dataset.j;if(!chosen.includes(j)){chosen.push(j);paint()}});
  $('chk').onclick=()=>{$('chk').disabled=true;st.querySelectorAll('.tile').forEach(x=>x.disabled=true);const got=chosen.map(j=>tiles[j].w).join(' ');resolve(it,[it.en,...(it.alts||[])].some(x=>normSpeech(x).join(' ')===normSpeech(got).join(' ')),got,esc(it.en),esc(it.e))};
 }else if(it.type==='speak'){
  // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
  st.innerHTML=`<div class="card">${head}<p class="q">${esc(it.q)}</p>${it.plan?`<p style="color:var(--muted);font-size:.95rem">${esc(it.plan)}</p>`:''}<div class="bigtimer" id="bt">${fmt(it.secs)}</div><p style="text-align:center;color:var(--muted);font-size:.88rem;margin-top:0">Habla en voz alta, no en la cabeza.</p>${SR?`<div class="mic-zone"><button class="mic" id="micBtn" type="button">${MIC}<span>Responder hablando</span></button><div class="heard" id="heard" aria-live="polite"></div></div>`:''}<div class="row"><button class="btn big" id="rev">Ver respuesta modelo</button></div><div class="model" id="mdl"><div class="eyebrow">${esc(it.focus||'Modelo')}</div><div class="text m" style="font-size:.95rem">${esc(it.model)}</div></div><div class="row" id="self" hidden><button class="btn big good" id="okb">Lo dije bien</button><button class="btn big ghost" id="nob">Lo repito</button></div></div>`;
  let s=it.secs;const id=setInterval(()=>{s--;$('bt').textContent=s>0?fmt(s):'Tiempo';$('bt').classList.toggle('low',s<=10);if(s<=0)clearInterval(id)},1000);timers.push(id);
  $('rev').onclick=()=>{clearTimers();$('mdl').classList.add('show');$('self').hidden=false;$('rev').parentElement.hidden=true;$('okb').focus()};
  if($('micBtn'))$('micBtn').onclick=()=>micFree($('micBtn'),$('heard'));$('okb').onclick=()=>{$('self').hidden=true;resolve(it,true,'','','')};$('nob').onclick=()=>{$('self').hidden=true;resolve(it,false,'','','Léela en voz alta dos veces y vuelve a intentarlo cuando salga.')};
 }else if(it.type==='read'){
  // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
  const m=it.m;st.innerHTML=`<div class="card">${head}<h2 style="font-size:1.3rem">${esc(m.title)}</h2><p style="color:var(--muted);font-size:.93rem">Léelo en voz alta dos veces. La segunda vez, más rápido y sin detenerte.</p><div class="text">${esc(m.text_en)}</div><details><summary>Traducción</summary><div class="text" style="color:var(--muted)">${esc(m.gloss_es)}</div></details>${it.extra==='template'&&m.template_en?`<details><summary>Plantilla para tu versión</summary><div class="text">${esc(m.template_en)}</div><p style="color:var(--muted);font-size:.9rem">Cambia lo que está entre corchetes por tus datos.</p></details>`:''}${m.features_used?`<details><summary>Qué estructuras usa</summary><p class="m" style="font-size:.9rem">${m.features_used.map(esc).join('<br>')}</p></details>`:''}<div class="row"><button class="btn big" id="done">Ya lo leí dos veces</button></div></div>`;
  $('done').onclick=()=>{$('done').disabled=true;resolve(it,true,'','','')};
 }else if(it.type==='passage'){
  // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
  st.innerHTML=`<div class="card">${head}<h2 style="font-size:1.35rem">${esc(it.title)}</h2><p class="hint">${esc(it.intro)}</p><div class="passage text">${esc(it.text)}</div><p class="hint" style="text-align:center">Léelo dos veces con calma. En cada pregunta puedes volver a abrir el texto.</p><div class="row"><button class="btn big" id="done">Ya lo leí</button></div></div>`;
  $('done').onclick=()=>{$('done').disabled=true;resolve(it,true,'','','')};
 }else if(it.type==='seq'){
  const tiles=shuffle(it.steps.map((w,k)=>({w,k})));
  // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
  st.innerHTML=`<div class="card">${head}<p class="q">${esc(it.q)}</p>${it.ctx?`<details class="ctx"><summary>Ver el texto</summary><div class="text">${esc(it.ctx)}</div></details>`:''}<ol class="seq-line" id="line"></ol><div class="seq-bank" id="bank">${tiles.map((t,j)=>`<button class="tile seq-tile" data-j="${j}">${esc(t.w)}</button>`).join('')}</div><div class="row"><button class="btn big" id="chk" disabled>Comprobar</button></div></div>`;
  const chosen=[];
  // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
  const paint=()=>{$('line').innerHTML=chosen.map((j,p)=>`<li><button class="tile seq-tile" data-p="${p}">${esc(tiles[j].w)}</button></li>`).join('');$('bank').querySelectorAll('.tile').forEach(b=>b.classList.toggle('used',chosen.includes(+b.dataset.j)));$('chk').disabled=chosen.length!==tiles.length;$('line').querySelectorAll('.tile').forEach(b=>b.onclick=()=>{chosen.splice(+b.dataset.p,1);paint()})};
  $('bank').querySelectorAll('.tile').forEach(b=>b.onclick=()=>{const j=+b.dataset.j;if(!chosen.includes(j)){chosen.push(j);paint()}});
  $('chk').onclick=()=>{$('chk').disabled=true;st.querySelectorAll('.tile').forEach(x=>x.disabled=true);const ok=chosen.every((j,p)=>tiles[j].k===p);resolve(it,ok,chosen.map(j=>tiles[j].w).join(' / '),it.steps.map(esc).join('<br>'),esc(it.e))};
 }else if(it.type==='say'||it.type==='talk'){
  renderVoice(it,st,head);
 }else if(it.type==='rp'){
  // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
  const r=it.rp;st.innerHTML=`<div class="card">${head}<p>${esc(r.situation_es)}</p><p style="color:var(--muted);font-size:.9rem">Lee en voz alta la línea del otro personaje, responde tú y luego toca tu línea oculta para comparar.</p><div class="dialog">${r.lines.map(l=>{const you=/^(you|tú)$/i.test(l.speaker.trim());return`<div class="sp ${you?'you':''}">${esc(l.speaker)}</div><div ${you?'class="hidden-line" tabindex="0" role="button" aria-label="Mostrar tu línea"':''}>${esc(l.line)}</div>`}).join('')}</div><div class="row"><button class="btn big" id="done">Terminé el diálogo</button></div></div>`;
  st.querySelectorAll('.hidden-line').forEach(el=>{const rv=()=>{el.classList.remove('hidden-line');el.removeAttribute('role');el.removeAttribute('tabindex')};el.onclick=rv;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();rv()}}});
  $('done').onclick=()=>{$('done').disabled=true;resolve(it,true,'','','')};
 }
}
function finish(){
 clearTimers();clearInterval(S.examTimerId);$('prog').style.width='100%';
 if(S.vp){finishVerbs();return}
 if(S.fix){finishFix();return}
 const lv=S.lv;
 if(S.exam){S.errors=S.answers.filter(a=>!a.ok).length;S.answers.forEach(a=>{if(a.given==='(sin responder)')return;a.ok?recordHit(a.it):recordMiss(a.it,lv.id)})}
 const pct=S.graded?Math.max(0,(S.graded-S.errors)/S.graded):1;
 let stars;
 if(S.graded===0)stars=S.missed.size===0?3:2;
 else stars=S.errors===0?3:pct>=.8?2:1;
 const prev=state.stars[lv.id]||0;const nowUnlock=stars>=1&&prev<1;
 if(stars>prev)state.stars[lv.id]=stars;
 if(stars>=1){state.doneAt[lv.id]=today();state.xp+=10+stars*5;const d=today();if(state.last!==d){const y=new Date();y.setDate(y.getDate()-1);state.streak=state.last===y.toLocaleDateString('en-CA')?state.streak+1:1;state.last=d}}
 save();
 const nextI=S.i+1;const canNext=nextI<LEVELS.length&&guideOf(LEVELS[nextI])===guideOf(lv)&&unlocked(nextI);
 const msg=stars===3?'Perfecto, sin errores.':stars===2?'Muy bien, sigue así.':'Nivel completado.';
 const rule=S.errors?`<p>Tuviste ${S.errors} ${S.errors===1?'error':'errores'}. ${S.errors===1?'Quedó guardado':'Quedaron guardados'} en Mejorar para que los practiques.</p>`:'';
 let errs='';
 {const bad=S.exam?S.answers.filter(a=>!a.ok):S.wrong;if(bad.length)errs=`<div class="errs card"><h3 style="font-size:1rem">Lo que fallaste</h3>${bad.map(a=>{const it=a.it;const q=it.type==='verb'?esc(it.v[0]):(it.q||esc(it.text||it.es||''));const right=it.type==='verb'?esc(it.v.slice(0,3).join(' · ')):it.type==='type'?esc(it.a[0]):it.type==='tf'?(it.ok?'Está bien':esc(it.right)):it.type==='order'?esc(it.en):it.type==='seq'?it.steps.map(esc).join('<br>'):esc(it.a);return`<div><div>${q}</div><div>Tu respuesta: <span class="m">${esc(a.given)}</span></div><div>Correcta: <b class="m">${right}</b>${it.e?` · ${esc(it.e)}`:''}</div></div>`}).join('')}</div>`}
 // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
 $('resultView').innerHTML=`<div class="result"><div class="big-stars" role="img" aria-label="${stars} de 3 estrellas">${[0,1,2].map(k=>`<span class="${k<stars?'on':''}" style="--i:${k}">★</span>`).join('')}</div><h2>${esc(msg)}</h2><p>${S.graded?`${Math.round(pct*100)}% ${S.exam?'de respuestas correctas':'bien al primer intento'}`:'Práctica oral completada'}${stars?` · +${10+stars*5} XP`:''}</p>${rule}${nowUnlock&&canNext?`<p><b>Nivel desbloqueado:</b> ${esc(LEVELS[nextI].title)}</p>`:''}<p class="hint">${lvSkills(lv).map(k=>`${SKILLS[k].t}: ${skillPct(k)}%`).join(' · ')}</p>${primarySkill(lv)==='s'?'<p class="hint">Vuelve a este nivel mañana. Repetir la misma tarea muchas veces seguidas rinde menos que repetirla en días distintos.</p>':''}
  <div class="row">${canNext?'<button class="btn big" id="rNext">Siguiente nivel</button>':''}${S.errors&&!S.exam?'<button class="btn big ghost" id="rFixLv">Practicar mis errores</button>':''}${isLastOfGuide(lv)&&guideDone(guideOf(lv))?'<button class="btn big" id="rFix">Ir a Mejorar</button>':''}<button class="btn big ghost" id="rAgain">Repetir</button><button class="btn big ghost" id="rMap">Mapa</button></div>${errs}</div>`;
 show('resultView');if(stars){setTimeout(()=>celebrate(stars),350);bump('stStars');bump('stXp')}
 if(canNext)$('rNext').onclick=()=>openLevel(nextI);
 if($('rFixLv'))$('rFixLv').onclick=()=>startFix(lv.id);
 if($('rFix'))$('rFix').onclick=openFix;$('rAgain').onclick=()=>openLevel(S.i);$('rMap').onclick=()=>{show('mapView');renderMap();const n=document.querySelector('.node.current');n&&n.scrollIntoView({block:'center'})};
}

sortLevels();
if(!state.quiz||!state.quiz.a||!state.quiz.a.exam){state.quiz={a:{...PLAN_FIJO},at:today()};save()}
renderMenu();
})();
