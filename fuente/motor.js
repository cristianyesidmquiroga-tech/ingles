(function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const norm=s=>String(s).toLowerCase().replace(/[’‘´`]/g,"'").replace(/[.?!]+$/g,'').replace(/\s+/g,' ').trim();
function rng(seed){let a=seed>>>0;return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const shuffleWith=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const shuffle=a=>shuffleWith(a,Math.random);
const pick=(a,n)=>shuffle(a).slice(0,n);
const fmt=s=>`${Math.floor(s/60)}:${String(Math.max(0,s)%60).padStart(2,'0')}`;
const T=TOPICS_DATA||{}, O=ORAL_DATA||{};
/*__G5__*/
/*__ES__*/
/*__TR__*/
/*__LE__*/
/*__VB__*/
/*__R4__*/
/*__R5__*/
/* ================= Micrófono: la app te escucha ================= */
const MIC='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11h-2z"/></svg>';
const SR=window.SpeechRecognition||window.webkitSpeechRecognition||null;

const SPEECH_MSG={
 unsupported:'Este navegador no puede reconocer voz. Usa Google Chrome o Microsoft Edge en computador o en Android.',
 'not-allowed':'El micrófono está bloqueado. Toca el candado de la barra de direcciones y permite el micrófono. Si no aparece esa opción, abre el archivo camino-parcial.html directamente en Chrome.',
 'service-not-allowed':'Esta página no tiene permiso para usar el reconocimiento de voz. Abre el archivo camino-parcial.html directamente en Chrome.',
 'no-speech':'No escuché nada. Toca el micrófono y habla enseguida, cerca del teléfono o del computador.',
 'audio-capture':'No encontré un micrófono. Revisa que esté conectado y que otra aplicación no lo esté usando.',
 network:'El reconocimiento de voz necesita internet. Revisa tu conexión y vuelve a intentar.',
 'start-failed':'No pude activar el micrófono. Recarga la página e inténtalo de nuevo.',
 aborted:'Se detuvo la escucha. Vuelve a tocar el micrófono.',
 other:'No pude escucharte bien. Inténtalo otra vez.'};
const BLOCKING=['not-allowed','service-not-allowed','audio-capture','start-failed','unsupported'];
let recActive=null;
function stopHearing(){if(recActive){try{recActive.stop()}catch(e){}}}
function hear(onInterim){return new Promise(resolve=>{
 if(!SR){resolve({alts:[],error:'unsupported'});return}
 if(recActive){try{recActive.abort()}catch(e){}}
 const rec=new SR();recActive=rec;rec.lang='en-US';rec.interimResults=true;rec.maxAlternatives=5;rec.continuous=false;
 const finals=[];let error=null,done=false;
 const guard=setTimeout(()=>{try{rec.stop()}catch(e){}},15000);
 rec.onresult=e=>{let interim='';for(let i=e.resultIndex;i<e.results.length;i++){const r=e.results[i];if(r.isFinal)finals.push(Array.from(r).map(a=>a.transcript));else interim+=r[0].transcript}
  if(onInterim)onInterim((finals.map(f=>f[0]).join(' ')+' '+interim).trim())};
 rec.onerror=e=>{error=e.error||'other'};
 rec.onend=()=>{clearTimeout(guard);if(recActive===rec)recActive=null;if(done)return;done=true;
  const base=finals.slice(0,-1).map(f=>f[0]).join(' ');const last=finals.length?finals[finals.length-1]:[];
  const alts=last.map(a=>(base+' '+a).trim()).filter(Boolean);
  resolve({alts,error:alts.length?null:(error&&error!=='aborted'?error:'no-speech')})};
 try{rec.start()}catch(e){done=true;clearTimeout(guard);recActive=null;resolve({alts:[],error:'start-failed'})}
})}
const NUMW={'0':'zero','1':'one','2':'two','3':'three','4':'four','5':'five','6':'six','7':'seven','8':'eight','9':'nine','10':'ten','12':'twelve','20':'twenty'};
function normSpeech(t){
 t=' '+String(t||'').toLowerCase().replace(/[’‘´`]/g,"'")+' ';
 [[/\bcan't\b/g,'cannot'],[/\bcan not\b/g,'cannot'],[/\bwon't\b/g,'will not'],[/\bshan't\b/g,'shall not'],[/n't\b/g,' not'],[/'d better\b/g,' had better'],[/\bi'm\b/g,'i am'],[/'re\b/g,' are'],[/'ve\b/g,' have'],[/'ll\b/g,' will'],[/'d\b/g,' would'],
  [/\b(it|that|there|what|he|she|who|where|here|this)'s\b/g,'$1 is'],[/\bokay\b/g,'ok'],[/\be-mail\b/g,'email'],[/\blog-?in\b/g,'log in'],[/\blog-?out\b/g,'log out'],[/\bback-?up\b/g,'back up'],[/\bset-?up\b/g,'set up'],[/\bsign-?up\b/g,'sign up'],[/\bshut-?down\b/g,'shut down'],[/\bid\b/g,'id']
 ].forEach(([a,b])=>{t=t.replace(a,b)});
 return t.replace(/[^a-z0-9' ]+/g,' ').split(/\s+/).filter(Boolean).map(w=>NUMW[w]||w.replace(/'/g,''));
}
function lev(a,b){const m=a.length,n=b.length;if(Math.abs(m-n)>1)return 2;const d=Array.from({length:m+1},(_,i)=>[i]);for(let j=1;j<=n;j++)d[0][j]=j;for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n]}
const NEG=new Set(['not','cannot','never','no']);
const sameWord=(a,b)=>a===b||(a.length>4&&b.length>4&&!NEG.has(a)&&!NEG.has(b)&&lev(a,b)<=1);
function matchWords(target,said){
 const T_=normSpeech(target),S_=normSpeech(said),n=T_.length,m=S_.length;
 const dp=Array.from({length:n+1},()=>new Array(m+1).fill(0));
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)dp[i][j]=sameWord(T_[i],S_[j])?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
 const hit=new Array(n).fill(false);let i=0,j=0;
 while(i<n&&j<m){if(sameWord(T_[i],S_[j])){hit[i]=true;i++;j++}else if(dp[i+1][j]>=dp[i][j+1])i++;else j++}
 const got=dp[0][0],need=n<=3?n:n<=6?n-1:Math.ceil(n*.8);
 const negOk=T_.filter(w=>NEG.has(w)).length===S_.filter(w=>NEG.has(w)).length&&T_.every((w,k)=>!NEG.has(w)||hit[k]);
 return {tokens:T_,hit,score:n?got/n:0,pass:got>=need&&negOk};
}
const NOT_ED=new Set(['need','needs','speed','feed','seed','indeed','hundred','breed','bed','red','bleed','weed','proceed','succeed','exceed']);
const NOT_ING=new Set(['morning','evening','nothing','something','anything','everything','thing','things','building','buildings','ceiling','king','ring','spring','string','swing','bring','during','wedding','clothing','sibling','siblings','pudding','darling','feeling','ceiling','awning']);
function checkTalk(it,said){
 const toks=normSpeech(said),joined=' '+toks.join(' ')+' ';
 const has=ph=>ph==='*ed'?toks.some(w=>w.length>3&&/ed$/.test(w)&&!NOT_ED.has(w)):ph==='*ing'?toks.some(w=>w.length>4&&/ing$/.test(w)&&!NOT_ING.has(w)):joined.includes(' '+normSpeech(ph).join(' ')+' ');
 const missing=(it.groups||[]).filter(g=>!g.some(has));
 const words=toks.length,min=it.min||4,pass=!missing.length&&words>=min;
 return {pass,missing,words,score:(pass?1000:0)-missing.length*100+words};
}
async function micFree(btn,out){
 if(btn.classList.contains('listening')){stopHearing();return}
 btn.classList.add('listening');out.innerHTML='<span class="interim">Te escucho…</span>';
 // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
 const res=await hear(t=>{out.innerHTML=`<span class="interim">${esc(t)}</span>`});
 btn.classList.remove('listening');
 // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
 if(res.error){out.innerHTML=`<span class="warn">${esc(SPEECH_MSG[res.error]||SPEECH_MSG.other)}</span>`;return}
 // seguridad-ok: contenido propio de fuente/ y números del progreso; lo que dice o escribe el usuario pasa por esc()
 out.innerHTML=`Te entendí: <span class="m">"${esc(res.alts[0])}"</span>`;
}
const SPEECH_TYPES=new Set(['say','talk']);
const lvItems=arr=>[...shuffle(arr.filter(x=>!SPEECH_TYPES.has(x.type))),...arr.filter(x=>SPEECH_TYPES.has(x.type))]
 .map(x=>x.ctx===true?{...x,ctx:R5L.read.passage}:{...x});
