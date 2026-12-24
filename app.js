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
const puntos=(window.AEROPUERTOS||[]).map(([c,es,ing,p,lat,lon,r])=>({c,n:en&&ing?ing:es,otro:en?es:ing,p,lat,lon,r}));
const air=Object.fromEntries(puntos.map(a=>[a.c,a]));
const region=new Intl.DisplayNames([en?"en":"es"],{type:"region"}),pais=a=>region.of(a.p);
const rotula=a=>`${a.n} (${a.c})`;
const f=form.elements,full=form.dataset.modo==="completo";
const rad=d=>d*Math.PI/180;
const dist=(a,b)=>{const h=Math.sin(rad(b.lat-a.lat)/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(rad(b.lon-a.lon)/2)**2;return 12742*Math.asin(Math.sqrt(h))};
const mins=(km,v)=>Math.round((km/v*60+20)/5)*5;
const dur=m=>{const h=Math.floor(m/60),r=m%60;return h?h+" h"+(r?" "+String(r).padStart(2,"0")+" min":""):r+" min"};
const num=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,en?",":" ");
const LARGO=3000; // km: a partir de aquí se estima con un jet de largo alcance
const route=()=>{const a=air[f.origen.value],b=air[f.destino.value];return{a,b,km:a&&b&&a!==b?Math.round(dist(a,b)):0}};

