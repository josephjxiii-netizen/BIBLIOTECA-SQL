'use strict';
const $ = s=>document.querySelector(s);
const escapeHTML = value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize = str=>str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
let savedState={favorites:[],attempts:{}};
try{const saved=JSON.parse(localStorage.getItem('bi-sql-v1')||'null');if(saved&&Array.isArray(saved.favorites)&&saved.attempts&&typeof saved.attempts==='object')savedState=saved;}catch{}
// Keep legacy responses intact when SELECT and FROM are merged.
if(!savedState.attempts['SELECT / FROM']){const previous=savedState.attempts.SELECT?.answer?.trim()?savedState.attempts.SELECT:savedState.attempts.FROM;if(previous?.answer?.trim())savedState.attempts['SELECT / FROM']={...previous};}
if((savedState.favorites.includes('SELECT')||savedState.favorites.includes('FROM'))&&!savedState.favorites.includes('SELECT / FROM'))savedState.favorites.push('SELECT / FROM');
let selectedWeek='all';
let currentGroup='all',onlySaved=false,currentCard=null,toastTimer;
function persist(){try{localStorage.setItem('bi-sql-v1',JSON.stringify(savedState));}catch{notify('El navegador no permite guardar. Tu intento sigue disponible durante esta sesión.');}}
function notify(text){$('#toast').textContent=text;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),2600);}
function isAttempted(id){return Boolean(savedState.attempts[id]?.answer?.trim());}
function render(){
 $('#weekFilters').innerHTML=[['all','Todas'],...weeks.map(w=>[String(w.number),`Semana ${w.number}`])].map(([value,label])=>`<button class="week-filter" data-week="${value}" aria-pressed="${selectedWeek===value}">${label}</button>`).join('');
 $('#groups').innerHTML=weeks.map(w=>{const total=cards.filter(c=>c.week===w.number).length,attempted=cards.filter(c=>c.week===w.number&&isAttempted(c.id)).length;return `<button class="nav-btn week-link ${String(w.number)===currentGroup?'active':''}" data-group="${w.number}" ${String(w.number)===currentGroup?'aria-current="page"':''} aria-label="Semana ${w.number}. ${escapeHTML(w.title)}. ${attempted} de ${total} retos superados"><span class="nav-title">Semana ${w.number}<small>${escapeHTML(w.title)}</small></span><progress value="${attempted}" max="${total}" aria-label="Progreso de la semana ${w.number}">${attempted}/${total}</progress></button>`;}).join('');
 const query=normalize($('#search').value.trim());
 const synonyms={consultar:'consultar seleccionar columnas muestra',filtrar:'filtrar ordenar buscar condiciones valores faltantes nulos',indicadores:'calcular agrupar agregar resumir indicadores metricas ventas',relaciones:'relacionar combinar unir tablas claves',estructura:'crear preparar instalar tipos entorno',transformar:'limpiar transformar texto fecha clasificar tipos conversion nulos',etapas:'subconsultas consultas pasos cte promedio',ventanas:'ventana ranking posiciones acumulados comparar seguimiento'};
 const filtered=cards.filter(c=>{const text=normalize([c.id,c.description,c.challenge,c.syntax,c.example,synonyms[c.group],weeks.find(w=>w.number===c.week)?.title].join(' '));return (selectedWeek==='all'||c.week===Number(selectedWeek))&&(!onlySaved||savedState.favorites.includes(c.id))&&(!query||query.split(/\s+/).every(term=>text.includes(term)));});
 $('#cards').innerHTML=weeks.map(w=>{const entries=filtered.filter(c=>c.week===w.number);if(!entries.length)return '';const total=cards.filter(c=>c.week===w.number).length,done=cards.filter(c=>c.week===w.number&&isAttempted(c.id)).length;return `<section id="semana-${w.number}" class="week-module ${w.color}" aria-labelledby="week-title-${w.number}"><div class="module-head"><div class="module-info"><span class="week-badge">SEMANA ${w.number}</span><h3 id="week-title-${w.number}">${escapeHTML(w.title)}</h3><p>${escapeHTML(w.description)}</p></div><div class="module-progress" aria-label="${done} de ${total} retos superados"><div class="week-count"><strong>${done}</strong><span>/ ${total}</span></div><small>Retos superados</small></div></div><div class="lesson-grid">${entries.map(c=>`<article class="lesson-card ${isAttempted(c.id)?'attempted':''}"><button class="star tile-star" data-star="${escapeHTML(c.id)}" aria-label="${savedState.favorites.includes(c.id)?'Quitar de':'Añadir a'} favoritos: ${escapeHTML(c.id)}" aria-pressed="${savedState.favorites.includes(c.id)}">${savedState.favorites.includes(c.id)?'★':'☆'}</button><button class="lesson-open" data-card="${escapeHTML(c.id)}" aria-label="Abrir ficha ${escapeHTML(c.id)}"><span class="lesson-symbol" aria-hidden="true">${c.type.includes('Funci')?'ƒ':c.group==='relaciones'?'⋈':c.group==='ventanas'?'▥':'{}'}</span><span class="lesson-name">${escapeHTML(c.id)}</span><span class="lesson-type">${escapeHTML(c.type)}</span><span class="lesson-state">${isAttempted(c.id)?'✓ Intento guardado':'Consultar y practicar'}</span></button></article>`).join('')}</div></section>`;}).join('');
 $('#empty').hidden=filtered.length!==0;
 const done=cards.filter(c=>isAttempted(c.id)).length;
 $('#progress').textContent=`${done} de ${cards.length} retos superados`;
 $('#overallProgress').value=done;$('#overallProgress').max=cards.length;
 $('#savedFilter').setAttribute('aria-pressed',String(onlySaved));
 $('#finishCourse').hidden=false;
 $('#finishCourse').disabled=done!==cards.length;
 $('#finishCourse').textContent=done===cards.length?'¡Felicidades!':'Sigue aprendiendo';
 $('#exportAnswers').disabled=false;
}
function toggleStar(id){const i=savedState.favorites.indexOf(id);if(i<0)savedState.favorites.push(id);else savedState.favorites.splice(i,1);persist();render();}
function codeBlock(sql){return `<div class="code-wrap"><button class="copy" type="button">Copiar</button><pre class="code-panel"><code>${escapeHTML(sql)}</code></pre></div>`;}
function openCard(id){
 currentCard=cards.find(c=>c.id===id);if(!currentCard)return;
 const c=currentCard,attempt=savedState.attempts[id];
 $('#detailMeta').textContent=`SEMANA ${c.week} / ${c.type.toUpperCase()}`;
 const baseText=c.base==='train'?'curso_bi_train.ventas_train':c.base==='practica'?'practica_ventas · ejercicio de clase':'Ambas bases · preparación';
 $('#detailHeader').innerHTML=`<div class="detail-header"><div><h2 id="detailTitle">${escapeHTML(c.id)}</h2><p class="detail-description">${escapeHTML(c.description)}</p></div><button class="star" id="detailStar" aria-label="Guardar o quitar esta ficha" aria-pressed="${savedState.favorites.includes(id)}">${savedState.favorites.includes(id)?'★':'☆'}</button></div><div class="base-label">BASE: ${escapeHTML(baseText)}</div>`;
 $('#reference').innerHTML=`<div class="reference-left"><h3>Estructura básica</h3>${codeBlock(c.syntax)}<div class="error-note"><h3>Un error que conviene evitar</h3><p>${escapeHTML(c.error)}</p></div></div><div class="reference-right"><h3 class="reference-context-title">SQL en contexto</h3><details class="course-example"><summary>Un ejemplo con nuestros datos</summary>${codeBlock(c.example)}</details>${c.setupSql?`<details class="setup-tables"><summary>Preparar las tablas de este JOIN</summary><p>Ejecuta este script una vez en DBeaver (Alt + X) antes del ejemplo y el reto. Crea productos, vendedores y ventas con datos de práctica. Conserva los registros existentes; las tablas deben tener la estructura indicada.</p>${codeBlock(c.setupSql)}</details>`:''}</div>`;
 $('#practice').innerHTML=`<div class="challenge-box"><span class="challenge-top">Es tu turno</span><h3>Pasemos de la pregunta al SQL</h3><p>${escapeHTML(c.challenge)}</p><div class="practice-comparison"><section class="student-proposal" aria-label="Tu propuesta"><label for="answer">Tu propuesta de consulta</label><button class="copy copy-answer" type="button">Copiar</button><textarea id="answer" spellcheck="false">${escapeHTML(attempt?.answer||'')}</textarea><button id="saveAttempt" class="primary" ${attempt?.answer?.trim()?'':'disabled'}>${attempt?'Actualizar mi intento':'Guardar intento y habilitar solución'}</button><p class="quiet">La consulta no se ejecuta aquí, pruébala en DBeaver.<br>No necesitas acertar para comparar tu propuesta.</p></section><section class="reference-proposal" aria-label="Solución de referencia"><h4>Solución de referencia</h4><button class="copy copy-reference" type="button" disabled>Copiar</button><div id="solutionGate">${solutionPreview(id)}</div></section></div></div>`;
 $('#answer').addEventListener('input',()=>{$('#saveAttempt').disabled=!$('#answer').value.trim();});
 $('#saveAttempt').addEventListener('click',()=>{const answer=$('#answer').value.trim();if(!answer)return;savedState.attempts[id]={answer};persist();$('#saveAttempt').textContent='Actualizar mi intento';$('#solutionGate').innerHTML=solutionPreview(id);$('.copy-reference').disabled=true;render();notify('Intento guardado. Ya puedes comparar tu solución.');});
 $('#detailStar').addEventListener('click',()=>{toggleStar(id);$('#detailStar').textContent=savedState.favorites.includes(id)?'★':'☆';$('#detailStar').setAttribute('aria-pressed',String(savedState.favorites.includes(id)));});
 if(!$('#detail').open)$('#detail').showModal();$('#detail').scrollTop=0;
}
function solutionPreview(id){return `<div class="locked-solution"><div class="blurred-code" aria-hidden="true"><span>SELECT ·········, ·······</span><span>FROM ···················</span><span>WHERE ·················</span><span>ORDER BY ·············;</span></div><div class="solution-lock"><p>${isAttempted(id)?'Tu intento está guardado. Ya puedes comparar.':'Guarda tu propuesta para habilitar la solución.'}</p><button class="show-solution" id="showSolution" ${isAttempted(id)?'':'disabled'}>Mostrar solución de referencia</button></div></div>`;}
$('#groups').addEventListener('click',e=>{const button=e.target.closest('[data-group]');if(button){currentGroup=button.dataset.group;selectedWeek='all';onlySaved=false;$('#search').value='';render();document.querySelector(`#semana-${currentGroup}`)?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});}});
$('#cards').addEventListener('click',e=>{const card=e.target.closest('[data-card]'),star=e.target.closest('[data-star]');if(card)openCard(card.dataset.card);if(star)toggleStar(star.dataset.star);});
$('#search').addEventListener('input',render);
$('#weekFilters').addEventListener('click',e=>{const button=e.target.closest('[data-week]');if(!button)return;selectedWeek=button.dataset.week;render();});
$('#savedFilter').addEventListener('click',()=>{onlySaved=!onlySaved;render();});
$('#reset').addEventListener('click',()=>{currentGroup='all';selectedWeek='all';onlySaved=false;$('#search').value='';render();});
$('#closeDetail').addEventListener('click',()=>$('#detail').close());
document.querySelector('.brand').addEventListener('click',e=>{e.preventDefault();currentGroup='all';selectedWeek='all';onlySaved=false;$('#search').value='';render();window.scrollTo({top:0,behavior:'smooth'});});
document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)&&!$('#detail').open){e.preventDefault();$('#search').focus();}});
document.addEventListener('click',async e=>{
 const copy=e.target.closest('.copy');
 if(copy){try{await navigator.clipboard.writeText(copy.classList.contains('copy-answer')?$('#answer').value:copy.classList.contains('copy-reference')?$('#solutionGate code').textContent:copy.closest('.code-wrap').querySelector('code').textContent);copy.textContent='Copiado';setTimeout(()=>copy.textContent='Copiar',1600);}catch{notify('Selecciona el código y cópialo con Ctrl + C.');}}
 if(e.target.closest('#showSolution')&&currentCard&&isAttempted(currentCard.id)){
  $('.copy-reference').disabled=false;
  $('#solutionGate').innerHTML=`<div class="solution">${codeBlock(currentCard.solution).replace('<button class="copy" type="button">Copiar</button>','')}<p>${escapeHTML(currentCard.explanation)}</p><p class="quiet">Compara los componentes complementarios que no forman parte de la instrucción principal de esta ficha. ¿Qué aportan a la presentación o lectura del resultado? Prueba a omitir solo los que no sean necesarios para ejecutarla ni estén pedidos en el ejercicio. Conserva la sintaxis y los argumentos que necesita la instrucción principal.</p></div>`;
 }
});
render();

