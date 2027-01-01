'use strict';
const VERSION=3;
const P='gcLaura:';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hoyISO=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const sumaDias=(iso,n)=>{const d=new Date(iso+'T12:00:00');d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const fmtFecha=iso=>{if(!iso)return'';const[a,m,d]=iso.split('-');return d+'/'+m+'/'+a};
const mezcla=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const elige=a=>a[Math.floor(Math.random()*a.length)];
function leer(clave,def){try{const v=localStorage.getItem(P+clave);return v?JSON.parse(v):def}catch(e){return def}}
function guardar(clave,v){localStorage.setItem(P+clave,JSON.stringify(v));tocar()}
function tocar(){localStorage.setItem(P+'actualizado',JSON.stringify(Date.now()))}

const TEMAS=[
[1,'Derechos humanos','Jurídico y general'],[2,'Igualdad efectiva de mujeres y hombres','Jurídico y general'],
[3,'Prevención de riesgos laborales','Jurídico y general'],[4,'Derecho constitucional','Jurídico y general'],
[5,'Derecho de la Unión Europea','Jurídico y general'],[6,'Instituciones internacionales','Jurídico y general'],
[7,'Derecho civil','Jurídico y general'],[8,'Derecho penal','Jurídico y general'],
[9,'Derecho procesal penal','Jurídico y general'],[10,'Derecho administrativo','Jurídico y general'],
[11,'Protección de datos','Jurídico y general'],[12,'Extranjería e inmigración','Jurídico y general'],
[13,'Seguridad pública y privada','Jurídico y general'],[14,'Ministerio del Interior y Ministerio de Defensa','Jurídico y general'],
[15,'Fuerzas y Cuerpos de Seguridad. Guardia Civil','Jurídico y general'],
[16,'Protección civil, desarrollo sostenible y eficiencia energética','Sociocultural y técnico'],
[17,'Tecnologías de la información y la comunicación','Sociocultural y técnico'],[18,'Topografía','Sociocultural y técnico'],
[19,'Deontología profesional','Específico'],[20,'Responsabilidad penal de los menores','Específico'],
[21,'Protección integral contra la violencia de género','Específico'],[22,'Armas y explosivos','Específico'],
[23,'Derecho fiscal','Específico'],[24,'Inglés','Lenguas'],[25,'Lengua española: ortografía y gramática','Lenguas']];
const nombreTema=n=>{const t=TEMAS.find(x=>x[0]===n);return t?t[1]:'Tema '+n};

let PREG=[],LENG={ortografia:[],gramatica:[],ingles:[]};
let progreso=leer('progreso',{});
let ajustes=leer('ajustes',{letraGrande:false,fechaExamen:'',nombre:'Laura'});
let seccion='hoy';
const SECCIONES=[['hoy','📅 Hoy'],['temas','📚 Temas'],['psico','🧩 Psicotécnicos'],['simulacro','📝 Simulacro'],['pomodoro','🍅 Pomodoro'],['planilla','🗓️ Planilla'],['fisicas','🏃 Físicas'],['ia','🤖 IA'],['ajustes','⚙️ Ajustes']];

function aplicarAjustes(){document.documentElement.classList.toggle('letra-grande',!!ajustes.letraGrande)}
function pintarTabs(){$('#tabs').innerHTML=SECCIONES.map(([id,n])=>`<button class="tab ${seccion===id?'on':''}" data-sec="${id}">${n}</button>`).join('');
document.querySelectorAll('[data-sec]').forEach(b=>b.onclick=()=>{seccion=b.dataset.sec;pararRelojes();pintar()});}
function pintar(){pintarTabs();({hoy:vistaHoy,temas:vistaTemas,psico:vistaPsico,simulacro:vistaSimulacro,pomodoro:vistaPomodoro,planilla:vistaPlanilla,fisicas:vistaFisicas,ia:vistaIA,ajustes:vistaAjustes}[seccion]||vistaHoy)();
window.scrollTo(0,0)}

let relojes=[];
function pararRelojes(){relojes.forEach(clearInterval);relojes=[]}
function cadaSegundo(fn){const id=setInterval(fn,1000);relojes.push(id);return id}
function mmss(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}

function statsTema(n){const qs=PREG.filter(q=>q.tema===n);let hechas=0,ac=0,veces=0;
qs.forEach(q=>{const p=progreso[q.id];if(p&&p.veces){hechas++;ac+=p.aciertos;veces+=p.veces}});
return{total:qs.length,hechas,pct:veces?Math.round(ac/veces*100):null}}
function vencidas(){const h=hoyISO();return PREG.filter(q=>{const p=progreso[q.id];return p&&p.vence&&p.vence<=h})}
function fallosPendientes(){return PREG.filter(q=>{const p=progreso[q.id];return p&&p.ultimo===false})}
function racha(){const dias=leer('diasEstudio',[]);let r=0;let d=hoyISO();if(!dias.includes(d))d=sumaDias(d,-1);
while(dias.includes(d)){r++;d=sumaDias(d,-1)}return r}
function marcarDia(){const dias=leer('diasEstudio',[]);if(!dias.includes(hoyISO())){dias.push(hoyISO());guardar('diasEstudio',dias)}}
const INTERVALOS=[1,3,7,14,30];
function registrar(q,ok){const p=progreso[q.id]||{veces:0,aciertos:0,caja:0,fav:false};
p.veces++;if(ok){p.aciertos++;p.caja=Math.min(INTERVALOS.length-1,(p.caja||0)+1)}else p.caja=0;
p.ultimo=ok;p.vence=sumaDias(hoyISO(),INTERVALOS[p.caja]);progreso[q.id]=p;guardar('progreso',progreso);marcarDia()}

/* ---------- HOY ---------- */
function vistaHoy(){
const venc=vencidas(),fallos=fallosPendientes();
let cuenta='';
if(ajustes.fechaExamen){const dias=Math.round((new Date(ajustes.fechaExamen+'T12:00')-new Date(hoyISO()+'T12:00'))/864e5);
cuenta=dias>=0?`<div class="kpi"><b>${dias}</b><span>días para el examen (${fmtFecha(ajustes.fechaExamen)})</span></div>`:''}
const flojos=TEMAS.filter(t=>t[0]<=23).map(t=>({n:t[0],...statsTema(t[0])})).filter(s=>s.pct!==null).sort((a,b)=>a.pct-b.pct).slice(0,5);
const sims=leer('simulacros',[]);
$('#main').innerHTML=`
<div class="card"><h2>Hola, ${esc(ajustes.nombre||'Laura')} 👋</h2>
<p class="hint">Elige cuánto tiempo tienes y te monto la sesión: primero repasos que tocan, luego fallos y después preguntas nuevas.</p>
<div class="kpis">
<div class="kpi"><b>${venc.length}</b><span>repasos que tocan hoy</span></div>
<div class="kpi"><b>${fallos.length}</b><span>fallos por repasar</span></div>
<div class="kpi"><b>${racha()} 🔥</b><span>días seguidos estudiando</span></div>
<div class="kpi"><b>${leer('pomodoros',[]).filter(x=>x.fecha===hoyISO()).length} 🍅</b><span>sesiones Pomodoro hoy</span></div>${cuenta}
</div>
<div class="fila">
<button class="chip" data-min="15">15 minutos</button>
<button class="chip" data-min="30">30 minutos</button>
<button class="chip" data-min="60">60 minutos</button>
</div>
<p class="hint">15 min ≈ 15 preguntas · 30 min ≈ 30 · 60 min ≈ 50 con calma.</p></div>
<div class="card"><h2>📊 Dónde se te van los puntos</h2>
${flojos.length?`<table><tr><th>Tema</th><th class="num">Acierto</th></tr>${flojos.map(s=>`<tr><td>${s.n}. ${esc(nombreTema(s.n))}</td><td class="num">${s.pct} %</td></tr>`).join('')}</table>
<p class="hint">Empieza por el primero de la lista: es donde más puntos recuperas.</p>`:'<p class="hint">Todavía no hay datos. Haz un test en Temas y aquí verás tus temas más flojos.</p>'}
${sims.length?`<h3>Últimos simulacros</h3><table><tr><th>Fecha</th><th>Tipo</th><th class="num">Nota</th></tr>${sims.slice(-5).reverse().map(s=>`<tr><td>${fmtFecha(s.fecha)}</td><td>${esc(s.tipo)}</td><td class="num">${esc(s.nota)}</td></tr>`).join('')}</table>`:''}
</div>`;
document.querySelectorAll('[data-min]').forEach(b=>b.onclick=()=>sesionHoy(+b.dataset.min));
}
function sesionHoy(min){const n=min===15?15:min===30?30:50;
let lista=[...mezcla(vencidas()),...mezcla(fallosPendientes())];
const ids=new Set(lista.map(q=>q.id));
lista.push(...mezcla(PREG.filter(q=>!ids.has(q.id)&&!(progreso[q.id]&&progreso[q.id].veces))));
lista.push(...mezcla(PREG.filter(q=>!lista.includes(q))));
iniciarTest({titulo:'Sesión de hoy · '+min+' minutos',preguntas:lista.slice(0,n),modo:'estudio',penaliza:true,escala:100})}

/* ---------- TEMAS ---------- */
function vistaTemas(){let html='<div class="card"><h2>📚 Temas</h2><p class="hint">Toca un tema para hacer test. El % es tu acierto en ese tema.</p>';
let bloque='';
TEMAS.forEach(([n,nombre,b])=>{if(b!==bloque){bloque=b;html+=`<div class="bloque">${esc(b)}</div>`}
if(n===24){html+=`<button class="tema" data-tema="24"><span><b>24. Inglés</b><div class="prog">${LENG.ingles.length} preguntas · nivel ESO · se corrige sobre 20, mínimo 8</div></span><span>›</span></button>`}
else if(n===25){html+=`<button class="tema" data-tema="25"><span><b>25. Lengua española</b><div class="prog">Ortografía y gramática en formato oficial · 6 errores = no apto</div></span><span>›</span></button>`}
else{const s=statsTema(n);html+=`<button class="tema" data-tema="${n}"><span><b>${n}. ${esc(nombre)}</b>
<div class="prog">${s.total} preguntas · hechas ${s.hechas}${s.pct!==null?' · acierto '+s.pct+' %':''}</div>
<div class="barra"><i style="width:${s.total?Math.round(s.hechas/s.total*100):0}%"></i></div></span><span>›</span></button>`}});
html+='</div>';$('#main').innerHTML=html;
document.querySelectorAll('[data-tema]').forEach(b=>b.onclick=()=>vistaTema(+b.dataset.tema));}
function vistaTema(n){
if(n===25){$('#main').innerHTML=`<div class="card"><h2>25. Lengua española</h2>
<p class="hint">Formato oficial: frases con 4 palabras subrayadas. Toca las que estén mal escritas o mal usadas. Con 6 errores o más, no apto.</p>
<button class="grande" id="t-ort">Ortografía · como el examen (5 frases)</button>
<button class="grande" id="t-gram">Gramática · como el examen (20 frases)</button>
<button class="grande gris" id="t-volver">← Volver a temas</button></div>`;
$('#t-ort').onclick=()=>iniciarLengua('ortografia',5);$('#t-gram').onclick=()=>iniciarLengua('gramatica',20);
$('#t-volver').onclick=vistaTemas;return}
if(n===24){$('#main').innerHTML=`<div class="card"><h2>24. Inglés</h2>
<p class="hint">Nivel ESO. En el examen son 20 preguntas, nota sobre 20 y mínimo 8. Cada fallo resta un tercio.</p>
<div class="fila"><button class="chip" data-bloque="">Todo</button><button class="chip" data-bloque="vocabulario">Vocabulario</button>
<button class="chip" data-bloque="gramatica">Gramática</button><button class="chip" data-bloque="comprension">Comprensión</button></div>
<button class="grande gris" id="t-volver">← Volver a temas</button></div>`;
document.querySelectorAll('[data-bloque]').forEach(b=>b.onclick=()=>{let qs=LENG.ingles.filter(q=>!b.dataset.bloque||q.bloque===b.dataset.bloque);
iniciarTest({titulo:'Inglés'+(b.dataset.bloque?' · '+b.dataset.bloque:''),preguntas:mezcla(qs).slice(0,20),modo:'estudio',penaliza:true,escala:20})});
$('#t-volver').onclick=vistaTemas;return}
const s=statsTema(n);const qs=PREG.filter(q=>q.tema===n);
$('#main').innerHTML=`<div class="card"><h2>${n}. ${esc(nombreTema(n))}</h2>
<p class="hint">${s.total} preguntas · hechas ${s.hechas}${s.pct!==null?' · acierto '+s.pct+' %':''}</p>
<h3>Test en modo estudio</h3><p class="hint">Corrección inmediata con explicación y artículo.</p>
<div class="fila"><button class="chip" data-n="10">10 preguntas</button><button class="chip" data-n="20">20 preguntas</button><button class="chip" data-n="50">50 preguntas</button></div>
<h3>Repasos</h3>
<div class="fila"><button class="chip" id="t-fallos">Solo mis fallos</button><button class="chip" id="t-nuevas">No contestadas</button><button class="chip" id="t-fav">⭐ Favoritas</button></div>
<h3>Modo examen</h3><p class="hint">Sin ver respuestas hasta el final. Fallo resta un tercio, en blanco no resta.</p>
<button class="grande verde" id="t-examen">Examen de 20 preguntas</button>
<button class="grande" id="t-tarjetas">🃏 Tarjetas de repaso</button>
<button class="grande gris" id="t-volver">← Volver a temas</button></div>`;
document.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>iniciarTest({titulo:n+'. '+nombreTema(n),preguntas:mezcla(qs).slice(0,+b.dataset.n),modo:'estudio',penaliza:true,escala:100}));
const filtro=(fn,titulo)=>{const l=qs.filter(fn);if(!l.length){alert('No hay preguntas en ese grupo todavía.');return}
iniciarTest({titulo,preguntas:mezcla(l).slice(0,30),modo:'estudio',penaliza:true,escala:100})};
$('#t-fallos').onclick=()=>filtro(q=>progreso[q.id]&&progreso[q.id].ultimo===false,'Fallos · tema '+n);
$('#t-nuevas').onclick=()=>filtro(q=>!(progreso[q.id]&&progreso[q.id].veces),'Nuevas · tema '+n);
$('#t-fav').onclick=()=>filtro(q=>progreso[q.id]&&progreso[q.id].fav,'Favoritas · tema '+n);
$('#t-examen').onclick=()=>iniciarTest({titulo:'Examen · tema '+n,preguntas:mezcla(qs).slice(0,20),modo:'examen',penaliza:true,escala:100});
$('#t-tarjetas').onclick=()=>tarjetas(qs,n);
$('#t-volver').onclick=vistaTemas;
}
function tarjetas(qs,n){let i=0;const lista=mezcla(qs);
const pintarT=()=>{if(i>=lista.length){$('#main').innerHTML=`<div class="card centro"><h2>Tarjetas terminadas 🎉</h2><button class="grande" id="tv">Volver al tema</button></div>`;$('#tv').onclick=()=>vistaTema(n);return}
const q=lista[i];
$('#main').innerHTML=`<div class="card"><div class="marcador">Tarjeta ${i+1} de ${lista.length} · tema ${n}</div>
<div class="pregunta">${esc(q.q)}</div><div id="t-resp"></div>
<button class="grande" id="t-ver">Ver respuesta</button>
<div class="fila" id="t-botones" hidden><button class="chip" id="t-mal">❌ No la sabía</button><button class="chip" id="t-bien">✅ La sabía</button></div>
<button class="grande gris" id="t-salir">Salir</button></div>`;
$('#t-ver').onclick=()=>{$('#t-resp').innerHTML=`<div class="resultado bien"><b>${esc(q.opciones[q.correcta])}</b><br>${esc(q.explicacion)}<br><span class="hint">${esc(q.fuente)}</span></div>`;
$('#t-ver').hidden=true;$('#t-botones').hidden=false};
$('#t-bien').onclick=()=>{registrar(q,true);i++;pintarT()};
$('#t-mal').onclick=()=>{registrar(q,false);i++;pintarT()};
$('#t-salir').onclick=()=>vistaTema(n)};
pintarT()}

