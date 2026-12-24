// Planeta de la portada: esfera en WebGL2 y un avión que la rodea. Sin librerías.
(()=>{"use strict";
const caja=document.querySelector(".planeta");if(!caja)return;
const lienzo=caja.querySelector("canvas"),avion=caja.querySelector(".nave"),estela=caja.querySelector(".estela"),boton=document.querySelector("#pausa");
const quieto=matchMedia("(prefers-reduced-motion:reduce)");
const VUELTA=80,LLEGADA=1900; // segundos por giro; ms hasta detenerse frente al Perú (igual que en estilo.css)
const LAT=-9.2*Math.PI/180,LON=-75*Math.PI/180,RADIO=.8; // fracción del lienzo que ocupa la esfera

const gl=lienzo.getContext("webgl2",{alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:"low-power"});
if(!gl)return; // queda la imagen fija de estilo.css
const VS=`#version 300 es
in vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,0,1);}`;
const FS=`#version 300 es
precision highp float;in vec2 v;out vec4 c;
uniform sampler2D dia,nubes;uniform float lon,lat,deriva,px;
const float PI=3.14159265;
// Evita la costura del meridiano 180 al elegir el nivel de detalle
vec2 uv(vec3 q,float d){float a=atan(q.x,q.z)/(2.*PI)+d,b=fract(a),e=fract(a+.5)-.5;return vec2(fwidth(b)<fwidth(e)+.001?b:e,acos(clamp(q.y,-1.,1.))/PI);}
vec3 gira(vec3 n){float s=sin(lat),k=cos(lat);n=vec3(n.x,n.y*k+n.z*s,n.z*k-n.y*s);s=sin(lon);k=cos(lon);return vec3(n.x*k+n.z*s,n.y,n.z*k-n.x*s);}
void main(){
 vec2 p=v/${RADIO};float r=length(p);vec3 sol=normalize(vec3(-.55,.6,.62));
 vec3 n=vec3(p,sqrt(max(0.,1.-r*r)));vec3 q=gira(n);
 vec3 t=texture(dia,uv(q,.5)).rgb;
 float som=texture(nubes,uv(gira(normalize(n+sol*.018)),.5+deriva)).r;
 float nub=texture(nubes,uv(q,.5+deriva)).r;
 float mar=smoothstep(.12,.3,t.b-t.r);
 t*=1.-.3*som;
 t+=mar*pow(max(dot(reflect(-sol,n),vec3(0,0,1)),0.),9.)*.2;
 t=mix(t,vec3(1),nub*.92);
 float luz=dot(n,sol);
 t*=mix(vec3(.30,.44,.72),vec3(1.09,1.07,1.02),smoothstep(-.45,.6,luz));
 float bor=pow(1.-n.z,2.6);
 t=mix(t,vec3(.62,.88,1.),bor*.85*smoothstep(-.5,.5,luz)+bor*.25);
 float a=1.-smoothstep(1.-px*1.5,1.,r);
 float h=exp(-max(r-1.,0.)*17.)*.75*(.45+.55*smoothstep(-.7,.7,dot(p/max(r,.001),sol.xy)))*smoothstep(1.25,1.05,r);
 c=vec4(t,1)*a+vec4(vec3(.86,.96,1.),1)*h*(1.-a);
}`;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;
gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
const pos=gl.getAttribLocation(pr,"p");gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
const U=k=>gl.getUniformLocation(pr,k),uLon=U("lon"),uDer=U("deriva"),uPx=U("px");
gl.uniform1i(U("nubes"),1);gl.uniform1f(U("lat"),LAT);

async function textura(url,n){
 const b=await createImageBitmap(await(await fetch(url)).blob());
 gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,b);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const x=gl.getExtension("EXT_texture_filter_anisotropic");if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,4);
 b.close();
}

let calidad=Math.min(devicePixelRatio||1,1.5);
function medida(){const w=Math.max(1,Math.round(lienzo.clientWidth*calidad));if(lienzo.width!==w){lienzo.width=lienzo.height=w;gl.viewport(0,0,w,w)}gl.uniform1f(uPx,2/(w*RADIO))}