const readingItems=t=>[{type:'passage',title:t.title,intro:t.intro,text:t.script},
 ...shuffle(t.qs.map(q=>({type:'mc',ctx:t.script,...q}))),
 ...(t.seq?[{type:'seq',ctx:t.script,...t.seq}]:[])];
const sayItems=list=>list.map(([text,es_])=>({type:'say',text,es:es_}));
const talkItems=list=>list.map(t=>({type:'talk',...t}));


/* ================= Bancos (g = grupo) ================= */
const VERBS=[["be","was/were","been","ser, estar"],["begin","began","begun","empezar"],["break","broke","broken","romper"],["bring","brought","brought","traer"],["build","built","built","construir"],["buy","bought","bought","comprar"],["catch","caught","caught","atrapar"],["choose","chose","chosen","elegir"],["come","came","come","venir"],["cut","cut","cut","cortar"],["do","did","done","hacer"],["drink","drank","drunk","beber"],["drive","drove","driven","conducir"],["eat","ate","eaten","comer"],["fall","fell","fallen","caer"],["feel","felt","felt","sentir"],["find","found","found","encontrar"],["fly","flew","flown","volar"],["forget","forgot","forgotten","olvidar"],["get","got","got","obtener"],["give","gave","given","dar"],["go","went","gone","ir"],["have","had","had","tener"],["hear","heard","heard","oír"],["know","knew","known","saber"],["leave","left","left","dejar"],["lose","lost","lost","perder"],["make","made","made","hacer"],["meet","met","met","conocer"],["pay","paid","paid","pagar"],["put","put","put","poner"],["read","read","read","leer"],["ride","rode","ridden","montar"],["run","ran","run","correr"],["say","said","said","decir"],["see","saw","seen","ver"],["sell","sold","sold","vender"],["send","sent","sent","enviar"],["sing","sang","sung","cantar"],["sit","sat","sat","sentarse"],["sleep","slept","slept","dormir"],["speak","spoke","spoken","hablar"],["spend","spent","spent","gastar"],["swim","swam","swum","nadar"],["take","took","taken","tomar"],["teach","taught","taught","enseñar"],["tell","told","told","decir"],["think","thought","thought","pensar"],["throw","threw","thrown","lanzar"],["understand","understood","understood","entender"],["wear","wore","worn","llevar puesto"],["write","wrote","written","escribir"]];
const REG=[["work","worked","worked","trabajar"],["play","played","played","jugar"],["watch","watched","watched","mirar"],["want","wanted","wanted","querer"],["live","lived","lived","vivir"],["visit","visited","visited","visitar"],["start","started","started","empezar"],["finish","finished","finished","terminar"],["try","tried","tried","intentar"],["stop","stopped","stopped","detener"],["study","studied","studied","estudiar"],["decide","decided","decided","decidir"],["plan","planned","planned","planear"],["carry","carried","carried","cargar"]];
const TENSE=[
{g:'ps',q:'Yesterday, we <em>___</em> a new project.',o:['started','have started','were starting'],a:'started',e:'"Yesterday" fija un momento terminado: past simple.'},
{g:'pc',q:'They <em>___</em> in the park when it started to rain.',o:['played','were playing','have played'],a:'were playing',e:'Acción larga interrumpida por "when it started": past continuous.'},
{g:'pp',q:'She has never <em>___</em> sushi before.',o:['eaten','ate','eating'],a:'eaten',e:'Present perfect = has/have + participio.'},
{g:'pc',q:'While I <em>___</em>, the phone rang.',o:['was reading','read','have read'],a:'was reading',e:'"While" acompaña la acción en progreso.'},
{g:'pp',q:'We <em>___</em> the project yet.',o:["haven't finished","didn't finish","weren't finishing"],a:"haven't finished",e:'"Yet" es pista de present perfect negativo.'},
{g:'ps',q:'Last summer, we <em>___</em> to Cartagena.',o:['travelled','have travelled','were travelling'],a:'travelled',e:'"Last summer" es un momento cerrado: past simple.'},
{g:'ps',q:'I <em>___</em> Medellín last year.',o:['visited','have visited','was visiting'],a:'visited',e:'"Last year" → past simple.'},
{g:'pp',q:'We have already <em>___</em> the design.',o:['completed','complete','completing'],a:'completed',e:'"Already" + have → participio.'},
{g:'pc',q:'John <em>___</em> tennis at three o\'clock.',o:['was playing','played','has played'],a:'was playing',e:'"At three o\'clock" describe qué pasaba en ese instante.'},
{g:'pp',q:'My grandparents have lived here <em>___</em> 1962.',o:['since','for','ago'],a:'since',e:'Punto de inicio → since.'},
{g:'pp',q:'Kate has been away <em>___</em> two weeks.',o:['for','since','ago'],a:'for',e:'Duración → for.'},
{g:'ps',q:'He left the office an hour <em>___</em>.',o:['ago','last','yesterday'],a:'ago',e:'Cantidad de tiempo + ago.'},
{g:'pp',q:'Have you <em>___</em> been to Italy?',o:['ever','never','yet'],a:'ever',e:'En preguntas de experiencia va "ever".'},
{g:'pc',q:'When Clara <em>___</em> her car, she was trying to park it.',o:['crashed','was crashing','has crashed'],a:'crashed',e:'"When" introduce la acción corta: past simple.'},
{g:'pp',q:'I <em>___</em> just <em>___</em> a great film on TV.',o:['have / seen','have / saw','was / seeing'],a:'have / seen',e:'Participio de see = seen.'},
{g:'ps',q:'<em>___</em> you watch TV at ten o\'clock last night?',o:['Did','Were','Have'],a:'Did',e:'Pregunta en past simple: Did + sujeto + verbo base.'},
{g:'pp',q:'My family <em>___</em> in this town for 6 years.',o:['has lived','lived','is living'],a:'has lived',e:'"For 6 years" y siguen ahí: present perfect.'},
{g:'pc',q:'Mrs Brown <em>___</em> in the garden when the murder happened.',o:["wasn't walking","didn't walk","hasn't walked"],a:"wasn't walking",e:'Negativo: wasn\'t/weren\'t + -ing.'},
{g:'pp',q:'The plane hasn\'t arrived <em>___</em>.',o:['yet','already','just'],a:'yet',e:'"Yet" al final en negativas y preguntas.'},
{g:'pp',q:'Ernie <em>___</em> his leg four times.',o:['has broken','broke','was breaking'],a:'has broken',e:'Experiencia acumulada hasta hoy.'}];
const USED=[
{q:'When I was five, I <em>___</em> to the cinema once a week.',o:['used to go','use to go','used to went'],a:'used to go',e:'used to + verbo base.'},
{q:'I <em>___</em> wine when I was in secondary school.',o:["didn't use to drink","didn't used to drink","used to not drink"],a:"didn't use to drink",e:'Con "didn\'t" se escribe use, sin d.'},
{q:'Marc ate a lot of pizza when he was a child. →',o:['Marc used to eat a lot of pizza.','Marc used to ate a lot of pizza.','Marc use to eat a lot of pizza.'],a:'Marc used to eat a lot of pizza.',e:'used to + eat.'},
{q:'Women didn\'t vote in elections a long time ago. →',o:["Women didn't use to vote in elections.","Women didn't used to vote in elections.","Women used to not vote in elections."],a:"Women didn't use to vote in elections.",e:'didn\'t use to + base.'},
{q:'<em>___</em> you use to wear a uniform at school?',o:['Did','Do','Were'],a:'Did',e:'Did + sujeto + use to + base.'},
{q:'I was at the hospital <em>___</em> night.',o:['last','yesterday','ago'],a:'last',e:'last night. "Yesterday" va con morning, afternoon, evening.'},
{q:'Anna walked to school <em>___</em> morning.',o:['yesterday','last','ago'],a:'yesterday',e:'yesterday morning.'},
{q:'I studied French two years <em>___</em>.',o:['ago','last','since'],a:'ago',e:'Cantidad + ago.'},
{q:'Tom stayed with his parents <em>___</em> March.',o:['last','ago','yesterday'],a:'last',e:'last + mes.'}];
const PRON=[
{q:'Where is the bike? I can\'t see <em>___</em>.',o:['it','its','he'],a:'it',e:'Objeto de see: it.'},
{q:'Uncle James and Aunt Ruth are here! Say hello to <em>___</em>.',o:['them','they','their'],a:'them',e:'Después de "to": object pronoun.'},
{q:'It is Tim\'s birthday. I have a present for <em>___</em>.',o:['him','he','his'],a:'him',e:'"for" + object pronoun.'},
{q:'I can\'t do this exercise, please help <em>___</em>.',o:['me','I','my'],a:'me',e:'Objeto de help.'},
{q:'She is a great actress! Watch <em>___</em> films.',o:['her','she','hers'],a:'her',e:'Aquí her es posesivo (sus películas).'},
{q:'We are hungry. Please give <em>___</em> a sandwich.',o:['us','we','our'],a:'us',e:'Objeto de give.'},
{q:'Come to the cinema with <em>___</em>.',o:['us','we'],a:'us',e:'"with" + object pronoun.'},
{q:'Scott invited Patrick and <em>___</em> to the party.',o:['me','I'],a:'me',e:'Sigue siendo objeto de invited.'},
{q:'<em>___</em> went to the farm with John.',o:['I','me'],a:'I',e:'Sujeto de la oración.'},
{q:'Mrs. Hanna praised <em>___</em> for his work.',o:['him','he'],a:'him',e:'Objeto de praised.'},
{q:'The trip was planned by <em>___</em>.',o:['them','they'],a:'them',e:'"by" + object pronoun.'},
{q:'<em>___</em> are the best team. Nobody can beat <em>___</em>.',o:['We / us','Us / we','We / we'],a:'We / us',e:'Primero sujeto, luego objeto.'}];
const ED=[['wanted','/id/','Termina en t → /id/.'],['worked','/t/','k es sordo → /t/.'],['played','/d/','Vocal → /d/.'],['decided','/id/','Termina en d → /id/.'],['washed','/t/','sh es sordo → /t/.'],['cleaned','/d/','n es sonora → /d/.'],['stopped','/t/','p es sordo → /t/.'],['lived','/d/','v es sonora → /d/.'],['invited','/id/','Termina en t → /id/.'],['watched','/t/','ch es sordo → /t/.'],['studied','/d/','Vocal → /d/.'],['kissed','/t/','ss es sordo → /t/.'],['needed','/id/','Termina en d → /id/.'],['helped','/t/','p es sordo → /t/.']].map(([w,a,e])=>({q:`¿Cómo suena la -ed de <em>${w}</em>?`,o:['/id/','/t/','/d/'],a,e}));
const HAVE=[
{g:1,q:'My son <em>___</em> just started the university.',o:['has','have'],a:'has',e:'Tercera persona: has.'},
{g:1,q:'Ann, Frank and Jim <em>___</em> bought a new house.',o:['have','has'],a:'have',e:'Plural: have.'},
{g:1,q:'<em>___</em> Sam ever been to the USA?',o:['Has','Have'],a:'Has',e:'Sam = he → Has.'},
{g:1,q:'Peter / lose his keys? →',o:['Has Peter lost his keys?','Did Peter lost his keys?','Has Peter lose his keys?'],a:'Has Peter lost his keys?',e:'Has + sujeto + participio.'},
{g:1,q:'where / your neighbours / go? →',o:['Where have your neighbours gone?','Where has your neighbours gone?','Where have your neighbours went?'],a:'Where have your neighbours gone?',e:'Plural → have; go → gone.'},
{g:1,q:'I / never / fly a kite →',o:['I have never flown a kite.','I have never flew a kite.','I never have flown a kite.'],a:'I have never flown a kite.',e:'never entre have y el participio.'},
{g:1,q:'Our maths teacher <em>___</em> our tests yet.',o:["hasn't corrected","didn't correct","hasn't correct"],a:"hasn't corrected",e:'yet → present perfect negativo con participio.'},
{g:2,q:'We have been friends <em>___</em> we were children.',o:['since','for'],a:'since',e:'since + momento de inicio.'},
{g:2,q:'My brother has worked hard <em>___</em> the beginning of February.',o:['since','for'],a:'since',e:'Punto de inicio.'},
{g:2,q:'We have stayed at our friends\' house <em>___</em> a long time.',o:['for','since'],a:'for',e:'Duración.'},
{g:2,q:'¿Cuál es correcta?',o:['I have known him for 5 years.','I have known him since 5 years.'],a:'I have known him for 5 years.',e:'5 years es duración → for.'},
{g:2,q:'¿Cuál es correcta?',o:['Mum has already drunk her coffee.','Mum have already drunk her coffee.'],a:'Mum has already drunk her coffee.',e:'Mum = she → has.'},
{g:2,q:'¿Cuál significa que fue y ya volvió?',o:['Nicola has been to New York.','Nicola has gone to New York.'],a:'Nicola has been to New York.',e:'been to = experiencia; gone to = se fue y sigue allá.'}];
const MOD=[
{q:'Passengers <em>___</em> smoke during take-off and landing.',o:["mustn't","don't have to","shouldn't"],a:"mustn't",e:'Prohibición → mustn\'t.'},
{q:'You <em>___</em> eat a heavy meal before you fly.',o:["shouldn't","mustn't","can't"],a:"shouldn't",e:'Consejo → shouldn\'t.'},
{q:'Passengers <em>___</em> switch off all electronic devices.',o:['must','should','may'],a:'must',e:'Obligación → must / have to.'},
{q:'<em>___</em> I pay in dollars for duty-free items?',o:['Can','Must','Should'],a:'Can',e:'Pedir permiso → Can I…?'},
{q:'You <em>___</em> print the report; a PDF is enough.',o:["don't have to","mustn't","can't"],a:"don't have to",e:'No es necesario → don\'t have to.'},
{q:'I <em>___</em> swim when I was five.',o:['could','can','should'],a:'could',e:'Habilidad pasada → could.'},
{q:'He drives a Ferrari. He <em>___</em> be rich.',o:['must','can','should'],a:'must',e:'Deducción → must.'},
{q:'<em>___</em> you lend me your laptop, please?',o:['Could','Must','Should'],a:'Could',e:'Petición cortés → Could you…?'},
{q:'It <em>___</em> rain tomorrow, take an umbrella.',o:['might','must','has to'],a:'might',e:'Posibilidad → might.'},
{q:'You <em>___</em> test the code before deploying it.',o:['should','might','can'],a:'should',e:'Consejo → should.'},
{q:'She <em>___</em> to wear a uniform at work.',o:['has','must','should'],a:'has',e:'Solo have to lleva "to".'},
{q:'¿Cuál es correcta?',o:['He can code in Java.','He cans code in Java.','He can to code in Java.'],a:'He can code in Java.',e:'Modal + base, sin -s ni to.'}];
const CON=[
{q:'I love the Rolling Stones <em>___</em> the Beatles.',o:['as well as','however','therefore'],a:'as well as',e:'Adición.'},
{q:'Bella took off her slippers. <em>___</em>, she went to bed.',o:['Then','However','Because'],a:'Then',e:'Secuencia.'},
{q:'George got an A+ in English, <em>___</em> he felt really happy.',o:['so','but','before'],a:'so',e:'Causa → efecto.'},
{q:'Ben lost the boxing challenge. <em>___</em>, he didn\'t care.',o:['However','Therefore','Similarly'],a:'However',e:'Contraste.'},
{q:'The family had dinner very quickly <em>___</em> they wanted to go to the museum.',o:['because','although','finally'],a:'because',e:'Razón.'},
{q:'Sandra loves sports <em>___</em> basketball and soccer.',o:['such as','so','however'],a:'such as',e:'Ejemplos.'},
{q:'The flight was cancelled <em>___</em> the storm.',o:['due to','because','so'],a:'due to',e:'due to + sustantivo.'},
{q:'<em>___</em>, open the app. <em>___</em>, log in. <em>___</em>, press Start.',o:['Firstly / Then / Finally','Finally / Then / Firstly','However / So / Then'],a:'Firstly / Then / Finally',e:'Orden de un proceso.'},
{q:'The code is short; <em>___</em>, it is easy to test.',o:['moreover','on the other hand','before'],a:'moreover',e:'Añadir otra idea.'},
{q:'He <em>___</em> fixed the bug <em>___</em> wrote the tests.',o:['not only / but also','not / but','no only / but'],a:'not only / but also',e:'not only… but also.'}];
const FILL=[
{g:'ps',q:'Last summer, we <em>___</em> (travel) to Cartagena.',a:['travelled','traveled'],e:'Past simple regular.'},
{g:'ps',q:'My mom <em>___</em> (call) me last night.',a:['called'],e:'Past simple regular.'},
{g:'ps',q:'We <em>___</em> (buy) a new house in 2020.',a:['bought'],e:'buy → bought.'},
{g:'ps',q:'She <em>___</em> (not / go) to work yesterday.',a:["didn't go","did not go"],e:'didn\'t + verbo base.'},
{g:'ps',q:'What <em>___</em> (she / throw) at the window?',a:['did she throw'],e:'did + sujeto + base.'},
{g:'ps',q:'<em>___</em> (you / finish) the database last week?',a:['did you finish'],e:'Did + sujeto + base.'},
{g:'pc',q:'John <em>___</em> (play) tennis at three o\'clock.',a:['was playing'],e:'Momento concreto en progreso.'},
{g:'pc',q:'Mrs Brown <em>___</em> (not / walk) in the garden when the murder happened.',a:["wasn't walking","was not walking"],e:'wasn\'t + -ing.'},
{g:'pc',q:'While Mike <em>___</em> (ride) his bike, he fell.',a:['was riding'],e:'while + acción larga.'},
{g:'pc',q:'When Adam dropped his ice cream, he <em>___</em> (start) to cry.',a:['started'],e:'Dos acciones cortas: past simple.'},
{g:'pc',q:'What <em>___</em> (you / do) at seven o\'clock this morning?',a:['were you doing'],e:'were + sujeto + -ing.'},
{g:'pc',q:'We <em>___</em> (work) on the project when the lights went out.',a:['were working'],e:'Acción larga interrumpida.'},
{g:'pp',q:'We <em>___</em> (not / finish) the project yet.',a:["haven't finished","have not finished"],e:'yet → present perfect negativo.'},
{g:'pp',q:'Ernie <em>___</em> (break) his leg four times.',a:['has broken'],e:'has + participio.'},
{g:'pp',q:'<em>___</em> (your brother / ever / eat) snails?',a:['has your brother ever eaten'],e:'Has + sujeto + ever + participio.'},
{g:'pp',q:'I <em>___</em> (never / fly) a kite.',a:['have never flown'],e:'have + never + participio.'},
{g:'pp',q:'My family <em>___</em> (live) in this town for 6 years.',a:['has lived','have lived'],e:'for 6 years y siguen ahí.'},
{g:'pp',q:'Susan <em>___</em> (just / speak) to her colleague.',a:['has just spoken'],e:'just entre has y el participio.'},
{g:'used',q:'When I was five, I <em>___</em> (go) to the cinema once a week. (used to)',a:['used to go'],e:'used to + base.'},
{g:'used',q:'I <em>___</em> (not / drink) coffee at school. (used to)',a:["didn't use to drink","did not use to drink"],e:'didn\'t use to, sin d.'},
{g:'time',q:'I studied French two years <em>___</em>.',a:['ago'],e:'Cantidad + ago.'},
{g:'time',q:'Kate has been away <em>___</em> two weeks.',a:['for'],e:'Duración → for.'},
{g:'time',q:'I haven\'t seen Eric <em>___</em> yesterday.',a:['since'],e:'Punto de inicio → since.'},
{g:'time',q:'I was at the hospital <em>___</em> night.',a:['last'],e:'last night.'},
{g:'pron',q:'I can\'t do this exercise, please help <em>___</em>. (yo)',a:['me'],e:'Objeto de help.'},
{g:'pron',q:'Uncle James and Aunt Ruth are here! Say hello to <em>___</em>. (ellos)',a:['them'],e:'Después de "to".'},
{g:'pron',q:'The printer is broken. Can you fix <em>___</em>?',a:['it'],e:'Cosa como objeto → it.'},
{g:'mod',q:'Passengers <em>___</em> smoke during take-off. (prohibición)',a:["mustn't","must not"],e:'Prohibición → mustn\'t.'},
{g:'mod',q:'You <em>___</em> print the report, a PDF is enough. (no es necesario)',a:["don't have to","do not have to"],e:'No necesario → don\'t have to.'},
{g:'mod',q:'I <em>___</em> swim when I was five. (habilidad pasada)',a:['could'],e:'Habilidad pasada → could.'},
{g:'con',q:'Bella took off her slippers. <em>___</em>, she went to bed. (secuencia)',a:['then','after that','later','next','finally'],e:'Conector de secuencia.'},
{g:'con',q:'The flight was cancelled <em>___</em> the storm. (causa + sustantivo)',a:['due to','because of'],e:'due to + sustantivo.'}];
const RW=[
{g:'ps',q:'Escribe en negativa: <em>We ran to the tree house.</em>',a:["we didn't run to the tree house","we did not run to the tree house"],e:'didn\'t + base (run).'},
{g:'ps',q:'Escribe en negativa: <em>Lee drew a picture.</em>',a:["lee didn't draw a picture","lee did not draw a picture"],e:'didn\'t + base (draw).'},
{g:'ps',q:'Escribe en negativa: <em>The parents were in the restaurant.</em>',a:["the parents weren't in the restaurant","the parents were not in the restaurant"],e:'Con be no se usa did.'},
{g:'ps',q:'Forma la pregunta: <em>When / you / watch / the film</em>',a:['when did you watch the film'],e:'Wh + did + sujeto + base.'},
{g:'pp',q:'Forma la pregunta: <em>Peter / lose his keys</em> (present perfect)',a:['has peter lost his keys'],e:'Has + sujeto + participio.'},
{g:'pp',q:'Forma la pregunta: <em>where / your neighbours / go</em> (present perfect)',a:['where have your neighbours gone','where have your neighbors gone'],e:'Where + have + sujeto + gone.'},
{g:'used',q:'Reescribe con used to: <em>Marc ate a lot of pizza when he was a child.</em>',a:['marc used to eat a lot of pizza when he was a child','marc used to eat a lot of pizza'],e:'used to + eat.'},
{g:'used',q:'Reescribe con used to: <em>Women didn\'t vote in elections a long time ago.</em>',a:["women didn't use to vote in elections","women did not use to vote in elections","women didn't use to vote in elections a long time ago","women did not use to vote in elections a long time ago"],e:'didn\'t use to + vote.'},
{g:'used',q:'Reescribe con used to: <em>I smoked a lot two years ago but I don\'t now.</em>',a:['i used to smoke a lot','i used to smoke a lot two years ago','i used to smoke'],e:'used to + smoke.'},
{g:'mod',q:'Ordena: <em>kiss / want / to / might / her / He</em>',a:['he might want to kiss her'],e:'Sujeto + modal + base.'},
{g:'mod',q:'Ordena: <em>Now / he / must / look / for / it</em>',a:['now he must look for it'],e:'Modal + base.'},
{g:'pp',q:'Corrige: <em>I have just saw a great film.</em>',a:['i have just seen a great film'],e:'see → seen.'},
{g:'pp',q:'Corrige: <em>I have known him since 5 years.</em>',a:['i have known him for 5 years','i have known him for five years'],e:'Duración → for.'},
{g:'pp',q:'Corrige: <em>The plane hasn\'t arrived already.</em>',a:["the plane hasn't arrived yet","the plane has not arrived yet"],e:'Negativa → yet.'},
{g:'mod',q:'Corrige: <em>He cans code in Java.</em>',a:['he can code in java'],e:'Los modales no llevan -s.'},
{g:'pp',q:'Corrige (fue y volvió): <em>Have you ever gone to Italy?</em>',a:['have you ever been to italy'],e:'Experiencia → been.'}];