/* ---------- MOTOR DE TEST ---------- */
function iniciarTest(op){pararRelojes();
const qs=op.preguntas;if(!qs.length){alert('No hay preguntas disponibles.');return}
let i=0;const respuestas=new Array(qs.length).fill(null);let contestada=false;
let segundos=op.segundos||0;
const nota=()=>{let ac=0,fa=0,bl=0;qs.forEach((q,j)=>{if(respuestas[j]===null)bl++;else if(respuestas[j]===q.correcta)ac++;else fa++});
let puntos=ac-(op.penaliza?fa/3:0);const escala=op.escala||100;
return{ac,fa,bl,nota:Math.max(0,puntos/qs.length*escala)}};
function fin(){pararRelojes();const r=nota();
if(op.guardarSimulacro){const sims=leer('simulacros',[]);sims.push({fecha:hoyISO(),tipo:op.titulo,nota:r.nota.toFixed(1)+' / '+(op.escala||100)});guardar('simulacros',sims)}
const falladas=qs.filter((q,j)=>respuestas[j]!==null&&respuestas[j]!==q.correcta);
$('#main').innerHTML=`<div class="card centro"><h2>${esc(op.titulo)} · terminado</h2>
<div class="kpis"><div class="kpi"><b>${r.nota.toFixed(1)}</b><span>nota sobre ${op.escala||100}</span></div>
<div class="kpi"><b>${r.ac}</b><span>aciertos</span></div><div class="kpi"><b>${r.fa}</b><span>fallos</span></div>
<div class="kpi"><b>${r.bl}</b><span>en blanco</span></div></div>
${op.minimo!==undefined?`<div class="resultado ${r.nota>=op.minimo?'bien':'mal'}">${r.nota>=op.minimo?'✅ APTO':'❌ NO APTO'} · mínimo ${op.minimo} sobre ${op.escala||100}</div>`:''}
${falladas.length?`<h3 style="text-align:left">Tus fallos, para repasar</h3>${falladas.map(q=>`<div class="resultado mal" style="text-align:left"><b>${esc(q.q)}</b><br>Correcta: <b>${esc(q.opciones[q.correcta])}</b><br>${esc(q.explicacion)}<br><span class="hint">${esc(q.fuente||'')}</span></div>`).join('')}`:'<p class="hint">Sin fallos. Muy bien.</p>'}
<button class="grande" id="f-volver">Volver</button></div>`;
$('#f-volver').onclick=()=>{if(op.alTerminar)op.alTerminar(r);else pintar()}}
function pintarQ(){contestada=false;const q=qs[i];const fav=progreso[q.id]&&progreso[q.id].fav;
$('#main').innerHTML=`<div class="card">
<div class="marcador">${esc(op.titulo)} · ${i+1} de ${qs.length}${q.tema?' · tema '+q.tema:''}</div>
${segundos?`<div class="reloj" id="reloj">${mmss(segundos)}</div>`:''}
<div style="display:flex;justify-content:space-between;align-items:start;gap:8px">
<div class="pregunta" style="flex:1">${esc(q.q)}</div>
<button class="estrella ${fav?'on':''}" id="q-fav" title="Favorita">★</button></div>
<div id="q-ops">${q.opciones.map((o,j)=>`<button class="opcion" data-op="${j}"><span class="letra">${'ABCD'[j]}</span>${esc(o)}</button>`).join('')}</div>
<div id="q-resp"></div>
<div class="fila"><button class="chip" id="q-voz">🔊 Leer</button>
${('webkitSpeechRecognition'in window||'SpeechRecognition'in window)?'<button class="chip" id="q-dictado">🎤 Responder por voz</button>':''}
<button class="chip" id="q-blanco">Dejar en blanco →</button></div>
<button class="grande" id="q-sig" hidden>${i===qs.length-1?'Terminar y ver nota':'Siguiente →'}</button>
<button class="grande gris" id="q-salir">Salir del test</button></div>`;
$('#q-fav').onclick=e=>{const p=progreso[q.id]||{veces:0,aciertos:0,caja:0};p.fav=!p.fav;progreso[q.id]=p;guardar('progreso',progreso);e.target.classList.toggle('on',p.fav)};
$('#q-voz').onclick=()=>leerEnVoz(q.q+'. Opciones: '+q.opciones.map((o,j)=>'ABCD'[j]+', '+o).join('. '));
const dict=$('#q-dictado');if(dict)dict.onclick=()=>dictarRespuesta(j=>responder(j));
document.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>responder(+b.dataset.op));
$('#q-blanco').onclick=()=>{if(contestada&&op.modo==='estudio')return;respuestas[i]=null;avanzar()};
$('#q-sig').onclick=avanzar;
$('#q-salir').onclick=()=>{if(confirm('¿Salir? Se pierde este test, pero tus respuestas ya cuentan en tu progreso.')){pararRelojes();pintar()}};
}
function responder(j){const q=qs[i];
if(op.modo==='estudio'){if(contestada)return;contestada=true;respuestas[i]=j;const ok=j===q.correcta;
if(!q.id.startsWith('psi-'))registrar(q,ok);
document.querySelectorAll('[data-op]').forEach(b=>{const k=+b.dataset.op;
if(k===q.correcta)b.classList.add('bien');else if(k===j)b.classList.add('mal')});
$('#q-resp').innerHTML=`<div class="resultado ${ok?'bien':'mal'}">${ok?'✅ Correcto':'❌ Incorrecto. La correcta es la '+'ABCD'[q.correcta]}<br>${esc(q.explicacion||'')}${q.fuente?`<br><span class="hint">${esc(q.fuente)}</span>`:''}</div>
${!ok?'<button class="grande gris" id="q-ia">🤖 Que la IA me lo explique</button>':''}`;
const bia=$('#q-ia');if(bia)bia.onclick=()=>explicarConIA(q,j,bia);
$('#q-sig').hidden=false;$('#q-sig').focus()}
else{respuestas[i]=j;if(!q.id.startsWith('psi-'))registrar(q,j===q.correcta);
document.querySelectorAll('[data-op]').forEach(b=>b.classList.toggle('elegida',+b.dataset.op===j));
$('#q-sig').hidden=false}}
function avanzar(){if(i>=qs.length-1)fin();else{i++;pintarQ()}}
if(segundos){cadaSegundo(()=>{segundos--;const r=$('#reloj');if(r){r.textContent=mmss(segundos);r.classList.toggle('poco',segundos<60)}
if(segundos<=0)fin()})}
pintarQ();
}
function leerEnVoz(texto){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(texto);u.lang='es-ES';u.rate=.95;speechSynthesis.speak(u)}
catch(e){alert('Este navegador no puede leer en voz alta.')}}
function dictarRespuesta(cb){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(!SR){alert('El dictado por voz no funciona en este navegador. En iPhone puede fallar: responde tocando.');return}
const r=new SR();r.lang='es-ES';r.onresult=e=>{const t=e.results[0][0].transcript.toLowerCase();
const mapa={a:0,b:1,c:2,d:3,'la a':0,'la b':1,'la c':2,'la d':3,primera:0,segunda:1,tercera:2,cuarta:3};
for(const k in mapa)if(t.includes(k)){cb(mapa[k]);return}
alert('No te he entendido: «'+t+'». Di «la A», «la B», «la C» o «la D».')};
r.onerror=()=>alert('No se pudo usar el micrófono. Revisa el permiso o responde tocando.');
r.start()}

