const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const LV={1:"Base",2:"Intermédiaire",3:"Avancé"};
const fmt=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;
const bl=id=>BLOCKS.find(b=>b.id===id);
const figs=p=>`<div class="figs">${p.figs.map(figSVG).join("")}</div>`;
const names=p=>`<div class="names"><i>${p.en}</i>${p.sk?` · ${p.sk}`:""}${p.ph?` · <span title="Prononciation approximative">/ ${p.ph} /</span>`:""}</div>`;
function stepsHTML(p){return `<ol class="steps">${p.steps.map(s=>`<li>${s}</li>`).join("")}</ol><div class="extra"><b>Respiration:</b> ${p.resp}${p.care.length?`<br><b>Vigilance:</b> ${p.care.join(" ")}`:""}${p.note?`<br><i>Note: ${p.note}</i>`:""}${p.video?`<br><a href="${p.video}" target="_blank" rel="noopener">Voir la vidéo</a>`:""}</div>`}
const total=POSES.reduce((a,p)=>a+p.dur,0);$("#total").textContent=Math.round(total/60)+" minutes";
// Séance
const ml=JSON.parse(localStorage.getItem("yogaMusic")||"{}");
function musicHTML(b){
 const sp=`https://open.spotify.com/search/${encodeURIComponent(b.q)}`;
 const fm=`https://pixabay.com/music/search/${encodeURIComponent(b.q)}/`;
 const u=ml[b.id]||"";const em=u&&u.includes("open.spotify.com")?u.replace("open.spotify.com/","open.spotify.com/embed/").split("?")[0]:"";
 return `<div class="music"><div>Musique pour ce bloc: <a href="${sp}" target="_blank" rel="noopener">chercher sur Spotify</a> · <a href="${fm}" target="_blank" rel="noopener">musiques libres (Pixabay)</a></div>
 <input data-music="${b.id}" placeholder="Collez ici un lien de playlist Spotify pour l'intégrer" value="${u}">${em?`<iframe src="${em}" allow="encrypted-media" loading="lazy" title="Spotify"></iframe>`:""}</div>`}
function renderBlocks(){
 $("#blocks").innerHTML=BLOCKS.map(b=>{const ps=POSES.filter(p=>p.b===b.id);const d=ps.reduce((a,p)=>a+p.dur,0);
 return `<article class="block" id="b-${b.id}"><div class="bh"><div class="bn">${b.n}</div><div class="t"><h2>${b.fr}</h2><small>${b.en} · ${fmt(d)} · ${b.obj.join(" · ")}</small></div>
 <div class="btns"><button class="btn" data-play="${ps[0].id}">Lancer ce bloc</button><button class="btn" data-mus="${b.id}">Musique</button></div></div>
 <div class="mbox" id="m-${b.id}" hidden style="padding:0 16px 12px">${musicHTML(b)}</div>
 <div class="plist">${ps.map(p=>`<div class="row" data-open="${p.id}">${figs(p)}<div><h3>${p.fr}</h3>${names(p)}<span class="tag">${LV[p.lvl]}</span><span class="tag">${fmt(p.dur)}</span>${stepsHTML(p)}</div></div>`).join("")}</div></article>`}).join("")}
renderBlocks();
function toggles(){document.body.classList.toggle("hide-detail",!$("#optDetail").checked);document.body.classList.toggle("hide-var",!$("#optVar").checked)}
$("#optDetail").onchange=$("#optVar").onchange=toggles;
document.addEventListener("click",e=>{
 const t=e.target;
 if(t.closest("[data-play]")){startPlayer(t.closest("[data-play]").dataset.play);return}
 if(t.closest("[data-mus]")){const m=$("#m-"+t.closest("[data-mus]").dataset.mus);m.hidden=!m.hidden;return}
 if(t.closest("a,input,.music")||t.closest("#player")&&!t.closest("[data-nav]"))return;
 const o=t.closest("[data-open]");if(o)openCard(o.dataset.open)});
