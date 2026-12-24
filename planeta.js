// Planeta con los aeropuertos, sobre globe.gl (lib/). El formulario sigue funcionando si no carga.
(()=>{"use strict";
const caja=document.querySelector(".planeta");if(!caja)return;
const mapa=caja.closest(".mapa"),$=s=>mapa.querySelector(s),en=document.documentElement.lang==="en";
const quieto=matchMedia("(prefers-reduced-motion:reduce)").matches,pequeno=matchMedia("(max-width:1000px)");
const {puntos,pais,elige}=window.vuelo,ficha=$(".ficha"),ayuda=$(".ayuda"),giro=$("#giro"),mandos=$(".mandos");
const rad=d=>d*Math.PI/180;
const angulo=(a,b)=>2*Math.asin(Math.min(1,Math.sqrt(Math.sin(rad(b.lat-a.lat)/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(rad(b.lon-a.lon)/2)**2)));
function medio(a,b){const v=p=>[Math.cos(rad(p.lat))*Math.cos(rad(p.lon)),Math.cos(rad(p.lat))*Math.sin(rad(p.lon)),Math.sin(rad(p.lat))],[x,y,z]=v(a).map((n,i)=>n+v(b)[i]);return{lat:Math.atan2(z,Math.hypot(x,y))*180/Math.PI,lng:Math.atan2(y,x)*180/Math.PI}}

let g,ruta=window.vuelo.ruta(),libre=false,gira=!quieto,visible=true;
const MIN=.18,MAX=2.6;
// Altura de cámara a la que el planeta completo ocupa casi todo el espacio
const lejos=()=>{const alto=caja.clientHeight,r=Math.min(mapa.clientWidth*(pequeno.matches?.47:mapa.closest(".hero")?.62:.56),alto*.47),s=alto/2/Math.tan(rad(25))/r;return Math.min(MAX,Math.sqrt(1+s*s)-1)};
function encuadra(ms){
 const {a,b}=ruta;if(!a||!b||a===b)return;
 const d=angulo(a,b);
 g.pointOfView({...medio(a,b),altitude:Math.min(lejos(),Math.max(.6,d*2.1))},quieto?0:ms);
}
function gire(){
 g.controls().autoRotate=gira;
 giro.textContent=gira?giro.dataset.pausar:giro.dataset.seguir;
 pinta();
}
function pinta(){
 const {a,b}=ruta,hay=a&&b&&a!==b,vivo=gira||!quieto&&libre;
 g.arcsData(hay?[{fijo:1},{fijo:0}]:[]);
 g.ringsData(vivo?[a,b].filter(Boolean):[]);
 etiquetas();
}

const corto=p=>p.n.split(", ")[0]; // solo la ciudad, sin el nombre del aeropuerto
/* Nombres que caben sin encimarse; más nombres al acercarse */
let previas="";
function etiquetas(){
 const w=caja.clientWidth,h=caja.clientHeight,pov=g.pointOfView(),puestas=[],{a,b}=ruta;
 const borde=Math.acos(1/(1+pov.altitude))-.12,centro={lat:pov.lat,lon:pov.lng};
 const orden=[a,b,...puntos.filter(p=>p.r===1||p.r===2&&pov.altitude<1.1||p.r===0&&pov.altitude<.6)].filter(Boolean);
 for(const p of new Set(orden)){
  if(puestas.length>34)break;
  if(angulo(p,centro)>borde)continue;
  const {x,y}=g.getScreenCoords(p.lat,p.lon,0);if(x<0||y<0||x>w||y>h)continue;
  const l=corto(p).length*7.4+16;
  if(p!==a&&p!==b&&puestas.some(q=>x<q.x+q.l&&q.x<x+l&&Math.abs(q.y-y)<19))continue;
  puestas.push({x,y,l,p});
 }
 const clave=puestas.map(q=>q.p.c).join()+(a&&a.c)+(b&&b.c);
 if(clave!==previas){previas=clave;g.htmlElementsData(puestas.map(q=>({p:q.p,lat:q.p.lat,lon:q.p.lon,fin:q.p===a||q.p===b})))}
}
function rotulo({p,fin}){
 const e=document.createElement("div");e.className="rotulo"+(fin?" fin":"");
 const s=document.createElement("span");s.textContent=corto(p);e.append(s);return e;
}

/* Elegir un aeropuerto tocándolo */
function cercano(ev){
 const r=caja.getBoundingClientRect(),x=ev.clientX-r.left,y=ev.clientY-r.top,c=g.toGlobeCoords(x,y);if(!c)return null;
 const aqui={lat:c.lat,lon:c.lng},alcance=ev.pointerType==="touch"?26:15;let mejor=null,min=alcance;
 for(const p of puntos){
  if(Math.abs(p.lat-aqui.lat)>14||angulo(p,aqui)>.25)continue;
  const s=g.getScreenCoords(p.lat,p.lon,0),d=Math.hypot(s.x-x,s.y-y)-(p.r===2?3:p.r);
  if(d<min){min=d;mejor=p}
 }
 return mejor;
}
let elegido=null;
function muestra(p){
 elegido=p;ficha.hidden=!p;ayuda.hidden=!!p;if(!p)return;
 ficha.querySelector("strong").textContent=`${p.n} (${p.c})`;ficha.querySelector("span").textContent=pais(p);
}
ficha.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const p=elegido;muestra(null);if(b.dataset.k)elige(b.dataset.k,p.c)});

function toma(){if(libre)return;libre=true;if(gira){gira=false;gire()}}
function escucha(){
 const el=g.renderer().domElement;let ini=null;const guia=$(".guia");
 // La rueda sigue desplazando la página; el acercamiento queda en los botones, el pellizco y Ctrl + rueda
 caja.addEventListener("wheel",e=>{if(!e.ctrlKey)e.stopImmediatePropagation();else toma()},{capture:true,passive:true});
 el.style.touchAction="pan-y";
 el.addEventListener("pointerdown",e=>{ini=[e.clientX,e.clientY];toma();guia.hidden=true});
 addEventListener("pointerup",e=>{if(!ini)return;const q=Math.hypot(e.clientX-ini[0],e.clientY-ini[1])<7&&e.target===el;ini=null;if(q){const p=cercano(e);if(p)muestra(p)}});
 let espera=0;
 el.addEventListener("pointermove",e=>{
  if(ini||e.pointerType==="touch"||e.timeStamp-espera<40)return;espera=e.timeStamp;
  const p=cercano(e);el.style.cursor=p?"pointer":"grab";guia.hidden=!p;
  if(p){const s=g.getScreenCoords(p.lat,p.lon,0),b=caja.getBoundingClientRect(),m=mapa.getBoundingClientRect();guia.textContent=`${p.n} (${p.c}), ${pais(p)}`;guia.style.transform=`translate(${s.x+b.left-m.left}px,${s.y+b.top-m.top}px) translate(-50%,-150%)`}
 });
 el.addEventListener("pointerleave",()=>{guia.hidden=true});
 mandos.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b===giro){gira=!gira;libre=!gira;gire();return}
  toma();
  if(b.dataset.zoom)g.pointOfView({altitude:Math.min(MAX,Math.max(MIN,g.pointOfView().altitude*b.dataset.zoom))},quieto?0:350);
  else encuadra(900);
 });
}