/* ================= Constructores de ítems ================= */
const mc=list=>list.map(x=>({type:'mc',...x}));
const typ=list=>list.map(x=>({type:'type',...x}));
const verbs=list=>list.map(v=>({type:'verb',v}));
const tf=(k,n)=>pick((T[k]?.common_errors)||[],n).map(c=>{const showWrong=Math.random()<.6;return{type:'tf',text:showWrong?c.wrong:c.right,ok:!showWrong,right:c.right,e:c.why_es}});
const order=(k,n)=>pick(((T[k]?.contrast)||[]).filter(c=>c.en.split(' ').length>=3&&c.en.split(' ').length<=12),n).map(c=>({type:'order',es:c.es,en:c.en,e:c.note_es}));
const speak=(k,n,secs)=>pick((T[k]?.oral_questions)||[],n).map(q=>({type:'speak',q:q.question,model:q.model_answer,focus:q.focus,secs:secs||30}));
const rp=k=>T[k]?.roleplay?[{type:'rp',rp:T[k].roleplay}]:[];
const read=(m,extra)=>m?[{type:'read',m,extra}]:[];
const byG=(arr,g)=>arr.filter(x=>x.g===g);

/* ================= Niveles ================= */
const UNITS=[
 {g:'rap4',t:'Pasado simple',d:'Acciones terminadas: yesterday, last week, ago.'},
 {g:'rap4',t:'Pasado continuo',d:'Lo que estaba pasando: while, when, at three o\'clock.'},
 {g:'rap4',t:'Presente perfecto',d:'Experiencias y logros: ever, never, just, yet, since, for.'},
 {g:'rap4',t:'Used to',d:'Hábitos que ya no haces.'},
 {g:'rap4',t:'Pronombres',d:'I o me, they o them.'},
 {g:'rap4',t:'Pronunciación',d:'La -ed y los verbos que más se pronuncian mal.'},
 {g:'rap4',t:'Oral RAP 4',d:'Tu experiencia pasada contada en voz alta.'},
 {g:'rap4',t:'Lecturas',d:'Lee un texto completo y responde preguntas de comprensión.'},
 {g:'rap4',t:'Simulacros RAP 4',d:'Formato de examen escrito, con tiempo y sin ayudas.'},
 {g:'rap5',t:'Modales',d:'can, could, must, have to, should, may, might, would.'},
 {g:'rap5',t:'Conectores',d:'firstly, then, because, so, however, although.'},
 {g:'rap5',t:'Phrasal verbs',d:'turn off, log in, back up, set up y más.'},
 {g:'rap5',t:'Oral RAP 5',d:'Habla y la app te escucha: reglas, peticiones y procesos.'},
 {g:'rap5',t:'Lecturas',d:'Lee reglas y procesos de trabajo y responde.'},
 {g:'rap5',t:'Simulacros RAP 5',d:'Modales, conectores y phrasal verbs con tiempo y sin ayudas.'}];
