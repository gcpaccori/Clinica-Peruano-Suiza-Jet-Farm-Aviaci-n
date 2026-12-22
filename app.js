(()=>{"use strict";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const en=document.documentElement.lang==="en",t=(es,eng)=>en?eng:es;

/* Navegación */
const menu=$(".menu"),nav=$("#nav");
const setMenu=o=>{menu.setAttribute("aria-expanded",String(o));nav.classList.toggle("open",o)};
menu.addEventListener("click",()=>setMenu(menu.getAttribute("aria-expanded")!=="true"));
nav.addEventListener("click",e=>{if(e.target.closest("a"))setMenu(false)});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&nav.classList.contains("open")){setMenu(false);menu.focus()}});

/* Si una fotografía no carga, queda la ilustración */
$$(".photo img").forEach(img=>{
 const fail=()=>img.closest(".photo").classList.add("sin-foto");
 img.addEventListener("error",fail);if(img.complete&&!img.naturalWidth)fail();
});

/* Enlaces a un apartado plegado */
const openHash=()=>{let el;try{el=location.hash&&$(location.hash)}catch{}if(el&&el.tagName==="DETAILS")el.open=true};
addEventListener("hashchange",openHash);openHash();

/* Planificador */
const form=$("#plan");if(!form)return;
const air=Object.fromEntries((window.AEROPUERTOS||[]).map(a=>[a.c,a]));
const f=form.elements,full=form.dataset.modo==="completo";
const rad=d=>d*Math.PI/180;
const dist=(a,b)=>{const h=Math.sin(rad(b.lat-a.lat)/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(rad(b.lon-a.lon)/2)**2;return 12742*Math.asin(Math.sqrt(h))};
const mins=(km,v)=>Math.round((km/v*60+20)/5)*5;
const dur=m=>{const h=Math.floor(m/60),r=m%60;return h?h+" h"+(r?" "+String(r).padStart(2,"0")+" min":""):r+" min"};
const num=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,en?",":" ");
const route=()=>{const a=air[f.origen.value],b=air[f.destino.value];return{a,b,km:a&&b&&a!==b?Math.round(dist(a,b)):0}};

const arc=$("#arco"),halo=$("#arco-guia");
function draw(){
 const {a,b,km}=route();
 $$(".apt").forEach(g=>{g.classList.toggle("es-origen",!!a&&g.dataset.c===a.c);g.classList.toggle("es-destino",!!b&&g.dataset.c===b.c)});
 if(arc){
  if(km){const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy),c=Math.min(l*.2,70)*(dx<0?-1:1);
   const d=`M${a.x} ${a.y}Q${(a.x+b.x)/2+dy/l*c} ${(a.y+b.y)/2-dx/l*c} ${b.x} ${b.y}`;
   if(arc.getAttribute("d")!==d){for(const p of [arc,halo])p.setAttribute("d",d);arc.classList.remove("vuela");void arc.getBoundingClientRect();arc.classList.add("vuela")}
  }else for(const p of [arc,halo])p.setAttribute("d","");
 }
 const out=$("#lectura");if(!out)return;
 out.classList.toggle("vacia",!km);
 $("[data-l=km]",out).textContent=km?num(km)+" km":"—";
 $("[data-l=jet]",out).textContent=km?"≈ "+dur(mins(km,700)):"—";
 $("[data-l=tur]",out).textContent=km?"≈ "+dur(mins(km,450)):"—";
}
const err=m=>{const e=$("#plan-error");e.textContent=m;e.hidden=!m};
function check(){
 const o=f.origen.value,d=f.destino.value;
 for(const [k,s] of [["origenOtro",o],["destinoOtro",d]])if(f[k]&&s==="OTRO"&&!f[k].value.trim()){err(t("Escribe el nombre de la ciudad.","Enter the city name."));f[k].focus();return false}
 const same=o===d&&(o!=="OTRO"||!full||f.origenOtro.value.trim().toLowerCase()===f.destinoOtro.value.trim().toLowerCase());
 if(same){err(t("El origen y el destino deben ser distintos.","Origin and destination must be different."));f.destino.focus();return false}
 if(full)for(const i of [f.fecha,f.regreso])if(!i.disabled&&i.value&&i.value<f.fecha.min){err(t("La fecha no puede ser anterior a hoy.","The date cannot be in the past."));i.focus();return false}
 if(full&&f.tramo.value==="vuelta"&&f.fecha.value&&f.regreso.value&&f.regreso.value<f.fecha.value){err(t("El regreso no puede ser anterior a la salida.","The return cannot be before departure."));f.regreso.focus();return false}
 err("");return true;
}
function sync(){
 if(!full)return;
 $$("[data-si]",form).forEach(el=>{const [k,v]=el.dataset.si.split("=");const on=f[k].value===v;el.hidden=!on;$$("input,select",el).forEach(i=>i.disabled=!on)});
 f.regreso.min=f.fecha.value||f.fecha.min;
}
const hoja=$("#hoja"),ej=$("#es-ejemplo");
form.addEventListener("input",()=>{sync();draw();if(!$("#plan-error").hidden)check();if(hoja)hoja.hidden=true;if(ej)ej.hidden=true});
$("#invertir").addEventListener("click",()=>{[f.origen.value,f.destino.value]=[f.destino.value,f.origen.value];if(full)[f.origenOtro.value,f.destinoOtro.value]=[f.destinoOtro.value,f.origenOtro.value];form.dispatchEvent(new Event("input"))});