let mueve=false;
function draw(){
 const {a,b,km}=route();
 document.dispatchEvent(new CustomEvent("ruta",{detail:{a,b,mueve}}));mueve=false;
 const out=$("#lectura");if(!out)return;
 out.classList.toggle("vacia",!km);
 $("[data-l=km]",out).textContent=km?num(km)+" km":"—";
 const largo=km>LARGO;
 $("[data-l=jet]",out).textContent=km?"≈ "+dur(mins(km,largo?850:700)):"—";
 $("[data-l=tur]",out).textContent=largo?t("No aplica","Not suitable"):km?"≈ "+dur(mins(km,450)):"—";
 $("[data-n=jet]",out).textContent=largo?t("En jet de largo alcance","Long-range jet"):t("En jet ligero","Light jet");
 $("#supuesto").textContent=largo?t("Tiempo referencial a 850 km/h, más 20 minutos de maniobras. No incluye escalas. El tiempo real se confirma en la cotización.","Reference time at 850 km/h plus 20 minutes for manoeuvring. Stops are not included. The actual time is confirmed in the quote."):t("Tiempos referenciales a 700 y 450 km/h, más 20 minutos de maniobras. El tiempo real se confirma en la cotización.","Reference times at 700 and 450 km/h plus 20 minutes for manoeuvring. The actual time is confirmed in the quote.");
}
/* Buscador de ciudades y aeropuertos: accessible-autocomplete (lib/) */
const llano=x=>x.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const indice=puntos.map(a=>({a,ciudad:llano(a.n),todo:llano(`${a.n} ${a.otro} ${a.c} ${pais(a)}`)}));
function busca(q){
 const x=llano(q.trim());if(!x)return[];
 return indice.filter(i=>x.split(/\s+/).every(w=>i.todo.includes(w))).map(i=>({a:i.a,v:(i.a.c.toLowerCase()===x?-9:0)+(i.ciudad.startsWith(x)?0:i.todo.includes(" "+x)?2:4)-i.a.r*.6})).sort((m,n)=>m.v-n.v||m.a.n.localeCompare(n.a.n)).slice(0,8).map(m=>m.a);
}
const campo=k=>$("#"+k+"-texto"),escrito=k=>campo(k).value.trim();
function pon(k,codigo,texto){
 f[k].value=codigo;const caja=$("#"+k+"-caja");caja.replaceChildren();
 accessibleAutocomplete({element:caja,id:k+"-texto",name:"",minLength:2,confirmOnBlur:false,defaultValue:air[codigo]?rotula(air[codigo]):texto||"",
  source:(q,lista)=>lista(busca(q)),
  templates:{inputValue:a=>typeof a==="string"?a:a?rotula(a):"",suggestion:a=>typeof a==="string"?a:`<span>${rotula(a)}</span> <small>${pais(a)}</small>`},
  onConfirm:a=>{if(a&&a.c)fija(k,a.c)},
  placeholder:t("Ciudad o aeropuerto","City or airport"),
  tNoResults:()=>full?t("No está en la lista. Puedes dejar escrita la ciudad.","Not in the list. You can leave the city as typed."):t("Sin resultados","No results"),
  tStatusQueryTooShort:n=>t(`Escribe ${n} letras o más`,`Type ${n} or more letters`),tStatusNoResults:()=>t("Sin resultados","No results"),
  tStatusSelectedOption:(o,l,i)=>t(`${o}, ${i+1} de ${l}`,`${o}, ${i+1} of ${l}`),tStatusResults:(l,c)=>t(`${l} resultados. ${c}`,`${l} results. ${c}`),
  tAssistiveHint:()=>t("Escribe y usa las flechas para revisar los resultados.","Type and use the arrow keys to review results.")});
 const e=campo(k);e.addEventListener("focus",()=>e.select());
 e.addEventListener("input",()=>{const x=e.value.trim(),a=air[x.toUpperCase()]||puntos.find(p=>rotula(p)===x);f[k].value=a?a.c:"OTRO"});
}
function fija(k,c){
 if(f[k].value!==c||escrito(k)!==rotula(air[c])){f[k].value=c;setTimeout(()=>{if(escrito(k)!==rotula(air[c]))pon(k,c)})}
 mueve=true;form.dispatchEvent(new Event("input"));
}
const err=m=>{const e=$("#plan-error");e.textContent=m;e.hidden=!m};
function check(){
 const o=f.origen.value,d=f.destino.value;
 for(const k of ["origen","destino"]){
  if(!escrito(k)){err(t("Escribe una ciudad o un aeropuerto.","Enter a city or airport."));campo(k).focus();return false}
  if(f[k].value==="OTRO"&&!full){err(t("Elige un aeropuerto de la lista.","Choose an airport from the list."));campo(k).focus();return false}
 }
 if(o===d&&(o!=="OTRO"||escrito("origen").toLowerCase()===escrito("destino").toLowerCase())){err(t("El origen y el destino deben ser distintos.","Origin and destination must be different."));campo("destino").focus();return false}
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
$("#invertir").addEventListener("click",()=>{const o=[f.origen.value,escrito("origen")],d=[f.destino.value,escrito("destino")];pon("origen",...d);pon("destino",...o);form.dispatchEvent(new Event("input"))});

/* Lo que usa planeta.js */
window.vuelo={puntos,pais,elige:fija,ruta:route};

const q=new URLSearchParams(location.search);
{const v=q.get("servicio");if(["aeromedico","charter"].includes(v))f.servicio.value=v}
for(const k of ["origen","destino"])pon(k,air[q.get(k)]?q.get(k):f[k].value);
if(full){const n=new Date();f.fecha.min=new Date(n-n.getTimezoneOffset()*6e4).toISOString().slice(0,10)}
sync();draw();

form.addEventListener("submit",e=>{
 if(!check()){e.preventDefault();return}
 if(!full)return; // el planificador breve navega a la página de cotización
 e.preventDefault();
 const {a,b,km}=route(),text=s=>s.options[s.selectedIndex].text;
 const place=(ap,k)=>ap?rotula(ap)+(ap.p==="PE"?"":", "+pais(ap)):escrito(k);
 const date=v=>v?v.split("-").reverse().join("/"):t("Por definir","To be defined");
 const amb=f.servicio.value==="aeromedico",ida=f.tramo.value==="ida";
 const rows=[[t("Servicio","Service"),amb?t("Traslado aeromédico, de cama a cama","Aeromedical transfer, bed to bed"):t("Vuelo chárter","Charter flight")],
  [t("Origen","Origin"),place(a,"origen")],[t("Destino","Destination"),place(b,"destino")],
  [t("Trayecto","Trip"),ida?t("Solo ida","One way"):t("Ida y vuelta","Round trip")],
  [t("Salida","Departure"),date(f.fecha.value)+(f.fecha.value?" · "+text(f.margen).toLowerCase():"")],[t("Hora de salida","Departure time"),text(f.hora)]];
 if(!ida)rows.push([t("Regreso","Return"),date(f.regreso.value)]);
 if(amb){rows.splice(2,0,[t("Recojo","Collection"),text(f.recojo)]);rows.splice(4,0,[t("Entrega","Handover"),text(f.entrega)]);rows.push([t("Acompañantes","Companions"),f.acompanantes.value]);
 }else rows.push([t("Pasajeros","Passengers"),f.pasajeros.value],[t("Equipaje","Luggage"),text(f.equipaje)]);
 if(km)rows.push([t("Distancia en línea recta","Straight-line distance"),num(km)+" km"],[t("Vuelo estimado por tramo","Estimated flight per leg"),km>LARGO?`${dur(mins(km,850))} (${t("jet de largo alcance, sin contar escalas","long-range jet, excluding stops")})`:`${dur(mins(km,700))} (jet) · ${dur(mins(km,450))} (${t("turbohélice","turboprop")})`]);
 for(const [id,ap,k] of [["#de",a,"origen"],["#a",b,"destino"]]){$("b",$(id)).textContent=ap?ap.c:escrito(k);$("span",$(id)).textContent=ap?ap.n:"";$(id).classList.toggle("largo",!ap)}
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
 if(q.has("ejemplo")){f.servicio.value="aeromedico";pon("origen","CUZ");pon("destino","LIM");f.hora.selectedIndex=1;sync();draw();ej.hidden=false;form.requestSubmit()}
 $("#copiar").addEventListener("click",async()=>{let ok=true;try{await navigator.clipboard.writeText(hoja.dataset.texto)}catch{ok=false}
  $("#copiado").textContent=ok?t("Copiado.","Copied."):t("El navegador no permitió copiar. Usa Imprimir.","Your browser blocked copying. Use Print.")});
 $("#imprimir").addEventListener("click",()=>print());
}
})();