/* ---------- ORTOGRAFÍA Y GRAMÁTICA ---------- */
function iniciarLengua(tipo,n,alTerminar){pararRelojes();
const lista=mezcla(LENG[tipo]).slice(0,n);let i=0,errores=0;const detalle=[];
function fin(){const apto=errores<6;
$('#main').innerHTML=`<div class="card centro"><h2>${tipo==='ortografia'?'Ortografía':'Gramática'} · terminado</h2>
<div class="resultado ${apto?'bien':'mal'}">${apto?'✅ APTO':'❌ NO APTO'} · ${errores} errores (con 6 o más, no apto)</div>
${detalle.map(d=>`<div class="resultado ${d.ok?'bien':'mal'}" style="text-align:left">${esc(d.frase)}<br>${esc(d.explicacion)}</div>`).join('')}
<button class="grande" id="l-volver">Volver</button></div>`;
$('#l-volver').onclick=()=>{if(alTerminar)alTerminar({errores,apto});else vistaTema(25)}}
function pintarF(){const ej=lista[i];const marcadas=new Set();
let frase=esc(ej.frase);
ej.subrayadas.forEach((pal,j)=>{frase=frase.replace(esc(pal),`<button class="subrayada" data-sub="${j}">${esc(pal)}</button>`)});
$('#main').innerHTML=`<div class="card"><div class="marcador">${tipo==='ortografia'?'Ortografía':'Gramática'} · frase ${i+1} de ${lista.length} · errores: ${errores}</div>
<p class="hint">Toca las palabras subrayadas que estén mal. Si están todas bien, no toques ninguna.</p>
<div class="frase">${frase}</div><div id="l-resp"></div>
<button class="grande" id="l-ok">Comprobar</button>
<button class="grande gris" id="l-salir">Salir</button></div>`;
document.querySelectorAll('[data-sub]').forEach(b=>b.onclick=()=>{const j=+b.dataset.sub;
if(marcadas.has(j)){marcadas.delete(j);b.classList.remove('marcada')}else{marcadas.add(j);b.classList.add('marcada')}});
$('#l-salir').onclick=()=>{if(alTerminar)alTerminar({errores,apto:errores<6});else vistaTema(25)};
$('#l-ok').onclick=()=>{let fallos=0;
ej.subrayadas.forEach((pal,j)=>{const mal=ej.incorrectas.includes(j);const marcada=marcadas.has(j);
if(mal!==marcada)fallos++});
errores+=fallos;detalle.push({frase:ej.frase,explicacion:ej.explicacion,ok:fallos===0});marcarDia();
$('#l-resp').innerHTML=`<div class="resultado ${fallos?'mal':'bien'}">${fallos?'❌ '+fallos+' error(es) en esta frase':'✅ Perfecta'}<br>${esc(ej.explicacion)}</div>`;
const btn=$('#l-ok');btn.textContent=i===lista.length-1?'Ver resultado':'Siguiente frase →';
btn.onclick=()=>{if(i>=lista.length-1)fin();else{i++;pintarF()}}}}
pintarF()}