document.addEventListener("change",e=>{const i=e.target.dataset?.music;if(i){ml[i]=e.target.value.trim();localStorage.setItem("yogaMusic",JSON.stringify(ml));const m=$("#m-"+i);m.innerHTML=musicHTML(bl(i))}});
// Bibliothèque
BLOCKS.forEach(b=>$("#fb").insertAdjacentHTML("beforeend",`<option value="${b.id}">${b.n}. ${b.fr}</option>`));
function grid(){const q=$("#q").value.toLowerCase(),fb=$("#fb").value,fl=$("#fl").value;
 $("#grid").innerHTML=POSES.filter(p=>(!fb||p.b===fb)&&(!fl||p.lvl==fl)&&(!q||(p.fr+p.en+p.sk+p.why+p.steps.join(" ")).toLowerCase().includes(q))).map(p=>`<div class="card" data-open="${p.id}">${figs(p)}<h3>${p.fr}</h3>${names(p)}<div class="names">${p.why}</div></div>`).join("")||'<p class="muted">Aucune posture trouvée.</p>'}
["input","change"].forEach(ev=>["#q","#fb","#fl"].forEach(s=>$(s).addEventListener(ev,grid)));grid();
function openCard(id){const p=POSES.find(x=>x.id===id);$("#dlg").innerHTML=`<div class="dlgb"><h2>${p.fr}</h2>${names(p)}${figs(p)}<p><span class="tag">${bl(p.b).fr}</span><span class="tag">${LV[p.lvl]}</span><span class="tag">${fmt(p.dur)}</span></p><p>${p.why}</p>${stepsHTML(p)}<p style="margin-top:16px"><button class="btn" onclick="document.getElementById('dlg').close()">Fermer</button> <button class="btn" data-play="${p.id}" onclick="document.getElementById('dlg').close()">Chrono</button></p></div>`;$("#dlg").showModal()}
$$(".tabs button").forEach(b=>b.onclick=()=>{$$(".tabs button").forEach(x=>x.classList.toggle("on",x===b));$$(".view").forEach(v=>v.hidden=v.id!==b.dataset.view)});
$("#rev").innerHTML=REVISIONS.map(r=>`<li>${r}</li>`).join("");
// Chrono
let idx=0,left=0,timer=null;
function beep(){if(!$("#optSound").checked)return;try{const c=new AudioContext(),o=c.createOscillator(),g=c.createGain();o.frequency.value=528;g.gain.value=.15;o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.4)}catch(e){}}
function show(){const p=POSES[idx];left=p.dur;$("#plBlock").textContent=`${bl(p.b).n}. ${bl(p.b).fr} · ${idx+1}/${POSES.length}`;$("#plFig").innerHTML=figs(p);$("#plName").textContent=p.fr;$("#plSub").innerHTML=`${p.en}${p.sk?" · "+p.sk:""}${p.ph?" · /"+p.ph+"/":""}`;$("#plSteps").innerHTML=p.steps.map(s=>`<li>${s}</li>`).join("");tick()}
function tick(){$("#plTime").textContent=fmt(left)}
function stop(){clearInterval(timer);timer=null;$("#plPlay").textContent="Démarrer"}
function go(d){stop();idx=Math.max(0,Math.min(POSES.length-1,idx+d));show()}
function startPlayer(id){idx=POSES.findIndex(p=>p.id===id);$("#player").hidden=false;show()}
$("#plPlay").onclick=()=>{if(timer){stop();return}$("#plPlay").textContent="Pause";timer=setInterval(()=>{left--;tick();if(left<=0){beep();if(idx<POSES.length-1){idx++;show()}else stop()}},1000)};
$("#plPrev").onclick=()=>go(-1);$("#plNext").onclick=()=>go(1);$("#plClose").onclick=()=>{stop();$("#player").hidden=true};
