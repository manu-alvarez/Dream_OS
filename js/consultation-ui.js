(function(){
"use strict";
const $=id=>document.getElementById(id);
const esc=x=>String(x??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
const status=(id,t)=>{$(id).textContent=t};
const voiceActive=active=>document.dispatchEvent(new CustomEvent("dreamos:voice",{detail:active}));
const url=x=>{try{let u=new URL(x);return u.protocol==="https:"?u.href:null}catch{return null}};
let kb,analysis,input,web=[],aiText="";
const school={cientifica:"Psicología / investigación",personal:"Asociación personal",freudiana:"Psicoanálisis freudiano",junguiana:"Símbolos y arquetipos",historica:"Tradición histórica"};
const sourceCard=s=>{const link=url(s.url);return '<article class="source-card"><small>'+esc(s.kind||"Referencia del repertorio")+'</small><h4>'+ (link?'<a href="'+esc(link)+'" target="_blank" rel="noopener noreferrer">'+esc(s.title||s.name)+'</a>':esc(s.title||s.name))+'</h4>'+ (s.summary?'<p>'+esc(s.summary)+'</p>':'')+'</article>'};
if(["#diario","#conocimiento","#metodo","#ajustes"].includes(location.hash)){location.replace("./cuaderno.html"+location.hash);return}
function getInput(){return {story:$("story").value.trim(),emotion:$("emotion").value,context:$("context").value.trim(),association:$("association").value.trim(),who:$("who").value,date:$("date").value}}
const details=(title,body)=>'<details class="disclosure"><summary>'+title+'</summary><div class="context-fields">'+body+'</div></details>';
const scrollToResult=()=>$("descifrado").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches||document.documentElement.classList.contains("effects-off")?"auto":"smooth",block:"start"});
function render(){
 const chips=analysis.symbols.length?'<div class="chips">'+analysis.symbols.map(e=>'<span class="chip">'+esc(e.term)+'</span>').join("")+'</div>':"";
 const overview='<p>'+esc(analysis.synthesis)+'</p>'+chips;
 const symbols=analysis.readings.map(e=>'<article class="reading-card"><h4>'+esc(e.term)+'</h4><blockquote>'+esc(e.scene)+'</blockquote><p>'+esc(e.summary)+'</p><p>'+esc(e.detail)+'</p><p>'+esc(e.question)+'</p></article>').join("");
 const spiritual=analysis.resonances.map(r=>'<article class="reading-card"><h4>'+esc(r.title)+'</h4><p>'+esc(r.text)+'</p></article>').join("");
 const perspectives=analysis.perspectives.map(p=>'<div class="perspective"><small>'+esc(school[p.school]||p.school)+' · '+esc(p.term)+'</small><p>'+esc(p.text)+'</p><small>'+esc(p.source)+'</small></div>').join("");
 const reflection=analysis.questions.length?'<ul>'+analysis.questions.map(q=>'<li>'+esc(q)+'</li>').join("")+'</ul>':"";
 const extra=(symbols?details("Símbolos de tu sueño",symbols):"")+(spiritual?details("Lectura espiritual y simbólica",spiritual):"")+(perspectives?details("Otras perspectivas",perspectives):"")+(reflection?details("Para seguir reflexionando",reflection):"");
 $("reading").innerHTML=aiText?details("Lectura local y detalles",overview+extra):overview+extra;
 $("research-controls").hidden=false;$("descifrado").hidden=false;
 status("query-preview",analysis.queries.length?"Símbolos consultados: "+analysis.queries.join(" · "):"Consulta bibliográfica general.");
 $("source-results").innerHTML=[...analysis.sources,...web].map(sourceCard).join("");
}
let researched=false;
async function lookup(snapshot){
 if(researched)return;
 const btn=$("research-button");btn.disabled=true;status("research-status","Buscando referencias sobre los símbolos…");
 try{const r=await DreamConsultation.research(snapshot.queries);if(analysis!==snapshot)return;researched=true;web=r.results;status("research-status",web.length?web.length+" referencias recuperadas.":"No se pudieron recuperar referencias. Conservamos la lectura local.");if(r.failures.length)$("research-status").textContent+=" Algunas fuentes no están disponibles.";$("source-results").innerHTML=[...snapshot.sources,...web].map(sourceCard).join("");}catch{if(analysis===snapshot)status("research-status","No se pudo consultar la red.")}finally{btn.disabled=false;}
}
async function start(e){
 e.preventDefault();if(!kb){status("form-status","Cargando el repertorio, inténtalo en unos segundos.");return}input=getInput();if(!input.story)return;
 if(window.speechSynthesis?.speaking){speechSynthesis.cancel();voiceActive(false);}
 const consent=$("ai-consent").checked;const config={endpoint:$("endpoint").value,model:$("model").value,key:$("key").value};
 web=[];aiText="";researched=false;status("research-status","");status("ai-status",consent?"Preparando tu lectura ampliada…":"Lectura simbólica local · una posibilidad, no una certeza.");status("ai-reading","");$("ai-reading").hidden=true;status("save-status","");
 analysis=DreamConsultation.analyze(input,kb);const snapshot=analysis;const dream=input;render();scrollToResult();
 if(!consent)return;
 const btn=$("interpret");btn.disabled=true;status("form-status","Consultando referencias y elaborando la lectura…");
 try{await lookup(snapshot);if(analysis!==snapshot)return;status("ai-status","Elaborando una interpretación personal…");const answer=await DreamConsultation.ai(dream,snapshot,web,config);if(analysis!==snapshot)return;aiText=answer;status("ai-reading",answer);$("ai-reading").hidden=false;status("ai-status","Lectura ampliada · símbolos, emociones y contexto.");render();status("form-status","Lectura lista.");}
 catch(e){if(analysis===snapshot){status("ai-status","No ha sido posible completar la lectura con IA. Puedes consultar la interpretación local.");status("form-status","Lectura local disponible. Puedes intentarlo de nuevo.");}}finally{btn.disabled=false}
}
$("dream-form").addEventListener("submit",start);
$("clear-dream").onclick=()=>{HTMLFormElement.prototype.reset.call($("dream-form"));analysis=input=null;web=[];aiText="";researched=false;$("descifrado").hidden=true;$("research-controls").hidden=true;$("ai-reading").hidden=true;status("ai-reading","");status("reading","");status("source-results","");status("form-status","No se guarda nada sin tu permiso.");if(window.speechSynthesis?.speaking){speechSynthesis.cancel();voiceActive(false);}$("story").focus()};
$("research-button").onclick=()=>{if(analysis)lookup(analysis)};
$("effects").onclick=()=>{const off=document.documentElement.classList.toggle("effects-off");$("effects").setAttribute("aria-pressed",String(off));$("effects").setAttribute("aria-label",off?"Reactivar efectos visuales":"Pausar efectos visuales");};
function readingText(){return [analysis.synthesis,...analysis.movements.map(x=>x.text),...analysis.resonances.map(x=>x.title+": "+x.text),...analysis.readings.map(x=>x.term+": "+x.summary),...analysis.questions,aiText?("Lectura con IA:\n"+aiText):"",...analysis.sources.map(x=>x.name+" — "+x.url),...web.map(x=>x.title+" — "+x.url)].filter(Boolean).join("\n\n")}
$("export-reading").onclick=()=>{if(!analysis)return;const a=document.createElement("a");const blob=new Blob(["Dream_OS\n\n"+input.story+"\n\n"+readingText()],{type:"text/plain;charset=utf-8"});a.href=URL.createObjectURL(blob);a.download="dream-os-lectura.txt";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$("save").onclick=async()=>{if(!analysis)return;const snapshot=analysis;const button=$("save");button.disabled=true;try{const now=new Date().toISOString();await DB.putDream({id:crypto.randomUUID(),title:input.story.slice(0,65),date:input.date||now.slice(0,10),story_original:input.story,emotion:input.emotion,tags:analysis.symbols.map(s=>s.term),symbols:analysis.symbols.map(s=>s.id),characters:[],settings:[],reflection:readingText(),who:input.who,context:input.context,association:input.association,favorite:false,createdAt:now,updatedAt:now,status:"complete",synthetic:false});if(analysis===snapshot)status("save-status","Guardado en tu dispositivo. Puedes consultarlo en Mi diario.");}catch{status("save-status","No se pudo guardar; descarga la lectura para conservarla.")}finally{button.disabled=false}};
$("speak").onclick=()=>{if(!analysis)return;if(!window.speechSynthesis){status("save-status","Lectura por voz no disponible en este navegador.");return}if(speechSynthesis.speaking){speechSynthesis.cancel();voiceActive(false);return}let u=new SpeechSynthesisUtterance(aiText||analysis.synthesis+" "+analysis.readings.map(x=>x.summary).join(". "));u.lang="es-ES";u.onend=u.onerror=()=>voiceActive(false);voiceActive(true);speechSynthesis.speak(u)};
$("dictate").onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){status("dictation-status","Usa el micrófono del teclado de tu dispositivo.");return}status("dictation-status","Escuchando… el dictado puede usar un servicio en línea.");try{const r=new SR();r.lang="es-ES";r.continuous=true;r.interimResults=false;r.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++){if(e.results[i].isFinal)$("story").value+=($("story").value?" ":"")+e.results[i][0].transcript}};r.onerror=()=>{status("dictation-status","Dictado no disponible. Usa el teclado.");voiceActive(false)};r.onend=()=>{voiceActive(false);$("dictate").textContent="🎙 Dictar";$("dictate").onclick=begin};const begin=$("dictate").onclick;voiceActive(true);r.start();$("dictate").textContent="■ Detener";$("dictate").onclick=()=>r.stop();}catch{voiceActive(false);status("dictation-status","No se pudo iniciar el dictado.")}};
fetch("./data/knowledge_base.json").then(r=>{if(!r.ok)throw Error();return r.json()}).then(j=>{kb=j;const example=DreamConsultation.analyze({},j);$("source-results").innerHTML=example.sources.map(sourceCard).join("")}).catch(()=>status("form-status","No se pudo cargar el repertorio. Recarga con conexión."));
if("serviceWorker"in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>{});
})();