const L=(u,id,title,build,opts={})=>({u,id,title,build,...opts});
const RE5=/modal|proceso|paso a paso|regla|obligaci|consejo|restaurante|tienda|pedir|pides|recomend|sugerenc|presentaci|norma/i;
const rap4Tasks=()=>{const all=O.likely_oral_tasks||[];const t=all.filter(x=>!RE5.test(x.task_es));return t.length?t:all};
const rap5Tasks=()=>{const all=O.likely_oral_tasks||[];const t=all.filter(x=>RE5.test(x.task_es));return t.length?t:all};
const taskItems=list=>list.map(t=>({type:'speak',q:t.task_es,plan:t.plan_es,model:t.opener_en,focus:'Frase para arrancar',secs:60,es:true}));
const LEVELS=[
 L(0,'ps1','Verbos regulares',()=>[...verbs(pick(REG,8)),...order('past_simple',3)],{learn:'past_simple'}),
 L(0,'ps2','Irregulares 1',()=>verbs(pick(VERBS.slice(0,17),12))),
 L(0,'ps3','Irregulares 2',()=>verbs(pick(VERBS.slice(17,34),12))),
 L(0,'ps4','Irregulares 3',()=>verbs(pick(VERBS.slice(34),12))),
 L(0,'ps5','Negativas y preguntas',()=>[...typ(byG(FILL,'ps')),...typ(byG(RW,'ps')),...tf('past_simple',4)]),
 L(0,'ps6','Habla en pasado',()=>[...speak('past_simple',5),...order('past_simple',2),...rp('past_simple')]),
 L(0,'ps_say','Habla: la app te escucha',()=>[...sayItems(R4SAY.ps),...talkItems(R4TALK.ps)]),
 L(1,'pc1','When y while',()=>[...mc(byG(TENSE,'pc')),...typ(byG(FILL,'pc')),...tf('past_continuous',4)],{learn:'past_continuous'}),
 L(1,'pc2','Habla: estaba haciendo',()=>[...speak('past_continuous',5),...order('past_continuous',3),...rp('past_continuous')]),
 L(1,'pc_say','Habla: ¿qué estabas haciendo?',()=>[...sayItems(R4SAY.pc),...talkItems(R4TALK.pc)]),
 L(2,'pp1','Have, has y participios',()=>[...mc(byG(HAVE,1)),...typ(byG(FILL,'pp'))],{learn:'present_perfect'}),
 L(2,'pp2','Since, for, ever, yet',()=>[...mc(byG(HAVE,2)),...mc(byG(TENSE,'pp')),...typ(byG(RW,'pp')),...tf('present_perfect',4)]),
 L(2,'pp3','Habla: experiencias',()=>[...speak('present_perfect',5),...order('present_perfect',3),...rp('present_perfect')]),
 L(2,'pp_say','Habla: tus experiencias',()=>[...sayItems(R4SAY.pp),...talkItems(R4TALK.pp)]),
 L(2,'mix','Jefe: mezcla de tiempos',()=>[...mc(pick(TENSE,12)),...typ(pick([...byG(FILL,'ps'),...byG(FILL,'pc'),...byG(FILL,'pp'),...byG(FILL,'time')],6))],{boss:true}),
 L(3,'ut1','Used to y expresiones de tiempo',()=>[...mc(USED),...typ(byG(FILL,'used')),...typ(byG(FILL,'time')),...typ(byG(RW,'used')),...tf('used_to',3)],{learn:'used_to'}),
 L(3,'ut2','Habla: antes yo…',()=>[...speak('used_to',5),...order('used_to',2),...rp('used_to')]),
 L(3,'ut_voice','Habla: used to',()=>[...sayItems(R4SAY.ut),...talkItems(R4TALK.ut)]),
 L(4,'pr1','Subject y object',()=>[...mc(PRON),...typ(byG(FILL,'pron')),...tf('pronouns',3)],{learn:'pronouns'}),
 L(4,'pr2','Habla con pronombres',()=>[...speak('pronouns',4),...order('pronouns',4),...rp('pronouns')]),
 L(4,'pr_voice','Habla: pronombres',()=>[...sayItems(R4SAY.pr),...talkItems(R4TALK.pr)]),
 L(5,'pn1','La -ed',()=>[...mc(ED)],{learn:'pronunciation'}),
 L(5,'pn2','Lee en voz alta',()=>[...speak('pronunciation',6,20)]),
 L(5,'pn_voice','Repite la -ed en voz alta',()=>sayItems(R4SAY.pn)),
 L(6,'or1','Monólogo: My last project',()=>{const m=O.monologue_project;if(!m)return[];return[...read(m,'template'),{type:'speak',q:'Cuenta tu último proyecto sin mirar el texto. Tienes 4 minutos.',model:m.text_en,focus:'Vuelta 1 de 3 de la técnica 4/3/2',secs:240,es:true},{type:'speak',q:'Cuéntalo otra vez, ahora en 3 minutos.',model:m.text_en,focus:'Vuelta 2 de 3',secs:180,es:true},{type:'speak',q:'Última vuelta: 2 minutos, sin pausas largas.',model:m.text_en,focus:'Vuelta 3 de 3',secs:120,es:true}]},{learnOral:'techniques'}),
 L(6,'or2','Tareas del examen oral',()=>taskItems(rap4Tasks()),{learnOral:'phrases'}),
 L(6,'o4_talk','Habla y la app te escucha',()=>talkItems(pick([...R4TALK.ps,...R4TALK.pc,...R4TALK.pp,...R4TALK.ut,...R4TALK.pr],8))),
 L(6,'or3','Simulacro oral RAP 4',()=>{const all=[];['past_simple','past_continuous','present_perfect','used_to','pronouns'].forEach(k=>all.push(...speak(k,10)));const k=pick(['past_simple','past_continuous','present_perfect','used_to'],1)[0];return[...pick(all,8),...rp(k),...read(O.monologue_invention)]},{boss:true}),
 L(7,'au4_1','Lectura: un día de trabajo',()=>readingItems(LECTURAS.a41),{lenient:true,easy:'read'}),
 L(7,'au4_2','Lectura: una entrevista',()=>readingItems(LECTURAS.a42),{lenient:true,easy:'read'}),
 L(8,'exA','Simulacro A',()=>exam4(20260917),{exam:true,boss:true,icon:'A'}),
 L(8,'exB','Simulacro B',()=>exam4(41),{exam:true,boss:true,icon:'B'}),
 L(8,'exC','Simulacro C',()=>exam4(777),{exam:true,boss:true,icon:'C'}),
 L(9,'m_ab','Can y could',()=>lvItems(R5.ab),{learn5:'ab'}),
 L(9,'m_ob',"Must, have to y mustn't",()=>lvItems(R5.ob),{learn5:'ob'}),
 L(9,'m_ad','Should y consejos',()=>lvItems(R5.ad),{learn5:'ad'}),
 L(9,'m_po','May, might y deducciones',()=>lvItems(R5.po),{learn5:'po'}),
 L(9,'m_rq','Pedir y ofrecer con cortesía',()=>lvItems(R5.rq),{learn5:'rq'}),
 L(9,'g5_can','Can: práctica',()=>lvItems(G5.can),{easy:'ab'}),
 L(9,'g5_should','Should: práctica',()=>lvItems(G5.should),{easy:'ad'}),
 L(9,'g5_must','Must y have to: práctica',()=>lvItems(G5.must),{easy:'ob'}),
 L(9,'g5_flight','Reglas del vuelo',()=>lvItems(G5.flight),{easy:'modals'}),
 L(9,'g5_bean','Mr Bean: modales',()=>lvItems(G5.bean),{easy:'modals'}),
 L(9,'md1','Repaso de modales',()=>[...mc(MOD),...typ(byG(FILL,'mod')),...typ(byG(RW,'mod')),...tf('modals',3)],{learn:'modals',boss:true}),
 L(9,'m_say','Lee y repite: modales',()=>sayItems(R5SAY.modals),{easy:'modals'}),
 L(9,'md2','Habla: reglas del trabajo',()=>[...read(O.presentation_modals),...talkItems(pick(R5TALK.modals,4)),...speak('modals',3),...rp('modals')],{easy:'modals'}),
 L(10,'c_seq','Secuencia: explicar un proceso',()=>lvItems(R5.seq),{learn5:'seq'}),
 L(10,'c_cause','Causa, contraste y adición',()=>lvItems(R5.cause),{learn5:'cause'}),
 L(10,'g5_seq','Historias con conectores',()=>lvItems(G5.seqguia),{easy:'cause'}),
 L(10,'cn1','Repaso de conectores',()=>[...mc(CON),...typ(byG(FILL,'con')),...tf('linking_words',3),...order('linking_words',2)],{learn:'linking_words',boss:true}),
 L(10,'c_read','Lectura: Thanksgiving',()=>lvItems(R5.read),{learn5:'read'}),
 L(10,'g5_port','Lectura: Port Olimpic',()=>[{type:'read',m:{title:G5.port.titulo,text_en:G5.port.texto,gloss_es:'Léelo dos veces y luego responde. En cada pregunta puedes volver a abrir el texto.'}},...shuffle(G5.port.qs.map(q=>({type:'mc',ctx:G5.port.texto,...q})))],{easy:'read'}),
 L(10,'c_say','Lee y repite: conectores',()=>sayItems(R5SAY.linking),{easy:'linking_words'}),
 L(10,'cn2','Habla: un proceso paso a paso',()=>[...read(O.process_steps),...talkItems(R5TALK.linking),...rp('linking_words')],{easy:'seq'}),
 L(11,'pv1','Phrasal verbs del trabajo',()=>lvItems(R5.pv),{learn5:'pv'}),
 L(11,'pv2','Habla con phrasal verbs',()=>[...sayItems(R5SAY.phrasal),...talkItems(R5TALK.phrasal)],{easy:'pv'}),
 L(12,'or5','Tareas orales RAP 5',()=>taskItems(rap5Tasks()),{learnOral:'phrases'}),
 L(12,'o5_talk','Habla y la app te escucha',()=>talkItems(pick([...R5TALK.modals,...R5TALK.linking,...R5TALK.phrasal],8))),
 L(12,'or6','Simulacro oral RAP 5',()=>{const all=[...speak('modals',10),...speak('linking_words',10)];return[...pick(all,6),...talkItems(pick([...R5TALK.modals,...R5TALK.linking],3)),...rp(pick(['modals','linking_words'],1)[0]),...read(O.presentation_modals)]},{boss:true}),
 L(13,'au5_1','Lectura: reglas del laboratorio',()=>readingItems(LECTURAS.a51),{lenient:true,easy:'read'}),
 L(13,'au5_2','Lectura: registrar un visitante',()=>readingItems(LECTURAS.a52),{lenient:true,easy:'read'}),
 L(14,'ex5A','Simulacro A',()=>exam5(515),{exam:true,boss:true,icon:'A'}),
 L(14,'ex5B','Simulacro B',()=>exam5(2026),{exam:true,boss:true,icon:'B'}),
 L(14,'ex5C','Simulacro C',()=>exam5(91),{exam:true,boss:true,icon:'C'})];