/* ---------- PSICOTÉCNICOS ---------- */
const SINONIMOS=[['rápido','veloz'],['grande','enorme'],['pequeño','diminuto'],['contento','alegre'],['triste','apenado'],['valiente','audaz'],['difícil','complicado'],['fácil','sencillo'],['empezar','comenzar'],['terminar','concluir'],['mirar','observar'],['hablar','conversar'],['casa','vivienda'],['camino','sendero'],['fuerte','robusto'],['débil','frágil'],['oscuro','sombrío'],['claro','luminoso'],['antiguo','viejo'],['nuevo','reciente'],['rico','adinerado'],['pobre','necesitado'],['listo','inteligente'],['tonto','necio'],['bonito','hermoso'],['feo','horrible'],['cerca','próximo'],['lejos','distante'],['subir','ascender'],['bajar','descender']];
const ANTONIMOS=[['rápido','lento'],['grande','pequeño'],['contento','triste'],['valiente','cobarde'],['difícil','fácil'],['empezar','terminar'],['fuerte','débil'],['oscuro','claro'],['antiguo','nuevo'],['rico','pobre'],['cerca','lejos'],['subir','bajar'],['abrir','cerrar'],['entrar','salir'],['ganar','perder'],['reír','llorar'],['día','noche'],['alto','bajo'],['ancho','estrecho'],['largo','corto'],['lleno','vacío'],['seco','mojado'],['duro','blando'],['frío','caliente'],['primero','último'],['siempre','nunca'],['todo','nada'],['más','menos'],['antes','después'],['encima','debajo']];
function opcionesDe(correcta,distractores){let dis=[...new Set(distractores.map(String))].filter(d=>d!==String(correcta));
let extra=1;while(dis.length<3){const cand=typeof correcta==='number'?String(correcta+extra*7):correcta+' ('+extra+')';
if(!dis.includes(cand))dis.push(cand);extra++}
const ops=mezcla([String(correcta),...dis.slice(0,3)]);
return{opciones:ops,correcta:ops.indexOf(String(correcta))}}
let psicoContador=0;
function genVerbal(){const sin=Math.random()<.5;const lista=sin?SINONIMOS:ANTONIMOS;
const [pal,resp]=elige(lista);const dis=mezcla(lista.filter(x=>x[0]!==pal).map(x=>x[1])).slice(0,3);
return{id:'psi-v'+(++psicoContador),q:(sin?'Sinónimo de «':'Antónimo de «')+pal+'»',...opcionesDe(resp,dis),
explicacion:(sin?'«'+resp+'» significa lo mismo que «'+pal+'».':'«'+resp+'» es lo contrario de «'+pal+'».'),fuente:'Psicotécnico verbal'}}
function genNumerico(){const tipo=Math.floor(Math.random()*4);
if(tipo===0){const a=2+Math.floor(Math.random()*20),d=2+Math.floor(Math.random()*9);
const serie=[0,1,2,3,4].map(i=>a+d*i);const resp=a+d*5;
return{id:'psi-n'+(++psicoContador),q:'Serie: '+serie.join(', ')+', ¿?',...opcionesDe(resp,[resp+d,resp-d,resp+1]),
explicacion:'Cada número suma '+d+'.',fuente:'Psicotécnico numérico'}}
if(tipo===1){const a=2+Math.floor(Math.random()*6),r=2+Math.floor(Math.random()*3);
const serie=[0,1,2,3].map(i=>a*Math.pow(r,i));const resp=a*Math.pow(r,4);
return{id:'psi-n'+(++psicoContador),q:'Serie: '+serie.join(', ')+', ¿?',...opcionesDe(resp,[resp+r,resp-r,resp*2]),
explicacion:'Cada número se multiplica por '+r+'.',fuente:'Psicotécnico numérico'}}
if(tipo===2){const a=6+Math.floor(Math.random()*40),b=3+Math.floor(Math.random()*12),c=2+Math.floor(Math.random()*9);
const resp=a+b*c;return{id:'psi-n'+(++psicoContador),q:'Calcula: '+a+' + '+b+' × '+c,...opcionesDe(resp,[(a+b)*c,resp+b,resp-c]),
explicacion:'Primero la multiplicación: '+b+' × '+c+' = '+(b*c)+'; luego se suma '+a+'.',fuente:'Psicotécnico numérico'}}
const total=20*(2+Math.floor(Math.random()*8)),pct=elige([10,20,25,50,75]);const resp=total*pct/100;
return{id:'psi-n'+(++psicoContador),q:'El '+pct+' % de '+total+' es…',...opcionesDe(resp,[resp+total/10,resp/2,total-resp]),
explicacion:pct+' % de '+total+' = '+resp+'.',fuente:'Psicotécnico numérico'}}
function genAbstracto(){const formas=['●','■','▲','◆','★','✚'];const f=elige(formas);
const inicio=1+Math.floor(Math.random()*3),paso=elige([1,2]);
const serie=[0,1,2,3].map(i=>f.repeat(inicio+paso*i));const resp=f.repeat(inicio+paso*4);
return{id:'psi-a'+(++psicoContador),q:'Serie de figuras:\n'+serie.join('   ')+'   ¿?',
...opcionesDe(resp,[f.repeat(inicio+paso*4+1),f.repeat(inicio+paso*3),elige(formas.filter(x=>x!==f)).repeat(inicio+paso*4)]),
explicacion:'Cada paso añade '+paso+' figura(s).',fuente:'Psicotécnico abstracto'}}
function genDomino(){const a=Math.floor(Math.random()*7),paso=elige([1,2]);
const fichas=[0,1,2,3].map(i=>[(a+paso*i)%7,(a+paso*i+3)%7]);
const resp=[(a+paso*4)%7,(a+paso*4+3)%7];
const fmt=f=>'['+f[0]+'|'+f[1]+']';
return{id:'psi-d'+(++psicoContador),q:'Serie de dominós:\n'+fichas.map(fmt).join('  ')+'  ¿?',
...opcionesDe(fmt(resp),[fmt([(resp[0]+1)%7,resp[1]]),fmt([resp[0],(resp[1]+1)%7]),fmt([resp[1],resp[0]])]),
explicacion:'La parte de arriba suma '+paso+' cada ficha (al pasar de 6 vuelve a 0) y la de abajo va 3 por delante.',fuente:'Psicotécnico abstracto'}}
function genEspacial(){const opuestas={1:6,6:1,2:5,5:2,3:4,4:3};const n=1+Math.floor(Math.random()*6);
return{id:'psi-e'+(++psicoContador),q:'En un dado normal, las caras opuestas suman 7. Si arriba se ve el '+n+', ¿qué número está abajo?',
...opcionesDe(opuestas[n],[n===1?2:1,opuestas[n]===3?4:3,opuestas[n]===5?6:5].filter((v,i,a)=>a.indexOf(v)===i&&v!==opuestas[n])),
explicacion:'Abajo está el '+opuestas[n]+', porque '+n+' + '+opuestas[n]+' = 7.',fuente:'Psicotécnico espacial'}}
function genAtencion(){const letras='ABCDEFGHJKLMNPRSTUVXYZ';const objetivo=elige(letras.split(''));
let cadena='';let cuenta=0;for(let i=0;i<40;i++){const c=Math.random()<.22?objetivo:elige(letras.split(''));
if(c===objetivo)cuenta++;cadena+=c+(i%10===9?' ':'')}
return{id:'psi-t'+(++psicoContador),q:'¿Cuántas veces aparece la letra '+objetivo+'?\n\n'+cadena.trim(),
...opcionesDe(cuenta,[cuenta+1,Math.max(0,cuenta-1),cuenta+2]),
explicacion:'La '+objetivo+' aparece '+cuenta+' veces. Truco: recorre la cadena por bloques y marca con el dedo.',fuente:'Psicotécnico de atención'}}
function genMemoria(){const palabras=['mesa','perro','libro','coche','flor','tren','casa','sol','luna','mar','pan','llave','puerta','árbol','zapato'];
const serie=mezcla(palabras).slice(0,5);const dentro=Math.random()<.5;
const resp=dentro?elige(serie):elige(palabras.filter(p=>!serie.includes(p)));
const dis=dentro?mezcla(palabras.filter(p=>!serie.includes(p))).slice(0,3):mezcla(serie).slice(0,3);
return{id:'psi-m'+(++psicoContador),q:'Memoriza esta lista y luego responde sin mirar atrás:\n\n'+serie.join(' · ')+'\n\n¿Cuál de estas palabras ESTABA en la lista?',
...opcionesDe(resp,dis),explicacion:'La lista era: '+serie.join(', ')+'.',fuente:'Psicotécnico de memoria'}}
const GENERADORES={verbal:genVerbal,numerico:genNumerico,abstracto:()=>Math.random()<.5?genAbstracto():genDomino(),
espacial:genEspacial,atencion:genAtencion,memoria:genMemoria};
const GRUPOS_PSICO=[['verbal','🗣️ Verbal','Sinónimos y antónimos'],['numerico','🔢 Numérico','Series y cálculo'],
['abstracto','🔷 Abstracto','Figuras y dominós'],['espacial','🧊 Espacial','Dados y orientación'],
['atencion','👀 Atención','Contar y no despistarse'],['memoria','🧠 Memoria','Recordar listas']];
function vistaPsico(){$('#main').innerHTML=`<div class="card"><h2>🧩 Psicotécnicos</h2>
<p class="hint">En el examen: 80 preguntas en 55 minutos, unos 41 segundos por pregunta. Nota sobre 30, mínimo 12. La clave es la velocidad: si una se atasca, déjala y sigue.</p>
${GRUPOS_PSICO.map(([id,n,d])=>`<button class="tema" data-grupo="${id}"><span><b>${n}</b><div class="prog">${d} · 20 preguntas con reloj</div></span><span>›</span></button>`).join('')}
<button class="grande verde" id="psi-simulacro">Simulacro completo: 80 en 55 minutos</button></div>`;
document.querySelectorAll('[data-grupo]').forEach(b=>b.onclick=()=>{
const qs=Array.from({length:20},()=>GENERADORES[b.dataset.grupo]());
iniciarTest({titulo:'Psicotécnico · '+b.dataset.grupo,preguntas:qs,modo:'estudio',penaliza:false,escala:30,segundos:20*41})});
$('#psi-simulacro').onclick=()=>{const grupos=Object.keys(GENERADORES);
const qs=Array.from({length:80},(_,i)=>GENERADORES[grupos[i%grupos.length]]());
iniciarTest({titulo:'Simulacro psicotécnico',preguntas:mezcla(qs),modo:'examen',penaliza:false,escala:30,minimo:12,segundos:55*60,guardarSimulacro:true})};
}

