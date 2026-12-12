const AD={"f":{"_cue10":1.4,"_cue30":1.6,"_end":5.2,"_next":2.8,"_start":6.8,"aiguille":25.7,"assise":36.0,"avant":21.1,"bateau":33.2,"chat":30.6,"chatequi":27.4,"chatjambe":28.0,"chien":46.4,"cobrabis":44.6,"enfant":25.7,"enfant2":33.6,"etirement":16.9,"fente":39.5,"fleche":26.3,"hanches":34.7,"janu":36.5,"large":62.0,"montagne":14.3,"papillon":12.9,"pigeon":56.2,"pont":41.7,"s1":33.7,"s2":47.7,"s4":34.3,"savasana":32.6,"soufflet":56.4,"table":21.7,"torsion":47.7,"torsiondos":37.6,"trois":42.7},"m":{"_cue10":1.8,"_cue30":1.5,"_end":5.6,"_next":3.0,"_start":6.3,"aiguille":26.6,"assise":33.2,"avant":22.8,"bateau":26.5,"chat":27.0,"chatequi":23.9,"chatjambe":26.6,"chien":37.4,"cobrabis":38.2,"enfant":23.4,"enfant2":38.8,"etirement":15.1,"fente":40.0,"fleche":25.3,"hanches":29.7,"janu":35.6,"large":56.8,"montagne":14.0,"papillon":12.3,"pigeon":60.7,"pont":36.2,"s1":32.4,"s2":51.0,"s4":30.8,"savasana":28.9,"soufflet":50.4,"table":24.3,"torsion":45.4,"torsiondos":37.4,"trois":40.5}};
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const LV={1:"Base",2:"Intermédiaire",3:"Avancé"};
const fmt=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;
const bl=id=>BLOCKS.find(b=>b.id===id);
const figs=p=>`<div class="figs">${p.figs.map(figSVG).join("")}</div>`;
const names=p=>`<div class="names"><i>${p.en}</i>${p.sk?` · ${p.sk}`:""}${p.ph?` · <span title="Prononciation approximative">/ ${p.ph} /</span>`:""}</div>`;
function stepsHTML(p){return `<ol class="steps">${p.steps.map(s=>`<li>${s}</li>`).join("")}</ol><div class="extra"><b>Respiration:</b> ${p.resp}${p.care.length?`<br><b>Vigilance:</b> ${p.care.join(" ")}`:""}${p.note?`<br><i>Note: ${p.note}</i>`:""}${p.video?`<br><a href="${p.video}" target="_blank" rel="noopener">Voir la vidéo</a>`:(p.t?`<br>Dans la vidéo: environ ${fmt(p.t)}`:"")}</div>`}
let MODE="full";
const list=()=>MODE==="short"?POSES.filter(p=>SHORT.includes(p.id)):POSES;
const studio=()=>{const v=document.querySelector("#voiceSel");return v&&(v.value==="f"||v.value==="m")&&document.querySelector("#optVoice").checked?v.value:null};
const D0=p=>MODE==="short"?(p.id==="savasana"?180:Math.round(p.dur*0.6/5)*5):p.dur;
const D=p=>{const b=D0(p),s=studio();return s&&AD[s][p.id]?Math.max(b,Math.ceil(AD[s][p.id]+10)):b};
function updTotal(){$("#total").textContent=Math.round(list().reduce((a,p)=>a+D(p),0)/60)+" minutes"}updTotal();
// Séance
let ml={};try{ml=JSON.parse(localStorage.getItem("yogaMusic")||"{}")}catch(e){}
const saveML=()=>{try{localStorage.setItem("yogaMusic",JSON.stringify(ml))}catch(e){}};
function musicHTML(b){
 const sp=`https://open.spotify.com/search/${encodeURIComponent(b.q)}`;
 const fm=`https://pixabay.com/music/search/${encodeURIComponent(b.q)}/`;
 const u=ml[b.id]||"";const em=u&&u.includes("open.spotify.com")?u.replace("open.spotify.com/","open.spotify.com/embed/").split("?")[0]:"";
 return `<div class="music"><div>Musique pour ce bloc: <a href="${sp}" target="_blank" rel="noopener">chercher sur Spotify</a> · <a href="${fm}" target="_blank" rel="noopener">musiques libres (Pixabay)</a></div>
 <input data-music="${b.id}" placeholder="Collez ici un lien de playlist Spotify pour l'intégrer" value="${u}">${em?`<iframe src="${em}" allow="encrypted-media" loading="lazy" title="Spotify"></iframe>`:""}</div>`}