const R4FILL=FILL.filter(x=>['ps','pc','pp','used','time','pron'].includes(x.g)),R4RW=RW.filter(x=>['ps','pp','used'].includes(x.g));
function exam4(seed){const r=rng(seed);const p=(a,n)=>shuffleWith(a,r).slice(0,n);
 return [...mc(shuffleWith([...p(TENSE,4),...p(PRON,1),...p([...HAVE,...USED],1)],r)),...typ(p(R4FILL,6)),...typ(p(R4RW,4)),...verbs(p(VERBS,4))]}
function exam5(seed){const r=rng(seed);const p=(a,n)=>shuffleWith(a,r).slice(0,n);
 const all=[...R5.ab,...R5.ob,...R5.ad,...R5.po,...R5.rq,...R5.seq,...R5.cause,...R5.pv];const by=t=>all.filter(x=>x.type===t);
 return [...p([...by('mc'),...mc(MOD),...mc(CON)],10),...p([...by('type'),...typ(byG(FILL,'mod')),...typ(byG(FILL,'con'))],6),...p(by('tf'),2),...p(by('order'),2)]}

/* ================= Progreso ================= */
const KEY='camino-parcial-v1';
const SKILLS={w:{t:'Escribir',d:'Gramática, completar y reescribir',i:'Aa',c:'#2F80ED'},l:{t:'Leer',d:'Lecturas y comprensión de textos',i:'Tx',c:'#EA580C'},s:{t:'Hablar',d:'Repetir y responder en voz alta',i:'Ab',c:'#16A34A'}};
const SKILL_OF={mc:'w',type:'w',verb:'w',tf:'w',order:'w',seq:'w',say:'s',talk:'s',speak:'s'};
const skillOf=it=>!it?null:(it.ctx||it.type==='passage')?'l':(SKILL_OF[it.type]||null);
const blankSk=()=>({w:{ok:0,n:0},l:{ok:0,n:0},s:{ok:0,n:0}});
const blank=()=>({stars:{},xp:0,streak:0,last:'',mistakes:{},sk:blankSk(),doneAt:{},quiz:null});
let state=blank();
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.stars)state=s}catch(e){}
state.mistakes=state.mistakes||{};
state.sk=Object.assign(blankSk(),state.sk);
state.doneAt=state.doneAt||{};
let dbRef=null,writing=Promise.resolve();
function merge(a,b){const out={stars:{...a.stars},xp:Math.max(a.xp||0,b.xp||0)};for(const[k,v]of Object.entries(b.stars||{}))out.stars[k]=Math.max(out.stars[k]||0,v);const newer=(a.last||'')>=(b.last||'')?a:b;out.last=newer.last||'';out.streak=newer.streak||0;
 out.sk=blankSk();for(const k of Object.keys(out.sk)){const x=(a.sk||{})[k]||{ok:0,n:0},y=(b.sk||{})[k]||{ok:0,n:0};out.sk[k]=(y.n||0)>(x.n||0)?{...y}:{...x}}
 out.quiz=((a.quiz&&a.quiz.at)||'')>=((b.quiz&&b.quiz.at)||'')?(a.quiz||b.quiz):(b.quiz||a.quiz);
 out.doneAt={...(a.doneAt||{}),...(b.doneAt||{})};
 out.mistakes={...(a.mistakes||{})};for(const[k,m]of Object.entries(b.mistakes||{})){const cur=out.mistakes[k];if(!cur||(m.last||0)>(cur.last||0))out.mistakes[k]=m}
 return out}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}paintStats();
 if(dbRef){const snap=JSON.parse(JSON.stringify(state));writing=writing.then(()=>dbRef.set(snap)).catch(()=>{})}}