/* ---------- SIMULACRO ---------- */
function vistaSimulacro(){$('#main').innerHTML=`<div class="card"><h2>📝 Simulacro fiel al examen</h2>
<p class="hint">Como el día de verdad, sin pausas en modo serio:</p>
<table>
<tr><td>Ortografía</td><td>5 frases · apto/no apto · 6 errores fuera</td></tr>
<tr><td>Gramática</td><td>20 frases · apto/no apto · 6 errores fuera</td></tr>
<tr><td>Conocimientos</td><td>100 preguntas temas 1-23 · sobre 100 · mínimo 50 · fallo resta 1/3</td></tr>
<tr><td>Inglés</td><td>20 preguntas · sobre 20 · mínimo 8</td></tr>
<tr><td>Tiempo total</td><td>140 minutos para las cuatro partes</td></tr>
<tr><td>Psicotécnicos</td><td>Aparte: 80 en 55 minutos · sobre 30 · mínimo 12</td></tr>
</table>
<p class="hint">Banco actual: ${PREG.length} preguntas de conocimientos. El simulacro coge 100 repartidas por temas.</p>
<button class="grande verde" id="sim-completo">Empezar simulacro completo (140 min)</button>
<button class="grande" id="sim-conoc">Solo conocimientos: 100 preguntas</button>
<button class="grande" id="sim-psi">Solo psicotécnicos: 80 en 55 min</button>
</div>`;
$('#sim-psi').onclick=()=>{seccion='psico';pintar();$('#psi-simulacro').click()};
$('#sim-conoc').onclick=()=>iniciarTest({titulo:'Simulacro conocimientos',preguntas:preguntasSimulacro(),modo:'examen',penaliza:true,escala:100,minimo:50,guardarSimulacro:true});
$('#sim-completo').onclick=simulacroCompleto;
}
function preguntasSimulacro(){let lista=[];
for(let t=1;t<=23;t++){const qs=mezcla(PREG.filter(q=>q.tema===t));lista.push(...qs.slice(0,t<=8?5:4))}
return mezcla(lista).slice(0,100)}
function simulacroCompleto(){const inicio=Date.now();const limite=140*60;
const queda=()=>Math.max(0,limite-Math.floor((Date.now()-inicio)/1000));
alert('Empieza el simulacro. Orden: ortografía, gramática, conocimientos e inglés. Tiempo total 140 minutos.');
iniciarLengua('ortografia',5,rOrt=>{
iniciarLengua('gramatica',20,rGram=>{
iniciarTest({titulo:'Simulacro · conocimientos',preguntas:preguntasSimulacro(),modo:'examen',penaliza:true,escala:100,minimo:50,segundos:queda(),
alTerminar:rCon=>{
iniciarTest({titulo:'Simulacro · inglés',preguntas:mezcla(LENG.ingles).slice(0,20),modo:'examen',penaliza:true,escala:20,minimo:8,segundos:queda(),
alTerminar:rIng=>{
const sims=leer('simulacros',[]);sims.push({fecha:hoyISO(),tipo:'Simulacro completo',
nota:'Conoc. '+rCon.nota.toFixed(1)+' · Ing. '+rIng.nota.toFixed(1)});guardar('simulacros',sims);
$('#main').innerHTML=`<div class="card"><h2>Simulacro completo · resultado</h2>
<table>
<tr><td>Ortografía</td><td>${rOrt.apto?'✅ APTO':'❌ NO APTO'} (${rOrt.errores} errores)</td></tr>
<tr><td>Gramática</td><td>${rGram.apto?'✅ APTO':'❌ NO APTO'} (${rGram.errores} errores)</td></tr>
<tr><td>Conocimientos</td><td>${rCon.nota>=50?'✅':'❌'} ${rCon.nota.toFixed(1)} / 100 (mínimo 50)</td></tr>
<tr><td>Inglés</td><td>${rIng.nota>=8?'✅':'❌'} ${rIng.nota.toFixed(1)} / 20 (mínimo 8)</td></tr>
</table>
<p class="hint">Tiempo usado: ${Math.round((Date.now()-inicio)/60000)} de 140 minutos. Los fallos ya están en tu repaso de mañana.</p>
<button class="grande" id="sim-volver">Volver</button></div>`;
$('#sim-volver').onclick=pintar;
}});
}});
});
});
}

/* ---------- PLANILLA Y POMODORO ---------- */
function lunesDe(iso){const d=new Date(iso+'T12:00');const dia=(d.getDay()+6)%7;d.setDate(d.getDate()-dia);
return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function tareasSemana(){const lun=lunesDe(hoyISO());
const semana=Math.floor((new Date(lun)-new Date(lunesDe('2027-01-04')))/(7*864e5));
const base=((semana%5)+5)%5;
const temasDia=[0,1,2,3,4].map(i=>{const a=base*5+i*2+1,b=a+1;return'Temas '+a+' y '+((b-1)%23+1)+': test de 20 + fallos'});
return[
['Lunes',temasDia[0]+' · psicotécnico verbal 15 min'],
['Martes',temasDia[1]+' · ortografía 5 frases'],
['Miércoles',temasDia[2]+' · psicotécnico numérico 15 min · físicas'],
['Jueves',temasDia[3]+' · inglés 20 preguntas'],
['Viernes',temasDia[4]+' · gramática 20 frases · físicas'],
['Sábado','Simulacro de conocimientos 100 preguntas o psicotécnico 80'],
['Domingo','Repaso de fallos de la semana + físicas suave. Si no toca, descanso.']
].map(([dia,txt],i)=>({fecha:sumaDias(lun,i),dia,txt}))}
function vistaPlanilla(){const hechas=leer('planillaHechas',{});
const tareas=tareasSemana();const ayer=sumaDias(hoyISO(),-1);
const pendienteAyer=tareas.find(t=>t.fecha===ayer&&!hechas[t.fecha]);
$('#main').innerHTML=`<div class="card"><h2>🗓️ Planilla de esta semana</h2>
<p class="hint">Marca lo hecho. Lo que no hagas un día no se amontona: solo te recuerdo lo de ayer y el resto sigue su curso.</p>
${pendienteAyer?`<div class="resultado info">⏳ De ayer quedó pendiente: ${esc(pendienteAyer.txt)}. Si hoy no cabe, déjalo y sigue con lo de hoy.</div>`:''}
${tareas.map(t=>`<label class="tarea ${hechas[t.fecha]?'hecha':''}"><input type="checkbox" data-fecha="${t.fecha}" ${hechas[t.fecha]?'checked':''}>
<span class="txt"><b>${t.dia} ${fmtFecha(t.fecha)}${t.fecha===hoyISO()?' · HOY':''}</b><br>${esc(t.txt)}</span></label>`).join('')}
</div>
<div class="card"><h2>🍅 Pomodoro</h2>
<p class="hint">Sesiones completadas hoy: ${leer('pomodoros',[]).filter(x=>x.fecha===hoyISO()).length} · ${leer('pomodoros',[]).filter(x=>x.fecha===hoyISO()).reduce((a,x)=>a+(x.minutos||0),0)} minutos de estudio.</p>
<button class="grande verde" id="plan-pomo">Abrir Pomodoro</button></div>`;
document.querySelectorAll('[data-fecha]').forEach(c=>c.onchange=()=>{const h=leer('planillaHechas',{});
h[c.dataset.fecha]=c.checked;guardar('planillaHechas',h);if(c.checked)marcarDia();vistaPlanilla()});
$('#plan-pomo').onclick=()=>{seccion='pomodoro';pararRelojes();pintar()};
}
let ctxAudio=null;
function desbloquearAudio(){try{if(!ctxAudio)ctxAudio=new(window.AudioContext||window.webkitAudioContext)();
if(ctxAudio.state==='suspended')ctxAudio.resume()}catch(e){}}
function pitido(){try{desbloquearAudio();const ctx=ctxAudio;if(!ctx)return;
[0,.35,.7].forEach(t=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=880;
o.connect(g);g.connect(ctx.destination);g.gain.setValueAtTime(.25,ctx.currentTime+t);
o.start(ctx.currentTime+t);o.stop(ctx.currentTime+t+.3)})}catch(e){}}


/* ---------- POMODORO ---------- */
/* Estado global con hora de fin: sigue contando aunque cambie de pestaña
   dentro de la app, y se guarda en el dispositivo por si la cierra. */
