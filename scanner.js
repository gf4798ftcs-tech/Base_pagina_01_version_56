(()=>{
const $=id=>document.getElementById(id);
const saved=localStorage.getItem("crocheScannerEndpoint");
if(saved) $("scannerEndpoint").value=saved;
$("openScanner").addEventListener("click",()=>{
 $("scannerArea").classList.toggle("hidden");
});
$("scannerEndpoint").addEventListener("change",()=>localStorage.setItem("crocheScannerEndpoint",$("scannerEndpoint").value.trim()));

function escapeScannerHtml(value){
 return String(value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
function formatScannerInstructions(raw){
 // Divide el texto en líneas de vueltas, aunque el modelo las devuelva dentro de un párrafo.
 const text=String(raw||"").replace(/\r/g,"").replace(/[ \t]+/g," ").trim();
 const matches=[...text.matchAll(/(?:^|\n|\s)(?:[-•]\s*)?Vuelta\s+(\d+)\s*\.\s*/gi)];
 if(!matches.length) return escapeScannerHtml(text).replace(/\n/g,"<br>");
 let html="",cursor=0;
 for(let i=0;i<matches.length;i++){
  const m=matches[i],start=m.index+(m[0].length-m[0].trimStart().length);
  const labelStart=start;
  const contentStart=m.index+m[0].length;
  const end=i+1<matches.length?matches[i+1].index:text.length;
  const prefix=text.slice(cursor,labelStart).trim();
  if(prefix) html+=`<p>${escapeScannerHtml(prefix).replace(/\n/g,"<br>")}</p>`;
  const body=text.slice(contentStart,end).trim().replace(/^(?:[-•]\s*)/,"");
  html+=`<p class="round-line">• <strong>VUELTA ${m[1]}.</strong>${body?" "+escapeScannerHtml(body).replace(/\n/g,"<br>"):""}</p>`;
  cursor=end;
 }
 const tail=text.slice(cursor).trim();
 if(tail) html+=`<p>${escapeScannerHtml(tail).replace(/\n/g,"<br>")}</p>`;
 return html;
}

$("analyzePattern").addEventListener("click",async()=>{
 const file=$("scannerFile").files[0], endpoint=$("scannerEndpoint").value.trim();
 if(!file){$("scannerStatus").textContent="Selecciona primero una fotografía o un PDF.";return;}
 if(!endpoint){$("scannerStatus").textContent="Introduce la dirección del servicio IA. Consulta README-ESCANER.txt para configurarlo.";return;}
 const btn=$("analyzePattern");btn.disabled=true;$("scannerResult").classList.add("hidden");
 $("scannerStatus").textContent="Preparando el patrón para el análisis…";
 try{
  let upload=file;
  if(file.type==="application/pdf"||file.name.toLowerCase().endsWith(".pdf")){
   if(!window.pdfjsLib) throw new Error("No se ha podido cargar el lector PDF. Prueba con una imagen.");
   pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
   const pdf=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;
   const pages=[];
   for(let n=1;n<=Math.min(pdf.numPages,8);n++){
    const page=await pdf.getPage(n),vp=page.getViewport({scale:1.5}),canvas=document.createElement("canvas");
    canvas.width=vp.width;canvas.height=vp.height;await page.render({canvasContext:canvas.getContext("2d"),viewport:vp}).promise;
    pages.push(canvas.toDataURL("image/jpeg",.86));
   }
   upload=new Blob([JSON.stringify({kind:"pdf-pages",pages})],{type:"application/json"});
  }
  const fd=new FormData();fd.append("pattern",upload,file.name);fd.append("mode",$("scannerMode").value);
  $("scannerStatus").textContent="La IA está leyendo el diagrama. Puede tardar un poco…";
  const res=await fetch(endpoint,{method:"POST",body:fd});
  if(!res.ok) throw new Error("El servicio respondió con el error "+res.status+". Comprueba la configuración del Worker.");
  const data=await res.json();
  if(!data.instructions) throw new Error(data.error||"La IA no devolvió instrucciones legibles.");
  $("scannerInstructions").innerHTML=formatScannerInstructions(data.instructions);
  $("scannerResult").classList.remove("hidden");
  $("scannerStatus").textContent="Análisis recibido. Revisa y corrige las instrucciones antes de tejer.";
 }catch(err){$("scannerStatus").textContent="No se pudo analizar: "+err.message;}
 finally{btn.disabled=false;}
});
})();