function renderBlocks(){
 $("#blocks").innerHTML=BLOCKS.map(b=>{const ps=POSES.filter(p=>p.b===b.id);const d=ps.reduce((a,p)=>a+p.dur,0);
 return `<article class="block" id="b-${b.id}"><div class="bh"><div class="bn">${b.n}</div><div class="t"><h2>${b.fr}</h2><small>${b.en} · ${fmt(d)} · ${b.obj.join(" · ")}</small></div>
 <div class="btns"><button class="btn" data-play="${ps[0].id}" data-blk="${b.id}">Lancer ce bloc</button><button class="btn" data-mus="${b.id}">Musique</button></div></div>
 <div class="mbox" id="m-${b.id}" hidden style="padding:0 16px 12px">${musicHTML(b)}</div>
 <div class="plist">${ps.map(p=>`<div class="row" data-open="${p.id}">${figs(p)}<div><h3>${p.fr}</h3>${names(p)}<span class="tag">${LV[p.lvl]}</span><span class="tag">${fmt(p.dur)}</span>${stepsHTML(p)}</div></div>`).join("")}</div></article>`}).join("")}
renderBlocks();
function toggles(){document.body.classList.toggle("hide-detail",!$("#optDetail").checked);document.body.classList.toggle("hide-var",!$("#optVar").checked)}
$("#optDetail").onchange=$("#optVar").onchange=toggles;
document.addEventListener("click",e=>{
 const t=e.target;
 if(t.closest("[data-play]")){const el=t.closest("[data-play]");startPlayer(el.dataset.play,el.dataset.blk);return}
 if(t.closest("[data-mus]")){const m=$("#m-"+t.closest("[data-mus]").dataset.mus);m.hidden=!m.hidden;return}
 if(t.closest("a,input,.music")||t.closest("#player")&&!t.closest("[data-nav]"))return;
 const o=t.closest("[data-open]");if(o)openCard(o.dataset.open)});
document.addEventListener("change",e=>{const i=e.target.dataset?.music;if(i){ml[i]=e.target.value.trim();saveML();const m=$("#m-"+i);m.innerHTML=musicHTML(bl(i))}});
// Bibliothèque
BLOCKS.forEach(b=>$("#fb").insertAdjacentHTML("beforeend",`<option value="${b.id}">${b.n}. ${b.fr}</option>`));
function grid(){const q=$("#q").value.toLowerCase(),fb=$("#fb").value,fl=$("#fl").value;
 $("#grid").innerHTML=POSES.filter(p=>(!fb||p.b===fb)&&(!fl||p.lvl==fl)&&(!q||(p.fr+p.en+p.sk+p.why+p.steps.join(" ")).toLowerCase().includes(q))).map(p=>`<div class="card" data-open="${p.id}">${figs(p)}<h3>${p.fr}</h3>${names(p)}<div class="names">${p.why}</div></div>`).join("")||'<p class="muted">Aucune posture trouvée.</p>'}