const POMO_ANILLO=2*Math.PI*104;
function pomoDefecto(){return{estudio:25,descanso:5,personalizado:false,fase:'estudio',
estado:'listo',total:25*60,restante:25*60,finEn:0}}
let pomo=pomoDefecto();
try{const guardado=JSON.parse(localStorage.getItem(P+'pomodoroEstado')||'null');
if(guardado&&guardado.estudio>0&&guardado.descanso>0)pomo={...pomoDefecto(),...guardado}}catch(e){}
function guardarPomo(){try{localStorage.setItem(P+'pomodoroEstado',JSON.stringify(pomo))}catch(e){}}
function pomoRestante(){return pomo.estado==='corriendo'?Math.max(0,(pomo.finEn-Date.now())/1000):pomo.restante}
function pomoSesionesHoy(){return leer('pomodoros',[]).filter(x=>x.fecha===hoyISO())}
function fechaDeTs(ts){const d=new Date(ts);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function marcarDiaFecha(fecha){const dias=leer('diasEstudio',[]);
if(!dias.includes(fecha)){dias.push(fecha);guardar('diasEstudio',dias)}}
function avisoPomo(texto){let el=document.getElementById('pomo-aviso');
if(!el){el=document.createElement('div');el.id='pomo-aviso';el.className='aviso-pomo';
el.setAttribute('role','status');document.body.appendChild(el);
el.onclick=()=>{el.classList.remove('ver');seccion='pomodoro';pararRelojes();pintar()}}
el.textContent=texto;el.classList.add('ver');
clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('ver'),9000)}
function completarPomo(){const faseTerminada=pomo.fase;
const finReal=pomo.finEn||Date.now();
const tarde=Date.now()-finReal>60000; /* terminó con la app cerrada */
pitido();if(navigator.vibrate)navigator.vibrate([220,120,220]);
let mensaje;
if(faseTerminada==='estudio'){
const lista=leer('pomodoros',[]);
lista.push({fecha:fechaDeTs(finReal),minutos:pomo.estudio});
guardar('pomodoros',lista);marcarDiaFecha(fechaDeTs(finReal));
pomo.fase='descanso';pomo.total=pomo.descanso*60;pomo.restante=pomo.total;
if(tarde){pomo.estado='listo';pomo.finEn=0}
else{pomo.estado='corriendo';pomo.finEn=Date.now()+pomo.total*1000}
mensaje='🍅 ¡Bloque de estudio hecho! Descansa '+pomo.descanso+' minutos.';
}else{
pomo.fase='estudio';pomo.total=pomo.estudio*60;pomo.restante=pomo.total;
pomo.estado='listo';pomo.finEn=0;
mensaje='☕ Descanso terminado. Cuando quieras, otro bloque de '+pomo.estudio+' minutos.';
}
guardarPomo();
if(seccion==='pomodoro'){vistaPomodoro();avisoPomo(mensaje)}
else avisoPomo(mensaje+' Toca para abrir Pomodoro.')}
function pomoTick(){
if(pomo.estado==='corriendo'&&pomoRestante()<=0){completarPomo();return}
const seg=Math.ceil(pomoRestante());
document.title=pomo.estado==='corriendo'
?(pomo.fase==='estudio'?'🍅 ':'☕ ')+mmss(seg)+' · Guardia Civil'
:'Guardia Civil · Estudio';
const reloj=document.getElementById('pomo-reloj');if(!reloj)return;
reloj.textContent=mmss(seg);
const anillo=document.getElementById('pomo-avance');
if(anillo){const frac=pomo.total>0?1-pomoRestante()/pomo.total:0;
anillo.style.strokeDashoffset=String(POMO_ANILLO*(1-Math.max(0,Math.min(1,frac))))}}
setInterval(pomoTick,250);
function pomoEmpezarPausar(){desbloquearAudio();
if(pomo.estado==='corriendo'){pomo.restante=pomoRestante();pomo.estado='pausa';pomo.finEn=0}
else{const queda=pomoRestante();pomo.estado='corriendo';pomo.finEn=Date.now()+queda*1000}
guardarPomo();vistaPomodoro()}
function pomoReiniciar(){pomo.total=(pomo.fase==='estudio'?pomo.estudio:pomo.descanso)*60;
pomo.restante=pomo.total;pomo.estado='listo';pomo.finEn=0;guardarPomo();vistaPomodoro()}
function pomoSaltarDescanso(){pomo.fase='estudio';pomo.total=pomo.estudio*60;
pomo.restante=pomo.total;pomo.estado='listo';pomo.finEn=0;guardarPomo();vistaPomodoro()}
function pomoModo(estudio,descanso,personalizado){
if((pomo.estado==='corriendo'||pomo.estado==='pausa')&&pomoRestante()<pomo.total
&&!confirm('Cambiar de modo reinicia el bloque actual. ¿Seguir?'))return;
pomo={estudio,descanso,personalizado:!!personalizado,fase:'estudio',estado:'listo',
total:estudio*60,restante:estudio*60,finEn:0};
guardarPomo();vistaPomodoro()}
function vistaPomodoro(){
const hoy=pomoSesionesHoy();
const minutosHoy=hoy.reduce((a,x)=>a+(x.minutos||0),0);
const totalSesiones=leer('pomodoros',[]).length;
const esDescanso=pomo.fase==='descanso';
const seg=Math.ceil(pomoRestante());
const frac=pomo.total>0?Math.max(0,Math.min(1,1-pomoRestante()/pomo.total)):0;
const etiquetaBtn=pomo.estado==='corriendo'?'⏸ Pausar'
:pomo.estado==='pausa'?'▶ Seguir'
:esDescanso?'▶ Empezar descanso':'▶ Empezar a estudiar';
const estadoTxt=pomo.estado==='corriendo'?(esDescanso?'Descansando…':'Estudiando, sin móvil 📵')
:pomo.estado==='pausa'?'En pausa':'Listo para empezar';
const modo2525=!pomo.personalizado&&pomo.estudio===25&&pomo.descanso===5;
const modo5010=!pomo.personalizado&&pomo.estudio===50&&pomo.descanso===10;
$('#main').innerHTML=`
<div class="card pomo-hero"><h2>🍅 Pomodoro</h2>
<p class="hint">Estudia en bloques: concentración hasta que suene y luego descanso de verdad.
Sigue contando aunque cambies de pestaña dentro de la app.</p>
<div class="fila">
<button class="chip ${modo2525?'on':''}" data-pomo-modo="25-5">25 / 5</button>
<button class="chip ${modo5010?'on':''}" data-pomo-modo="50-10">50 / 10</button>
<button class="chip ${pomo.personalizado?'on':''}" data-pomo-modo="personal">Personalizado</button>
</div>
<div id="pomo-personal" ${pomo.personalizado?'':'hidden'}>
<div class="pomo-personal">
<label class="campo">Estudio (minutos)<input id="pomo-estudio" type="number" min="1" max="180" inputmode="numeric" value="${pomo.estudio}"></label>
<label class="campo">Descanso (minutos)<input id="pomo-descanso" type="number" min="1" max="60" inputmode="numeric" value="${pomo.descanso}"></label>
</div>
<button class="grande gris" id="pomo-aplicar">Aplicar tiempos</button>
</div>
<div class="pomo-anillo ${esDescanso?'descanso':''}">
<svg viewBox="0 0 240 240" aria-hidden="true">
<circle class="fondo" cx="120" cy="120" r="104"></circle>
<circle class="avance" id="pomo-avance" cx="120" cy="120" r="104"
stroke-dasharray="${POMO_ANILLO}" stroke-dashoffset="${POMO_ANILLO*(1-frac)}"></circle>
</svg>
<div class="pomo-centro">
<div class="pomo-fase">${esDescanso?'☕ Descanso':'🍅 Estudio'}</div>
<div class="pomo-reloj" id="pomo-reloj">${mmss(seg)}</div>
<div class="pomo-estado">${estadoTxt}</div>
</div></div>
<button class="grande verde" id="pomo-btn">${etiquetaBtn}</button>
<div class="fila">
<button class="chip" id="pomo-reset">↺ Reiniciar bloque</button>
${esDescanso?'<button class="chip" id="pomo-saltar">Saltar descanso →</button>':''}
</div>
<div class="kpis">
<div class="kpi"><b>${hoy.length}</b><span>sesiones hoy</span></div>
<div class="kpi"><b>${minutosHoy}</b><span>minutos de estudio hoy</span></div>
<div class="kpi"><b>${totalSesiones}</b><span>sesiones en total</span></div>
</div>
<p class="hint centro">Al terminar el estudio suena, vibra si el móvil lo permite y el descanso empieza solo.</p>
</div>`;
document.querySelectorAll('[data-pomo-modo]').forEach(b=>b.onclick=()=>{
const m=b.dataset.pomoModo;
if(m==='personal'){const caja=$('#pomo-personal');caja.hidden=!caja.hidden;
b.classList.toggle('on',!caja.hidden||pomo.personalizado);return}
const[est,des]=m.split('-').map(Number);pomoModo(est,des,false)});
const aplicar=$('#pomo-aplicar');
if(aplicar)aplicar.onclick=()=>{
const est=Math.max(1,Math.min(180,parseInt($('#pomo-estudio').value)||25));
const des=Math.max(1,Math.min(60,parseInt($('#pomo-descanso').value)||5));
pomoModo(est,des,true)};
$('#pomo-btn').onclick=pomoEmpezarPausar;
$('#pomo-reset').onclick=pomoReiniciar;
const saltar=$('#pomo-saltar');if(saltar)saltar.onclick=pomoSaltarDescanso;
pomoTick();
}