/* En el mapa, el primer toque fija el origen y el segundo el destino */
let next="origen";
$$(".apt").forEach(g=>g.addEventListener("click",()=>{
 const c=g.dataset.c;
 if(next==="origen"){f.origen.value=c;if(f.destino.value===c)f.destino.value=c==="LIM"?"CUZ":"LIM";next="destino"}
 else if(c!==f.origen.value){f.destino.value=c;next="origen"}
 form.dispatchEvent(new Event("input"));
}));

const q=new URLSearchParams(location.search);
for(const k of ["servicio","origen","destino"]){const v=q.get(k);if(v&&f[k]){const old=f[k].value;f[k].value=v;if(f[k].value!==v)f[k].value=old}}
if(full){const n=new Date();f.fecha.min=new Date(n-n.getTimezoneOffset()*6e4).toISOString().slice(0,10)}
sync();draw();

form.addEventListener("submit",e=>{
 if(!check()){e.preventDefault();return}
 if(!full)return; // el planificador breve navega a la página de cotización
 e.preventDefault();
 const {a,b,km}=route(),text=s=>s.options[s.selectedIndex].text;
 const place=(ap,k)=>ap?`${ap.n} (${ap.c})`:f[k].value.trim();
 const date=v=>v?v.split("-").reverse().join("/"):t("Por definir","To be defined");
 const amb=f.servicio.value==="aeromedico",ida=f.tramo.value==="ida";
 const rows=[[t("Servicio","Service"),amb?t("Traslado aeromédico, de cama a cama","Aeromedical transfer, bed to bed"):t("Vuelo chárter","Charter flight")],
  [t("Origen","Origin"),place(a,"origenOtro")],[t("Destino","Destination"),place(b,"destinoOtro")],
  [t("Trayecto","Trip"),ida?t("Solo ida","One way"):t("Ida y vuelta","Round trip")],
  [t("Salida","Departure"),date(f.fecha.value)+(f.fecha.value?" · "+text(f.margen).toLowerCase():"")],[t("Hora de salida","Departure time"),text(f.hora)]];
 if(!ida)rows.push([t("Regreso","Return"),date(f.regreso.value)]);
 if(amb){rows.splice(2,0,[t("Recojo","Collection"),text(f.recojo)]);rows.splice(4,0,[t("Entrega","Handover"),text(f.entrega)]);rows.push([t("Acompañantes","Companions"),f.acompanantes.value]);
 }else rows.push([t("Pasajeros","Passengers"),f.pasajeros.value],[t("Equipaje","Luggage"),text(f.equipaje)]);
 if(km)rows.push([t("Distancia en línea recta","Straight-line distance"),num(km)+" km"],[t("Vuelo estimado por tramo","Estimated flight per leg"),`${dur(mins(km,700))} (jet) · ${dur(mins(km,450))} (${t("turbohélice","turboprop")})`]);
 for(const [id,ap,k] of [["#de",a,"origenOtro"],["#a",b,"destinoOtro"]]){$("b",$(id)).textContent=ap?ap.c:f[k].value.trim();$("span",$(id)).textContent=ap?ap.n:"";$(id).classList.toggle("largo",!ap)}
 const dl=$("dl",hoja);dl.replaceChildren(...rows.map(([k,v])=>{const d=document.createElement("div"),dt=document.createElement("dt"),dd=document.createElement("dd");dt.textContent=k;dd.textContent=v;d.append(dt,dd);return d}));
 const msg=[(ej.hidden?"":t("EJEMPLO · ","SAMPLE · "))+t("Solicitud de cotización · Jet Farm Aviación","Quote request · Jet Farm Aviation"),...rows.map(r=>r.join(": ")),t("No constituye una reserva.","This is not a booking.")].join("\n");
 hoja.dataset.texto=msg;
 const w=$("#enviar-wa"),m=$("#enviar-correo");
 w.href=`https://wa.me/${w.dataset.a}?text=${encodeURIComponent(msg)}`;
 m.href=`mailto:${m.dataset.a}?subject=${encodeURIComponent(msg.split("\n")[0])}&body=${encodeURIComponent(msg)}`;
 $("#copiado").textContent="";hoja.hidden=false;hoja.focus({preventScroll:true});hoja.scrollIntoView({block:"start"});
});
if(hoja){
 // Datos ficticios fijos para mostrar cómo queda una solicitud
 if(q.has("ejemplo")){f.servicio.value="aeromedico";f.origen.value="CUZ";f.destino.value="LIM";f.hora.selectedIndex=1;sync();draw();ej.hidden=false;form.requestSubmit()}
 $("#copiar").addEventListener("click",async()=>{let ok=true;try{await navigator.clipboard.writeText(hoja.dataset.texto)}catch{ok=false}
  $("#copiado").textContent=ok?t("Copiado.","Copied."):t("El navegador no permitió copiar. Usa Imprimir.","Your browser blocked copying. Use Print.")});
 $("#imprimir").addEventListener("click",()=>print());
}
})();