function answersText(){
 const ordered=[...cards].sort((a,b)=>a.week-b.week);
 const sections=['-- Biblioteca SQL | Resolviendo problemas de BI con SQL','-- Respuestas del estudiante. No se validan automáticamente.',''];
 ordered.forEach((card,index)=>{const answer=savedState.attempts[card.id]?.answer;sections.push(`-- Reto ${index+1}: ${card.id}\n-- Semana ${card.week}\n-- Estado: ${answer?.trim()?'Respuesta guardada':'Pendiente'}\n${answer?.trim()?answer:'-- Sin respuesta guardada.'}\n`);});
 // Include both original responses so merging cards never loses student work.
 for(const id of ['SELECT','FROM'])if(savedState.attempts[id]?.answer?.trim())sections.push(`-- Historial: reto ${id} (antes de unir SELECT / FROM)\n${savedState.attempts[id].answer}\n`);
 return sections.join('\n');
}
function exportAnswers(){
 const blob=new Blob(['\uFEFF'+answersText()],{type:'text/plain;charset=utf-8'});
 const url=URL.createObjectURL(blob),link=document.createElement('a');
 link.href=url;link.download='Biblioteca_SQL_mis_respuestas.txt';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 notify('Respuestas exportadas en un archivo de texto.');
}
$('#exportAnswers').addEventListener('click',exportAnswers);

$('#finishCourse').addEventListener('click',()=>{
 const done=cards.filter(c=>isAttempted(c.id)).length;if(done!==cards.length)return;
 savedState.completedAt=new Date().toISOString();persist();
 $('#completionSummary').textContent=`Guardaste una propuesta para los ${cards.length} retos de las siete semanas. \nRecuerda que puedes exportar tus respuestas en formato .txt.`;
 $('#completion').showModal();
});
$('#closeCompletion').addEventListener('click',()=>$('#completion').close());