/* ---------- FÍSICAS ---------- */
const MINIMAS={carrera:'11:14',circuito:'16,00 s',flexiones:11,natacion:'81 s'};
function vistaFisicas(){const lista=leer('fisicas',[]);
const ult=lista[lista.length-1];
const grafica=(campo,max)=>{const vals=lista.slice(-8).map(f=>f[campo]).filter(v=>v);
if(vals.length<2)return'';const m=Math.max(...vals,max);
return`<div class="grafica">${vals.map(v=>`<div style="height:${Math.max(8,v/m*100)}%"><span>${v}</span></div>`).join('')}</div>`};
$('#main').innerHTML=`<div class="card"><h2>🏃 Pruebas físicas</h2>
<p class="hint">Apto/no apto: hay que superar las cuatro. Marcas mínimas de referencia (mujeres menores de 35, convocatoria 2026; comprueba las de tu convocatoria):</p>
<table><tr><th>Prueba</th><th>Mínimo</th><th>Tu última marca</th></tr>
<tr><td>2.000 m</td><td>máx. ${MINIMAS.carrera}</td><td>${ult&&ult.carrera?esc(ult.carrera):'—'}</td></tr>
<tr><td>Circuito de agilidad</td><td>máx. ${MINIMAS.circuito}</td><td>${ult&&ult.circuito?ult.circuito+' s':'—'}</td></tr>
<tr><td>Flexiones</td><td>mín. ${MINIMAS.flexiones}</td><td>${ult&&ult.flexiones?ult.flexiones:'—'}</td></tr>
<tr><td>Natación 50 m</td><td>máx. ${MINIMAS.natacion}</td><td>${ult&&ult.natacion?ult.natacion+' s':'—'}</td></tr></table>
<h3>Apuntar marcas de hoy</h3>
<label class="campo">2.000 m (minutos:segundos)<input id="f-carrera" placeholder="Ej.: 12:30"></label>
<label class="campo">Circuito (segundos)<input id="f-circuito" type="number" step="0.01" inputmode="decimal" placeholder="Ej.: 17.5"></label>
<label class="campo">Flexiones<input id="f-flexiones" type="number" inputmode="numeric" placeholder="Ej.: 8"></label>
<label class="campo">Natación 50 m (segundos)<input id="f-natacion" type="number" step="0.1" inputmode="decimal" placeholder="Ej.: 95"></label>
<button class="grande verde" id="f-guardar">Guardar marcas</button>
${lista.length?`<h3>Flexiones, evolución</h3>${grafica('flexiones',11)}
<h3>Historial</h3><table><tr><th>Fecha</th><th>2.000 m</th><th>Circuito</th><th>Flex.</th><th>Natación</th></tr>
${lista.slice(-10).reverse().map(f=>`<tr><td>${fmtFecha(f.fecha)}</td><td>${esc(f.carrera||'—')}</td><td>${f.circuito?f.circuito+' s':'—'}</td><td>${f.flexiones||'—'}</td><td>${f.natacion?f.natacion+' s':'—'}</td></tr>`).join('')}</table>`:''}
</div>`;
$('#f-guardar').onclick=()=>{const l=leer('fisicas',[]);
l.push({fecha:hoyISO(),carrera:$('#f-carrera').value.trim(),
circuito:parseFloat($('#f-circuito').value)||null,
flexiones:parseInt($('#f-flexiones').value)||null,
natacion:parseFloat($('#f-natacion').value)||null});
guardar('fisicas',l);marcarDia();vistaFisicas()};
}

/* ---------- IA GEMINI ---------- */
function claveGemini(){return leer('geminiClave','')}
async function gemini(prompt,archivo){const clave=claveGemini();
if(!clave)throw new Error('Falta tu clave de Gemini. Pégala en la pestaña IA, abajo. Sin clave, el resto de la app funciona igual.');
let modelo=leer('geminiModelo','gemini-3.5-flash-lite');
if(modelo==='gemini-2.5-flash'||modelo==='gemini-2.5-flash-lite'){modelo='gemini-3.5-flash-lite';guardar('geminiModelo',modelo)}
const partes=[{text:prompt}];
if(archivo)partes.push(archivo);
const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(modelo)+':generateContent',{
method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':clave},
body:JSON.stringify({contents:[{parts:partes}]})});
const datos=await r.json().catch(()=>({}));
if(!r.ok)throw new Error('Gemini ha respondido con error: '+((datos.error&&datos.error.message)||r.status)+'. Revisa la clave y el modelo en Ajustes de la pestaña IA.');
const texto=datos.candidates&&datos.candidates[0]&&datos.candidates[0].content&&datos.candidates[0].content.parts.map(p=>p.text||'').join('');
if(!texto)throw new Error('Gemini no ha devuelto respuesta. Inténtalo otra vez.');
return texto}
async function explicarConIA(q,j,btn){btn.disabled=true;btn.textContent='🤖 Pensando…';
try{const t=await gemini('Explica en español llano, para una opositora a Guardia Civil, por qué la respuesta correcta es «'+q.opciones[q.correcta]+'» y no «'+q.opciones[j]+'» en esta pregunta: «'+q.q+'». Cita la norma y el artículo ('+(q.fuente||'sin fuente')+'). Máximo 6 líneas, sin rodeos.');
btn.outerHTML='<div class="resultado info chat">🤖 '+esc(t)+'</div>'}
catch(e){btn.disabled=false;btn.textContent='🤖 Que la IA me lo explique';alert(e.message)}}
function vistaIA(){$('#main').innerHTML=`<div class="card"><h2>🤖 IA de estudio</h2>
<p class="hint">Lo que escribas aquí y los archivos que subas se envían a Google Gemini con tu clave. Tu clave se guarda solo en este dispositivo, nunca en la app publicada ni se sincroniza.</p>
<label class="campo">Tu clave de Gemini<input id="ia-clave" type="password" placeholder="Pégala aquí" value="${esc(claveGemini())}"></label>
<button class="grande gris" id="ia-guardar-clave">Guardar clave en este dispositivo</button>
<h3>¿Qué quieres hacer?</h3>
<div class="fila">
<button class="chip ia-accion" data-a="resumen">Resumen de un tema</button>
<button class="chip ia-accion" data-a="preguntas">Generar preguntas</button>
<button class="chip ia-accion" data-a="tarjetas">Tarjetas de repaso</button>
<button class="chip ia-accion" data-a="entrevista">Preparar entrevista</button>
<button class="chip ia-accion" data-a="ingles">Practicar inglés</button>
<button class="chip ia-accion" data-a="plan">Qué estudiar esta semana</button>
</div>
<label class="campo">Tema o pregunta<textarea id="ia-texto" rows="4" placeholder="Ej.: tema 8, derecho penal: resumen de las penas"></textarea></label>
<label class="campo">Subir libro o apuntes (texto, PDF o foto)<input id="ia-archivo" type="file" accept=".txt,.md,.pdf,image/*"></label>
<button class="grande verde" id="ia-enviar">Preguntar a la IA</button>
<div id="ia-respuesta"></div></div>`;
let accion='resumen';
document.querySelectorAll('.ia-accion').forEach(b=>b.onclick=()=>{accion=b.dataset.a;
document.querySelectorAll('.ia-accion').forEach(x=>x.classList.toggle('on',x===b))});
document.querySelector('[data-a="resumen"]').classList.add('on');
$('#ia-guardar-clave').onclick=()=>{guardar('geminiClave',$('#ia-clave').value.trim());
alert('Clave guardada solo en este dispositivo.')};
$('#ia-enviar').onclick=async()=>{const texto=$('#ia-texto').value.trim();
const flojos=TEMAS.filter(t=>t[0]<=23).map(t=>({n:t[0],...statsTema(t[0])})).filter(s=>s.pct!==null).sort((a,b)=>a.pct-b.pct).slice(0,5);
const prompts={
resumen:'Haz un resumen claro y esquemático para estudiar oposición Guardia Civil sobre: '+texto+'. Con los artículos clave citados. En español.',
preguntas:'Genera 10 preguntas tipo test de oposición Guardia Civil sobre: '+texto+'. Devuelve SOLO un array JSON válido, sin texto fuera, con objetos {"q":"...","opciones":["a","b","c","d"],"correcta":0,"explicacion":"...","fuente":"norma y artículo"}. Una sola correcta por pregunta.',
tarjetas:'Convierte en tarjetas de repaso cortas (pregunta breve / respuesta breve, un dato por tarjeta) este contenido de oposición Guardia Civil: '+texto,
entrevista:'Prepara a una opositora a Guardia Civil para la entrevista personal. Tema o duda: '+(texto||'preguntas típicas')+'. Da preguntas probables y cómo responder con naturalidad, sin respuestas memorizadas de robot.',
ingles:'Practica inglés nivel ESO con una opositora a Guardia Civil. Empieza tú con una pregunta sencilla y corrige con cariño. Contexto: '+(texto||'conversación básica'),
plan:'Según estos aciertos por tema (los más flojos primero): '+JSON.stringify(flojos)+'. Di en llano qué estudiar esta semana, día a día, en sesiones de 1 hora. '+(texto||'')};
const btn=$('#ia-enviar');btn.disabled=true;btn.textContent='🤖 Pensando…';
try{let archivo=null;const f=$('#ia-archivo').files[0];
if(f){if(f.size>15*1024*1024)throw new Error('El archivo es demasiado grande (máximo 15 MB). Sube solo el capítulo que toque.');
if(f.type.startsWith('text/')||/\.(txt|md)$/i.test(f.name)){const t=await f.text();
archivo={text:'\n\nContenido del archivo subido:\n'+t.slice(0,120000)}}
else{const b64=await new Promise((res,rej)=>{const rd=new FileReader();
rd.onload=()=>res(String(rd.result).split(',')[1]);rd.onerror=rej;rd.readAsDataURL(f)});
archivo={inlineData:{mimeType:f.type||'application/pdf',data:b64}}}}
const respuesta=await gemini(prompts[accion]+(texto&&accion==='preguntas'?'':'')+(texto&&!['resumen','preguntas','tarjetas'].includes(accion)?'':'')+(archivo&&archivo.text?archivo.text:''),archivo&&archivo.inlineData?archivo:null);
if(accion==='preguntas'){try{const json=respuesta.slice(respuesta.indexOf('['),respuesta.lastIndexOf(']')+1);
const nuevas=JSON.parse(json).filter(q=>q.q&&Array.isArray(q.opciones)&&q.opciones.length===4);
if(!nuevas.length)throw new Error('sin preguntas');
const propias=leer('preguntasPropias',[]);
nuevas.forEach((q,i)=>propias.push({id:'ia-'+Date.now()+'-'+i,tema:0,q:q.q,opciones:q.opciones,correcta:q.correcta||0,
explicacion:q.explicacion||'',fuente:(q.fuente||'Generada con IA')+' · revísala antes de fiarte'}));
guardar('preguntasPropias',propias);PREG.push(...propias.slice(-nuevas.length));
$('#ia-respuesta').innerHTML='<div class="resultado bien">✅ '+nuevas.length+' preguntas generadas y guardadas. Salen en tus sesiones y repasos. Ojo: revísalas, la IA puede equivocarse.</div>'}
catch(e){$('#ia-respuesta').innerHTML='<div class="resultado info chat">'+esc(respuesta)+'</div>'}}
else $('#ia-respuesta').innerHTML='<div class="resultado info chat">🤖 '+esc(respuesta)+'</div>'}
catch(e){$('#ia-respuesta').innerHTML='<div class="resultado mal">'+esc(e.message)+'</div>'}
btn.disabled=false;btn.textContent='Preguntar a la IA'};
}