// El planeta llega girando rápido, frena frente al Perú y sigue despacio de oeste a este
function pinta(ms){
 const s=(ms-LLEGADA)/1000,f=Math.min(ms/LLEGADA,1);
 gl.uniform1f(uLon,LON-s*2*Math.PI/VUELTA+5.2*(1-f)**3);
 gl.uniform1f(uDer,-ms/1000/900);
 gl.drawArrays(gl.TRIANGLES,0,3);
}

// Órbita inclinada; se oculta lo que queda detrás de la esfera
const orbita=a=>{const R=1.13,x=Math.cos(a)*R,z=Math.sin(a)*R,i=.5,g=-.42,y=-z*Math.sin(i),u=x*Math.cos(g)-y*Math.sin(g),w=x*Math.sin(g)+y*Math.cos(g),k=z*Math.cos(i);return[50+u*50*RADIO,50-w*50*RADIO,k,k<0&&u*u+w*w<1]};
function vuela(ms){
 const a=-ms/1000*2*Math.PI/19+2.6,[x,y,z,oculto]=orbita(a),[x2,y2]=orbita(a-.02);
 avion.setAttribute("transform",`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(Math.atan2(y2-y,x2-x)*180/Math.PI+90).toFixed(1)}) scale(${(.026*(1+z*.35)).toFixed(4)})`);
 avion.style.opacity=oculto?0:1;
 let tramo=null;estela.childNodes.forEach((p,n)=>{const b=orbita(a+.05+n*.045);p.setAttribute("d",tramo&&!tramo[3]&&!b[3]?`M${tramo[0].toFixed(2)} ${tramo[1].toFixed(2)}L${b[0].toFixed(2)} ${b[1].toFixed(2)}`:"");tramo=b});
}
for(let n=0;n<26;n++){const p=document.createElementNS("http://www.w3.org/2000/svg","path");p.style.opacity=(1-n/26)**1.4;estela.append(p)}

let visible=true,parado=false,id=0,reloj=0,antes=0,lentos=0,cuadros=0;
const anda=()=>visible&&!parado&&!quieto.matches&&!document.hidden;
function cuadro(t){
 id=0;if(!anda())return;
 const d=antes?t-antes:0;antes=t;reloj+=Math.min(d,100);
 // Si el equipo no llega a unos 40 cuadros por segundo, baja la resolución
 if(d){cuadros++;if(d>25)lentos++;if(cuadros===40){if(lentos>20&&calidad>.6){calidad*=.75;medida()}cuadros=lentos=0}}
 pinta(reloj);vuela(reloj);id=requestAnimationFrame(cuadro);
}
function sigue(){if(anda()&&!id){antes=0;id=requestAnimationFrame(cuadro)}}
function fijo(){medida();pinta(anda()||reloj>LLEGADA?reloj:LLEGADA);if(quieto.matches)caja.classList.remove("vive")}

Promise.all([textura("/assets/planeta.webp",0),textura("/assets/nubes.webp",1)]).then(()=>{
 reloj=quieto.matches?LLEGADA:performance.now();
 fijo();caja.classList.add("listo");if(!quieto.matches){vuela(reloj);caja.classList.add("vive")}
 new ResizeObserver(fijo).observe(lienzo);
 new IntersectionObserver(e=>{visible=e[0].isIntersecting;sigue()}).observe(caja);
 document.addEventListener("visibilitychange",sigue);
 quieto.addEventListener("change",()=>{boton.hidden=quieto.matches;caja.classList.toggle("vive",!quieto.matches);sigue()});
 lienzo.addEventListener("webglcontextlost",()=>{parado=true;caja.classList.remove("listo","vive");boton.hidden=true});
 boton.hidden=quieto.matches;
 boton.addEventListener("click",()=>{parado=!parado;boton.textContent=parado?boton.dataset.seguir:boton.dataset.pausar;sigue()});
 sigue();
}).catch(()=>{});
})();
