const SYMBOLS=[
["Anillo mágico (MR)","am","ring"],["Punto bajo (pb)","pb","x"],["Medio punto bajo (mpb)","mpb","t"],["Medio punto alto (mpa)","mpa","t"],["Punto alto (pa)","pa","t1"],["Punto deslizado (sl st)","sl st","dot"],["Aumento","aum","plus"],["Disminución","dism","join"],["Cadeneta","ch","oval"],
["Punto alto doble","pad","t2"],["Punto alto triple","pat","t3"],["Punto alto cuádruple","pa cuád","t4"],["Anillo deslizado","ad","ring2"],["Anillo de inicio","ai","ring3"],
["Punto bajo en relieve adelante","pb rel. ad.","rel1"],["Punto bajo en relieve atrás","pb rel. at.","rel2"],["Medio punto alto en relieve adelante","mpa rel. ad.","rel3"],["Medio punto alto en relieve atrás","mpa rel. at.","rel4"],["Punto alto en relieve adelante","pa rel. ad.","rel5"],["Punto alto en relieve atrás","pa rel. at.","rel6"],["Punto cangrejo","pc","crab"],
["2 puntos altos juntos","2 pa juntos","join2"],["3 puntos altos juntos","3 pa juntos","join3"],["Punto alto doble cruzado","pa doble cruzado","cross"],["2 puntos altos dobles juntos","2 pa dobles juntos","join4"],["3 puntos altos dobles juntos","3 pa dobles juntos","join5"],["Punto alto triple cruzado","pa triple cruzado","cross2"],["2 puntos altos triples juntos","2 pa triples juntos","join6"],
["V de puntos altos","V pa","v"],["V de puntos altos con cadeneta","V pa con cad","vc"],["W de puntos altos","W pa","w"],["W de puntos altos con cadeneta","W pa con cad","wc"],["Punto popcorn","pop","pop"],["Punto piña","piña","pine"],["Punto abanico","abanico","fan"],
["Punto picot","picot","picot"],["Punto picot con cadeneta","picot con cad","picot2"],["Punto bajo con cadeneta","pb con cad","chainx"],["Cruz de cadenetas","cruz de cad","chaincross"],["Arco de cadenetas","arco de cad","arc"],["Dirección del tejido","dirección","arrow"],["Repetir de * a *","repetir","repeat"],["Inicio del trabajo","inicio","startoutline"],["Fin / Rematar","fin","endtriangle"],["Unir con punto deslizado","unir","joinmark"],["Tomar solo hebra delantera","hd","front"],["Tomar solo hebra trasera","ht","back"],["Tomar ambas hebras","ambas","both"],["2 cadenetas","2 cad","2oval"],
["Hebra trasera solamente","ht solamente","backloop"],["Hebra delantera solamente","hd solamente","frontloop"],
["Disminución de punto bajo","dism pb","decrease"],["Disminución de 2 puntos bajos","dism 2 pb","decrease2"],
["Cadeneta de 3","3 cad","chain3"],["Picot de 3 cadenetas","picot 3 cad","picot3"],["Cadeneta de 5","5 cad","chain5"],
["Punto alto cruzado de 2","pa cruzado","crossdouble"],["Punto alto cruzado de 2 con cadeneta","pa cruzado con cad","crosschain"],
["Punto alto por delante","pa por delante","frontpost"],["Punto alto por detrás","pa por detrás","backpost"],
["Concha de 5 puntos altos","concha 5 pa","shell5"],["Abanico","abanico","fan5"],
["Dirección opuesta del trabajo","dirección opuesta","arrowleft"],
["Grupo de 3 puntos altos","3 pa en el mismo punto","group3pa"],
["Grupo de 3 medios puntos bajos","3 mpb en el mismo punto","group3mpb"],
["Palomita de 5 puntos altos","5 pa en el mismo punto","popcorn5"],
["Punto en V","punto en V","vpoint"],

];
const COLORS=["Negro","Blanco","Otros"];
const KEY="mi-cuaderno-croche-projects-v3", OLDKEY="mi-cuaderno-croche-v1";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function fresh(name="Paje"){return {project:name,round:1,initial:0,stitch:"Anillo mágico (MR)",operation:"Aumentos",quantity:6,counter:0,color:"Negro",customColor:"",history:[],tabCounter:0,totalRounds:0,finished:false}}
let projects={},activeId="p1",state;
try{const saved=JSON.parse(localStorage.getItem(KEY));if(saved&&saved.projects&&Object.keys(saved.projects).length){projects=saved.projects;activeId=saved.activeId&&saved.projects[saved.activeId]?saved.activeId:Object.keys(projects)[0];}}catch(e){}
if(!Object.keys(projects).length){let old=null;try{old=JSON.parse(localStorage.getItem(OLDKEY))}catch(e){};projects={p1:old&&typeof old==="object"?old:fresh("Paje")};activeId="p1";}
state=projects[activeId]||fresh("Paje");
if(!Array.isArray(state.history))state.history=[];
if(!Number.isFinite(Number(state.totalRounds)))state.totalRounds=0;
state.totalRounds=Math.max(0,Math.floor(Number(state.totalRounds)||0));
if(state.history.length){
 const lastSavedRound=state.history[state.history.length-1];
 state.initial=Math.max(0,Number(lastSavedRound.total)||0);
 state.round=(Math.max(0,Number(lastSavedRound.n)||state.history.length))+1;
}else{
 state.initial=0;
 state.round=1;
 state.counter=Math.max(0,Number(state.counter)||0);
}