/* ---------- AJUSTES, COPIA Y SINCRONIZACIÓN ---------- */
function datosExportables(){const datos={};
for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);
if(k&&k.startsWith(P)&&!['geminiClave','syncToken','syncRepo'].includes(k.slice(P.length)))
datos[k.slice(P.length)]=localStorage.getItem(k)}
return datos}
function vistaAjustes(){const syncRepo=leer('syncRepo',''),syncToken=leer('syncToken','');
$('#main').innerHTML=`<div class="card"><h2>⚙️ Ajustes</h2>
<label class="campo">Tu nombre<input id="aj-nombre" value="${esc(ajustes.nombre||'Laura')}"></label>
<label class="campo">Fecha del examen (si la sabes)<input id="aj-fecha" type="date" value="${esc(ajustes.fechaExamen||'')}"></label>
<label class="tarea"><input type="checkbox" id="aj-letra" ${ajustes.letraGrande?'checked':''}><span class="txt"><b>Letra grande</b></span></label>
<button class="grande" id="aj-guardar">Guardar ajustes</button>
<p class="hint">La app ya es oscura de serie, con el fondo metálico de siempre.</p></div>
<div class="card"><h2>💾 Copia de seguridad</h2>
<p class="hint">Exporta tu progreso a un archivo y guárdalo donde quieras. Si cambias de móvil, lo importas y sigues igual. La clave de Gemini y el token NO van en la copia.</p>
<button class="grande" id="aj-exportar">Exportar copia</button>
<label class="campo">Importar copia<input id="aj-importar" type="file" accept=".json,application/json"></label></div>
<div class="card"><h2>🔄 Sincronizar Windows, iPhone y Android</h2>
<p class="hint">Para que el progreso sea el mismo en todos tus aparatos hace falta, una sola vez: un repositorio privado de GitHub (por ejemplo «mis-datos») y un token fino solo para ese repositorio, con permiso de contenidos de lectura y escritura. El token se pega aquí dentro, en cada aparato. Nunca lo mandes por WhatsApp ni por correo.</p>
<label class="campo">Repositorio privado (usuario/nombre)<input id="aj-repo" placeholder="Ej.: Chemari45/mis-datos" value="${esc(syncRepo)}"></label>
<label class="campo">Token (se guarda solo en este aparato)<input id="aj-token" type="password" placeholder="Pégalo aquí" value="${esc(syncToken)}"></label>
<button class="grande gris" id="aj-sync-guardar">Guardar datos de sincronización</button>
<div class="fila"><button class="chip" id="aj-subir">⬆️ Subir mi progreso</button>
<button class="chip" id="aj-bajar">⬇️ Bajar progreso</button></div>
<p class="hint" id="aj-sync-info">${leer('ultimaSync','')?'Última sincronización: '+esc(leer('ultimaSync','')):'Todavía sin sincronizar en este aparato.'}</p></div>
<div class="card"><h2>📱 Instalar la app</h2>
<p class="hint"><b>Windows:</b> abre el enlace en Edge o Chrome y toca «Instalar aplicación» en la barra de direcciones.<br>
<b>Android:</b> abre el enlace en Chrome, menú ⋮, «Instalar aplicación».<br>
<b>iPhone:</b> abre el enlace en Safari, botón Compartir y «Añadir a pantalla de inicio». Queda con su icono, como una app.</p></div>`;
$('#aj-guardar').onclick=()=>{ajustes.nombre=$('#aj-nombre').value.trim()||'Laura';
ajustes.fechaExamen=$('#aj-fecha').value;ajustes.letraGrande=$('#aj-letra').checked;
guardar('ajustes',ajustes);aplicarAjustes();alert('Ajustes guardados.')};
$('#aj-exportar').onclick=()=>{const blob=new Blob([JSON.stringify({app:'guardia-civil-laura',fecha:hoyISO(),datos:datosExportables()},null,2)],{type:'application/json'});
const a=document.createElement('a');a.href=URL.createObjectURL(blob);
a.download='copia-guardia-civil-'+hoyISO()+'.json';a.click();URL.revokeObjectURL(a.href)};
$('#aj-importar').onchange=async e=>{const f=e.target.files[0];if(!f)return;
try{const copia=JSON.parse(await f.text());
if(!copia.datos)throw new Error('formato');
if(!confirm('Importar sustituye tu progreso actual por el de la copia. ¿Seguir?'))return;
Object.entries(copia.datos).forEach(([k,v])=>localStorage.setItem(P+k,v));
progreso=leer('progreso',{});ajustes=leer('ajustes',ajustes);aplicarAjustes();
alert('Copia importada.');pintar()}
catch(err){alert('Ese archivo no es una copia válida de esta app.')}};
$('#aj-sync-guardar').onclick=()=>{guardar('syncRepo',$('#aj-repo').value.trim());
guardar('syncToken',$('#aj-token').value.trim());alert('Guardado solo en este aparato.')};
$('#aj-subir').onclick=()=>sincronizar('subir');
$('#aj-bajar').onclick=()=>sincronizar('bajar');
}
async function sincronizar(direccion){const repo=leer('syncRepo',''),token=leer('syncToken','');
if(!repo||!token){alert('Primero pega el repositorio privado y el token aquí arriba y guarda.');return}
const url='https://api.github.com/repos/'+repo+'/contents/guardia-civil-laura.json';
const cab={Authorization:'Bearer '+token,Accept:'application/vnd.github+json'};
try{let remoto=null,sha=null;
const r=await fetch(url,{headers:cab});
if(r.ok){const j=await r.json();sha=j.sha;
remoto=JSON.parse(decodeURIComponent(escape(atob(j.content.replace(/\n/g,'')))))}
else if(r.status!==404)throw new Error('GitHub ha respondido '+r.status+'. Revisa repositorio y token.');
if(direccion==='bajar'){if(!remoto){alert('Todavía no hay nada subido. Sube primero desde el aparato que tenga tu progreso.');return}
if(!confirm('Bajar sustituye el progreso de este aparato por el guardado el '+(remoto.fecha||'')+'. ¿Seguir?'))return;
Object.entries(remoto.datos).forEach(([k,v])=>localStorage.setItem(P+k,v));
progreso=leer('progreso',{});ajustes=leer('ajustes',ajustes);aplicarAjustes();
guardar('ultimaSync',new Date().toLocaleString('es-ES'));alert('Progreso bajado.');pintar();return}
if(remoto&&remoto.actualizado&&remoto.actualizado>leer('actualizado',0)&&
!confirm('Ojo: lo guardado en GitHub es más nuevo que lo de este aparato. Si subes, lo machacas. ¿Subir igualmente?'))return;
const payload={fecha:new Date().toLocaleString('es-ES'),actualizado:leer('actualizado',Date.now()),datos:datosExportables()};
const cuerpo={message:'Progreso Guardia Civil Laura',content:btoa(unescape(encodeURIComponent(JSON.stringify(payload))))};
if(sha)cuerpo.sha=sha;
const r2=await fetch(url,{method:'PUT',headers:{...cab,'Content-Type':'application/json'},body:JSON.stringify(cuerpo)});
if(!r2.ok)throw new Error('GitHub ha respondido '+r2.status+' al subir. Revisa que el token tenga permiso de escritura en ese repositorio.');
guardar('ultimaSync',new Date().toLocaleString('es-ES'));alert('Progreso subido. Ya puedes bajarlo en el otro aparato.');vistaAjustes()}
catch(e){alert(e.message)}}

/* ---------- ARRANQUE ---------- */
async function cargarDatos(){
const [a,b,c]=await Promise.all([
fetch('data/preguntas-1-12.json?v='+VERSION).then(r=>r.json()),
fetch('data/preguntas-13-23.json?v='+VERSION).then(r=>r.json()),
fetch('data/lenguas.json?v='+VERSION).then(r=>r.json())]);
PREG=[...a,...b,...leer('preguntasPropias',[])];LENG=c}
$('#update-btn').onclick=async()=>{try{const regs=await navigator.serviceWorker.getRegistrations();
await Promise.all(regs.map(r=>r.unregister()));
const claves=await caches.keys();await Promise.all(claves.filter(k=>k.startsWith('guardia-civil-')).map(k=>caches.delete(k)))}catch(e){}
location.reload(true)};
aplicarAjustes();
cargarDatos().then(pintar).catch(()=>{$('#main').innerHTML='<div class="card centro"><h2>No se han podido cargar las preguntas</h2><p class="hint">Comprueba la conexión y toca Actualizar.</p></div>'});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
