// Genera las páginas estáticas en español e inglés. Uso: node fuente/generar.cjs
const fs = require('fs'), path = require('path');
const mapa = require('./mapa.json'), cfg = require('./config.cjs');
const raiz = path.join(__dirname, '..');
const RUC = '20616905245';

const rutas = {
  inicio: ['/', '/en.html'],
  ambulancia: ['/ambulancia-aerea.html', '/ambulancia-aerea-en.html'],
  charter: ['/vuelos-charter.html', '/vuelos-charter-en.html'],
  cotizar: ['/cotizar.html', '/cotizar-en.html'],
  legal: ['/legal.html', '/legal-en.html'],
  libro: ['/libro-reclamaciones.html', '/libro-reclamaciones-en.html'],
};
const ext = (u, s) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${s}</a>`;
const jet = `<svg class="jet" viewBox="0 0 200 200" aria-hidden="true"><path d="M100 8c6 9 9 24 9 42v30l78 36v10l-78-16-2 38 26 18v9l-33-8-33 8v-9l26-18-2-38-78 16v-10l78-36V50c0-18 3-33 9-42Z"/><path d="M114 122h9v24h-9zM77 122h9v24h-9z"/></svg>`;
const fotos = {
  jet: {
    src: 'https://upload.wikimedia.org/wikipedia/commons/f/fb/Cessna_Citation_Jet.jpg',
    alt: ['Avión ejecutivo Cessna Citation en vuelo', 'Cessna Citation business jet in flight'],
    autor: 'Marketingej', pag: 'https://commons.wikimedia.org/wiki/File:Cessna_Citation_Jet.jpg', lic: 'CC BY-SA 4.0', licu: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  cabina: {
    src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/69/AirAmbulanceCabin.JPG/1280px-AirAmbulanceCabin.JPG',
    alterna: 'https://upload.wikimedia.org/wikipedia/commons/6/69/AirAmbulanceCabin.JPG',
    alt: ['Cabina de un avión acondicionado como ambulancia', 'Aircraft cabin fitted out as an ambulance'],
    autor: 'YSSYguy', pag: 'https://commons.wikimedia.org/wiki/File:AirAmbulanceCabin.JPG', lic: 'CC BY-SA 3.0', licu: 'https://creativecommons.org/licenses/by-sa/3.0/',
  },
};

function pagina(clave, i) {
  const _ = (es, en) => (i ? en : es);
  const u = (k, h = '') => rutas[k][i] + h;
  const num = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, i ? ',' : ' ');
  const foto = (k, prioridad) => {
    const f = fotos[k];
    return `<figure class="photo">${jet}<img src="${f.src}"${f.alterna ? ` data-alterna="${f.alterna}"` : ''} alt="${f.alt[i]}" ${prioridad ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"><figcaption>${_('Imagen referencial', 'Reference image')}: ${ext(f.pag, f.autor)}, ${ext(f.licu, f.lic)}</figcaption></figure>`;
  };
  const lista = a => `<ul class="ticks">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
  const faq = a => a.map(([q, r]) => `<details><summary>${q}</summary><p>${r}</p></details>`).join('');
  const cierre = (h, p, s) => `<section class="cierre"><div class="wrap"><div><h2>${h}</h2><p>${p}</p></div><a class="btn claro" href="${u('cotizar')}${s ? `?servicio=${s}` : ''}">${_('Cotizar un vuelo', 'Request a quote')}</a></div></section>`;

  const etiquetas = { LIM: 'l', CUZ: 'l', AQP: 'l', IQT: 'l', PIU: 'r', TRU: 'l', JUL: 'r', PEM: 'l', TCQ: 'l', PCL: 'r', TPP: 'r', CJA: 'r', AYP: 'l' };
  const mapaSvg = `<figure class="mapa"><svg viewBox="0 0 ${mapa.W} ${mapa.H}" role="img" aria-label="${_('Mapa del Perú con la ruta elegida', 'Map of Peru with the selected route')}">
<rect class="mar" width="${mapa.W}" height="${mapa.H}"/>
<g class="vecinos">${mapa.vecinos.map(d => `<path d="${d}"/>`).join('')}</g>
<path class="peru" d="${mapa.peru}"/><path class="dep" d="${mapa.dep}"/>
<g class="grid">${mapa.grid.filter(g => g.t === 'h' || g.p < mapa.W - 40).map(g => g.t === 'v' ? `<path d="M${g.p} 0V${mapa.H}"/><text x="${g.p + 5}" y="${mapa.H - 8}">${i ? g.l.replace('O', 'W') : g.l}</text>` : `<path d="M0 ${g.p}H${mapa.W}"/><text x="6" y="${g.p - 5}">${g.l}</text>`).join('')}</g>
<path id="arco-guia"/><path id="arco" pathLength="1"/>
${mapa.aeropuertos.map(a => {
    const p = etiquetas[a.c] || 'r', x = p === 'l' ? -11 : p === 't' ? 0 : 11, y = p === 't' ? -13 : 5;
    return `<g class="apt${etiquetas[a.c] ? ' fijo' : ''}" data-c="${a.c}" transform="translate(${a.x} ${a.y})"><circle class="toque" r="13"/><circle class="aro" r="9"/><circle class="punto" r="3.6"/><text x="${x}" y="${y}" text-anchor="${p === 'l' ? 'end' : p === 't' ? 'middle' : 'start'}">${a.n}</text><title>${a.n} (${a.c})</title></g>`;
  }).join('\n')}