let activeTab="Vueltas",patternUrl=null,patternBlob=null;
const FILE_DB="mi-cuaderno-croche-files-v1";
function openFileDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(FILE_DB,2);req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains("patterns"))db.createObjectStore("patterns");if(!db.objectStoreNames.contains("projectPhotos"))db.createObjectStore("projectPhotos")};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function storePattern(id,file){try{const db=await openFileDB();await new Promise((resolve,reject)=>{const tx=db.transaction("patterns","readwrite");tx.objectStore("patterns").put(file,id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});db.close()}catch(e){console.error("No se pudo guardar el archivo del patrón",e);alert("No se ha podido guardar el archivo en este dispositivo.")}}
async function getPattern(id){try{const db=await openFileDB();const file=await new Promise((resolve,reject)=>{const req=db.transaction("patterns","readonly").objectStore("patterns").get(id);req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error)});db.close();return file}catch(e){console.error(e);return null}}
async function deletePattern(id){try{const db=await openFileDB();await new Promise((resolve,reject)=>{const tx=db.transaction("patterns","readwrite");tx.objectStore("patterns").delete(id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});db.close()}catch(e){console.error("No se pudo quitar el patrón",e);alert("No se ha podido quitar el archivo del dispositivo.")}}

function isProjectPdf(file){
 const name=String(file?.name||""),type=String(file?.type||"").toLowerCase();
 return type==="application/pdf"||/\.pdf$/i.test(name);
}
async function renderProjectPdfThumbnail(file,maxSide=320){
 if(!isProjectPdf(file))return null;
 try{
  if(!window.pdfjsLib)return null;
  pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  const pdf=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;
  const page=await pdf.getPage(1),base=page.getViewport({scale:1});
  const viewport=page.getViewport({scale:Math.min(maxSide/base.width,maxSide/base.height)});
  const canvas=document.createElement("canvas");
  canvas.width=Math.max(1,Math.round(viewport.width));canvas.height=Math.max(1,Math.round(viewport.height));
  const ctx=canvas.getContext("2d",{alpha:false});ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);
  await page.render({canvasContext:ctx,viewport}).promise;
  const result=canvas.toDataURL("image/jpeg",.82);await pdf.destroy();return result;
 }catch(err){console.warn("No se pudo generar la miniatura de la primera página del PDF",err);return null;}
}
function projectFileInfo(file){
 const name=String(file?.name||"Archivo");
 const ext=(name.match(/\.([a-z0-9]{1,8})$/i)?.[1]||String(file?.type||"archivo").split("/").pop()||"archivo").toUpperCase();
 let icon="📄",tone="doc";
 if(["PDF"].includes(ext)){icon="📕";tone="pdf";}
 else if(["DOC","DOCX","DOCM","ODT","RTF"].includes(ext)){icon="W";tone="word";}
 else if(["XLS","XLSX","CSV"].includes(ext)){icon="▦";tone="sheet";}
 else if(["PPT","PPTX"].includes(ext)){icon="▤";tone="slides";}
 else if(["ZIP","RAR","7Z"].includes(ext)){icon="▣";tone="archive";}
 return {name,ext,icon,tone};
}
function projectFilePreviewMarkup(file,cls="project-file-preview"){
 const info=projectFileInfo(file);
 return `<span class="${cls} ${cls}-${info.tone}"><span class="file-icon">${info.icon}</span><strong class="file-ext">${esc(info.ext)}</strong><span class="file-name">${esc(info.name)}</span></span>`;
}
async function compressProjectPhoto(file){
 if(!file||!file.type||!file.type.startsWith("image/"))return file;
 try{
  let bitmap;
  if(window.createImageBitmap)bitmap=await createImageBitmap(file);
  else{
   bitmap=await new Promise((resolve,reject)=>{
    const url=URL.createObjectURL(file),img=new Image();
    img.onload=()=>{URL.revokeObjectURL(url);resolve(img)};
    img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("No se pudo leer la imagen"))};
    img.src=url;
   });
  }
  const max=720,scale=Math.min(1,max/Math.max(bitmap.width,bitmap.height));
  const canvas=document.createElement("canvas");
  canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
  canvas.getContext("2d").drawImage(bitmap,0,0,canvas.width,canvas.height);
  if(bitmap.close)bitmap.close();
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",.82));
  if(!blob)return file;
  try{return new File([blob],file.name||"fotografia.jpg",{type:"image/jpeg",lastModified:file.lastModified||Date.now()});}
  catch(_){return blob;}
 }catch(e){console.warn("Se conserva la fotografía original",e);return file}
}
async function storeProjectPhoto(id,file){
 try{
  const photo=await compressProjectPhoto(file),db=await openFileDB();
  await new Promise((resolve,reject)=>{const tx=db.transaction("projectPhotos","readwrite");tx.objectStore("projectPhotos").put(photo,id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});
  db.close();
 }catch(e){console.error("No se pudo guardar la foto del proyecto",e);alert("No se ha podido guardar la fotografía en este dispositivo.")}
}
async function getProjectPhoto(id){
 try{const db=await openFileDB();const blob=await new Promise((resolve,reject)=>{const req=db.transaction("projectPhotos","readonly").objectStore("projectPhotos").get(id);req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error)});db.close();return blob}catch(e){console.warn(e);return null}
}
async function deleteProjectPhoto(id){
 try{const db=await openFileDB();await new Promise((resolve,reject)=>{const tx=db.transaction("projectPhotos","readwrite");tx.objectStore("projectPhotos").delete(id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});db.close()}catch(e){console.warn("No se pudo eliminar la foto",e)}
}

function previewActions(){return `<div class="preview-actions"><button type="button" class="remove-file" aria-label="Quitar archivo">Quitar</button></div>`}
function clearPatternPreview(){if(patternUrl)URL.revokeObjectURL(patternUrl);patternUrl=null;patternBlob=null;$("previewBox").innerHTML=`<span id="previewText"><span style="font-size:24px">▧</span><br><b style="font-size:10px">Imagen / PDF</b><br><small style="font-size:8px">Toca para cargar</small></span>`}
async function renderPdfFirstPage(file,url){
 const box=$("previewBox");
 if(!window.pdfjsLib){box.innerHTML=`<div style="padding:8px;font-size:11px">📄<br><b>Documento PDF</b><br><small>Abre el archivo para verlo</small></div>${previewActions()}`;return;}
 try{
  pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  const data=await file.arrayBuffer();
  const pdf=await pdfjsLib.getDocument({data}).promise;
  const page=await pdf.getPage(1);
  const base=page.getViewport({scale:1});
  await new Promise(resolve=>requestAnimationFrame(resolve));
  if(patternUrl!==url)return;
  const maxW=Math.max(40,box.clientWidth-14),maxH=Math.max(60,box.clientHeight-14);
  const scale=Math.min(maxW/base.width,maxH/base.height);
  const viewport=page.getViewport({scale});
  const ratio=Math.min(window.devicePixelRatio||1,2);
  const canvas=document.createElement("canvas");
  canvas.width=Math.round(viewport.width*ratio);canvas.height=Math.round(viewport.height*ratio);
  canvas.style.width=Math.round(viewport.width)+"px";canvas.style.height=Math.round(viewport.height)+"px";
  const ctx=canvas.getContext("2d");
  await page.render({canvasContext:ctx,viewport:page.getViewport({scale:scale*ratio})}).promise;
  if(patternUrl!==url)return;
  box.innerHTML="";box.appendChild(canvas);box.insertAdjacentHTML("beforeend",previewActions());
 }catch(err){console.error("No se pudo previsualizar la primera página del PDF",err);if(patternUrl===url)box.innerHTML=`<div style="padding:8px;font-size:11px">📄<br><b>PDF cargado</b><br><small>Toca para abrirlo</small></div>${previewActions()}`;}
}
function displayPattern(file){clearPatternPreview();if(!file)return;patternBlob=file;patternUrl=URL.createObjectURL(file);const box=$("previewBox");const url=patternUrl;if(file.type&&file.type.startsWith("image/")){box.innerHTML=`<img src="${url}" alt="Patrón del proyecto" style="width:100%;height:100%;object-fit:contain">${previewActions()}`}else if(file.type==="application/pdf"||String(file.name||"").toLowerCase().endsWith(".pdf")){box.innerHTML=`<div style="font-size:11px;color:var(--muted)">Preparando vista previa…</div>${previewActions()}`;renderPdfFirstPage(file,url)}else{box.innerHTML=`<div style="padding:8px;font-size:10px">📄<br><b>${esc(file.name||"Patrón")}</b></div>${previewActions()}`}}
async function loadProjectPattern(){const file=await getPattern(activeId);if(activeId===currentPatternProject)displayPattern(file)}
let currentPatternProject=activeId;
function $(id){return document.getElementById(id)}
function scrollAppToTop(){
 const reset=()=>{
  window.scrollTo(0,0);
  document.documentElement.scrollTop=0;
  document.body.scrollTop=0;
 };
 reset();
 requestAnimationFrame(()=>{reset();requestAnimationFrame(reset);});
}
window.scrollAppToTop=scrollAppToTop;
const CROCHET_IDLE_MS=5*60*1000;
function ensureTimerFields(pr){if(!pr)return;if(!Number.isFinite(Number(pr.timerElapsedMs)))pr.timerElapsedMs=0;if(!Number.isFinite(Number(pr.timerLastActivityAt)))pr.timerLastActivityAt=0;if(pr.timerStartedAt!==null&&!Number.isFinite(Number(pr.timerStartedAt)))pr.timerStartedAt=null;}
function timerElapsedMs(pr,now=Date.now()){if(!pr)return 0;ensureTimerFields(pr);let total=Math.max(0,Number(pr.timerElapsedMs)||0);if(pr.timerStartedAt){const cutoff=(Number(pr.timerLastActivityAt)||Number(pr.timerStartedAt))+CROCHET_IDLE_MS;total+=Math.max(0,Math.min(now,cutoff)-Number(pr.timerStartedAt));}return total;}
function formatProjectTime(ms){const minutes=Math.max(0,Math.floor((Number(ms)||0)/60000));return `${Math.floor(minutes/60)} h ${String(minutes%60).padStart(2,"0")} min`;}
function pauseProjectTimer(pr=state,at=Date.now()){if(!pr)return;ensureTimerFields(pr);if(pr.timerStartedAt){pr.timerElapsedMs=Math.max(0,Number(pr.timerElapsedMs)||0)+Math.max(0,at-Number(pr.timerStartedAt));pr.timerStartedAt=null;pr.timerLastActivityAt=0;}}
function startProjectTimer(pr=state,now=Date.now()){if(!pr||pr.finished||pr.saved)return;ensureTimerFields(pr);if(!pr.timerStartedAt){pr.timerStartedAt=now;pr.timerLastActivityAt=now;}}
function noteProjectActivity(){if(!state||state.finished||state.saved)return;ensureTimerFields(state);const now=Date.now();if(state.timerStartedAt){const last=Number(state.timerLastActivityAt)||Number(state.timerStartedAt);if(now-last>=CROCHET_IDLE_MS){state.timerElapsedMs=Math.max(0,Number(state.timerElapsedMs)||0)+Math.max(0,last+CROCHET_IDLE_MS-Number(state.timerStartedAt));state.timerStartedAt=now;}}else state.timerStartedAt=now;state.timerLastActivityAt=now;}
function updateProjectTimeDisplays(){const value=formatProjectTime(timerElapsedMs(state));const h=document.getElementById("historyHeaderTime");if(h)h.textContent=value;const f=document.querySelector("#d02HistoryTotals .history-footer-time");if(f)f.textContent=value;}
function saveAll(){if(state&&activeId)projects[activeId]=state;try{localStorage.setItem(KEY,JSON.stringify({projects,activeId}));}catch(e){console.error("No se pudo guardar",e)}}
ensureTimerFields(state);
// Recover a running timer after reload without counting time spent away from the app.
if(state.timerStartedAt){const last=Number(state.timerLastActivityAt)||Number(state.timerStartedAt);const cutoff=Math.min(Date.now(),last+CROCHET_IDLE_MS);state.timerElapsedMs=Math.max(0,Number(state.timerElapsedMs)||0)+Math.max(0,cutoff-Number(state.timerStartedAt));state.timerStartedAt=null;state.timerLastActivityAt=0;saveAll();}
["pointerdown","touchstart","keydown","click","input"].forEach(type=>document.addEventListener(type,noteProjectActivity,{capture:true,passive:true}));
document.addEventListener("visibilitychange",()=>{if(document.hidden&&state){const last=Number(state.timerLastActivityAt)||Number(state.timerStartedAt)||Date.now();pauseProjectTimer(state,Math.min(Date.now(),last+CROCHET_IDLE_MS));saveAll();updateProjectTimeDisplays();}});
setInterval(()=>{if(state&&state.timerStartedAt){const now=Date.now(),last=Number(state.timerLastActivityAt)||Number(state.timerStartedAt);if(now-last>=CROCHET_IDLE_MS){pauseProjectTimer(state,last+CROCHET_IDLE_MS);saveAll();}}updateProjectTimeDisplays();const screen=document.getElementById("projectsDesign02");if(screen&&!screen.classList.contains("hidden"))renderProjectsPage();},15000);
saveAll();
function calc(){
 const history=Array.isArray(state.history)?state.history:[];
 const first=history.length===0;
 const previous=first?0:Math.max(0,Number(history[history.length-1].total)||0);
 const quantity=Math.max(0,Math.floor(Number(state.quantity)||0));
 const operation=state.operation;
 const stitchLabel=String(state.stitch||"Punto bajo (pb)");
 const stitchMatch=stitchLabel.match(/\(([^)]+)\)/);
 const stitchAbbr=stitchLabel.startsWith("Anillo mágico")?"pb":(stitchMatch?stitchMatch[1].toLowerCase():"pb");
 let valid=true,total=previous,dist="";
 if(first){
  // La fórmula y el total inicial se conservan; solo cambia el texto descriptivo.
  valid=quantity>0;
  total=quantity;
  dist=`(${quantity} ${stitchAbbr} en un anillo mágico)`;
 }else if(operation==="Aumentos"){
  // La cantidad sigue siendo el número de aumentos que se suman al total anterior.
  valid=quantity>0;
  total=previous+quantity;
  const basePerRepeat=quantity>0&&previous%quantity===0?(previous/quantity)-1:-1;
  dist=basePerRepeat===0?`${quantity} ${quantity===1?"aumento":"aumentos"}`:
       basePerRepeat>0?`(${basePerRepeat} ${stitchAbbr} + 1 aumento) × ${quantity}`:
       `${quantity} aumentos repartidos`;
 }else if(operation==="Disminuciones"){
  // La cantidad sigue siendo el número de disminuciones que se restan del total anterior.
  valid=quantity>0&&quantity<=previous;
  total=previous-quantity;
  const basePerRepeat=quantity>0&&previous%quantity===0?(previous/quantity)-2:-1;
  dist=basePerRepeat===0?`${quantity} ${quantity===1?"disminución":"disminuciones"}`:
       basePerRepeat>0?`(${basePerRepeat} ${stitchAbbr} + 1 disminución) × ${quantity}`:
       `${quantity} disminuciones repartidas`;
 }else if(operation==="Cadenetas"){
  valid=quantity>0;
  total=previous+quantity;
  dist=`${quantity} ${quantity===1?"cadeneta":"cadenetas"}`;
 }else{
  // Fallback seguro para proyectos antiguos con una operación ya retirada.
  valid=quantity>0;
  total=previous+quantity;
  dist=`${quantity} ${stitchAbbr}`;
 }
 return {valid,total,dist,first,initial:previous};
}
function svg(kind){
 let s='<svg viewBox="0 0 48 48" fill="none" stroke="#f4dfc4" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">';
 const line=(x1,y1,x2,y2)=>`<path d="M${x1} ${y1}L${x2} ${y2}"/>`;
 if(kind==="oval"||kind==="2oval")s+=kind==="2oval"?'<ellipse cx="15" cy="24" rx="10" ry="5"/><ellipse cx="34" cy="24" rx="10" ry="5"/>':'<ellipse cx="24" cy="24" rx="15" ry="7"/>';
 else if(kind==="dot")s+='<circle cx="24" cy="24" r="5" fill="#f4dfc4"/>';
 else if(kind==="plus")s+=line(24,10,24,38)+line(10,24,38,24);
 else if(kind==="x")s+=line(14,14,34,34)+line(34,14,14,34);
 else if(kind.startsWith("t")){s+=line(24,12,24,39)+line(12,12,36,12);let n=kind==="t"?0:kind==="t1"?1:kind==="t2"?2:kind==="t3"?3:4;for(let i=0;i<n;i++)s+=line(18,19+i*5,30,19+i*5)}
 else if(kind==="ring")s+='<path d="M24 39 C9 38 6 20 15 10 C27 -2 43 9 39 25 C36 39 17 39 14 27 C11 17 22 11 30 16 C36 20 32 29 26 29 C21 29 20 23 24 21"/>';
 else if(kind==="ring2"||kind==="ring3")s+='<ellipse cx="24" cy="24" rx="10" ry="14"/>'+line(14,24,34,24)+(kind==="ring2"?line(24,10,24,38):'');
 else if(kind==="v"||kind==="vc"||kind==="w"||kind==="wc"||kind==="fan"){let n=kind.startsWith("w")?3:kind==="fan"?5:2;for(let i=0;i<n;i++){let x=24+(i-(n-1)/2)*9;s+=line(24,36,x,13)}if(kind.endsWith("c"))s+='<ellipse cx="24" cy="8" rx="5" ry="2"/>'}
 else if(kind.startsWith("join")){let n=kind==="join2"?2:kind==="join3"?3:4;for(let i=0;i<n;i++){let x=24+(i-(n-1)/2)*9;s+=line(x,10,24,36)}s+=line(17,36,31,36)}
 else if(kind.startsWith("rel"))s+='<path d="M13 14 Q24 2 35 14 Q24 26 13 14Z"/>'+line(24,14,24,40);
 else if(kind==="cross"||kind==="cross2")s+=line(12,12,36,38)+line(36,12,12,38)+line(24,8,24,40);
 else if(kind==="crab")s+=line(24,8,24,39)+line(14,12,34,12)+line(16,22,32,22)+line(18,32,30,32);
 else if(kind==="pop"||kind==="pine")s+='<ellipse cx="24" cy="24" rx="10" ry="16"/><path d="M16 18 Q24 8 32 18 M16 25 Q24 15 32 25 M16 32 Q24 22 32 32"/>';
 else if(kind==="picot"||kind==="picot2")s+='<path d="M12 34 L24 12 L36 34 Z"/>'+(kind==="picot2"?'<ellipse cx="37" cy="12" rx="7" ry="3"/>':'');
 else if(kind==="chainx")s+=line(10,24,38,24)+'<ellipse cx="24" cy="12" rx="6" ry="3"/>';
 else if(kind==="chaincross")s+='<path d="M24 8 C9 8 9 20 24 24 C39 28 39 40 24 40 C9 40 9 28 24 24 C39 20 39 8 24 8Z"/>';
 else if(kind==="arc")s+='<path d="M7 30 Q24 4 41 30"/>';
 else if(kind==="arrow")s+=line(7,24,40,24)+line(31,15,40,24)+line(31,33,40,24);
 else if(kind==="repeat")s+='<text x="24" y="31" text-anchor="middle" fill="#f4dfc4" stroke="none" font-size="25">*</text>';
 else if(kind==="start")s+='<path d="M12 10 L38 24 L12 38 Z" fill="#f4dfc4"/>';
 else if(kind==="end")s+='<rect x="15" y="15" width="18" height="18" fill="#f4dfc4"/>';
 else if(kind==="front"||kind==="back"||kind==="both")s+='<path d="M7 27 Q24 5 41 27"/>'+(kind!=="back"?line(7,34,41,34):'')+(kind!=="front"?line(7,39,41,39):'');
 else if(kind==="joinmark")s+='<path d="M10 24 Q24 5 38 24" />'+line(24,24,32,32);
 else if(kind==="backloop")s+='<path d="M10 25 Q24 7 38 25"/>';
 else if(kind==="frontloop")s+='<path d="M10 23 Q24 41 38 23"/>';
 else if(kind==="decrease"||kind==="decrease2") {let n=kind==="decrease"?2:3;for(let i=0;i<n;i++){let x=12+i*12;s+=line(x,8,24,38)}s+=line(24,38,35,8)}
 else if(kind==="chain3"||kind==="chain5") {let n=kind==="chain3"?3:5;for(let i=0;i<n;i++){let a=Math.PI*(1+i/(n-1));let x=24+17*Math.cos(a),y=25-17*Math.sin(a);s+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="5" ry="8" transform="rotate(${(-35+i*(70/(n-1))).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`}}
 else if(kind==="picot3")s+='<ellipse cx="11" cy="25" rx="5" ry="8"/><ellipse cx="24" cy="11" rx="7" ry="5"/><ellipse cx="37" cy="25" rx="5" ry="8"/><circle cx="24" cy="32" r="4" fill="#f4dfc4"/>';
 else if(kind==="crossdouble"||kind==="crosschain")s+=line(12,8,24,39)+line(36,8,24,39)+line(16,22,32,22)+(kind==="crosschain"?'<ellipse cx="24" cy="7" rx="6" ry="3"/>':'');
 else if(kind==="frontpost"||kind==="backpost")s+=line(24,8,24,38)+line(12,8,36,8)+line(15,18,33,18)+`<path d="${kind==="frontpost"?'M17 28 Q24 18 31 28':'M17 28 Q24 38 31 28'}"/>`;
 else if(kind==="shell5"||kind==="fan5"){for(let i=0;i<5;i++){let x=8+i*8;s+=line(24,38,x,9)}if(kind==="shell5")s+='<path d="M8 9 Q24 -1 40 9"/>'}
 else if(kind==="arrowleft")s+=line(41,24,7,24)+line(16,15,7,24)+line(16,33,7,24);
 else if(kind==="group3pa"||kind==="group3mpb"||kind==="popcorn5"){let n=kind==="popcorn5"?5:3;for(let i=0;i<n;i++){let x=24+(i-(n-1)/2)*8;s+=line(x,39,24,9)}s+=`<ellipse cx="24" cy="10" rx="${kind==="popcorn5"?10:7}" ry="4"/>`}
 else if(kind==="vpoint")s+=line(9,9,24,39)+line(39,9,24,39)+'<ellipse cx="24" cy="9" rx="8" ry="4"/>';
 else if(kind==="startoutline")s+='<path d="M24 7 L42 39 L6 39 Z"/>';
 else if(kind==="endtriangle")s+='<path d="M24 7 L42 39 L6 39 Z" fill="#f4dfc4"/>';
 else s+='<path d="M10 34 Q24 8 38 34"/>'+line(12,34,36,34);
 return s+'</svg>'
}
const STITCH_SYMBOLS=Object.fromEntries(SYMBOLS.map(([name,abbr,kind])=>[name,kind]));
function greenSymbol(kind){return svg(kind).replaceAll('#f4dfc4','#008b48').replace('<svg ','<svg aria-hidden="true" ')}
function stitchDisplayLabel(name,abbr){
 const already=/\s\([^)]*\)$/.test(name);
 return already?name:`${name} (${abbr})`;
}
function renderStitchPicker(){
 const selected=state.stitch||"Anillo mágico (MR)";
 const selectedEntry=SYMBOLS.find(([name])=>name===selected)||SYMBOLS[0];
 const kind=selectedEntry[2]||"x";
 $("selectedStitchLabel").textContent=stitchDisplayLabel(selectedEntry[0],selectedEntry[1]);
 $("selectedStitchSymbol").innerHTML=greenSymbol(kind);
 const optionMarkup=SYMBOLS.map(([name,abbr,symbolKind])=>{
  const label=stitchDisplayLabel(name,abbr);
  const redSymbol=svg(symbolKind).replaceAll('#f4dfc4','#d62828').replace('<svg ','<svg aria-hidden="true" ');
  return `<button type="button" class="stitch-option" role="option" aria-selected="${name===selected}" data-stitch="${esc(name)}"><span class="stitch-symbol">${redSymbol}</span><span class="stitch-option-label">${esc(label)}</span></button>`;
 }).join("");
 const legacyMenu=document.getElementById("stitchPickerMenu");
 if(legacyMenu)legacyMenu.innerHTML=optionMarkup;
 const activeMenu=document.getElementById("d02StitchMenu");
 if(activeMenu){
  activeMenu.innerHTML=SYMBOLS.map(([name,abbr,symbolKind])=>{
   const label=stitchDisplayLabel(name,abbr);
   const redSymbol=svg(symbolKind).replaceAll('#f4dfc4','#d62828').replace('<svg ','<svg aria-hidden="true" ');
   return `<button type="button" class="d02-stitch-option" role="option" aria-selected="${name===selected}" data-stitch="${esc(name)}"><span class="d02-stitch-symbol">${redSymbol}</span><span class="d02-stitch-label">${esc(label)}</span></button>`;
  }).join("");
  const activeLabel=document.getElementById("d02StitchPickerLabel");
  const activeSymbol=document.getElementById("d02StitchPickerSymbol");
  if(activeLabel)activeLabel.textContent=stitchDisplayLabel(selectedEntry[0],selectedEntry[1]);
  if(activeSymbol)activeSymbol.innerHTML=svg(kind).replaceAll('#f4dfc4','#d62828').replace('<svg ','<svg aria-hidden="true" ');
 }
}
function renderSymbols(){$("symbolsList").innerHTML=SYMBOLS.map(([name,abbr,kind])=>`<div class="symbol-card">${svg(kind).replaceAll('#f4dfc4','#008b48')}<b>${esc(name)}</b><small>(${esc(abbr)})</small></div>`).join("")}

const D02_OPERATIONS=["Aumentos","Disminuciones","Cadenetas"];
function renderOperationPicker(){
 const label=document.getElementById("d02OperationPickerLabel");
 const menu=document.getElementById("d02OperationMenu");
 if(label)label.textContent=state.operation||"Aumentos";
 if(menu){
  menu.innerHTML=D02_OPERATIONS.map(op=>`<button type="button" class="d02-operation-option" role="option" aria-selected="${op===state.operation}" data-operation="${esc(op)}">${esc(op)}</button>`).join("");
 }
}


const D02_YARN_COLORS={
 "Amarillo":"#f5d547","Azul":"#3478b8","Azul marino":"#243b64",
 "Beige":"#d8c3a5","Blanco":"#fffdf5","Burdeos":"#70283b",
 "Celeste":"#8ccfe8","Coral":"#f08075","Crudo":"#f2e8d5",
 "Dorado":"#c99a35","Fucsia":"#d62d8b","Granate":"#7b1e3a",
 "Gris":"#92979b","Lila":"#b99ad6","Magenta":"#c21875",
 "Marrón":"#79533b","Morado":"#7a4e9b","Mostaza":"#d6a62e",
 "Naranja":"#ed8a28","Negro":"#242424","Ocre":"#c59a42",
 "Plata":"#c5c9cc","Rojo":"#d62828","Rosa":"#e9a9bd",
 "Salmón":"#e9957e","Turquesa":"#43b8b0","Verde":"#54865b",
 "Verde menta":"#9ccfb3","Verde oliva":"#7b8b3a","Violeta":"#76509a"
};
function renderD02YarnPicker(){
 const button=document.getElementById("d02YarnPickerButton");
 const label=document.getElementById("d02YarnPickerLabel");
 const menu=document.getElementById("d02YarnMenu");
 const panel=document.getElementById("d02OtherColorPanel");
 if(!button||!label||!menu||!panel)return;
 const isOther=state.color==="Otros";
 const hex=isOther?(state.customColor||"#fffaf3"):(D02_YARN_COLORS[state.color]||"#fffaf3");
 const rgb=hex.match(/^#([0-9a-f]{6})$/i);
 let ink="#542713";
 if(rgb){const v=parseInt(rgb[1],16),r=(v>>16)&255,g=(v>>8)&255,b=v&255;ink=(.299*r+.587*g+.114*b)<145?"#ffffff":"#542713";}
 button.style.setProperty("background",hex,"important");
 button.style.setProperty("color",ink,"important");
 button.style.setProperty("border","0","important");
 button.style.setProperty("outline","0","important");
 button.style.setProperty("box-shadow","none","important");
 label.textContent=isOther?(state.customColor?"Otros":"Elegir color"):(state.color||"Seleccionar color");
 panel.classList.toggle("hidden",!isOther||!!state.customColor);
 const yarnOptions=[
  ["Otros","linear-gradient(135deg,#e9a9bd,#f5d547,#43b8b0)"],
  ...Object.entries(D02_YARN_COLORS).sort((a,b)=>a[0].localeCompare(b[0],"es",{sensitivity:"base"}))
 ];
 menu.innerHTML=yarnOptions.map(([name,color])=>
  `<button type="button" class="d02-yarn-option" role="option" aria-selected="${state.color===name}" data-yarn-color="${esc(name)}"><span class="d02-yarn-swatch" style="background:${color}"></span>${esc(name)}</button>`
 ).join("");
}

function updateD02PointProgress(counter,quantity,finished=false){
 const fill=document.getElementById("d02PointProgressFill");
 if(!fill)return;
 const limit=Math.max(0,Math.floor(Number(quantity)||0));
 const count=Math.max(0,Math.min(limit,Math.floor(Number(counter)||0)));
 const ratio=limit>0?count/limit:0;
 const segments=Math.max(1,limit);
 const start=[255,218,218],end=[190,24,38],stops=[];
 for(let i=0;i<segments;i++){
  const t=segments===1?1:i/(segments-1);
  const rgb=start.map((v,k)=>Math.round(v+(end[k]-v)*t));
  const color=`rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
  const from=i/segments*100,to=(i+1)/segments*100;
  stops.push(`${color} ${from}%`,`${color} ${to}%`);
 }
 // The fill grows with the counter. Scale its gradient to the full track width,
 // so 4/6 points reveals exactly the first four of six color segments.
 fill.style.setProperty("width",(ratio*100)+"%","important");
 fill.style.setProperty("background-image",ratio>0?`linear-gradient(to right,${stops.join(",")})`:"none","important");
 fill.style.backgroundSize=(ratio>0?(100/ratio):100)+"% 100%";
 fill.style.backgroundRepeat="no-repeat";
 fill.style.backgroundColor="transparent";
 fill.style.clipPath="none";
 fill.style.webkitClipPath="none";
}

const projectPhotoUrls=new Map();
const projectPdfThumbs=new Map();
let projectsRenderToken=0,projectCreatePhotoFile=null,projectCreatePhotoUrl=null;
let historySummaryToken=0;
async function renderHistoryProjectSummary(projectState){
 const host=document.getElementById("historyProjectHeader");
 if(!host)return;
 const token=++historySummaryToken;
 const projectId=activeId;
 const pr=projects&&projects[projectId]?projects[projectId]:null;
 if(!pr){host.querySelectorAll("strong,span,b").forEach(el=>{el.textContent="";});return;}
 if(!pr)return;
 const history=Array.isArray(pr.history)?pr.history:[];
 const points=history.reduce((sum,row)=>sum+Math.max(0,Number(row.total)||0),0)
   +(pr.finished?0:Math.max(0,Number(pr.counter)||0));
 const rounds=history.length;
 const targetRounds=Math.max(0,Number(pr.totalRounds)||0);
 const quantity=Math.max(0,Math.floor(Number(pr.quantity)||0));
 const currentCount=Math.max(0,Math.min(quantity,Math.floor(Number(pr.counter)||0)));
 const partial=quantity>0?Math.min(1,currentCount/quantity):0;
 const progress=pr.finished?100:(targetRounds>0?Math.min(100,Math.round(((rounds+partial)/targetRounds)*100)):null);
 const put=(id,value)=>{const el=document.getElementById(id);if(el)el.textContent=value;};
 put("historyProjectName",String(pr.project||"Proyecto"));
 put("historyProjectStatus",pr.finished?"Finalizado":"En curso");
 const status=document.getElementById("historyProjectStatus");
 if(status)status.classList.toggle("finished",!!pr.finished);
 put("historyHeaderPoints",points.toLocaleString("es-ES"));
 put("historyHeaderRounds",rounds.toLocaleString("es-ES"));
 put("historyHeaderTime",formatProjectTime(timerElapsedMs(pr)));
 put("historyProjectProgressText",progress===null?"—%":progress+"%");
 const fill=document.getElementById("historyProjectProgressFill");
 if(fill)fill.style.width=(progress===null?0:progress)+"%";
 const photoBox=document.getElementById("historyProjectPhoto");
 if(photoBox){
  photoBox.innerHTML="🧶";
  const photo=await getProjectPhoto(projectId);
  if(token!==historySummaryToken||projectId!==activeId)return;
  if(photo){
   if(String(photo.type||"").startsWith("image/")){
    let url=projectPhotoUrls.get(projectId);
    if(!url){url=URL.createObjectURL(photo);projectPhotoUrls.set(projectId,url);}
    photoBox.innerHTML=`<img src="${url}" alt="Fotografía de ${esc(pr.project||"proyecto")}">`;
   }else if(isProjectPdf(photo)){
    const thumb=await renderProjectPdfThumbnail(photo,360);
    if(token!==historySummaryToken||projectId!==activeId)return;
    photoBox.innerHTML=thumb?`<img src="${thumb}" alt="Primera página del PDF"><b class="history-pdf-tag">PDF</b>`:"📄";
   }else photoBox.innerHTML="📄";
  }
 }
}
function showProjectsScreen(){
 const home=$("homeScreen"),workspace=$("workspace"),counter=$("counterDesign02"),history=$("historyDesign02"),screen=$("projectsDesign02");
 if(home)home.classList.add("hidden");
 if(workspace)workspace.classList.add("hidden");
 if(counter)counter.classList.add("hidden");
 if(history)history.classList.add("hidden");
 if(screen)screen.classList.remove("hidden");
 scrollAppToTop();
 renderProjectsPage();
}
async function renderProjectsPage(){
 const list=$("projectsLiveList");if(!list)return;
 const token=++projectsRenderToken;
 const entries=Object.entries(projects||{}).sort((a,b)=>{
  const statusOf=pr=>{
   if(!pr)return "active";
   if(pr.finished===true || String(pr.status||"").toLowerCase()==="finalizado")return "finished";
   return "active";
  };
  const aFinished=statusOf(a[1])==="finished";
  const bFinished=statusOf(b[1])==="finished";
  if(aFinished!==bFinished)return aFinished?1:-1;
  return 0;
 });
 if(!entries.length){list.innerHTML='<div class="projects-empty">Todavía no tienes proyectos.<br>¡Crea el primero!</div>';return;}
 const rows=await Promise.all(entries.map(async([id,pr])=>{
  const photo=await getProjectPhoto(id);
  let photoSrc="";
  if(photo){
   if(projectPhotoUrls.has(id))photoSrc=projectPhotoUrls.get(id);
   else{photoSrc=URL.createObjectURL(photo);projectPhotoUrls.set(id,photoSrc);}
  }
  const history=Array.isArray(pr.history)?pr.history:[];
  const rounds=history.length;
  const points=history.reduce((sum,h)=>sum+Math.max(0,Number(h.total)||0),0)+(pr.finished?0:Math.max(0,Number(pr.counter)||0));
  const totalRounds=Math.max(0,Number(pr.totalRounds)||0);
  const progress=pr.finished?100:(totalRounds>0?Math.min(100,Math.round(rounds/totalRounds*100)):null);
  const status=pr.finished?"Finalizado":(pr.saved?"Guardado":"En curso");
  const progressMarkup=progress===null?'<div class="project-live-progress"><span style="width:0%"></span></div><b class="project-live-percent">—</b>':`<div class="project-live-progress"><span style="width:${progress}%"></span></div><b class="project-live-percent">${progress}%</b>`;
  const isImage=!!photo&&String(photo.type||"").startsWith("image/");
  let photoMarkup='<span class="project-photo-placeholder" aria-hidden="true">🧶</span>';
  if(photo&&isImage)photoMarkup=`<img src="${photoSrc}" alt="Fotografía de ${esc(pr.project||"proyecto")}">`;
  else if(photo&&isProjectPdf(photo)){
   let thumb=projectPdfThumbs.get(id);
   if(thumb===undefined){thumb=await renderProjectPdfThumbnail(photo,360);projectPdfThumbs.set(id,thumb||null);}
   photoMarkup=thumb?`<span class="project-pdf-thumb"><img src="${thumb}" alt="Primera página del PDF"><b>PDF</b></span>`:projectFilePreviewMarkup(photo);
  }else if(photo)photoMarkup=projectFilePreviewMarkup(photo);
  return `<article class="project-live-card" data-project-card="${esc(id)}">
   <button type="button" class="project-open" data-open-project="${esc(id)}" aria-label="Abrir proyecto ${esc(pr.project||"sin nombre")}">
    <span class="project-photo">${photoMarkup}</span>
    <span class="project-live-info">
     <span class="project-live-title">${esc(pr.project||"Proyecto sin nombre")}</span>
     <span class="project-live-status ${pr.finished?"finished":(pr.saved?"saved":"in-progress")}">${status}</span>
     <span class="project-live-stats"><span>🧶 ${points.toLocaleString("es-ES")} puntos</span><span>🌀 ${rounds} vueltas</span><span>⏱ ${formatProjectTime(timerElapsedMs(pr))}</span></span>
     <span style="display:flex;align-items:center;justify-content:center;gap:6px;width:100%">${progressMarkup}</span>
    </span>
   </button>
   <span class="project-live-actions">
    <button type="button" class="project-photo-edit" data-photo-project="${esc(id)}" aria-label="Cambiar fotografía" title="Cambiar fotografía">📷</button>
    <button type="button" class="project-delete" data-delete-project="${esc(id)}" aria-label="Eliminar proyecto" title="Eliminar proyecto">✕</button>
   </span>
  </article>`;
 }));
 if(token!==projectsRenderToken)return;
 list.innerHTML=rows.join("");
}
function closeProjectsCreateDialog(){
 const dialog=$("projectsCreateDialog");if(dialog)dialog.classList.add("hidden");
 if(projectCreatePhotoUrl){URL.revokeObjectURL(projectCreatePhotoUrl);projectCreatePhotoUrl=null;}
 projectCreatePhotoFile=null;
 const input=$("projectsCreatePhotoInput");if(input)input.value="";
 const preview=$("projectsCreatePhotoPreview");if(preview)preview.innerHTML="<span>🧶</span>";
}
function openProjectsCreateDialog(){
 const dialog=$("projectsCreateDialog");if(!dialog)return;
 closeProjectsCreateDialog();
 dialog.classList.remove("hidden");
 const name=$("projectsCreateName");if(name){name.value="";setTimeout(()=>name.focus(),80);}
}
async function createProjectFromProjectsPage(){
 const name=$("projectsCreateName")?.value.trim();
 if(!name){alert("Escribe un nombre para el proyecto.");$("projectsCreateName")?.focus();return;}
 saveAll();
 const id="p"+Date.now();
 projects[id]=fresh(name);activeId=id;state=projects[id];startProjectTimer(state);currentPatternProject=id;activeTab="Vueltas";
 if(projectCreatePhotoFile)await storeProjectPhoto(id,projectCreatePhotoFile);
 closeProjectsCreateDialog();
 clearPatternPreview();render();loadProjectPattern();
 const screen=$("projectsDesign02");if(screen)screen.classList.add("hidden");
 const counter=$("counterDesign02");if(counter)counter.classList.remove("hidden");
 scrollAppToTop();window.dispatchEvent(new Event("croche:render"));
}
async function removeProjectFromProjectsPage(id){
 const pr=projects[id];if(!pr)return;
 if(!confirm(`¿Seguro que quieres eliminar definitivamente «${pr.project||"este proyecto"}»? Se borrarán sus vueltas, su patrón y su fotografía.`))return;
 await deletePattern(id);await deleteProjectPhoto(id);projectPdfThumbs.delete(id);
 const oldUrl=projectPhotoUrls.get(id);if(oldUrl){URL.revokeObjectURL(oldUrl);projectPhotoUrls.delete(id);}
 delete projects[id];
 const remaining=Object.keys(projects);
 if(!remaining.length){const freshId="p"+Date.now();projects[freshId]=fresh("Mi primer proyecto");activeId=freshId;state=projects[freshId];}
 else if(activeId===id){activeId=remaining[0];state=projects[activeId];}
 currentPatternProject=activeId;activeTab="Vueltas";clearPatternPreview();saveAll();render();renderProjectsPage();loadProjectPattern();
}

function render(){
 if(state.operation==="Mantener"){state.operation="Aumentos";saveAll();}
 let c=calc();
 const countLimit=Math.max(0,Math.floor(Number(state.quantity)||0));
 state.counter=Math.max(0,Math.min(countLimit,Math.floor(Number(state.counter)||0)));
 $("projectPicker").innerHTML=Object.entries(projects).map(([id,p])=>`<option value="${esc(id)}">${esc(p.project||"Proyecto sin nombre")}</option>`).join("");
 $("projectPicker").value=activeId;$("finishProject").textContent=`Terminar proyecto · ${state.project||"Proyecto"}`;
 $("finishProject").classList.toggle("hidden",!!state.finished);
 $("deleteProject").classList.toggle("hidden",!state.finished);
 $("deleteProject").textContent=`Eliminar proyecto · ${state.project||"Proyecto"}`;
 $("roundTitle").textContent=`Vuelta ${state.round}`;$("initialValue").textContent=state.initial;$("totalValue").textContent=c.valid?c.total:"—";
 $("operationArea").classList.toggle("hidden",c.first);
 $("roundControls").classList.toggle("first-round",c.first);
 $("quantityLabel").textContent=c.first?"PUNTOS EN EL ANILLO MÁGICO":"CANTIDAD DE AUMENTOS";
 $("quantity").value=state.quantity;$("operationSelect").value=state.operation;
 $("stitch").innerHTML=SYMBOLS.map(([name])=>`<option value="${esc(name)}">${esc(name)}</option>`).join("");
 $("stitch").value=state.stitch;
 renderStitchPicker();
 renderOperationPicker();
 renderD02YarnPicker();
 const d02QuantityField=document.getElementById("d02QuantityInput");
 if(d02QuantityField && document.activeElement!==d02QuantityField) d02QuantityField.value=state.quantity;
 $("distributionText").textContent=c.valid?c.dist:"";
 $("errorText").textContent=c.valid?"":"No se puede repartir esta operación uniformemente. Revisa la cantidad y los puntos iniciales.";
 $("errorText").classList.toggle("hidden",c.valid);
 const progressRatio=c.valid&&countLimit>0?Math.max(0,Math.min(1,state.counter/countLimit)):0;
 const redStart=[255,205,205],redEnd=[190,24,38];
 const red=redStart.map((v,i)=>Math.round(v+(redEnd[i]-v)*progressRatio));
 const progressRed=`rgb(${red[0]}, ${red[1]}, ${red[2]})`;
 $("counterFraction").innerHTML=`<span class="counter-current" style="color:${progressRed}">${state.counter}</span><span aria-hidden="true"> / </span><span class="counter-total">${c.valid?countLimit:"—"}</span>`;
 $("distributionRound").innerHTML=`<span class="round-word" style="color:${progressRed}">VUELTA</span> <span class="round-number">${state.round}</span>`;
 $("counterBar").style.width=(progressRatio*100)+"%";
 $("counterBar").style.backgroundColor=progressRed;
 updateD02PointProgress(state.counter,countLimit,!!state.finished);
 $("minus").disabled=state.counter<=0;$("plus").disabled=!c.valid||state.counter>=countLimit;
 const d02Minus=document.getElementById("d02PointMinus"),d02Plus=document.getElementById("d02PointPlus");
 if(d02Minus)d02Minus.disabled=state.counter<=0;
 if(d02Plus)d02Plus.disabled=!c.valid||state.counter>=countLimit;
 $("yarnColor").value=state.color;$("customColorWrap").classList.toggle("hidden",state.color!=="Otros");$("customColor").value=state.customColor||"";
 const customHex=(state.customColor||"").match(/^#([0-9a-f]{6})$/i);
 if(customHex){const cv=parseInt(customHex[1],16),cr=(cv>>16)&255,cg=(cv>>8)&255,cb=cv&255,cl=.299*cr+.587*cg+.114*cb;$("customColor").style.backgroundColor=state.customColor;$("customColor").style.color=cl<145?"#fff":"#211b19"}else{$("customColor").style.backgroundColor="#fff";$("customColor").style.color="#211b19"}
 const yarnSwatches={...D02_YARN_COLORS,"Otros":(state.customColor||"#ffffff")};
 const yarnBg=yarnSwatches[state.color]||"#ffffff";
 const yarnRgb=yarnBg.match(/^#([0-9a-f]{6})$/i);
 let yarnText="#211b19";
 if(yarnRgb){const v=parseInt(yarnRgb[1],16),r=(v>>16)&255,g=(v>>8)&255,b=v&255;const lum=(0.299*r+0.587*g+0.114*b);yarnText=lum<145?"#ffffff":"#211b19";}
 $("yarnColor").style.backgroundColor=yarnBg;
 $("yarnColor").style.color=yarnText;
 $("yarnColor").style.borderColor="rgba(0,0,0,.22)";
 $("yarnColor").style.colorScheme="light";
 let done=state.history.length;
 let completedPoints=state.history.reduce((n,h)=>n+(Number(h.total)||0),0);
 let pts=completedPoints+(Number(state.counter)||0);
 let prog=state.finished?100:(done?Math.round(done/(done+1)*100):0);
 $("finishedMetric").textContent=done;
 $("pointsMetric").textContent=pts.toLocaleString("es-ES");
 $("progressMetric").textContent=prog+"%";
 $("historyList").innerHTML=state.history.length?state.history.slice().reverse().map(h=>`<div class="history-item"><div><b>Vuelta ${h.n}</b><div class="muted" style="font-size:9px">${esc(h.dist)} · ${esc(h.colorLabel)} · ${esc(h.operation)}</div></div><strong>${h.total}</strong></div>`).join(""):"Todavía no has terminado ninguna vuelta.";
 $("tabCounter").textContent=state.tabCounter;
 ["roundsView","historyView","symbolsView"].forEach((id,i)=>$(id).classList.toggle("hidden",["Vueltas","Historial","Símbolos"][i]!==activeTab));
 document.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===activeTab));
 saveAll();window.dispatchEvent(new Event("croche:render"))
}
function complete(){
 const calculation=calc();
 if(!calculation.valid){
  window.alert("No se puede terminar esta vuelta: revisa la cantidad y la distribución de aumentos o disminuciones.");
  return false;
 }
 if(!Array.isArray(state.history))state.history=[];
 const completedRound={
  n:state.history.length+1,
  initial:calculation.initial,
  total:calculation.total,
  pointsMarked:Math.max(0,Number(state.counter)||0),
  roundCounter:Math.max(0,Number(state.tabCounter)||0),
  dist:calculation.dist,
  quantity:Math.max(0,Math.floor(Number(state.quantity)||0)),
  colorLabel:state.color==="Otros"?(state.customColor||"Otros"):state.color,
  operation:state.history.length===0?"Anillo mágico":state.operation,
  stitch:state.stitch,
  completedAt:new Date().toISOString()
 };
 state.history.push(completedRound);
 state.initial=calculation.total;
 state.round=state.history.length+1;
 state.counter=0;
 state.tabCounter=0;
 updateD02PointProgress(0,state.quantity,false);
 if(state.round>1&&state.stitch==="Anillo mágico (MR)")state.stitch="Punto bajo (pb)";
 saveAll();
 render();
 window.dispatchEvent(new Event("croche:render"));
 return true;
}
$("projectPicker").addEventListener("change",e=>{saveAll();activeId=e.target.value;state=projects[activeId];currentPatternProject=activeId;clearPatternPreview();render();loadProjectPattern()});
$("newProject").addEventListener("click",()=>{$("createProjectForm").classList.remove("hidden");$("newProjectName").value="";$("newProjectName").focus()});
$("confirmNewProject").addEventListener("click",()=>{const name=$("newProjectName").value.trim();if(!name){alert("Escribe un nombre para el proyecto.");return;}saveAll();const id="p"+Date.now();projects[id]=fresh(name);activeId=id;state=projects[id];startProjectTimer(state);currentPatternProject=activeId;clearPatternPreview();activeTab="Vueltas";$("createProjectForm").classList.add("hidden");render()});
$("cancelNewProject").addEventListener("click",()=>$("createProjectForm").classList.add("hidden"));
$("finishProject").addEventListener("click",()=>{if(state.finished)return;if(confirm(`¿Quieres terminar el proyecto «${state.project}»?`)){state.finished=true;saveAll();render();}});
$("deleteProject").addEventListener("click",async()=>{if(!state.finished)return;const name=state.project||"Proyecto";if(!confirm(`¿Seguro que quieres eliminar definitivamente el proyecto «${name}»? Se borrarán también sus vueltas y el patrón asociado.`))return;const removedId=activeId;await deletePattern(removedId);delete projects[removedId];const remaining=Object.keys(projects);if(remaining.length){activeId=remaining[0];state=projects[activeId];}else{activeId="p"+Date.now();projects[activeId]=fresh("Paje");state=projects[activeId];}currentPatternProject=activeId;activeTab="Vueltas";clearPatternPreview();saveAll();render();loadProjectPattern();});
$("quantity").addEventListener("input",e=>{state.quantity=e.target.value;state.counter=0;saveAll();window.dispatchEvent(new Event("croche:render"));});
const d02QuantityField=document.getElementById("d02QuantityInput");
if(d02QuantityField){
 d02QuantityField.value=state.quantity;
 d02QuantityField.addEventListener("input",e=>{
  const clean=e.target.value.replace(/[^0-9]/g,"");
  if(clean!==e.target.value)e.target.value=clean;
  state.quantity=clean;
  state.counter=0;
  saveAll();
  window.dispatchEvent(new Event("croche:render"));
 });
 d02QuantityField.addEventListener("change",()=>render());
}
$("quantity").addEventListener("change",()=>render());
$("quantity").addEventListener("change",()=>render());
$("stitch").addEventListener("change",e=>{state.stitch=e.target.value;saveAll();render()});
$("stitchPickerButton").addEventListener("click",()=>{const menu=$("stitchPickerMenu"),open=menu.classList.contains("hidden");menu.classList.toggle("hidden",!open);$("stitchPickerButton").setAttribute("aria-expanded",String(open));});
$("stitchPickerMenu").addEventListener("click",e=>{const option=e.target.closest("[data-stitch]");if(!option)return;state.stitch=option.dataset.stitch;$("stitch").value=state.stitch;$("stitchPickerMenu").classList.add("hidden");$("stitchPickerButton").setAttribute("aria-expanded","false");render()});
document.addEventListener("click",e=>{if(!$("stitchPicker").contains(e.target)){$("stitchPickerMenu").classList.add("hidden");$("stitchPickerButton").setAttribute("aria-expanded","false");}});

// Selectores visibles de la pantalla ilustrada: punto y operación.
(()=>{
 function wireDropdown(buttonId,menuId,onSelect){
  const button=document.getElementById(buttonId),menu=document.getElementById(menuId);
  if(!button||!menu)return;
  function close(){
   menu.classList.add("hidden");
   button.setAttribute("aria-expanded","false");
  }
  function place(){
   const r=button.getBoundingClientRect(),gap=4,maxH=Math.min(Math.round(window.innerHeight*.58),470);
   const below=window.innerHeight-r.bottom-gap,above=r.top-gap;
   const down=below>=Math.min(190,maxH)||below>=above;
   const h=Math.max(120,Math.min(maxH,down?below:above));
   menu.style.left=Math.max(8,Math.min(r.left,window.innerWidth-r.width-8))+"px";
   menu.style.width=Math.min(r.width,window.innerWidth-16)+"px";
   menu.style.maxHeight=h+"px";
   menu.style.top=(down?r.bottom+gap:Math.max(8,r.top-h-gap))+"px";
  }
  button.addEventListener("click",()=>{
   const opening=menu.classList.contains("hidden");
   if(opening){
    if(menu.parentElement!==document.body)document.body.appendChild(menu);
    menu.classList.remove("hidden");place();
    button.setAttribute("aria-expanded","true");
   }else close();
  });
  menu.addEventListener("click",e=>{
   const option=e.target.closest("[data-stitch],[data-operation]");
   if(!option)return;
   onSelect(option);
   close();
   render();
  });
  document.addEventListener("click",e=>{
   if(e.target.closest("#"+buttonId)||menu.contains(e.target))return;
   close();
  });
  window.addEventListener("resize",()=>{if(!menu.classList.contains("hidden"))place()});
  window.addEventListener("scroll",()=>{if(!menu.classList.contains("hidden"))place()},true);
 }
 wireDropdown("d02StitchPickerButton","d02StitchMenu",option=>{
  state.stitch=option.dataset.stitch;
  const legacy=document.getElementById("stitch");
  if(legacy)legacy.value=state.stitch;
  saveAll();
 });
 wireDropdown("d02OperationPickerButton","d02OperationMenu",option=>{
  state.operation=option.dataset.operation;
  state.counter=0;
  const legacy=document.getElementById("operationSelect");
  if(legacy)legacy.value=state.operation;
  saveAll();
 });
})();
$("operationSelect").addEventListener("change",e=>{state.operation=e.target.value;state.counter=0;saveAll();render()});



// Selector de muestra de color. Funciona con fotos de la fototeca de iOS.
function openColorCropper(dataUrl){
 const img=new Image();
 img.onload=()=>{
  const old=document.getElementById("colorCropModal");if(old)old.remove();
  const modal=document.createElement("div");modal.id="colorCropModal";
  modal.innerHTML='<div class="color-crop-panel" role="dialog" aria-modal="true" aria-label="Elegir color"><h3>Selecciona el color del hilo</h3><p>Mueve el recuadro sobre el hilo. Se analizará únicamente esa zona.</p><div class="color-crop-stage"><canvas id="colorCropCanvas"></canvas><div id="colorCropSelection"></div></div><div class="color-crop-actions"><button type="button" id="colorCropCancel">Cancelar</button><button type="button" id="colorCropConfirm">Usar este color</button></div></div>';
  document.body.appendChild(modal);
  const canvas=modal.querySelector("canvas"),stage=modal.querySelector(".color-crop-stage"),sel=modal.querySelector("#colorCropSelection");
  const maxDim=900,scale=Math.min(1,maxDim/Math.max(img.naturalWidth,img.naturalHeight));
  canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
  const ctx=canvas.getContext("2d",{willReadFrequently:true});
  ctx.drawImage(img,0,0,canvas.width,canvas.height);
  let cx=.5,cy=.5,side=.20;
  function position(){
   const r=canvas.getBoundingClientRect(),sr=stage.getBoundingClientRect();
   const w=Math.min(r.width,r.height)*side;
   sel.style.width=w+"px";sel.style.height=w+"px";
   sel.style.left=(r.left-sr.left+cx*r.width-w/2)+"px";
   sel.style.top=(r.top-sr.top+cy*r.height-w/2)+"px";
  }
  function move(e){
   const r=canvas.getBoundingClientRect(),w=Math.min(r.width,r.height)*side;
   cx=Math.max(w/(2*r.width),Math.min(1-w/(2*r.width),(e.clientX-r.left)/r.width));
   cy=Math.max(w/(2*r.height),Math.min(1-w/(2*r.height),(e.clientY-r.top)/r.height));
   position();
  }
  stage.addEventListener("pointerdown",e=>{e.preventDefault();stage.setPointerCapture(e.pointerId);move(e)});
  stage.addEventListener("pointermove",e=>{if(e.buttons)move(e)});
  window.requestAnimationFrame(position);
  modal.querySelector("#colorCropCancel").onclick=()=>modal.remove();
  modal.querySelector("#colorCropConfirm").onclick=()=>{
   const w=Math.max(1,Math.round(Math.min(canvas.width,canvas.height)*side));
   const x=Math.max(0,Math.min(canvas.width-w,Math.round(cx*canvas.width-w/2)));
   const y=Math.max(0,Math.min(canvas.height-w,Math.round(cy*canvas.height-w/2)));
   const data=ctx.getImageData(x,y,w,w).data;
   // Media de la zona elegida; no de toda la foto (piel/fondo).
   let rr=0,gg=0,bb=0,n=0;
   const step=Math.max(1,Math.floor(Math.sqrt((w*w)/5000)));
   for(let py=0;py<w;py+=step)for(let px=0;px<w;px+=step){
    const i=(py*w+px)*4;if(data[i+3]<128)continue;
    rr+=data[i];gg+=data[i+1];bb+=data[i+2];n++;
   }
   if(!n){alert("No se ha podido leer el color.");return}
   const hex="#"+[rr/n,gg/n,bb/n].map(v=>Math.round(v).toString(16).padStart(2,"0")).join("");
   state.color="Otros";state.customColor=hex;saveAll();modal.remove();render();
  };
 };
 img.onerror=()=>alert("No se pudo abrir esta imagen. Prueba con una foto JPG.");
 img.src=dataUrl;
}
$("yarnColor").addEventListener("change",e=>{
 state.color=e.target.value;
 state.customColor="";
 saveAll();
 render();
});

// Selector de color de hilo en la pantalla ilustrada.
(()=>{
 const button=document.getElementById("d02YarnPickerButton");
 const menu=document.getElementById("d02YarnMenu");
 const panel=document.getElementById("d02OtherColorPanel");
 if(!button||!menu||!panel)return;
 function closeMenu(){
  menu.classList.add("hidden");button.setAttribute("aria-expanded","false");
  document.getElementById("counterDesign02")?.classList.remove("yarn-menu-open");
 }
 function placeMenu(){
  const r=button.getBoundingClientRect(),gap=4,maxH=Math.min(Math.round(window.innerHeight*.58),460);
  const below=window.innerHeight-r.bottom-gap,above=r.top-gap;
  const down=below>=Math.min(190,maxH)||below>=above;
  const h=Math.max(120,Math.min(maxH,down?below:above));
  menu.style.left=Math.max(8,Math.min(r.left,window.innerWidth-r.width-8))+"px";
  menu.style.width=Math.min(r.width,window.innerWidth-16)+"px";
  menu.style.maxHeight=h+"px";
  menu.style.top=(down?r.bottom+gap:Math.max(8,r.top-h-gap))+"px";
 }
 button.addEventListener("click",()=>{
  const opening=menu.classList.contains("hidden");
  if(opening){
   if(menu.parentElement!==document.body)document.body.appendChild(menu);
   menu.classList.remove("hidden");placeMenu();button.setAttribute("aria-expanded","true");
   document.getElementById("counterDesign02")?.classList.add("yarn-menu-open");
  }else closeMenu();
 });
 menu.addEventListener("click",e=>{
  const option=e.target.closest("[data-yarn-color]");
  if(!option)return;
  state.color=option.dataset.yarnColor;
  state.customColor="";
  const legacy=document.getElementById("yarnColor");
  if(legacy)legacy.value=state.color;
  saveAll();closeMenu();render();
 });
 document.addEventListener("click",e=>{
  if(e.target.closest("#d02YarnPickerButton")||menu.contains(e.target))return;
  closeMenu();
 });
 window.addEventListener("resize",()=>{if(!menu.classList.contains("hidden"))placeMenu()});
 window.addEventListener("scroll",()=>{if(!menu.classList.contains("hidden"))placeMenu()},true);

 const inputBySource={
  camera:document.getElementById("d02ColorCamera"),
  library:document.getElementById("d02ColorLibrary"),
  photo:document.getElementById("d02ColorPhoto"),
  file:document.getElementById("d02ColorFile")
 };
 panel.addEventListener("click",e=>{
  const action=e.target.closest("[data-color-source]");
  if(!action)return;
  const input=inputBySource[action.dataset.colorSource];
  if(input){input.value="";input.click()}
 });
 Object.values(inputBySource).forEach(input=>{
  if(!input)return;
  input.addEventListener("change",e=>{
   const file=e.target.files&&e.target.files[0];if(!file)return;
   if(!file.type.startsWith("image/")){alert("Selecciona una imagen para obtener el color del hilo.");return}
   const reader=new FileReader();
   reader.onload=()=>openColorCropper(reader.result);
   reader.readAsDataURL(file);
  });
 });
})();

$("customColor").addEventListener("click",()=>{
 if(!$("customColor").value.trim()) $("customColorCamera").click();
});
$("customColorCamera").addEventListener("change",e=>{
 const file=e.target.files&&e.target.files[0];if(!file)return;
 const reader=new FileReader();
 reader.onload=()=>openColorCropper(reader.result);
 reader.readAsDataURL(file);
});
$("customColor").addEventListener("input",e=>{
 const value=e.target.value.trim();
 state.customColor=value;
 const hex=value.match(/^#([0-9a-f]{6})$/i);
 if(hex){
  const v=parseInt(hex[1],16),r=(v>>16)&255,g=(v>>8)&255,b=v&255;
  e.target.style.backgroundColor=value;e.target.style.color=(.299*r+.587*g+.114*b)<145?"#fff":"#211b19";
 }else{e.target.style.backgroundColor="#fff";e.target.style.color="#211b19"}
 save();
});



$("minus").addEventListener("click",()=>{state.counter=Math.max(0,state.counter-1);render()});
$("plus").addEventListener("click",()=>{let c=calc();if(c.valid)state.counter=Math.min(c.total,state.counter+1);render()});
$("completeRoundButton").addEventListener("click",complete);
$("tabMinus").addEventListener("click",()=>{state.tabCounter=Math.max(0,state.tabCounter-1);render()});
$("tabPlus").addEventListener("click",()=>{state.tabCounter++;render()});
$("resetTabCounter").addEventListener("click",()=>{state.tabCounter=0;render()});
document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>{activeTab=b.dataset.tab;render()}));
$("previewBox").addEventListener("click",async e=>{if(e.target.closest(".remove-file")){e.stopPropagation();await deletePattern(activeId);clearPatternPreview();return;}if(patternUrl){window.open(patternUrl,"_blank");}else{$("patternFile").click()}});
$("previewBox").addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();if(patternUrl)window.open(patternUrl,"_blank");else $("patternFile").click()}});
$("patternFile").addEventListener("change",async e=>{const f=e.target.files&&e.target.files[0];if(!f)return;if(!(f.type.startsWith("image/")||f.type==="application/pdf"||f.name.toLowerCase().endsWith(".pdf"))){alert("Selecciona una imagen o un archivo PDF.");e.target.value="";return;}displayPattern(f);await storePattern(activeId,f);e.target.value=""});
render();renderSymbols();loadProjectPattern();

// API pública de integración de las pantallas ilustradas del Diseño 02.
window.CrocheApp={
 getState:()=>state,
 getProjects:()=>projects,
 getActiveId:()=>activeId,
 set:(key,value)=>{
  if(key==="quantity"){const n=Math.max(0,Math.floor(Number(value)||0));state.quantity=n;state.d02QuantityVisible=true;state.counter=Math.min(state.counter,calc().total||0);}
  else if(key==="color"){
    state.color=value;
    if(value==="Otros"){state.customColor="";}
    else{state.customColor="";}
  }else if(key==="operation"){state.operation=value;state.counter=0;}
  else if(key==="stitch"){state.stitch=value;}
  saveAll();render();window.dispatchEvent(new Event('croche:render'));
 },
 point:(delta)=>{
  const c=calc();
  const limit=Math.max(0,Math.floor(Number(state.quantity)||0));
  const current=Math.max(0,Number(state.counter)||0);
  const next=Math.max(0,current+(Number(delta)||0));
  state.counter=c.valid?Math.min(limit,next):Math.min(limit,next);
  saveAll();render();window.dispatchEvent(new Event("croche:render"));
 },
 round:(delta)=>{state.tabCounter=Math.max(0,(Number(state.tabCounter)||0)+delta);saveAll();render();window.dispatchEvent(new Event('croche:render'));},
 complete:()=>complete(),
 saveAndExit:()=>{
  if(!state||!activeId)return false;
  pauseProjectTimer(state);
  state.saved=true;
  state.savedAt=Date.now();
  projects[activeId]=state;
  saveAll();
  showProjectsScreen();
  window.scrollTo({top:0,behavior:"instant"});
  return true;
 },
 finishProject:(confirmed=false)=>{
  const dialog=document.getElementById("d02FinishProjectDialog");
  if(!confirmed){
   if(dialog){dialog.classList.remove("hidden");dialog.setAttribute("aria-hidden","false");}
   return;
  }
  if(!state.finished){pauseProjectTimer(state);state.finished=true;saveAll();render();}
  if(dialog){dialog.classList.add("hidden");dialog.setAttribute("aria-hidden","true");}
  showProjectsScreen();
 },
 openProject:(id)=>{if(!projects[id])return;saveAll();activeId=id;state=projects[id];state.saved=false;delete state.savedAt;startProjectTimer(state);saveAll();currentPatternProject=id;activeTab='Vueltas';clearPatternPreview();render();loadProjectPattern();}
};
document.getElementById("counterSaveProject")?.addEventListener("click",(event)=>{
 event.preventDefault();
 event.stopImmediatePropagation();
 const api=window.CrocheApp;
 if(!api||typeof api.saveAndExit!=="function"){
  alert("No se ha podido guardar el proyecto. Vuelve a intentarlo.");
  return;
 }
 const saved=api.saveAndExit();
 if(!saved)alert("No se ha encontrado el proyecto activo para guardar.");
},true);

let d02ProgressThumbToken=0;
async function updateD02ProjectProgressThumbnail(){
 const el=document.getElementById("d02ProjectProgressThumb");
 if(!el)return;
 const token=++d02ProgressThumbToken;
 const projectId=activeId;
 if(!projectId){el.hidden=true;el.removeAttribute("src");return;}
 try{
  const photo=await getProjectPhoto(projectId);
  if(token!==d02ProgressThumbToken||projectId!==activeId)return;
  let src="";
  if(photo&&String(photo.type||"").startsWith("image/")){
   src=projectPhotoUrls.get(projectId)||"";
   if(!src){src=URL.createObjectURL(photo);projectPhotoUrls.set(projectId,src);}
  }else if(photo&&isProjectPdf(photo)){
   src=projectPdfThumbs.get(projectId)||"";
   if(!src){
    src=await renderProjectPdfThumbnail(photo,360)||"";
    if(src)projectPdfThumbs.set(projectId,src);
   }
  }
  if(token!==d02ProgressThumbToken||projectId!==activeId)return;
  if(src){el.src=src;el.hidden=false;}
  else{el.hidden=true;el.removeAttribute("src");}
 }catch(error){
  console.warn("No se pudo cargar la miniatura del proyecto en Progreso",error);
  if(token===d02ProgressThumbToken){el.hidden=true;el.removeAttribute("src");}
 }
}

window.addEventListener('croche:render',()=>{
 updateD02ProjectProgressThumbnail();
 const api=window.CrocheApp;if(!api)return;const s=api.getState();const c=calc();
 const put=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=v};
 put('d02Initial',c.initial);put('d02Total',c.valid?c.total:'—');put('d02PointCount',Math.max(0,Number(s.counter)||0));put('d02RoundCount',Math.max(0,Number(s.tabCounter)||0));put('d02Formula',c.dist);put('d02RoundTitle',String(s.project||'Proyecto').toLocaleUpperCase('es-ES'));
 const completedPoints=s.history.reduce((n,h)=>n+(Number(h.total)||0),0);
 const totalPts=completedPoints+(Number(s.counter)||0);
 const targetRounds=Math.max(0,Number(s.totalRounds)||0);
 const quantityLimit=Math.max(0,Math.floor(Number(s.quantity)||0));
 const partialRound=c.valid&&quantityLimit>0?Math.min(1,Math.max(0,(Number(s.counter)||0)/quantityLimit)):0;
 const projectProgress=s.finished?100:(targetRounds>0?Math.min(100,Math.round(((s.history.length+partialRound)/targetRounds)*100)):null);
 updateD02PointProgress(s.counter,quantityLimit,!!s.finished);
 put('d02FinishedMetric',s.history.length);
 put('d02PointsMetric',totalPts.toLocaleString('es-ES'));
 put('d02ProgressMetric',projectProgress===null?'—%':projectProgress+'%');
 const progressStatus=document.getElementById('d02ProgressStatus');if(progressStatus)progressStatus.textContent=s.finished?'Finalizado':'En curso';
 const colorMap=D02_YARN_COLORS;
 const cv=s.color==='Otros'?(s.customColor||'#ffffff'):(colorMap[s.color]||'#ffffff');
 const totalPtsForProgress=totalPts;
 const totals=document.getElementById('d02HistoryTotals');
 if(totals)totals.innerHTML=`<span class="history-footer-points">${totalPts.toLocaleString('es-ES')}</span><span class="history-footer-rounds">${s.history.length.toLocaleString('es-ES')}</span><span class="history-footer-time">${formatProjectTime(timerElapsedMs(s))}</span>`;
 const hist=document.getElementById('historyDesign02');if(hist&&!hist.classList.contains('hidden')){
  renderHistoryProjectSummary(s);
  const rows=s.history.slice().reverse();let container=hist.querySelector('.history-live-data');
  if(!container){container=document.createElement('div');container.className='history-live-data';hist.querySelector('.history-artboard').appendChild(container)}
  const yarnColors=D02_YARN_COLORS;
  container.innerHTML=rows.length?rows.map((row)=>{
   const colorName=String(row.colorLabel||"—");
   const swatch=/^#[0-9a-f]{6}$/i.test(colorName)?colorName:(yarnColors[colorName]||"#c9a77d");
   const stitch=String(row.stitch||"").trim();
   const formula=String(row.dist||row.operation||"").trim();
   const formulaTimes=String(row.dist||"").match(/×\s*(\d+)/);
   const leadingCount=String(row.dist||"").match(/^\s*\(?\s*(\d+)/);
   const oldQuantity=formulaTimes?Number(formulaTimes[1]):(leadingCount?Number(leadingCount[1]):0);
   const quantity=Number.isFinite(Number(row.quantity))&&row.quantity!==undefined?Number(row.quantity):oldQuantity;
   return `<div class="history-live-row">
    <span class="history-round-number">${Number(row.n)||""}</span>
    <span class="history-stitch-operation">
     <span class="history-stitch-line"><b>${esc(stitch||row.operation||"")}</b><span class="history-yarn-color" title="${esc(colorName)}" aria-label="Color del hilo: ${esc(colorName)}"><i style="background:${swatch}"></i></span></span>
     <small>${esc(formula)}</small>
    </span>
    <strong class="history-row-quantity">${quantity||""}</strong>
    <strong class="history-row-total">${Number(row.total)||0}</strong>
   </div>`;
  }).join(''):'<div class="history-empty">Todavía no hay vueltas terminadas</div>';
 }
 renderProjectsPage();
});

// Mis proyectos: alta, foto, apertura y eliminación de proyectos.
document.getElementById("projectsNew")?.addEventListener("click",openProjectsCreateDialog);
document.getElementById("projectsCreateCancel")?.addEventListener("click",closeProjectsCreateDialog);
document.getElementById("projectsCreateConfirm")?.addEventListener("click",createProjectFromProjectsPage);
document.getElementById("projectsChoosePhoto")?.addEventListener("click",()=>document.getElementById("projectsCreatePhotoInput")?.click());
document.getElementById("projectsCreatePhotoInput")?.addEventListener("change",async e=>{
 const file=e.target.files?.[0];if(!file)return;
 if(projectCreatePhotoUrl)URL.revokeObjectURL(projectCreatePhotoUrl);
 projectCreatePhotoFile=file;projectCreatePhotoUrl=URL.createObjectURL(file);
 const preview=document.getElementById("projectsCreatePhotoPreview");
 if(preview){
  const isImage=String(file.type||"").startsWith("image/");
  if(isImage)preview.innerHTML=`<img src="${projectCreatePhotoUrl}" alt="Vista previa de la fotografía">`;
  else if(isProjectPdf(file)){
   preview.innerHTML='<span class="projects-pdf-loading">Preparando primera página…</span>';
   const thumb=await renderProjectPdfThumbnail(file,420);
   if(projectCreatePhotoFile===file)preview.innerHTML=thumb?`<span class="project-pdf-thumb"><img src="${thumb}" alt="Primera página del PDF"><b>PDF</b></span>`:projectFilePreviewMarkup(file,"projects-file-preview");
  }else preview.innerHTML=projectFilePreviewMarkup(file,"projects-file-preview");
 }
});
document.getElementById("projectsPhotoInput")?.addEventListener("change",async e=>{
 const file=e.target.files?.[0],id=e.target.dataset.projectId;if(!file||!id)return;
 await storeProjectPhoto(id,file);
 projectPdfThumbs.delete(id);
 const oldUrl=projectPhotoUrls.get(id);if(oldUrl){URL.revokeObjectURL(oldUrl);projectPhotoUrls.delete(id);}
 e.target.value="";renderProjectsPage();
});
document.getElementById("projectsLiveList")?.addEventListener("click",async e=>{
 const photoButton=e.target.closest("[data-photo-project]");
 if(photoButton){e.stopPropagation();const input=document.getElementById("projectsPhotoInput");if(input){input.dataset.projectId=photoButton.dataset.photoProject;input.click();}return;}
 const deleteButton=e.target.closest("[data-delete-project]");
 if(deleteButton){e.stopPropagation();await removeProjectFromProjectsPage(deleteButton.dataset.deleteProject);return;}
 const openButton=e.target.closest("[data-open-project]");
 if(openButton){const id=openButton.dataset.openProject;window.CrocheApp.openProject(id);document.getElementById("projectsDesign02").classList.add("hidden");document.getElementById("counterDesign02").classList.remove("hidden");scrollAppToTop();window.dispatchEvent(new Event("croche:render"));}
});
document.getElementById("projectsCreateDialog")?.addEventListener("click",e=>{if(e.target.id==="projectsCreateDialog")closeProjectsCreateDialog();});
document.getElementById("projectsCreateName")?.addEventListener("keydown",e=>{if(e.key==="Enter")createProjectFromProjectsPage();if(e.key==="Escape")closeProjectsCreateDialog();});

function wireD02(id,fn,event='change'){const el=document.getElementById(id);if(!el)return;el.addEventListener(event,()=>fn(el.value));}
// V11: los controles originales (#stitchPicker/#operationSelect/#quantity/#yarnColor) gestionan el estado.
// Se eliminan los listeners de los selectores duplicados de versiones anteriores.






document.getElementById('d02ProgressMetric')?.addEventListener('click',()=>{
 const current=Number(state.totalRounds)||0;
 const answer=window.prompt("¿Cuántas vueltas tiene el patrón en total?",current?String(current):"");
 if(answer===null)return;
 const n=Math.floor(Number(answer));
 if(!Number.isFinite(n)||n<1){alert("Introduce un número de vueltas mayor que cero.");return;}
 state.totalRounds=n;saveAll();render();window.dispatchEvent(new Event("croche:render"));
});
document.getElementById('d02PointMinus')?.addEventListener('click',()=>window.CrocheApp.point(-1));
document.getElementById('d02PointPlus')?.addEventListener('click',()=>window.CrocheApp.point(1));
document.getElementById('d02RoundMinus')?.addEventListener('click',()=>window.CrocheApp.round(-1));
document.getElementById('d02RoundPlus')?.addEventListener('click',()=>window.CrocheApp.round(1));
document.getElementById('d02Complete')?.addEventListener('click',()=>window.CrocheApp.complete());
window.dispatchEvent(new Event('croche:render'));

// V23: one authoritative event path for the illustrated finish-project control and dialog.
(()=>{
 const finish=document.getElementById("counterFinishProject");
 const dialog=document.getElementById("d02FinishProjectDialog");
 const no=document.getElementById("d02FinishProjectNo");
 const yes=document.getElementById("d02FinishProjectYes");
 if(finish){
  finish.addEventListener("click",e=>{
   e.preventDefault();e.stopImmediatePropagation();
   window.CrocheApp?.finishProject(false);
  },true);
 }
 if(no){
  no.addEventListener("click",e=>{
   e.preventDefault();e.stopImmediatePropagation();
   if(dialog){dialog.classList.add("hidden");dialog.setAttribute("aria-hidden","true");}
  },true);
 }
 if(yes){
  yes.addEventListener("click",e=>{
   e.preventDefault();e.stopImmediatePropagation();
   window.CrocheApp?.finishProject(true);
  },true);
 }
 if(dialog){
  dialog.addEventListener("click",e=>{
   if(e.target===dialog){dialog.classList.add("hidden");dialog.setAttribute("aria-hidden","true");}
  });
 }
})();

