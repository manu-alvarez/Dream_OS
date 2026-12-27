/* Dream OS — restore the existing ambient track; no external music provider. */
(function(){
"use strict";
const audio=document.getElementById("background-music");
const toggle=document.getElementById("music-toggle");
const state=document.getElementById("music-state");
if(!audio||!toggle||!state)return;
let enabled=true, voice=false, pending=false, attemptedGesture=false;
try{enabled=localStorage.getItem("dreamos-music-enabled")!=="off"}catch{}
audio.loop=true;audio.volume=.42;
function persist(){try{localStorage.setItem("dreamos-music-enabled",enabled?"on":"off")}catch{}}
function render(){
 const playing=!audio.paused&&!audio.ended;
 toggle.setAttribute("aria-pressed",String(playing));
 toggle.setAttribute("aria-label",playing?"Pausar música de fondo":"Reproducir música de fondo");
 toggle.title=(playing?"Pausar: ":"Reproducir: ")+"In A Better World · The Ambientalist";
}
async function play(userInitiated=false){
 if(!enabled||voice||document.hidden||pending||!audio.paused)return;
 pending=true;
 try{await audio.play();state.textContent="Música de fondo en reproducción.";if(!enabled||voice||document.hidden)audio.pause();}
 catch{if(userInitiated)state.textContent="No se pudo reproducir la música. Pulsa de nuevo cuando haya conexión."}
 finally{pending=false;render()}
}
toggle.addEventListener("click",()=>{
 if(!audio.paused||pending){enabled=false;persist();audio.pause();state.textContent="Música pausada.";render()}
 else {enabled=true;persist();attemptedGesture=true;play(true)}
});
audio.addEventListener("play",render);
audio.addEventListener("pause",render);
audio.addEventListener("error",()=>{state.textContent="Música no disponible en este momento.";render()});
document.addEventListener("visibilitychange",()=>{if(document.hidden)audio.pause();else play()});
document.addEventListener("dreamos:voice",e=>{voice=!!e.detail;if(voice)audio.pause();else play()});
document.addEventListener("pointerdown",e=>{
 if(!e.isTrusted||attemptedGesture||!enabled||voice||e.target.closest("#music-toggle,#dictate,#speak"))return;
 attemptedGesture=true;play();
},{capture:true,passive:true});
render();play();
})();