["input","change"].forEach(ev=>["#q","#fb","#fl"].forEach(s=>$(s).addEventListener(ev,grid)));grid();
function openCard(id){const p=POSES.find(x=>x.id===id);$("#dlg").innerHTML=`<div class="dlgb"><h2>${p.fr}</h2>${names(p)}${figs(p)}<p><span class="tag">${bl(p.b).fr}</span><span class="tag">${LV[p.lvl]}</span><span class="tag">${fmt(p.dur)}</span></p><p>${p.why}</p>${stepsHTML(p)}<p style="margin-top:16px"><button class="btn" onclick="document.getElementById('dlg').close()">Fermer</button> <button class="btn" data-play="${p.id}" onclick="document.getElementById('dlg').close()">Chrono</button></p></div>`;$("#dlg").showModal()}
$$(".tabs button").forEach(b=>b.onclick=()=>{$$(".tabs button").forEach(x=>x.classList.toggle("on",x===b));$$(".view").forEach(v=>v.hidden=v.id!==b.dataset.view)});
$("#rev").innerHTML=REVISIONS.map(r=>`<li>${r}</li>`).join("");
// Chrono, voix et défilement automatique
const LS={get:(k,d)=>{try{return localStorage.getItem(k)??d}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
let idx=0,left=0,timer=null,seq=[],voices=[],tts=("speechSynthesis" in window),wake=null,spokeSeq=0;
let cur=null;const clip=(name,done)=>{const s=studio();if(!s)return false;const a=new Audio(`audio/${s}/${name}.mp3`);a.volume=+$("#vVol").value;cur=a;a.onended=()=>done&&done();a.onerror=()=>done&&done();a.play().catch(()=>done&&done());return true};
const say=(txt,done,name)=>{if(name&&$("#optVoice").checked&&clip(name,done))return;if(!tts||!$("#optVoice").checked){done&&done();return}const u=new SpeechSynthesisUtterance(txt);const v=voices.find(x=>x.voiceURI===$("#voiceSel").value);if(v){u.voice=v;u.lang=v.lang}else u.lang="fr-FR";u.rate=+$("#vRate").value;u.pitch=+$("#vPitch").value;u.volume=+$("#vVol").value;u.onend=()=>done&&done();u.onerror=()=>done&&done();speechSynthesis.speak(u)};
const stopSay=()=>{spokeSeq++;if(cur){cur.onended=null;cur.pause();cur=null}tts&&speechSynthesis.cancel()};
function loadVoices(){voices=tts?speechSynthesis.getVoices().filter(v=>/^fr/i.test(v.lang)):[];const sel=$("#voiceSel");const cur=LS.get("yogaVoice","f");const base='<option value="f">Voix féminine (studio)</option><option value="m">Voix masculine (studio)</option>';sel.innerHTML=base+voices.map(v=>`<option value="${v.voiceURI}">Appareil : ${v.name}</option>`).join("");sel.value=[...sel.options].some(o=>o.value===cur)?cur:"f"}
loadVoices();if(tts)speechSynthesis.onvoiceschanged=loadVoices;
["voiceSel","vRate","vPitch","vVol","optVoice","optAuto","optShortSay"].forEach(id=>{const el=$("#"+id);const v=LS.get("yoga_"+id,null);if(v!==null&&id!=="voiceSel"){if(el.type==="checkbox")el.checked=v==="1";else el.value=v}el.addEventListener("change",()=>LS.set("yoga_"+id,el.type==="checkbox"?(el.checked?"1":"0"):el.value))});
$("#voiceSel").addEventListener("change",e=>LS.set("yogaVoice",e.target.value));
$("#vTest").onclick=()=>{stopSay();say("Bonjour. Inspirez profondément, puis relâchez doucement les épaules.",null,"_start")};
$$('input[name=mode]').forEach(r=>r.onchange=()=>{MODE=r.value;updTotal()});
async function keepAwake(on){try{if(on&&navigator.wakeLock)wake=await navigator.wakeLock.request("screen");else if(wake){wake.release();wake=null}}catch(e){}}
function beep(){if(!$("#optSound").checked)return;try{const c=new AudioContext(),o=c.createOscillator(),g=c.createGain();o.frequency.value=528;g.gain.value=.15;o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.4)}catch(e){}}
function intro(p){const short=$("#optShortSay").checked;const parts=[p.fr+"."];if(short){parts.push(p.steps[0]);if(p.resp)parts.push(p.resp)}else{parts.push(...p.steps)}return parts}
function speakPose(){stopSay();const my=spokeSeq;const p=seq[idx];if(studio()){clip(p.id,null);return}const parts=intro(p);const next=()=>{if(my!==spokeSeq||!parts.length)return;say(parts.shift(),()=>setTimeout(next,700))};next()}
function show(){const p=seq[idx];left=D(p);$("#plBlock").textContent=`${bl(p.b).n}. ${bl(p.b).fr} · ${idx+1}/${seq.length}`;$("#plFig").innerHTML=figs(p);$("#plName").textContent=p.fr;$("#plSub").innerHTML=`${p.en}${p.sk?" · "+p.sk:""}${p.ph?" · /"+p.ph+"/":""}`;$("#plSteps").innerHTML=p.steps.map(s=>`<li>${s}</li>`).join("");$("#plNext2").textContent=idx<seq.length-1?"Ensuite: "+seq[idx+1].fr:"Dernière posture";tick()}
function tick(){$("#plTime").textContent=fmt(left)}
function stop(){clearInterval(timer);timer=null;$("#plPlay").textContent="Démarrer";stopSay();keepAwake(false)}
function go(d,play){const was=!!timer;stop();idx=Math.max(0,Math.min(seq.length-1,idx+d));show();if(play||was)run()}
function run(){if(timer)return;$("#plPlay").textContent="Pause";keepAwake(true);speakPose();timer=setInterval(()=>{left--;tick();const total=D(seq[idx]);if(left===30&&total>=90){if(!(cur&&!cur.ended&&!cur.paused))say("Encore trente secondes.",null,"_cue30")};if(left===10&&total>=40){if(!(cur&&!cur.ended&&!cur.paused))say("Dix secondes.",null,"_cue10")};if(left<=0){beep();if(idx<seq.length-1&&$("#optAuto").checked){idx++;stopSay();show();if(studio()){clip("_next",()=>{if(timer)speakPose()})}else speakPose()}else{stop();say("La séance est terminée. Namasté.",null,"_end")}}},1000)}
function startPlayer(id,only){seq=only?POSES.filter(p=>p.b===only):list();idx=Math.max(0,seq.findIndex(p=>p.id===id));$("#player").hidden=false;show()}
$("#plPlay").onclick=()=>{if(timer)stop();else run()};
$("#plPrev").onclick=()=>go(-1);$("#plNext").onclick=()=>go(1);$("#plClose").onclick=()=>{stop();$("#player").hidden=true};
$("#startAll").onclick=()=>{startPlayer(list()[0].id);if(studio()){const w=timer;run();stopSay();clip("_start",()=>{if(timer)speakPose()})}else run()};