</svg><figcaption>${_('Toca un aeropuerto para fijar el origen y otro para el destino.', 'Tap one airport to set the origin and another for the destination.')}</figcaption></figure>`;

  const opciones = (sel, otro) => mapa.aeropuertos.map(a => `<option value="${a.c}"${a.c === sel ? ' selected' : ''}>${a.n} (${a.c})</option>`).join('') + (otro ? `<option value="OTRO">${_('Otra ciudad o país', 'Another city or country')}</option>` : '');
  const servicio = `<fieldset class="seg"><legend>${_('Servicio', 'Service')}</legend><label><input type="radio" name="servicio" value="ambulancia" checked><span>${_('Ambulancia aérea', 'Air ambulance')}</span></label><label><input type="radio" name="servicio" value="charter"><span>${_('Vuelo chárter', 'Charter flight')}</span></label></fieldset>`;
  const od = otro => `<div class="od"><label>${_('Origen', 'Origin')}<select name="origen">${opciones('CUZ', otro)}</select></label><button type="button" id="invertir" aria-label="${_('Invertir origen y destino', 'Swap origin and destination')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h15l-4-4M20 16H5l4 4"/></svg></button><label>${_('Destino', 'Destination')}<select name="destino">${opciones('LIM', otro)}</select></label></div>`;
  const lectura = `<dl class="lectura" id="lectura" aria-live="polite"><div><dt>${_('Línea recta', 'Straight line')}</dt><dd data-l="km">—</dd></div><div><dt>${_('En jet ligero', 'Light jet')}</dt><dd data-l="jet">—</dd></div><div><dt>${_('En turbohélice', 'Turboprop')}</dt><dd data-l="tur">—</dd></div></dl><p class="nota">${_('Tiempos referenciales a 700 y 450 km/h, más 20 minutos de maniobras. El operador define el tiempo real.', 'Reference times at 700 and 450 km/h plus 20 minutes for manoeuvring. The operator sets the actual time.')}</p>`;
  const error = '<p class="error" id="plan-error" role="alert" hidden></p>';

  const etapas = [
    [_('Solicitud', 'Request'), _('Defines el servicio, el trayecto y la fecha. Pedir una cotización no reserva el vuelo.', 'You set the service, route and date. Asking for a quote does not book the flight.')],
    [_('Evaluación', 'Assessment'), _('Se revisan los requisitos operativos. En un traslado médico, profesionales habilitados evalúan si el paciente puede volar.', 'Operational requirements are reviewed. For a medical transfer, licensed professionals assess whether the patient can fly.')],
    [_('Operador', 'Operator'), _('Se consulta a operadores aéreos y se verifican sus permisos, capacidad y disponibilidad.', 'Air operators are contacted and their permits, capability and availability are checked.')],
    [_('Cotización', 'Quote'), _('Recibes una propuesta con lo que incluye, sus condiciones y su vigencia.', 'You receive a proposal stating what it includes, its conditions and how long it is valid.')],
    [_('Confirmación', 'Confirmation'), _('El vuelo queda confirmado cuando aceptas el contrato y el operador valida la operación.', 'The flight is confirmed once you accept the contract and the operator validates the operation.')],
  ];
  const proceso = `<section class="proceso" id="proceso"><div class="wrap"><h2>${_('De la solicitud al despegue', 'From request to take-off')}</h2><ol class="ruta">${etapas.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol></div></section>`;
  const cotizacion = [
    _('Nombre del operador que realizará el vuelo', 'Name of the operator that will fly'),
    _('Precio total y moneda', 'Total price and currency'),
    _('Vigencia de la oferta', 'How long the offer is valid'),
    _('Condiciones de cambio', 'Conditions for changes'),
    _('Cancelación y reembolso', 'Cancellation and refunds'),
    _('Servicios incluidos y excluidos', 'Services included and excluded'),
  ];

  const P = {
    inicio: () => ({
      titulo: _('Ambulancias aéreas y vuelos chárter en el Perú', 'Air ambulances and charter flights in Peru'),
      desc: _('JETFAR Aviation coordina ambulancias aéreas y vuelos chárter en el Perú con operadores contratados.', 'JETFAR Aviation coordinates air ambulances and charter flights in Peru with contracted operators.'),
      html: `<section class="hero"><div class="wrap"><div class="hero-texto"><h1>${_('Ambulancias aéreas y vuelos chárter', 'Air ambulances and charter flights')}</h1><p class="lead">${_('Coordinamos tu traslado con operadores aéreos contratados, desde la solicitud hasta la confirmación del vuelo.', 'We coordinate your transfer with contracted air operators, from the request to flight confirmation.')}</p>
<form id="plan" class="plan" action="${u('cotizar')}" method="get">${servicio}${od(false)}${error}${lectura}<button class="btn">${_('Continuar con la cotización', 'Continue to the quote')}</button></form></div>${mapaSvg}</div></section>
<section class="servicios" id="servicios"><div class="wrap"><h2>${_('Dos servicios, dos formas de volar', 'Two services, two ways to fly')}</h2><div class="dos">
<article>${foto('cabina')}<h3>${_('Ambulancia aérea', 'Air ambulance')}</h3><p>${_('Traslados entre hospitales, evacuaciones y repatriaciones, sujetos a evaluación médica y operativa.', 'Hospital transfers, evacuations and repatriations, subject to medical and operational assessment.')}</p><a class="mas" href="${u('ambulancia')}">${_('Cómo se organiza un traslado médico', 'How a medical transfer is organised')}</a></article>
<article>${foto('jet')}<h3>${_('Vuelos chárter', 'Charter flights')}</h3><p>${_('Vuelos privados según tu fecha, tus pasajeros y los operadores disponibles.', 'Private flights based on your date, your passengers and available operators.')}</p><a class="mas" href="${u('charter')}">${_('Cómo se contrata un chárter', 'How to charter a flight')}</a></article></div></div></section>
${proceso}
<section id="nosotros"><div class="wrap lado"><div><h2>${_('Quién responde por cada parte', 'Who is responsible for each part')}</h2><p class="lead">${_('JETFAR coordina con aeronaves contratadas; no opera una flota propia.', 'JETFAR coordinates contracted aircraft; it does not operate its own fleet.')}</p></div>
<dl class="roles"><div><dt>JETFAR</dt><dd>${_('Recibe el requerimiento, consulta a los operadores, revisa sus condiciones y formaliza la contratación.', 'Takes the request, contacts operators, reviews their conditions and formalises the contract.')}</dd></div><div><dt>${_('Operador aéreo', 'Air operator')}</dt><dd>${_('Pone la aeronave y la tripulación, y realiza el vuelo con sus propios permisos.', 'Provides the aircraft and crew, and carries out the flight under its own permits.')}</dd></div><div><dt>${_('Equipo médico', 'Medical team')}</dt><dd>${_('Evalúa al paciente y decide las condiciones del traslado con el hospital de origen y el de destino.', 'Assesses the patient and decides the transfer conditions with the sending and receiving hospitals.')}</dd></div></dl></div></section>
<section class="gris"><div class="wrap lado"><div><h2>${_('Lo que debe decir tu cotización', 'What your quote must state')}</h2><p class="lead">${_('Revisa estos seis puntos antes de aceptar.', 'Check these six points before accepting.')}</p></div>${lista(cotizacion)}</div></section>
<section id="preguntas"><div class="wrap lado"><h2>${_('Preguntas frecuentes', 'Frequently asked questions')}</h2><div>${faq([
        [_('¿JETFAR tiene aviones propios?', 'Does JETFAR own aircraft?'), _('No. Trabaja con operadores aéreos contratados para cada servicio.', 'No. It works with air operators contracted for each service.')],
        [_('¿La solicitud confirma mi vuelo?', 'Does a request confirm my flight?'), _('No. El vuelo se confirma cuando hay disponibilidad, el operador lo valida y se firma el contrato.', 'No. The flight is confirmed when there is availability, the operator validates it and the contract is signed.')],
        [_('¿Puedo enviar una historia clínica por esta página?', 'Can I send medical records through this page?'), _('No. El sitio no recibe información clínica. El equipo médico la solicita directamente cuando evalúa el traslado.', 'No. This site does not receive clinical information. The medical team requests it directly when assessing the transfer.')],
        [_('¿Qué hago en una emergencia?', 'What should I do in an emergency?'), _('En el Perú llama al SAMU (106) o a los bomberos (116). Una cotización no reemplaza la atención de emergencia.', 'In Peru, call SAMU (106) or the fire service (116). A quote does not replace emergency care.')],
      ])}</div></div></section>${cierre(_('¿Ya tienes el trayecto?', 'Do you have your route?'), _('Prepara la solicitud en un minuto.', 'Prepare your request in a minute.'))}`,
    }),

    ambulancia: () => ({
      titulo: _('Ambulancia aérea', 'Air ambulance'),
      desc: _('Coordinación de traslados médicos entre hospitales, evacuaciones y repatriaciones.', 'Coordination of hospital transfers, evacuations and medical repatriations.'),
      html: `<section class="portada"><div class="wrap"><div><h1>${_('Ambulancia aérea', 'Air ambulance')}</h1><p class="lead">${_('Coordinación de traslados médicos con operadores contratados y profesionales habilitados.', 'Medical transfers coordinated with contracted operators and licensed professionals.')}</p><a class="btn claro" href="${u('cotizar')}?servicio=ambulancia">${_('Cotizar un traslado', 'Request a transfer quote')}</a></div>${foto('cabina', true)}</div></section>
<p class="aviso"><span class="wrap">${_('¿Es una emergencia? En el Perú llama ahora al <a href="tel:106">SAMU 106</a> o a los <a href="tel:116">bomberos 116</a>.', 'Is this an emergency? In Peru, call <a href="tel:106">SAMU 106</a> or the <a href="tel:116">fire service 116</a> now.')}</span></p>
<section><div class="wrap"><h2>${_('Cuándo se usa', 'When it is used')}</h2><div class="tres"><div><h3>${_('Entre hospitales', 'Between hospitals')}</h3><p>${_('El paciente necesita atención que su hospital no puede darle y otro establecimiento acepta recibirlo.', 'The patient needs care their hospital cannot provide and another facility agrees to receive them.')}</p></div><div><h3>${_('Evacuación', 'Evacuation')}</h3><p>${_('El paciente está en una zona alejada y debe llegar a un establecimiento con mayor capacidad.', 'The patient is in a remote area and must reach a better equipped facility.')}</p></div><div><h3>${_('Repatriación', 'Repatriation')}</h3><p>${_('El paciente vuelve a su país o ciudad para continuar el tratamiento. Requiere coordinar documentos de viaje.', 'The patient returns to their home country or city to continue treatment. Travel documents must be arranged.')}</p></div></div></div></section>
<section class="proceso"><div class="wrap"><h2>${_('Un traslado, tres responsables', 'One transfer, three responsible teams')}</h2><ol class="ruta tres-pasos"><li><h3>${_('Hospital de origen', 'Sending hospital')}</h3><p>${_('Evalúa al paciente, define las condiciones del traslado y prepara su salida.', 'Assesses the patient, sets the transfer conditions and prepares departure.')}</p></li><li><h3>${_('Traslado', 'Transfer')}</h3><p>${_('El operador realiza el vuelo y el equipo médico acompaña al paciente según el servicio contratado.', 'The operator carries out the flight and the medical team accompanies the patient as contracted.')}</p></li><li><h3>${_('Hospital de destino', 'Receiving hospital')}</h3><p>${_('Confirma que puede recibirlo y continúa la atención desde la llegada.', 'Confirms it can receive the patient and continues care on arrival.')}</p></li></ol></div></section>
<section><div class="wrap lado"><div><h2>${_('Ten esto a la mano', 'Have this ready')}</h2><p class="lead">${_('Con estos datos se puede empezar a buscar operador.', 'With these details the operator search can begin.')}</p></div><div>${lista([_('Ciudad y hospital de origen', 'City and sending hospital'), _('Ciudad y hospital que acepta al paciente', 'City and hospital accepting the patient'), _('Fecha y hora en que puede viajar', 'Date and time the patient can travel'), _('Número de acompañantes', 'Number of companions'), _('Si hace falta ambulancia terrestre en cada ciudad', 'Whether a ground ambulance is needed in each city')])}<p class="nota">${_('No envíes diagnósticos ni historias clínicas por este sitio. El equipo médico los pide directamente.', 'Do not send diagnoses or medical records through this site. The medical team requests them directly.')}</p></div></div></section>${cierre(_('Prepara la solicitud de traslado', 'Prepare the transfer request'), _('Solo pide datos del viaje, no del paciente.', 'It only asks about the trip, not the patient.'), 'ambulancia')}`,
    }),

    charter: () => {
      const altos = mapa.aeropuertos.filter(a => a.m > 2000).sort((a, b) => b.m - a.m);
      return {
        titulo: _('Vuelos chárter', 'Charter flights'),
        desc: _('Coordinación de vuelos privados en el Perú con operadores contratados.', 'Private flight coordination in Peru with contracted operators.'),
        html: `<section class="portada"><div class="wrap"><div><h1>${_('Vuelos chárter', 'Charter flights')}</h1><p class="lead">${_('Un avión contratado para tu grupo, en la fecha y la ruta que necesitas.', 'An aircraft contracted for your group, on the date and route you need.')}</p><a class="btn claro" href="${u('cotizar')}?servicio=charter">${_('Cotizar un chárter', 'Request a charter quote')}</a></div>${foto('jet', true)}</div></section>
<section><div class="wrap"><h2>${_('Qué define el avión y el precio', 'What determines the aircraft and price')}</h2><div class="tres"><div><h3>${_('Ruta', 'Route')}</h3><p>${_('La distancia, la pista y la altitud de cada aeropuerto limitan qué aeronaves pueden operar.', 'Distance, runway and airport elevation limit which aircraft can operate.')}</p></div><div><h3>${_('Pasajeros y carga', 'Passengers and load')}</h3><p>${_('El número de personas y el equipaje definen el tamaño de la cabina y el peso de despegue.', 'The number of people and their luggage define cabin size and take-off weight.')}</p></div><div><h3>${_('Fechas', 'Dates')}</h3><p>${_('Un margen de días amplía las opciones. Si el avión espera o vuelve vacío, también influye en el precio.', 'Flexible dates open up options. Aircraft waiting time or an empty return also affects the price.')}</p></div></div></div></section>
<section class="gris"><div class="wrap lado"><div><h2>${_('Volar a la sierra exige más', 'Flying to the Andes demands more')}</h2><p class="lead">${_('A mayor altitud el aire es menos denso y el avión puede despegar con menos peso. Por eso un mismo grupo puede necesitar otra aeronave en Juliaca que en Lima.', 'At higher elevations the air is thinner and an aircraft can take off with less weight. The same group may need a different aircraft in Juliaca than in Lima.')}</p></div><table class="altura"><caption>${_('Altitud del aeropuerto, en metros sobre el nivel del mar', 'Airport elevation, in metres above sea level')}</caption><tbody>${altos.map(a => `<tr><th scope="row">${a.n}</th><td><span style="width:${(a.m / 40).toFixed(1)}%"></span></td><td>${num(a.m)}</td></tr>`).join('')}</tbody></table></div></section>
<section><div class="wrap lado"><div><h2>${_('Lo que debe decir tu cotización', 'What your quote must state')}</h2><p class="lead">${_('Revisa estos seis puntos antes de aceptar.', 'Check these six points before accepting.')}</p></div>${lista(cotizacion)}</div></section>${cierre(_('Prepara la solicitud de tu vuelo', 'Prepare your flight request'), _('Elige ruta, fecha y pasajeros.', 'Choose route, date and passengers.'), 'charter')}`,
      };
    },

    cotizar: () => ({
      titulo: _('Cotizar un vuelo', 'Request a quote'),
      desc: _('Prepara tu solicitud de cotización de ambulancia aérea o vuelo chárter.', 'Prepare your air ambulance or charter flight quote request.'),
      html: `<section class="cotizar"><div class="wrap"><div class="cotizar-form"><h1>${_('Cotizar un vuelo', 'Request a quote')}</h1><p class="lead">${_('Completa el trayecto y obtén una hoja de solicitud. No reserva el vuelo.', 'Fill in the trip and get a request sheet. It does not book the flight.')}</p>
<form id="plan" class="plan" data-modo="completo" novalidate>${servicio}
<fieldset class="seg"><legend>${_('Trayecto', 'Trip')}</legend><label><input type="radio" name="tramo" value="ida" checked><span>${_('Solo ida', 'One way')}</span></label><label><input type="radio" name="tramo" value="vuelta"><span>${_('Ida y vuelta', 'Round trip')}</span></label></fieldset>
${od(true)}<div class="par"><label data-si="origen=OTRO" hidden>${_('Ciudad de origen', 'Origin city')}<input name="origenOtro" maxlength="60" autocomplete="off"></label><label data-si="destino=OTRO" hidden>${_('Ciudad de destino', 'Destination city')}<input name="destinoOtro" maxlength="60" autocomplete="off"></label></div>
<div class="par"><label>${_('Fecha de salida', 'Departure date')}<input type="date" name="fecha"></label><label>${_('Margen de fechas', 'Date flexibility')}<select name="margen"><option>${_('Fecha exacta', 'Exact date')}</option><option>${_('Un día antes o después', 'One day either side')}</option><option>${_('Tres días antes o después', 'Three days either side')}</option></select></label><label data-si="tramo=vuelta" hidden>${_('Fecha de regreso', 'Return date')}<input type="date" name="regreso"></label></div>
<div data-si="servicio=ambulancia"><div class="par"><label>${_('Acompañantes', 'Companions')}<select name="acompanantes">${[0, 1, 2, 3, 4].map(n => `<option${n === 1 ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div><fieldset class="checks"><legend>${_('Ambulancia terrestre', 'Ground ambulance')}</legend><label><input type="checkbox" name="tierraOrigen">${_('En la ciudad de origen', 'In the origin city')}</label><label><input type="checkbox" name="tierraDestino">${_('En la ciudad de destino', 'In the destination city')}</label></fieldset></div>
<div data-si="servicio=charter" hidden class="par"><label>${_('Pasajeros', 'Passengers')}<select name="pasajeros">${Array.from({ length: 30 }, (x, n) => `<option${n === 3 ? ' selected' : ''}>${n + 1}</option>`).join('')}<option>${_('Más de 30', 'More than 30')}</option></select></label><label>${_('Equipaje', 'Luggage')}<select name="equipaje"><option>${_('De mano', 'Cabin bags')}</option><option selected>${_('Una maleta por persona', 'One suitcase per person')}</option><option>${_('Carga voluminosa o especial', 'Bulky or special items')}</option></select></label></div>
${error}${lectura}<button class="btn">${_('Ver mi solicitud', 'View my request')}</button><p class="nota">${_('No escribas datos personales ni médicos. Nada de lo que elijas se guarda.', 'Do not enter personal or medical data. Nothing you choose is stored.')}</p></form></div>${mapaSvg}</div></section>
<section id="hoja" class="hoja" tabindex="-1" aria-labelledby="hoja-t" hidden><div class="wrap"><div class="papel"><header><h2 id="hoja-t">${_('Solicitud de cotización', 'Quote request')}</h2><p>JETFAR Aviation · RUC ${RUC}</p></header><dl></dl><p class="nota">${_('Esta hoja no es una reserva ni confirma disponibilidad.', 'This sheet is not a booking and does not confirm availability.')}</p></div>
<div class="acciones">${cfg.whatsapp ? `<a class="btn" id="enviar-wa" data-a="${cfg.whatsapp}" target="_blank" rel="noopener noreferrer">${_('Enviar por WhatsApp', 'Send by WhatsApp')}</a>` : ''}${cfg.correo ? `<a class="btn" id="enviar-correo" data-a="${cfg.correo}">${_('Enviar por correo', 'Send by email')}</a>` : ''}<button type="button" class="btn linea" id="copiar">${_('Copiar texto', 'Copy text')}</button><button type="button" class="btn linea" id="imprimir">${_('Imprimir o guardar PDF', 'Print or save PDF')}</button><span id="copiado" role="status"></span></div>${cfg.whatsapp || cfg.correo ? '' : `<p class="nota">${_('La recepción en línea todavía no está habilitada. Conserva esta hoja para entregarla cuando se publique el canal de contacto.', 'Online intake is not enabled yet. Keep this sheet until the contact channel is published.')}</p>`}</div></section>`,
    }),

    legal: () => ({
      titulo: _('Normativa e información legal', 'Regulations and legal information'),
      desc: _('Autoridades, privacidad, cookies, términos y créditos de JETFAR Aviation.', 'Authorities, privacy, cookies, terms and credits for JETFAR Aviation.'),
      html: `<section class="simple"><div class="wrap"><h1>${_('Normativa e información legal', 'Regulations and legal information')}</h1><p class="lead">${_('Citar una norma no significa que JETFAR cuente con una autorización o acreditación.', 'Citing a regulation does not mean JETFAR holds an authorisation or accreditation.')}</p></div></section>
<section id="normativa"><div class="wrap"><h2>${_('Autoridades y normas', 'Authorities and regulations')}</h2><dl class="roles ancho">${[
        ['DGAC / MTC', _('Autoridad de aviación civil. Ley 27261 y regulaciones aeronáuticas de cada modalidad. Los permisos y certificados corresponden al operador que realiza el vuelo.', 'Civil aviation authority. Law 27261 and the aviation regulations for each type of service. Permits and certificates belong to the operator carrying out the flight.'), 'https://www.gob.pe/mtc'],
        ['ANPD', _('Protección de datos personales. Ley 29733 y D.S. 016-2024-JUS, con protección especial para los datos de salud.', 'Personal data protection. Law 29733 and D.S. 016-2024-JUS, with special protection for health data.'), 'https://www.gob.pe/anpd'],
        ['Indecopi', _('Protección al consumidor y Libro de Reclamaciones.', 'Consumer protection and the Complaints Book.'), 'https://www.gob.pe/indecopi'],
        ['SUSALUD', _('Reclamos por prestaciones de salud, que se presentan ante el establecimiento que atendió al paciente.', 'Complaints about healthcare services, which are filed with the facility that treated the patient.'), 'https://www.gob.pe/susalud'],
      ].map(([a, b, c]) => `<div><dt>${a}</dt><dd>${b} ${ext(c, _('Sitio oficial', 'Official site'))}</dd></div>`).join('')}</dl></div></section>
<section class="gris"><div class="wrap"><h2>${_('Uso de este sitio', 'Using this site')}</h2><div class="textos">
<details id="privacidad" open><summary>${_('Privacidad y protección de datos', 'Privacy and data protection')}</summary><p>${_('Este sitio no solicita datos personales ni procesa pagos. El planificador funciona en tu navegador y no guarda lo que eliges. El proveedor de alojamiento y Wikimedia, que sirve las fotografías, pueden recibir información técnica de la conexión. Marco de referencia: Ley 29733 y D.S. 016-2024-JUS.', 'This site does not request personal data or process payments. The planner runs in your browser and does not store your choices. The hosting provider and Wikimedia, which serves the photographs, may receive technical connection data. Reference framework: Law 29733 and D.S. 016-2024-JUS.')}</p></details>
<details id="cookies"><summary>${_('Política de cookies', 'Cookie policy')}</summary><p>${_('Usamos una cookie necesaria (cps_consent_v2) que recuerda durante 180 días si aceptaste o rechazaste las cookies opcionales. Hoy no instalamos ninguna opcional. Puedes cambiar tu decisión en «Configurar cookies», al pie de la página. El idioma que eliges se guarda en tu navegador; si no eliges, se usa el idioma del navegador y, en su defecto, el país aproximado que informa el proveedor de alojamiento. No pedimos tu ubicación.', 'We use one necessary cookie (cps_consent_v2) that remembers for 180 days whether you accepted or rejected optional cookies. We currently install no optional cookies. You can change your decision under “Cookie settings” in the footer. Your chosen language is stored in your browser; if you have not chosen one, we use the browser language or, failing that, the approximate country reported by the hosting provider. We do not request your location.')}</p></details>
<details id="terminos"><summary>${_('Términos de uso', 'Terms of use')}</summary><p>${_('El contenido informa sobre las actividades de JETFAR E.I.R.L. Las fotografías son referenciales y no muestran aeronaves, pacientes ni instalaciones propias. Las distancias y los tiempos de vuelo son estimaciones. La hoja de solicitud no es un contrato ni una reserva: la disponibilidad, los permisos, los seguros y la capacidad del operador se verifican antes de confirmar cualquier vuelo.', 'The content describes the activities of JETFAR E.I.R.L. Photographs are for reference and do not show its own aircraft, patients or facilities. Distances and flight times are estimates. The request sheet is not a contract or a booking: availability, permits, insurance and operator capability are verified before any flight is confirmed.')}</p></details>
<details id="accesibilidad"><summary>${_('Accesibilidad', 'Accessibility')}</summary><p>${_('El sitio se puede usar con teclado, tiene encabezados y etiquetas de formulario, se adapta al tamaño de pantalla y respeta la preferencia de movimiento reducido. No declaramos una certificación.', 'The site works with a keyboard, has headings and form labels, adapts to screen size and respects the reduced motion preference. We do not claim any certification.')}</p></details>
<details id="creditos"><summary>${_('Créditos', 'Credits')}</summary><p>${Object.values(fotos).map(f => `${f.alt[i]}: ${ext(f.pag, f.autor)}, ${ext(f.licu, f.lic)}.`).join('<br>')}<br>${_('Mapa: Natural Earth (dominio público) y DataMaps (MIT). Aeropuertos: OpenFlights. Tipografía: Archivo (OFL).', 'Map: Natural Earth (public domain) and DataMaps (MIT). Airports: OpenFlights. Typeface: Archivo (OFL).')}</p></details></div></div></section>`,
    }),

    libro: () => {
      const campo = (s, c = '') => `<div class="${c}"><span>${s}</span></div>`;
      return {
        titulo: _('Libro de Reclamaciones', 'Complaints Book'),
        desc: _('Hoja de reclamación de JETFAR Aviation.', 'JETFAR Aviation complaint form.'),
        html: `<section class="simple"><div class="wrap"><h1>${_('Libro de Reclamaciones', 'Complaints Book')}</h1><p class="lead">${_('Así es la hoja de reclamación y así se atiende un reclamo o una queja.', 'This is the complaint form and how a claim or complaint is handled.')}</p><p class="alerta">${_('La recepción electrónica todavía no está habilitada. Esta página muestra el formato: no registra reclamos ni recibe datos personales.', 'Electronic intake is not enabled yet. This page shows the format: it does not register complaints or receive personal data.')}</p></div></section>
<section class="libro"><div class="wrap"><div class="papel hr"><header><h2>${_('Hoja de reclamación', 'Complaint form')}</h2><p>JETFAR E.I.R.L. · RUC ${RUC}<br>${cfg.domicilio || _('Domicilio por confirmar', 'Registered address to be confirmed')}</p><p>${_('Número y fecha: se asignan al registrar', 'Number and date: assigned on registration')}</p></header>
<h3>${_('1. Identificación del consumidor', '1. Consumer details')}</h3><div class="campos">${campo(_('Nombres y apellidos', 'Full name'), 'w2')}${campo(_('DNI, CE o pasaporte', 'ID or passport'))}${campo(_('Domicilio', 'Address'), 'w2')}${campo(_('Teléfono', 'Telephone'))}${campo(_('Correo electrónico', 'Email'), 'w2')}${campo(_('Madre, padre o representante, si es menor', 'Parent or representative, if a minor'))}</div>
<h3>${_('2. Bien contratado', '2. Product or service')}</h3><div class="campos">${campo(_('Producto o servicio', 'Product or service'))}${campo(_('Monto reclamado', 'Amount claimed'))}${campo(_('Descripción', 'Description'))}</div>
<h3>${_('3. Detalle y pedido', '3. Details and request')}</h3><div class="campos">${campo(_('Reclamo o queja', 'Claim or complaint'))}${campo(_('Detalle', 'Details'), 'w2 alto')}${campo(_('Pedido del consumidor', 'Consumer’s request'), 'w3 alto')}</div>
<h3>${_('4. Respuesta del proveedor', '4. Provider’s response')}</h3><div class="campos">${campo(_('Acciones adoptadas', 'Actions taken'), 'w2 alto')}${campo(_('Fecha de respuesta', 'Response date'), 'alto')}</div></div>
<aside><h3>${_('Reclamo', 'Claim')}</h3><p>${_('Disconformidad con el producto o el servicio contratado.', 'Dissatisfaction with the product or service itself.')}</p><h3>${_('Queja', 'Complaint')}</h3><p>${_('Malestar por la atención recibida, no por el producto o servicio.', 'Dissatisfaction with customer care, not with the product or service.')}</p><h3>${_('Plazo de respuesta', 'Response time')}</h3><p>${_('Máximo 15 días hábiles, sin prórroga.', 'No more than 15 business days, not extendable.')}</p><h3>${_('Reclamos de salud', 'Healthcare complaints')}</h3><p>${_('Se presentan en el Libro de Reclamaciones en Salud del establecimiento que atendió al paciente.', 'These are filed in the healthcare complaints book of the facility that treated the patient.')} ${ext('https://www.gob.pe/susalud', 'SUSALUD')}</p><h3>${_('Tus datos', 'Your data')}</h3><p>${_('Antes de habilitar el canal se informará quién trata tus datos, para qué, por cuánto tiempo y cómo ejercer tus derechos ARCO.', 'Before intake opens, we will state who processes your data, why, for how long and how to exercise your data rights.')} <a href="${u('legal', '#privacidad')}">${_('Privacidad', 'Privacy')}</a></p><p>${ext('https://consumidor.gob.pe/libro-de-reclamaciones/', _('Guía oficial de Indecopi', 'Official Indecopi guidance'))}</p></aside></div></section>`,
      };
    },
  };

  const p = P[clave]();
  const enlaces = [['ambulancia', _('Ambulancia aérea', 'Air ambulance')], ['charter', _('Vuelos chárter', 'Charter flights')], ['proceso', _('Cómo trabajamos', 'How we work')], ['legal', _('Normativa', 'Regulations')]]
    .map(([k, s]) => `<a href="${k === 'proceso' ? u('inicio', '#proceso') : u(k)}"${k === clave ? ' aria-current="page"' : ''}>${s}</a>`).join('');
  const idioma = ['es', 'en'].map((l, n) => `<a href="${rutas[clave][n]}?lang=${l}" data-language="${l}" lang="${l}" hreflang="${l}"${n === i ? ' aria-current="true"' : ''}>${['Español', 'English'][n]}</a>`).join('');
  const conMapa = clave === 'inicio' || clave === 'cotizar';
  const contacto = [cfg.domicilio, cfg.telefono && `<a href="tel:${cfg.telefono.replace(/[^+\d]/g, '')}">${cfg.telefono}</a>`, cfg.correo && `<a href="mailto:${cfg.correo}">${cfg.correo}</a>`].filter(Boolean).map(x => `<p>${x}</p>`).join('');

  return `<!doctype html>
<html lang="${_('es', 'en')}" data-es="${rutas[clave][0]}" data-en="${rutas[clave][1]}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>${p.titulo} | JETFAR Aviation</title><meta name="description" content="${p.desc}"><meta name="theme-color" content="#091D33">
<link rel="icon" href="/assets/icono.svg" type="image/svg+xml"><link rel="preload" href="/assets/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/design-system/tokens.css"><link rel="stylesheet" href="/estilo.css"></head>
<body class="p-${clave}"><a class="skip" href="#main">${_('Ir al contenido', 'Skip to content')}</a>
<header class="cab"><div class="wrap"><a href="${u('inicio')}" class="brand">JETFAR <span>Aviation</span></a><nav id="nav" aria-label="${_('Navegación principal', 'Main navigation')}">${enlaces}</nav><details id="language-menu" class="idioma"><summary aria-label="${_('Idioma: español', 'Language: English')}">${_('ES', 'EN')}</summary><div>${idioma}</div></details><a class="btn cta" href="${u('cotizar')}"${clave === 'cotizar' ? ' aria-current="page"' : ''}>${_('Cotizar', 'Get a quote')}</a><button class="menu" type="button" aria-expanded="false" aria-controls="nav">${_('Menú', 'Menu')}</button></div></header>
<main id="main">
${p.html}
</main>
<footer class="pie"><div class="wrap"><div><p class="brand">JETFAR <span>Aviation</span></p><p>JETFAR E.I.R.L.<br>RUC ${RUC} · ${_('Perú', 'Peru')}</p>${contacto}</div><div><h2>${_('Servicios', 'Services')}</h2><a href="${u('ambulancia')}">${_('Ambulancia aérea', 'Air ambulance')}</a><a href="${u('charter')}">${_('Vuelos chárter', 'Charter flights')}</a><a href="${u('cotizar')}">${_('Cotizar un vuelo', 'Request a quote')}</a><a href="${u('inicio', '#preguntas')}">${_('Preguntas frecuentes', 'FAQ')}</a></div><div><h2>${_('Información legal', 'Legal information')}</h2><a href="${u('legal', '#privacidad')}">${_('Privacidad', 'Privacy')}</a><a href="${u('legal', '#terminos')}">${_('Términos de uso', 'Terms of use')}</a><a href="${u('legal', '#accesibilidad')}">${_('Accesibilidad', 'Accessibility')}</a><a href="${u('legal', '#creditos')}">${_('Créditos', 'Credits')}</a><button type="button" id="cookie-settings">${_('Configurar cookies', 'Cookie settings')}</button></div><a class="libro-enlace" href="${u('libro')}"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 8c-3-2.5-7-3-12-3v19c5 0 9 .5 12 3 3-2.5 7-3 12-3V5c-5 0-9 .5-12 3Zm0 0v19"/></svg>${_('Libro de Reclamaciones', 'Complaints Book')}</a></div><p class="wrap copy">© 2026 JETFAR E.I.R.L.</p></footer>
<aside id="cookie-banner" class="cookies" aria-label="Cookies" hidden><p>${_('Usamos solo cookies necesarias. Puedes aceptar o rechazar las opcionales y cambiar tu decisión cuando quieras.', 'We only use necessary cookies. You can accept or reject optional ones and change your mind at any time.')} <a href="${u('legal', '#cookies')}">${_('Política de cookies', 'Cookie policy')}</a></p><div><button id="cookie-reject" type="button">${_('Rechazar', 'Reject')}</button><button id="cookie-accept" type="button">${_('Aceptar', 'Accept')}</button></div></aside>
${conMapa ? `<script>window.JETFAR=${JSON.stringify(mapa.aeropuertos)}</script>\n` : ''}<script src="/app.js"></script><script src="/locale.js"></script></body></html>
`;
}

for (const [clave, r] of Object.entries(rutas)) r.forEach((ruta, i) => {
  fs.writeFileSync(path.join(raiz, ruta === '/' ? 'index.html' : ruta.slice(1)), pagina(clave, i));
});
console.log('12 páginas generadas');