(async()=>{try{const db=await window.claude?.use?.('db');if(!db)return;const ref=db.doc('progreso/principal');const s=await ref.get();dbRef=ref;if(s.exists){state=merge(state,s.data());if(!$('mapView').hidden)renderMap();else renderMenu()}save()}catch(e){}})();
let guide='rap4';
const GUIDES={rap4:{name:'Guía RAP 4',title:'Pasados, used to y pronombres',topics:['Past simple','Past continuous','Present perfect','Used to','Pronouns','-ED','Lectura y oral'],c:['#F2542D','#8B5CF6','#B83A1B']},
 rap5:{name:'Guía RAP 5',title:'Modales, conectores y phrasal verbs',topics:['Can y could','Must y have to','Should','May y might','Pedir y ofrecer','Conectores','Phrasal verbs','Lectura y oral'],c:['#0891B2','#4F46E5','#0E4F86']}};
const guideOf=lv=>UNITS[lv.u].g;
const guideLevels=g=>LEVELS.filter(l=>guideOf(l)===g);
const lvNum=lv=>guideLevels(guideOf(lv)).indexOf(lv)+1;
const isLastOfGuide=lv=>{const gl=guideLevels(guideOf(lv));return gl[gl.length-1]===lv};
const examMode=()=>['tomorrow','week'].includes((state.quiz&&state.quiz.a&&state.quiz.a.exam));
const unlocked=i=>{const lv=LEVELS[i];if(!lv)return false;if(lv.exam&&examMode())return true;const gl=guideLevels(guideOf(lv)),k=gl.indexOf(lv);return k===0||(state.stars[gl[k-1].id]||0)>=1};
const today=()=>new Date().toLocaleDateString('en-CA');

