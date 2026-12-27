/* Dream_OS v4 — progressive consultation; no account or automatic saving. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const status=(id,t)=>{$(id).textContent=t};
const voiceActive=active=>document.dispatchEvent(new CustomEvent('dreamos:voice',{detail:active}));
const motion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('effects-off')?'auto':'smooth';
const url=x=>{try{let u=new URL(x);return u.protocol==='https:'?u.href:null}catch{return null}};
let savedId=null,savedCreated=null;let corpus,kb,current,analysis,web=[],researched=false,aiText='',conversation=[],generation=0,busy=false,questions=[];
const form=$('dream-form');
if(['#diario','#conocimiento','#metodo','#ajustes'].includes(location.hash)){location.replace('./cuaderno.html'+location.hash);return}
function stage(n){document.querySelectorAll('.ritual-nav [data-stage]').forEach(x=>{x.classList.toggle('current',Number(x.dataset.stage)===n);if(Number(x.dataset.stage)===n)x.setAttribute('aria-current','step');else x.removeAttribute('aria-current')})}
function rawInput(){return {story:$('story').value.trim(),emotion:$('emotion').value,context:$('context').value.trim(),association:$('association').value.trim(),who:$('who').value,date:$('date').value}}
function inputWithAnswers(){const v=rawInput();const answers=questions.map(q=>({q:q.label,a:$('answer-'+q.id)?.value.trim()||''})).filter(x=>x.a);if(answers.length)v.association=[v.association,...answers.map(x=>x.a)].filter(Boolean).join('\n');return v}
function analyze(v){const legacy=DreamConsultation.analyze(v,kb);return DreamOneiric.analyze(v,corpus,legacy)}
function ready(){if(!corpus||!kb){status('form-status','Cargando el conocimiento onírico. Si no se completa, recarga la página.');return false}if(!$('story').value.trim()){$('story').focus();$('story').reportValidity();return false}return true}
function sourceCard(r){const href=url(r.url);return '<article class="source-card" id="ref-'+esc(r.id)+'"><small>'+esc(r.id+' · '+r.kind)+'</small><h4>'+(href?'<a href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+esc(r.title)+'</a>':esc(r.title))+'</h4>'+(r.locator?'<small>'+esc(r.locator)+'</small>':'')+(r.summary?'<p>'+esc(r.summary)+'</p>':'')+(r.analogy?'<p class="analogy">Aplicación simbólica: '+esc(r.analogy)+'</p>':'')+'</article>'}
function refs(){return [...(analysis?.evidence||[]),...web]}
function renderSources(){const list=refs();$('source-results').innerHTML=list.map(sourceCard).join('');status('query-preview',analysis?.online?.length?'Temas de investigación: '+analysis.online.map(id=>DreamOneiric.MOTIFS.find(m=>m.id===id)?.label).filter(Boolean).join(' · '):'Referencias de tradición y fuentes documentadas.');}
function richText(s){const valid=new Set(refs().map(r=>r.id));return String(s||'').split(/\n{2,}/).filter(Boolean).map(block=>{const plain=esc(block.trim());const converted=plain.replace(/\[([TW]\d+)\]/g,(m,id)=>valid.has(id)?'<a class="citation" href="#ref-'+id+'">['+id+']</a>':'');const head=/^\s*#{1,4}\s+(.+)$/.exec(converted);if(head)return '<h3>'+head[1].replace(/\*\*/g,'')+'</h3>';return '<p>'+converted.replace(/^\*\*(.+?)\*\*\s*:?\s*$/,'<strong>$1</strong>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/(^|[^*])\*([^*\n]+)\*/g,'$1<em>$2</em>')+'</p>'}).join('')}
function renderLocal(){
 const first=esc(analysis.opening),core=esc(analysis.core),message=esc(analysis.message),question=esc(analysis.question);
 const story='<p>'+first+'</p><p>'+core+'</p><div class="message-card"><small>Un mensaje para reflexionar</small><p>'+message+'</p></div><p class="reflection-question">'+question+'</p>';
 const connections=analysis.links.length?'<div class="reading-list">'+analysis.links.map(l=>'<article class="reading-card"><h4>'+esc(l.title)+'</h4><p>'+esc(l.reading)+'</p></article>').join('')+'</div>':'';
 const supplementary=analysis.legacy?.readings?.length?'<details class="disclosure"><summary>Imágenes del repertorio original</summary><div class="context-fields">'+analysis.legacy.readings.map(r=>'<article class="reading-card"><h4>'+esc(r.term)+'</h4><p>'+esc(r.summary)+'</p></article>').join('')+'</div></details>':'';
 $('reading').innerHTML=aiText?'<details class="disclosure"><summary>Lectura local y conexiones</summary><div class="context-fields">'+story+connections+supplementary+'</div></details>':story+(connections?'<details class="disclosure"><summary>Conexiones entre las escenas</summary><div class="context-fields">'+connections+'</div></details>':'')+supplementary;
 $('research-controls').hidden=false;renderSources();
}
function renderAI(text){$('ai-reading').innerHTML=richText(text);$('ai-reading').hidden=false;renderLocal()}
function reveal(withQuestions){if(!ready())return;const previous=new Map(questions.map(q=>[q.id,$('answer-'+q.id)?.value||'']));const preview=analyze(rawInput());questions=withQuestions?preview.questions:[];$('questions').innerHTML=questions.map(q=>'<label for="answer-'+esc(q.id)+'">'+esc(q.label)+'<textarea id="answer-'+esc(q.id)+'" rows="2" placeholder="Si quieres compartirlo…"></textarea></label>').join('');for(const q of questions){$('answer-'+q.id).value=previous.get(q.id)||''}$('between').hidden=false;$('initial-actions').hidden=true;stage(2);$('between').scrollIntoView({behavior:motion(),block:'nearest'});if(!questions.length)status('form-status','Elige la lectura ampliada si deseas investigación e IA.');}
$('continue').onclick=()=>reveal(true);$('direct').onclick=()=>reveal(false);
function stopVoice(){if(window.speechSynthesis?.speaking){speechSynthesis.cancel();voiceActive(false)}}
function renderThread(){let h='';for(const t of conversation){h+='<div class="dialogue-history-item"><small>TÚ</small><p>'+esc(t.question)+'</p><small>DREAM OS</small><div>'+richText(t.answer)+'</div></div>'}$('dialogue-history').innerHTML=h;}
let personalVerified=null,personalChecked=null;
function sessionToken(){try{return DreamOneiric.personalToken(window.localStorage)}catch{return null}}
function personalSelected(){return $('ai-provider').value==='personal'}
function consentLabel(){status('consent-provider',personalSelected()?'Autorizo enviar el relato a mi IA personal DeepSeek mediante dl.new.':'Autorizo enviar el relato al proveedor de IA configurado.')}
function cfg(){
 if(personalSelected()){
  const token=sessionToken();
  if(!token||token!==personalVerified)throw Error('Sesión personal no disponible');
  return DreamOneiric.personalConfig(token);
 }
 return {endpoint:$('endpoint').value,model:$('model').value,key:$('key').value};
}
async function refreshPersonal(){
 const token=sessionToken();
 if(token===personalVerified&&token)return;
 if(token===personalChecked)return;
 personalChecked=token;personalVerified=null;
 const select=$('ai-provider'),option=select.options[1];
 option.disabled=true;
 if(personalSelected()){$('ai-consent').checked=false;status('personal-status','Sesión personal no disponible. Revisa Ajustes y privacidad; no se enviará a otro proveedor.')}
 if(!token){$('personal-provider').hidden=!personalSelected();return}
 $('personal-provider').hidden=false;status('personal-status','Comprobando acceso personal…');
 const ok=await DreamOneiric.personalAvailable(token);
 if(token!==sessionToken())return;
 if(ok){personalVerified=token;option.disabled=false;status('personal-status','DeepSeek personal disponible. Selecciónalo y autoriza el envío cuando quieras usarlo.')}
 else{status('personal-status','Acceso personal no disponible. Revisa Ajustes y privacidad. No se enviará automáticamente a otra IA.')}
}
$('ai-provider').addEventListener('change',()=>{$('ai-consent').checked=false;consentLabel()});
window.addEventListener('storage',e=>{if(e.key===DreamOneiric.PERSONAL_SESSION_KEY||e.key===null)refreshPersonal()});
window.addEventListener('pageshow',refreshPersonal);
refreshPersonal();
async function lookup(token){if(researched)return;const btn=$('research-button');btn.disabled=true;status('research-status','Buscando textos, referencias y simbolismo…');try{const r=await DreamOneiric.research(analysis.online);if(token!==generation)return;web=r.results;researched=true;status('research-status',web.length?web.length+' referencias nuevas recuperadas.': 'La red no devolvió referencias; se conserva el corpus documentado.');if(r.failures.length)$('research-status').textContent+=' Algunas fuentes no han respondido.';renderSources()}catch{if(token===generation)status('research-status','La red no está disponible. Conservamos las fuentes del corpus.')}finally{btn.disabled=false}}
function showResult(){ $('descifrado').hidden=false;renderLocal();$('descifrado').scrollIntoView({behavior:motion(),block:'start'}); }
function setBusy(value){busy=value;$('interpret').disabled=value;$('ask-more').disabled=value;$('ai-provider').disabled=value;$('ai-consent').disabled=value;if(analysis)$('save').disabled=value;$('descifrado').classList.toggle('analysis-pending',value)}
async function start(e){e?.preventDefault();if(busy||!ready())return;if($('between').hidden){reveal(true);return}stopVoice();const token=++generation;current=inputWithAnswers();savedId=null;savedCreated=null;analysis=analyze(current);web=[];researched=false;aiText='';conversation=[];renderThread();$('ai-reading').hidden=true;status('ai-reading','');status('research-status','');status('save-status','');status('follow-status','');$('follow-up').value='';$('save').disabled=false;status('ai-status','Lectura simbólica a partir de tradiciones y de tus propias asociaciones.');status('result-stage','EL SENTIDO');stage(4);showResult();
 const consent=$('ai-consent').checked;if(!consent)return;
 const personal=personalSelected();let config;try{config=cfg()}catch{status('ai-status','DeepSeek personal no está disponible. Conservamos la lectura local; no se ha enviado el relato.');return}
 setBusy(true);stage(3);status('result-stage','TRAS LOS SÍMBOLOS');status('ai-status','Explorando las imágenes y sus tradiciones…');status('form-status','Preparando tu interpretación ampliada…');
 try{await lookup(token);if(token!==generation)return;status('ai-status','Uniendo escenas, resonancias y tu contexto…');if(config.personal&&sessionToken()!==config.key)throw Error('Sesión personal cerrada');const text=await DreamOneiric.ai(current,analysis,web,config);if(token!==generation)return;aiText=text.text;status('result-stage','EL SENTIDO');stage(4);status('ai-status',text.partial?'Lectura ampliada parcial · completada con tu reflexión local.':(personal?'DeepSeek personal · una propuesta de sentido espiritual.':'Interpretación ampliada · una propuesta de sentido espiritual.'));if(text.partial)aiText+='\n\n**Reflexión local**\n\n'+analysis.message+'\n\n'+analysis.question;renderAI(aiText);status('form-status','Interpretación lista.');}
 catch(err){if(token===generation){status('result-stage','EL SENTIDO');stage(4);status('ai-status',personal?'DeepSeek personal no está disponible ahora. Se conserva tu lectura local; no se usa otra IA.':'La lectura ampliada no está disponible ahora. Ya puedes explorar la interpretación local.');status('form-status','Lectura local disponible.');}}finally{if(token===generation)setBusy(false)}
}
form.addEventListener('submit',start);
$('clear-dream').onclick=()=>{generation++;setBusy(false);HTMLFormElement.prototype.reset.call(form);consentLabel();questions=[];analysis=current=null;savedId=null;savedCreated=null;web=[];researched=false;aiText='';conversation=[];renderThread();$('descifrado').hidden=true;$('between').hidden=true;$('initial-actions').hidden=false;$('ai-reading').hidden=true;status('questions','');status('reading','');status('ai-reading','');status('source-results','');status('form-status','No se guarda nada sin tu permiso.');stopVoice();stage(1);$('story').focus()};
$('research-button').onclick=()=>{if(analysis)lookup(generation)};
$('ask-more').onclick=async()=>{if(!analysis||busy)return;const question=$('follow-up').value.trim();if(!question)return;const t=generation;let answer='';const augmented={...current,association:[current.association,question].filter(Boolean).join('\n')};const refined=analyze(augmented);if(!$('ai-consent').checked){answer=refined.core+'\n\n'+refined.message+'\n\n'+refined.question;conversation.push({question,answer});current=augmented;analysis=refined;$('save').disabled=false;renderThread();renderLocal();$('follow-up').value='';status('follow-status','Reflexión local añadida.');return}
 const personal=personalSelected();setBusy(true);status('follow-status','Integrando lo que has compartido…');try{const config=cfg();const prior=[...(aiText?[{question:'Interpretación inicial',answer:aiText}]:[]),...conversation,{question,answer:''}];const reply=await DreamOneiric.ai(augmented,refined,web,config,prior);answer=reply.text+(reply.partial?'\n\nReflexión local: '+refined.message+' '+refined.question:'');if(t!==generation)return;current=augmented;analysis=refined;$('save').disabled=false;conversation.push({question,answer});renderThread();renderLocal();$('follow-up').value='';status('follow-status',personal?'Reflexión de DeepSeek personal añadida.':'Lectura ampliada añadida.');}catch{if(t===generation)status('follow-status',personal?'DeepSeek personal no está disponible. Desmarca la IA para continuar de forma local; no se usará otro proveedor.':'La IA no está disponible. Puedes desmarcar la opción de IA y explorar una reflexión local.')}finally{if(t===generation)setBusy(false)}};
function textReading(){return [analysis.opening,analysis.core,'Mensaje para reflexionar: '+analysis.message,analysis.question,aiText,...conversation.map(c=>'Pregunta: '+c.question+'\n'+c.answer),...refs().map(r=>r.id+' '+r.title+' — '+r.url)].filter(Boolean).join('\n\n')}
$('export-reading').onclick=()=>{if(!analysis)return;const a=document.createElement('a');let blob=new Blob(['Dream_OS · El Sentido\n\n'+current.story+'\n\n'+textReading()],{type:'text/plain;charset=utf-8'});a.href=URL.createObjectURL(blob);a.download='dream-os-lectura.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$('save').onclick=async()=>{if(!analysis)return;const snap=analysis;const button=$('save');button.disabled=true;try{const now=new Date().toISOString();savedId||=crypto.randomUUID();savedCreated||=now;await DB.putDream({id:savedId,title:current.story.slice(0,65),date:current.date||now.slice(0,10),story_original:current.story,emotion:current.emotion||analysis.sense,tags:analysis.top.map(m=>m.label),symbols:analysis.legacy.symbols.map(s=>s.id),characters:[],settings:[],reflection:textReading(),who:current.who,context:current.context,association:current.association,favorite:false,createdAt:savedCreated,updatedAt:now,status:'complete',synthetic:false});if(analysis===snap)status('save-status','Guardado en tu Noctario, en este navegador.');}catch{if(analysis===snap){status('save-status','No se pudo guardar; puedes descargar la lectura.');button.disabled=false}}};
$('speak').onclick=()=>{if(!analysis)return;if(!window.speechSynthesis){status('save-status','Lectura de voz no disponible en este navegador.');return}if(speechSynthesis.speaking){stopVoice();return}const u=new SpeechSynthesisUtterance((conversation.at(-1)?.answer||aiText||analysis.opening+' '+analysis.core+' '+analysis.message).replace(/\[[TW]\d+\]/g,''));u.lang='es-ES';u.onend=u.onerror=()=>voiceActive(false);voiceActive(true);speechSynthesis.speak(u)};
let recognition=null;$('dictate').onclick=()=>{if(recognition){recognition.stop();return}const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){status('dictation-status','Usa el micrófono del teclado de tu dispositivo.');return}try{const r=new SR();recognition=r;r.lang='es-ES';r.continuous=true;r.interimResults=false;r.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++){if(e.results[i].isFinal)$('story').value+=($('story').value?' ':'')+e.results[i][0].transcript}};r.onerror=()=>{status('dictation-status','Dictado no disponible. Usa el teclado.');voiceActive(false)};r.onend=()=>{recognition=null;voiceActive(false);$('dictate').textContent='Dictar';};voiceActive(true);r.start();$('dictate').textContent='Detener';status('dictation-status','Escuchando… el servicio de dictado puede usar Internet.')}catch{recognition=null;voiceActive(false);status('dictation-status','No se pudo iniciar el dictado.')}};
$('effects').onclick=()=>{const off=document.documentElement.classList.toggle('effects-off');$('effects').setAttribute('aria-pressed',String(off));$('effects').setAttribute('aria-label',off?'Reactivar efectos visuales':'Pausar efectos visuales');document.dispatchEvent(new CustomEvent('dreamos:effects'))};
$('descifrado').addEventListener('click',e=>{const ref=e.target.closest('a.citation');if(!ref)return;const dest=document.getElementById(ref.hash.slice(1));if(!dest)return;dest.closest('details').open=true;});
Promise.all([fetch('./data/knowledge_base.json').then(r=>{if(!r.ok)throw Error();return r.json()}),fetch('./data/mystic_corpus.json').then(r=>{if(!r.ok)throw Error();return r.json()})]).then(([k,c])=>{DreamOneiric.validate(c);kb=k;corpus=c}).catch(()=>status('form-status','No se pudo cargar el conocimiento. Recarga con conexión.'));
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