function coloca(){
 const c=caja.getBoundingClientRect(),m=mapa.getBoundingClientRect();
 g.width(c.width).height(c.height).globeOffset([m.left+m.width/2-c.left-c.width/2,m.top+m.height/2-c.top-c.height/2-(pequeno.matches?62:18)]);
}

async function arranca(){
 const paises=await(await fetch("/assets/paises.json")).json();
 g=new Globe(caja,{animateIn:false,waitForGlobeReady:true,rendererConfig:{antialias:true,alpha:true,powerPreference:"low-power"}});
 g.renderer().setPixelRatio(Math.min(devicePixelRatio||1,pequeno.matches?2:1.75));
 g.backgroundColor("rgba(0,0,0,0)").globeImageUrl(pequeno.matches?"/assets/mundo-2k.webp":"/assets/mundo-4k.webp")
  .atmosphereColor("#d9f2ff").atmosphereAltitude(.17).enablePointerInteraction(false)
  .polygonsData(paises).polygonGeoJsonGeometry("g").polygonsTransitionDuration(0)
  .polygonAltitude(p=>p.pe?.004:.0015).polygonCapColor(p=>p.pe?"#ffc933":"rgba(255,255,255,.01)").polygonSideColor(()=>"rgba(0,0,0,0)").polygonStrokeColor(p=>p.pe?"#ffffff":"rgba(255,255,255,.55)")
  .particlesData([0,1,2].map(r=>puntos.filter(p=>p.r===r))).particleLat("lat").particleLng("lon").particleAltitude(.006).particlesSizeAttenuation(false)
  .particlesSize(l=>(pequeno.matches?[4,7,6]:[6,10,10])[l[0].r])
  .arcStartLat(()=>ruta.a.lat).arcStartLng(()=>ruta.a.lon).arcEndLat(()=>ruta.b.lat).arcEndLng(()=>ruta.b.lon)
  .arcAltitudeAutoScale(.32).arcsTransitionDuration(0)
  .arcColor(d=>d.fijo?"#d8232f":"#ffffff").arcStroke(d=>Math.max(.16,Math.min(.6,angulo(ruta.a,ruta.b)*.9))*(d.fijo?1:1.35))
  .arcDashLength(d=>d.fijo?1:.09).arcDashGap(d=>d.fijo?0:1).arcDashAnimateTime(d=>d.fijo||quieto?0:3600)
  .ringLat("lat").ringLng("lon").ringColor(()=>t=>`rgba(216,35,47,${1-t})`).ringMaxRadius(()=>Math.max(.7,Math.min(4,angulo(ruta.a||{lat:0,lon:0},ruta.b||{lat:0,lon:0})*6))).ringPropagationSpeed(1.6).ringRepeatPeriod(1300)
  .htmlLat("lat").htmlLng("lon").htmlAltitude(.008).htmlElement(rotulo).htmlTransitionDuration(0)
  .htmlElementVisibilityModifier((e,v)=>{e.style.opacity=v?1:0});
 // Puntos redondos: la biblioteca dibuja cuadrados si no recibe una textura
 g.onGlobeReady(()=>{
  const Textura=g.globeMaterial().map.constructor;
  g.particlesTexture(l=>{const k=document.createElement("canvas");k.width=k.height=64;const x=k.getContext("2d");x.beginPath();x.arc(32,32,25,0,7);x.fillStyle=l[0].r===2?"#0b3f7d":"#fff";x.fill();x.lineWidth=9;x.strokeStyle=l[0].r===2?"#fff":"#0b3f7d";x.stroke();const t=new Textura(k);t.needsUpdate=true;return t});
  mapa.classList.add("listo");mandos.hidden=false;giro.hidden=quieto;gire();escucha();
 });
 // Luz pareja, para que el Perú y los países se lean en cualquier posición
 for(const l of g.lights())l.intensity*=l.type==="AmbientLight"?1.25:.9;
 const c=g.controls();c.autoRotateSpeed=.22;c.minDistance=100*(1+MIN);c.maxDistance=100*(1+MAX);c.enablePan=false;c.rotateSpeed=.6;
 coloca();encuadra(0);
 let t=0;g.onZoom(()=>{const n=performance.now();if(n-t>180){t=n;etiquetas()}});
 new ResizeObserver(()=>{coloca();if(!libre)encuadra(0);etiquetas()}).observe(mapa);
 new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v===visible)return;visible=v;v?g.resumeAnimation():g.pauseAnimation()}).observe(caja);
 document.addEventListener("ruta",e=>{ruta=e.detail;pinta();if(e.detail.mueve){toma();encuadra(1400)}});
 window.planeta=g;
}

const carga=()=>{
 const prueba=document.createElement("canvas");if(!prueba.getContext("webgl2"))return;
 const s=document.createElement("script");s.src="/lib/globe.gl-2.46.2.min.js";s.onload=()=>arranca().catch(()=>{});document.head.append(s);
};
document.readyState==="complete"?carga():addEventListener("load",carga);
})();