/* ================= Registro de errores ================= */
const itemKey=it=>it.type+':'+(it.type==='verb'?it.v[0]:it.type==='order'?it.en:it.type==='tf'?it.text:(it.q||it.text||''));
const cleanItem=it=>{const c={...it};delete c._k;delete c._lv;return c};
const plain=h=>String(h||'').replace(/<[^>]+>/g,'');
function activeMistakes(){return Object.entries(state.mistakes).filter(([,m])=>m&&!m.done&&m.item&&!['listen','dict'].includes(m.item.type)).map(([key,m])=>({key,...m}))}
function recordMiss(it,lvId){const k=itemKey(it),now=Date.now(),m=state.mistakes[k];
 if(m&&!m.done){m.count=(m.count||0)+1;m.streak=0;m.last=now}
 else state.mistakes[k]={item:cleanItem(it),lv:it._lv||lvId,count:1,streak:0,last:now};
 const act=activeMistakes();
 if(act.length>200)act.sort((a,b)=>a.count-b.count||a.last-b.last).slice(0,act.length-200).forEach(x=>delete state.mistakes[x.key]);
 const dead=Object.entries(state.mistakes).filter(([,x])=>x.done).sort((a,b)=>a[1].last-b[1].last);
 if(dead.length>150)dead.slice(0,dead.length-150).forEach(([k2])=>delete state.mistakes[k2])}
function recordHit(it){const k=itemKey(it),m=state.mistakes[k];if(!m||m.done)return;
 m.streak=(m.streak||0)+1;m.last=Date.now();
 if(m.streak>=2){state.mistakes[k]={done:true,last:m.last};if(S)S.mastered=(S.mastered||0)+1}}
const guideDone=g=>guideLevels(g).every(l=>(state.stars[l.id]||0)>=1);
const gameDone=()=>guideDone('rap4')||guideDone('rap5');
const fixOpen=()=>activeMistakes().length>0||gameDone()||examMode();

/* ================= Color y celebración ================= */
const UC=[['#F2542D','#B83A1B','#FFFFFF'],['#E83F8A','#A82463','#FFFFFF'],['#8B5CF6','#5B34C4','#FFFFFF'],['#2F80ED','#1C5BB5','#FFFFFF'],['#0D9488','#0A6B62','#FFFFFF'],['#16A34A','#0F7535','#FFFFFF'],['#C026D3','#8E1B9C','#FFFFFF'],['#EA580C','#9A3412','#FFFFFF'],['#334155','#1E293B','#FFD24A'],['#F5B301','#B98700','#2A1E00'],['#0891B2','#0E6F86','#FFFFFF'],['#65A30D','#4D7C0F','#FFFFFF'],['#4F46E5','#3730A3','#FFFFFF'],['#7C3AED','#5B21B6','#FFFFFF'],['#334155','#1E293B','#FFD24A']];
const FIXC=['#FF7A00','#C25500','#FFFFFF'];
const uvars=c=>`--u:${c[0]};--ud:${c[1]};--ui:${c[2]}`;
function setUnit(c){if(!c)return;const r=document.documentElement.style;r.setProperty('--u',c[0]);r.setProperty('--ud',c[1]);r.setProperty('--ui',c[2])}
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
let cv=null,cx=null,parts=[],raf=0;
function confetti(x,y,n,spread){if(RM)return;
 if(!cv){cv=document.createElement('canvas');cv.className='confetti';document.body.appendChild(cv);cx=cv.getContext('2d')}
 const dpr=devicePixelRatio||1;if(cv.width!==innerWidth*dpr||cv.height!==innerHeight*dpr){cv.width=innerWidth*dpr;cv.height=innerHeight*dpr}cx.setTransform(dpr,0,0,dpr,0,0);
 const cols=['#F2542D','#E83F8A','#8B5CF6','#2F80ED','#0D9488','#16A34A','#F5B301'];
 for(let k=0;k<n;k++){const a=-Math.PI/2+(Math.random()-.5)*spread,v=5+Math.random()*8;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:Math.random()*6.3,vr:(Math.random()-.5)*.35,w:6+Math.random()*7,h:4+Math.random()*4,c:cols[k%cols.length],life:0})}
 if(!raf)raf=requestAnimationFrame(tick)}
function tick(){cx.clearRect(0,0,innerWidth,innerHeight);parts=parts.filter(p=>p.life<100&&p.y<innerHeight+30);
 for(const p of parts){p.life++;p.vy+=.25;p.vx*=.985;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.globalAlpha=Math.max(0,1-p.life/100);cx.fillStyle=p.c;cx.fillRect(-p.w/2,-p.h/2,p.w,p.h);cx.restore()}
 raf=parts.length?requestAnimationFrame(tick):0;if(!raf)cx.clearRect(0,0,innerWidth,innerHeight)}
function celebrate(n){confetti(innerWidth*.3,innerHeight*.45,25+n*15,1.3);confetti(innerWidth*.7,innerHeight*.45,25+n*15,1.3)}
function bump(id){const e=$(id);if(!e)return;e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')}
const LOCK='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 10V7a5 5 0 0 1 10 0v3h1a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zm2 0h6V7a3 3 0 0 0-6 0z"/></svg>';

/* ================= Vistas ================= */
