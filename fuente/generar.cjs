// Genera las páginas estáticas en español e inglés. Uso: node fuente/generar.cjs
const fs = require('fs'), path = require('path');
const mapa = require('./mapa.json'), { sitio, publicado, datos } = require('./config.cjs');
const raiz = path.join(__dirname, '..');
const dato = k => datos[k].trim();
const rad = g => g * Math.PI / 180;
// Misma fórmula que app.js
const distancia = (a, b) => 12742 * Math.asin(Math.sqrt(Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2));
const RUC = '20616905245';

const rutas = {
  inicio: ['/', '/en.html'],
  aeromedico: ['/traslado-aeromedico.html', '/traslado-aeromedico-en.html'],
  charter: ['/vuelos-charter.html', '/vuelos-charter-en.html'],
  cotizar: ['/cotizar.html', '/cotizar-en.html'],
  legal: ['/legal.html', '/legal-en.html'],
  libro: ['/libro-reclamaciones.html', '/libro-reclamaciones-en.html'],
};
const ext = (u, s) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${s}</a>`;
const jet = `<svg class="jet" viewBox="0 0 200 200" aria-hidden="true"><path d="M100 8c6 9 9 24 9 42v30l78 36v10l-78-16-2 38 26 18v9l-33-8-33 8v-9l26-18-2-38-78 16v-10l78-36V50c0-18 3-33 9-42Z"/><path d="M114 122h9v24h-9zM77 122h9v24h-9z"/></svg>`;
const fotos = {
  jet: {
    src: '/assets/jet.webp',
    alt: ['Avión ejecutivo Cessna Citation en vuelo', 'Cessna Citation business jet in flight'],
    autor: 'Marketingej', pag: 'https://commons.wikimedia.org/wiki/File:Cessna_Citation_Jet.jpg', lic: 'CC BY-SA 4.0', licu: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  cabina: {
    src: '/assets/cabina.webp',
    alt: ['Cabina de avión equipada para traslado médico', 'Aircraft cabin equipped for medical transfer'],
    autor: 'YSSYguy', pag: 'https://commons.wikimedia.org/wiki/File:AirAmbulanceCabin.JPG', lic: 'CC BY-SA 3.0', licu: 'https://creativecommons.org/licenses/by-sa/3.0/',
  },
  condor: {
    src: '/assets/condor.webp',
    alt: ['Cóndor andino en vuelo sobre el cañón del Colca', 'Andean condor flying over the Colca Canyon'],
    autor: 'Thomas Fuhrmann', pag: 'https://commons.wikimedia.org/wiki/File:Andean_condor_(Vultur_gryphus)_at_Colca_Canyon.jpg', lic: 'CC BY-SA 4.0', licu: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  machu: {
    src: '/assets/machu-picchu.webp',
    alt: ['Machu Picchu y la montaña Huayna Picchu', 'Machu Picchu and Huayna Picchu mountain'],
    autor: 'Zielonamapa.pl', pag: 'https://commons.wikimedia.org/wiki/File:Machu_Picchu,_Peru_(2018).jpg', lic: 'CC BY-SA 2.0', licu: 'https://creativecommons.org/licenses/by-sa/2.0/',
  },
  guacamayos: {
    src: '/assets/guacamayos.webp',
    alt: ['Guacamayos rojos en una collpa de la selva peruana', 'Red-and-green macaws at a clay lick in the Peruvian rainforest'],
    autor: 'Ricardo Sánchez', pag: 'https://commons.wikimedia.org/wiki/File:Ara_chloropterus_-Peru_-clay_lick-8.jpg', lic: 'CC BY 2.0', licu: 'https://creativecommons.org/licenses/by/2.0/',
  },
  titicaca: {
    src: '/assets/titicaca.webp',
    alt: ['Amanecer en el lago Titicaca', 'Sunrise over Lake Titicaca'],
    autor: 'Diego Delso', pag: 'https://commons.wikimedia.org/wiki/File:Amanecer_en_el_lago_Titicaca,_Puno,_Per%C3%BA,_2015-08-01,_DD_06.JPG', lic: 'CC BY-SA 4.0', licu: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  salinas: {
    src: '/assets/salinas.webp',
    alt: ['Camélidos andinos junto a la laguna de Salinas', 'Andean camelids beside the Salinas lagoon'],
    autor: 'Diego Delso', pag: 'https://commons.wikimedia.org/wiki/File:Vicu%C3%B1as_(Vicugna_vicugna),_Laguna_de_Salinas,_Arequipa,_Per%C3%BA,_2015-08-02,_DD_45.JPG', lic: 'CC BY-SA 4.0', licu: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  ballestas: {
    src: '/assets/ballestas.webp',
    alt: ['Lobo marino en las islas Ballestas', 'Sea lion on the Ballestas Islands'],
    autor: 'Wer-Al Zwowe', pag: 'https://commons.wikimedia.org/wiki/File:South_American_sea_lion_at_the_Ballestas_Islands.JPG', lic: 'CC BY-SA 3.0', licu: 'https://creativecommons.org/licenses/by-sa/3.0/',
  },
};

function pagina(clave, i) {
  const _ = (es, en) => (i ? en : es);
  const u = (k, h = '') => rutas[k][i] + h;
  const num = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, i ? ',' : ' ');
  const foto = (k, prioridad) => {
    const f = fotos[k];
    return `<figure class="photo">${jet}<img src="${f.src}" alt="${f.alt[i]}" ${prioridad ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"><figcaption>${_('Imagen referencial', 'Reference image')}: ${ext(f.pag, f.autor)}, ${ext(f.licu, f.lic)}</figcaption></figure>`;
  };
  const lista = a => `<ul class="ticks">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
  const faq = a => a.map(([q, r]) => `<details><summary>${q}</summary><p>${r}</p></details>`).join('');
  const cierre = (h, p, s) => `<section class="cierre"><div class="wrap"><div><h2>${h}</h2><p>${p}</p></div><a class="btn claro" href="${u('cotizar')}${s ? `?servicio=${s}` : ''}">${s === 'aeromedico' ? _('Cotizar un traslado', 'Request a transfer quote') : _('Cotizar un vuelo', 'Request a quote')}</a></div></section>`;

  const etiquetas = { LIM: 'l', CUZ: 'l', AQP: 'l', IQT: 'l', PIU: 'r', TRU: 'l', JUL: 'r', PEM: 'l', TCQ: 'l', PCL: 'r', TPP: 'r', CJA: 'r', AYP: 'l' };
  const planeta = `<div class="planeta" aria-hidden="true"><canvas></canvas><svg viewBox="0 0 100 100"><g class="estela"></g><g class="nave"><path d="M100 8c6 9 9 24 9 42v30l78 36v10l-78-16-2 38 26 18v9l-33-8-33 8v-9l26-18-2-38-78 16v-10l78-36V50c0-18 3-33 9-42Z" transform="translate(-100 -100)"/></g></svg></div>`;
  const mapaSvg = (conPlaneta) => `<figure class="mapa">${conPlaneta ? planeta : ''}<svg class="pais" viewBox="0 0 ${mapa.W} ${mapa.H}" role="img" aria-label="${_('Mapa del Perú con la ruta elegida', 'Map of Peru with the selected route')}">
<rect class="mar" width="${mapa.W}" height="${mapa.H}"/>
<g class="vecinos">${mapa.vecinos.map(d => `<path d="${d}"/>`).join('')}</g>
<path class="peru" d="${mapa.peru}"/><path class="dep" d="${mapa.dep}"/>
<g class="grid">${mapa.grid.filter(g => g.t === 'h' || g.p < mapa.W - 40).map(g => g.t === 'v' ? `<path d="M${g.p} 0V${mapa.H}"/><text x="${g.p + 5}" y="${mapa.H - 8}">${i ? g.l.replace('O', 'W') : g.l}</text>` : `<path d="M0 ${g.p}H${mapa.W}"/><text x="6" y="${g.p - 5}">${g.l}</text>`).join('')}</g>
<path id="arco-guia"/><path id="arco" pathLength="1"/>
${mapa.aeropuertos.map(a => {
    const p = etiquetas[a.c] || 'r', x = p === 'l' ? -11 : p === 't' ? 0 : 11, y = p === 't' ? -13 : 5;
    return `<g class="apt${etiquetas[a.c] ? ' fijo' : ''}" data-c="${a.c}" transform="translate(${a.x} ${a.y})"><circle class="toque" r="13"/><circle class="aro" r="9"/><circle class="punto" r="3.6"/><text x="${x}" y="${y}" text-anchor="${p === 'l' ? 'end' : p === 't' ? 'middle' : 'start'}">${a.n}</text><title>${a.n} (${a.c})</title></g>`;
  }).join('\n')}
</svg><figcaption><span>${_('Toca un aeropuerto para fijar el origen y otro para el destino.', 'Tap one airport to set the origin and another for the destination.')}</span>${conPlaneta ? `<button type="button" id="pausa" data-pausar="${_('Detener el planeta', 'Stop the planet')}" data-seguir="${_('Girar el planeta', 'Spin the planet')}" hidden>${_('Detener el planeta', 'Stop the planet')}</button>` : ''}</figcaption></figure>`;

  const opciones = (sel, otro) => mapa.aeropuertos.map(a => `<option value="${a.c}"${a.c === sel ? ' selected' : ''}>${a.n} (${a.c})</option>`).join('') + (otro ? `<option value="OTRO">${_('Otra ciudad o país', 'Another city or country')}</option>` : '');
  const servicio = `<fieldset class="seg"><legend>${_('Servicio', 'Service')}</legend><label><input type="radio" name="servicio" value="aeromedico" checked><span>${_('Traslado aeromédico', 'Aeromedical transfer')}</span></label><label><input type="radio" name="servicio" value="charter"><span>${_('Vuelo chárter', 'Charter flight')}</span></label></fieldset>`;
  const od = otro => `<div class="od"><label>${_('Origen', 'Origin')}<select name="origen">${opciones('CUZ', otro)}</select></label><button type="button" id="invertir" aria-label="${_('Invertir origen y destino', 'Swap origin and destination')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h15l-4-4M20 16H5l4 4"/></svg></button><label>${_('Destino', 'Destination')}<select name="destino">${opciones('LIM', otro)}</select></label></div>`;
  const lectura = `<dl class="lectura" id="lectura" aria-live="polite"><div><dt>${_('Línea recta', 'Straight line')}</dt><dd data-l="km">—</dd></div><div><dt>${_('En jet ligero', 'Light jet')}</dt><dd data-l="jet">—</dd></div><div><dt>${_('En turbohélice', 'Turboprop')}</dt><dd data-l="tur">—</dd></div></dl><p class="nota">${_('Tiempos referenciales a 700 y 450 km/h, más 20 minutos de maniobras. El tiempo real se confirma en la cotización.', 'Reference times at 700 and 450 km/h plus 20 minutes for manoeuvring. The actual time is confirmed in the quote.')}</p>`;
  const lugares = [_('Hospital o clínica', 'Hospital or clinic'), _('Domicilio', 'Home'), _('Otro lugar', 'Another place')].map(x => `<option>${x}</option>`).join('');
  const error = '<p class="error" id="plan-error" role="alert" hidden></p>';

  const etapas = [
    [_('Cuéntanos el viaje', 'Tell us the trip'), _('Eliges el servicio, la ruta y la fecha de salida. Pedir una cotización no reserva el vuelo.', 'Choose the service, route and departure date. Asking for a quote does not book the flight.')],
    [_('Lo evaluamos', 'We assess it'), _('Revisamos la ruta. En un traslado aeromédico, los médicos evalúan si el paciente puede volar.', 'We review the route. For an aeromedical transfer, doctors assess whether the patient can fly.')],
    [_('Recibes la cotización', 'You receive the quote'), _('Con el precio total, lo que incluye y hasta cuándo es válida.', 'With the total price, what it includes and how long it is valid.')],
    [_('Vuelas', 'You fly'), _('Al aceptar la cotización se confirman la disponibilidad y la hora de salida.', 'Once you accept the quote, availability and departure time are confirmed.')],
  ];
  const proceso = `<section class="proceso" id="proceso"><div class="wrap"><h2>${_('Pide tu vuelo en cuatro pasos', 'Your flight in four steps')}</h2><ol class="ruta">${etapas.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol></div></section>`;
  const camaACama = `<ol class="ruta">${[
    [_('En su cama', 'At the bedside'), _('El equipo médico recoge al paciente en el hospital, la clínica o su casa.', 'The medical team collects the patient from the hospital, clinic or home.')],
    [_('Hacia el avión', 'To the aircraft'), _('Viaja por tierra acompañado hasta el aeropuerto.', 'The patient is accompanied by road to the airport.')],
    [_('En vuelo', 'In flight'), _('El equipo médico lo acompaña durante todo el trayecto.', 'The medical team stays with the patient throughout the flight.')],
    [_('En su nueva cama', 'At the new bedside'), _('Lo entregamos al personal que continuará su atención en el destino.', 'We hand the patient over to the staff continuing their care at the destination.')],
  ].map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>`;

  const lugar = c => mapa.aeropuertos.find(a => a.c === c);
  const vuelo = (a, b) => {
    const m = Math.round((distancia(lugar(a), lugar(b)) / 700 * 60 + 20) / 5) * 5;
    return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${String(m % 60).padStart(2, '0')} min` : ''}`;
  };
  const destinos = {
    machu: ['LIM', 'CUZ', 'Cusco', _('Machu Picchu y el Valle Sagrado', 'Machu Picchu and the Sacred Valley')],
    guacamayos: ['CUZ', 'PEM', 'Puerto Maldonado', _('Guacamayos en la selva de Tambopata', 'Macaws in the Tambopata rainforest')],
    titicaca: ['CUZ', 'JUL', 'Juliaca', _('Amanecer en el lago Titicaca', 'Sunrise over Lake Titicaca')],
    salinas: ['CUZ', 'AQP', 'Arequipa', _('Volcanes, lagunas y cóndores del Colca', 'Volcanoes, lagoons and Colca condors')],
    ballestas: ['CUZ', 'PIO', 'Pisco', _('Lobos marinos en Paracas y las islas Ballestas', 'Sea lions in Paracas and the Ballestas Islands')],
  };
  const galeria = claves => `<ul class="destinos">${claves.map(k => {
    const [de, a, ciudad, texto] = destinos[k];
    return `<li><a href="${u('cotizar')}?servicio=charter&amp;origen=${de}&amp;destino=${a}"><img src="${fotos[k].src}" alt="${fotos[k].alt[i]}" loading="lazy" decoding="async"><span class="pie-foto"><strong>${ciudad}</strong><span>${texto}</span><span class="tiempo">${_('Desde', 'From')} ${lugar(de).n}, ${vuelo(de, a)}</span></span></a></li>`;
  }).join('')}</ul><p class="nota">${_('Tiempo estimado en jet ligero, con maniobras. Fotos referenciales', 'Estimated time in a light jet, including manoeuvring. Reference photos')}: ${claves.map(k => ext(fotos[k].pag, fotos[k].autor)).filter((x, n, t) => t.findIndex(y => y.split('>')[1] === x.split('>')[1]) === n).join(', ')}. <a href="${u('legal', '#creditos')}">${_('Licencias', 'Licences')}</a></p>`;
  const P = {
    inicio: () => ({
      titulo: _('Traslado aeromédico y vuelos chárter en el Perú', 'Aeromedical transfers and charter flights in Peru'),
      desc: _('Traslado aeromédico de cama a cama y vuelos chárter en el Perú. Pide tu cotización a Jet Farm Aviación.', 'Bed-to-bed aeromedical transfers and charter flights in Peru. Request a quote from Jet Farm Aviation.'),
      html: `<section class="hero"><div class="wrap"><div class="hero-texto"><h1>${_('Volamos contigo por todo el Perú', 'We fly with you all over Peru')}</h1><p class="lead">${_('Traslado aeromédico de cama a cama para pacientes y vuelos chárter para viajar en grupo.', 'Bed-to-bed aeromedical transfers for patients and charter flights for groups.')}</p></div>
<form id="plan" class="plan" action="${u('cotizar')}" method="get">${servicio}${od(false)}${error}${lectura}<button class="btn">${_('Continuar con la cotización', 'Continue to the quote')}</button></form>${mapaSvg(true)}</div></section>
<section class="servicios" id="servicios"><div class="wrap"><h2>${_('Dos servicios, dos formas de volar', 'Two services, two ways to fly')}</h2><div class="dos">
<article>${foto('cabina')}<h3>${_('Traslado aeromédico de cama a cama', 'Bed-to-bed aeromedical transfer')}</h3><p>${_('De la cama donde está el paciente a la cama donde seguirá su atención, con equipo médico durante el viaje.', 'From the patient’s current bed to the bed where care continues, with a medical team throughout the journey.')}</p><a class="mas" href="${u('aeromedico')}">${_('Conoce el traslado de cama a cama', 'See how bed-to-bed transfer works')}</a></article>
<article>${foto('jet')}<h3>${_('Vuelos chárter', 'Charter flights')}</h3><p>${_('Un vuelo privado para tu grupo, en la fecha y la ruta que elijas.', 'A private flight for your group, on the date and route you choose.')}</p><a class="mas" href="${u('charter')}">${_('Conoce los vuelos chárter', 'About charter flights')}</a></article></div></div></section>
<section class="viaje" id="destinos"><div class="wrap"><div class="titular"><h2>${_('El Perú te espera', 'Peru is waiting for you')}</h2><p class="lead">${_('Toca un destino para cotizar el vuelo de tu grupo.', 'Choose a destination to request a quote for your group.')}</p></div>${galeria(['machu', 'guacamayos', 'titicaca'])}<a class="mas" href="${u('charter')}">${_('Ver todos los destinos', 'See all destinations')}</a></div></section>
${proceso}
<section id="preguntas"><div class="wrap lado"><h2>${_('Preguntas frecuentes', 'Frequently asked questions')}</h2><div>${faq([
        [_('¿Qué significa «de cama a cama»?', 'What does “bed to bed” mean?'), _('Que el traslado empieza en la cama donde está el paciente y termina en la cama del establecimiento que lo recibe. Incluye el tramo por tierra en ambas ciudades.', 'The transfer starts at the patient’s current bed and ends at the bed in the receiving facility. It includes the road journey in both cities.')],
        [_('¿La solicitud confirma mi vuelo?', 'Does a request confirm my flight?'), _('No. Primero recibes la cotización. El vuelo se confirma cuando la aceptas y hay disponibilidad.', 'No. You receive a quote first. The flight is confirmed once you accept it and there is availability.')],
        [_('¿Puedo enviar una historia clínica por esta página?', 'Can I send medical records through this page?'), _('No. El sitio no recibe información clínica. El equipo médico la solicita directamente cuando evalúa el traslado.', 'No. This site does not receive clinical information. The medical team requests it directly when assessing the transfer.')],
        [_('¿Qué hago en una emergencia?', 'What should I do in an emergency?'), _('En el Perú llama al SAMU (106) o a los bomberos (116). Una cotización no reemplaza la atención de emergencia.', 'In Peru, call SAMU (106) or the fire service (116). A quote does not replace emergency care.')],
      ])}</div></div></section>${cierre(_('¿Ya tienes el trayecto?', 'Do you have your route?'), _('Prepara la solicitud en un minuto.', 'Prepare your request in a minute.'))}`,
    }),

    aeromedico: () => ({
      titulo: _('Traslado aeromédico', 'Aeromedical transfer'),
      desc: _('Traslado aeromédico de cama a cama entre ciudades del Perú y desde el extranjero.', 'Bed-to-bed aeromedical transfers between cities in Peru and from abroad.'),
      html: `<section class="portada"><div class="wrap"><div><h1>${_('Traslado aeromédico de cama a cama', 'Bed-to-bed aeromedical transfer')}</h1><p class="lead">${_('Recogemos al paciente en la cama donde está y lo llevamos hasta la cama donde seguirá su atención.', 'We collect the patient where they are and take them to the bed where their care continues.')}</p><a class="btn claro" href="${u('cotizar')}?servicio=aeromedico">${_('Cotizar un traslado', 'Request a transfer quote')}</a></div>${foto('cabina', true)}</div></section>
<p class="aviso"><span class="wrap">${_('¿Es una emergencia? En el Perú llama ahora al <a href="tel:106">SAMU 106</a> o a los <a href="tel:116">bomberos 116</a>.', 'Is this an emergency? In Peru, call <a href="tel:106">SAMU 106</a> or the <a href="tel:116">fire service 116</a> now.')}</span></p>
<section class="proceso"><div class="wrap"><h2>${_('Así es el traslado', 'How the transfer works')}</h2>${camaACama}</div></section>
<section><div class="wrap lado"><div><h2>${_('Ten esto a la mano', 'Have this ready')}</h2><p class="lead">${_('Con estos datos preparamos tu cotización.', 'We use these details to prepare your quote.')}</p></div><div>${lista([_('Ciudad y lugar donde está el paciente', 'City and place where the patient is'), _('Ciudad y establecimiento que lo recibirá', 'City and facility that will receive them'), _('Fecha y hora en que puede viajar', 'Date and time the patient can travel'), _('Número de acompañantes', 'Number of companions')])}<p class="nota">${_('No envíes diagnósticos ni historias clínicas por este sitio. El equipo médico los pide directamente.', 'Do not send diagnoses or medical records through this site. The medical team requests them directly.')}</p></div></div></section>${cierre(_('Prepara la solicitud de traslado', 'Prepare the transfer request'), _('Solo pide datos del viaje, no del paciente.', 'It only asks about the trip, not the patient.'), 'aeromedico')}`,
    }),

    charter: () => {
      const altos = mapa.aeropuertos.filter(a => a.m > 2000).sort((a, b) => b.m - a.m);
      return {
        titulo: _('Vuelos chárter', 'Charter flights'),
        desc: _('Vuelos chárter en el Perú para grupos, en la fecha y la ruta que elijas.', 'Charter flights in Peru for groups, on the date and route you choose.'),
        html: `<section class="portada aire"><img src="${fotos.condor.src}" alt="${fotos.condor.alt[i]}" fetchpriority="high"><div class="wrap"><div><h1>${_('Vuelos chárter para descubrir el Perú', 'Charter flights to discover Peru')}</h1><p class="lead">${_('Un avión para tu grupo, en la fecha y la ruta que elijas.', 'An aircraft for your group, on the date and route you choose.')}</p><a class="btn sol" href="${u('cotizar')}?servicio=charter">${_('Cotizar un chárter', 'Request a charter quote')}</a></div></div><p class="credito">${_('Foto', 'Photo')}: ${ext(fotos.condor.pag, fotos.condor.autor)}, ${ext(fotos.condor.licu, fotos.condor.lic)}</p></section>
<section class="viaje"><div class="wrap"><div class="titular"><h2>${_('Elige a dónde volar', 'Choose where to fly')}</h2><p class="lead">${_('Te llevamos hasta la ciudad. Toca un destino para empezar la cotización.', 'We fly you to the city. Choose a destination to start your quote.')}</p></div>${galeria(['machu', 'guacamayos', 'titicaca', 'salinas', 'ballestas'])}</div></section>
<section><div class="wrap"><h2>${_('Qué define el avión y el precio', 'What determines the aircraft and price')}</h2><div class="tres"><div><h3>${_('Ruta', 'Route')}</h3><p>${_('La distancia, la pista y la altitud de cada aeropuerto limitan qué aeronaves pueden operar.', 'Distance, runway and airport elevation limit which aircraft can operate.')}</p></div><div><h3>${_('Pasajeros y carga', 'Passengers and load')}</h3><p>${_('El número de personas y el equipaje definen el tamaño de la cabina y el peso de despegue.', 'The number of people and their luggage define cabin size and take-off weight.')}</p></div><div><h3>${_('Fechas', 'Dates')}</h3><p>${_('Un margen de días amplía las opciones. Si el avión espera o vuelve vacío, también influye en el precio.', 'Flexible dates open up options. Aircraft waiting time or an empty return also affects the price.')}</p></div></div></div></section>
<section class="gris"><div class="wrap lado"><div><h2>${_('Volar a la sierra exige más', 'Flying to the Andes demands more')}</h2><p class="lead">${_('A mayor altitud el aire es menos denso y el avión puede despegar con menos peso. Por eso un mismo grupo puede necesitar otra aeronave en Juliaca que en Lima.', 'At higher elevations the air is thinner and an aircraft can take off with less weight. The same group may need a different aircraft in Juliaca than in Lima.')}</p></div><table class="altura"><caption>${_('Altitud del aeropuerto, en metros sobre el nivel del mar', 'Airport elevation, in metres above sea level')}</caption><tbody>${altos.map(a => `<tr><th scope="row">${a.n}</th><td><span style="width:${(a.m / 40).toFixed(1)}%"></span></td><td>${num(a.m)}</td></tr>`).join('')}</tbody></table></div></section>${cierre(_('Prepara la solicitud de tu vuelo', 'Prepare your flight request'), _('Elige ruta, fecha y pasajeros.', 'Choose route, date and passengers.'), 'charter')}`,
      };
    },

    cotizar: () => ({
      titulo: _('Cotizar un vuelo', 'Request a quote'),
      desc: _('Prepara tu solicitud de cotización de traslado aeromédico o vuelo chárter.', 'Prepare your aeromedical transfer or charter flight quote request.'),
      html: `<section class="cotizar"><div class="wrap"><div class="cotizar-form"><h1>${_('Cotizar un vuelo', 'Request a quote')}</h1><p class="lead">${_('Completa el trayecto y obtén una hoja de solicitud. No reserva el vuelo.', 'Fill in the trip and get a request sheet. It does not book the flight.')} <a href="?ejemplo=1">${_('Ver una solicitud de ejemplo', 'See a sample request')}</a></p>
<form id="plan" class="plan" data-modo="completo" novalidate>${servicio}
<fieldset class="seg"><legend>${_('Trayecto', 'Trip')}</legend><label><input type="radio" name="tramo" value="ida" checked><span>${_('Solo ida', 'One way')}</span></label><label><input type="radio" name="tramo" value="vuelta"><span>${_('Ida y vuelta', 'Round trip')}</span></label></fieldset>
${od(true)}<div class="par"><label data-si="origen=OTRO" hidden>${_('Ciudad de origen', 'Origin city')}<input name="origenOtro" maxlength="60" autocomplete="off"></label><label data-si="destino=OTRO" hidden>${_('Ciudad de destino', 'Destination city')}<input name="destinoOtro" maxlength="60" autocomplete="off"></label></div>
<div class="par"><label>${_('Fecha de salida', 'Departure date')}<input type="date" name="fecha"></label><label>${_('Margen de fechas', 'Date flexibility')}<select name="margen"><option>${_('Fecha exacta', 'Exact date')}</option><option>${_('Un día antes o después', 'One day either side')}</option><option>${_('Tres días antes o después', 'Three days either side')}</option></select></label><label>${_('Hora de salida', 'Departure time')}<select name="hora"><option>${_('Cualquier hora', 'Any time')}</option><option>${_('Mañana', 'Morning')}</option><option>${_('Tarde', 'Afternoon')}</option><option>${_('Noche', 'Evening')}</option></select></label><label data-si="tramo=vuelta" hidden>${_('Fecha de regreso', 'Return date')}<input type="date" name="regreso"></label></div>
<div data-si="servicio=aeromedico" class="par"><label>${_('Recogemos al paciente en', 'Collect the patient from')}<select name="recojo">${lugares}</select></label><label>${_('Lo llevamos a', 'Take the patient to')}<select name="entrega">${lugares}</select></label><label>${_('Acompañantes', 'Companions')}<select name="acompanantes">${[0, 1, 2, 3, 4].map(n => `<option${n === 1 ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>
<div data-si="servicio=charter" hidden class="par"><label>${_('Pasajeros', 'Passengers')}<select name="pasajeros">${Array.from({ length: 30 }, (x, n) => `<option${n === 3 ? ' selected' : ''}>${n + 1}</option>`).join('')}<option>${_('Más de 30', 'More than 30')}</option></select></label><label>${_('Equipaje', 'Luggage')}<select name="equipaje"><option>${_('De mano', 'Cabin bags')}</option><option selected>${_('Una maleta por persona', 'One suitcase per person')}</option><option>${_('Carga voluminosa o especial', 'Bulky or special items')}</option></select></label></div>
${error}${lectura}<button class="btn">${_('Ver mi solicitud', 'View my request')}</button><p class="nota">${_('No escribas datos personales ni médicos. Nada de lo que elijas se guarda.', 'Do not enter personal or medical data. Nothing you choose is stored.')}</p></form></div>${mapaSvg(false)}</div></section>
<section id="hoja" class="hoja" tabindex="-1" aria-labelledby="hoja-t" hidden><div class="wrap"><div class="papel"><p id="es-ejemplo" class="alerta" hidden>${_('Ejemplo con datos ficticios. Cambia el formulario para preparar la tuya.', 'Sample with fictitious data. Change the form to prepare your own.')}</p><header class="tramo"><div><h2 id="hoja-t">${_('Solicitud de cotización', 'Quote request')}</h2><p>${_('Jet Farm Aviación', 'Jet Farm Aviation')} · RUC ${RUC}</p></div><div class="codigos" aria-hidden="true"><p id="de"><b></b><span></span></p><svg viewBox="0 0 120 30"><path d="M4 26Q60 -10 116 26" /><circle cx="4" cy="26" r="3.5"/><circle cx="116" cy="26" r="3.5"/></svg><p id="a"><b></b><span></span></p></div></header><dl></dl><p class="nota">${_('Esta hoja no es una reserva ni confirma disponibilidad.', 'This sheet is not a booking and does not confirm availability.')}</p></div>
<div class="acciones"><a class="btn" id="enviar-wa" data-a="${dato('whatsapp')}" href="https://wa.me/" target="_blank" rel="noopener noreferrer">${dato('whatsapp') ? _('Enviar por WhatsApp', 'Send by WhatsApp') : _('Compartir por WhatsApp', 'Share on WhatsApp')}</a><a class="btn linea" id="enviar-correo" data-a="${dato('correo')}" href="mailto:">${dato('correo') ? _('Enviar por correo', 'Send by email') : _('Compartir por correo', 'Share by email')}</a><button type="button" class="btn linea" id="copiar">${_('Copiar texto', 'Copy text')}</button><button type="button" class="btn linea" id="imprimir">${_('Imprimir o guardar PDF', 'Print or save PDF')}</button><span id="copiado" role="status"></span></div>${dato('whatsapp') || dato('correo') ? '' : `<p class="nota">${_('Por ahora la solicitud no llega sola a Jet Farm: compártela con tu contacto en la clínica.', 'For now the request does not reach Jet Farm automatically: share it with your contact at the clinic.')}</p>`}</div></section>`,
    }),

    legal: () => ({
      titulo: _('Normativa e información legal', 'Regulations and legal information'),
      desc: _('Autoridades, privacidad, cookies, términos y créditos de Jet Farm Aviación.', 'Authorities, privacy, cookies, terms and credits for Jet Farm Aviation.'),
      html: `<section class="simple"><div class="wrap"><h1>${_('Normativa e información legal', 'Regulations and legal information')}</h1><p class="lead">${_('Citar una norma no significa que Jet Farm cuente con una autorización o acreditación.', 'Citing a regulation does not mean Jet Farm holds an authorisation or accreditation.')}</p></div></section>
<section id="normativa"><div class="wrap"><h2>${_('Autoridades y normas', 'Authorities and regulations')}</h2><dl class="roles ancho">${[
        ['DGAC / MTC', _('Autoridad de aviación civil. Ley 27261 y regulaciones aeronáuticas de cada modalidad. ', 'Civil aviation authority. Law 27261 and the aviation regulations for each type of service.'), 'https://www.gob.pe/mtc'],
        ['ANPD', _('Protección de datos personales. Ley 29733 y D.S. 016-2024-JUS, con protección especial para los datos de salud.', 'Personal data protection. Law 29733 and D.S. 016-2024-JUS, with special protection for health data.'), 'https://www.gob.pe/anpd'],
        ['Indecopi', _('Protección al consumidor y Libro de Reclamaciones.', 'Consumer protection and the Complaints Book.'), 'https://www.gob.pe/indecopi'],
        ['SUSALUD', _('Reclamos por prestaciones de salud, que se presentan ante el establecimiento que atendió al paciente.', 'Complaints about healthcare services, which are filed with the facility that treated the patient.'), 'https://www.gob.pe/susalud'],
      ].map(([a, b, c]) => `<div><dt>${a}</dt><dd>${b} ${ext(c, _('Sitio oficial', 'Official site'))}</dd></div>`).join('')}</dl></div></section>
<section class="gris"><div class="wrap"><h2>${_('Uso de este sitio', 'Using this site')}</h2><div class="textos">
<details id="privacidad" open><summary>${_('Privacidad y protección de datos', 'Privacy and data protection')}</summary><p>${_('Este sitio no solicita datos personales ni procesa pagos. El planificador funciona en tu navegador y no guarda lo que eliges. El proveedor de alojamiento puede recibir información técnica de la conexión. Marco de referencia: Ley 29733 y D.S. 016-2024-JUS.', 'This site does not request personal data or process payments. The planner runs in your browser and does not store your choices. The hosting provider may receive technical connection data. Reference framework: Law 29733 and D.S. 016-2024-JUS.')}</p></details>
<details id="cookies"><summary>${_('Política de cookies', 'Cookie policy')}</summary><p>${_('Usamos una cookie necesaria (cps_consent_v2) que recuerda durante 180 días si aceptaste o rechazaste las cookies opcionales. Hoy no instalamos ninguna opcional. Puedes cambiar tu decisión en «Configurar cookies», al pie de la página. El idioma que eliges se guarda en tu navegador; si no eliges, se usa el idioma del navegador y, en su defecto, el país aproximado que informa el proveedor de alojamiento. No pedimos tu ubicación.', 'We use one necessary cookie (cps_consent_v2) that remembers for 180 days whether you accepted or rejected optional cookies. We currently install no optional cookies. You can change your decision under “Cookie settings” in the footer. Your chosen language is stored in your browser; if you have not chosen one, we use the browser language or, failing that, the approximate country reported by the hosting provider. We do not request your location.')}</p></details>
<details id="terminos"><summary>${_('Términos de uso', 'Terms of use')}</summary><p>${_('El contenido informa sobre las actividades de Jet Farm E.I.R.L. Las fotografías son referenciales y no muestran aeronaves, pacientes ni instalaciones propias. Las distancias y los tiempos de vuelo son estimaciones. La hoja de solicitud no es un contrato ni una reserva: la cotización indica el precio total y las condiciones de cambio, cancelación y reembolso.', 'The content describes the activities of Jet Farm E.I.R.L. Photographs are for reference and do not show its own aircraft, patients or facilities. Distances and flight times are estimates. The request sheet is not a contract or a booking: the quote states the total price and the conditions for changes, cancellation and refunds.')}</p></details>
<details id="accesibilidad"><summary>${_('Accesibilidad', 'Accessibility')}</summary><p>${_('El sitio se puede usar con teclado, tiene encabezados y etiquetas de formulario, se adapta al tamaño de pantalla y respeta la preferencia de movimiento reducido. No declaramos una certificación.', 'The site works with a keyboard, has headings and form labels, adapts to screen size and respects the reduced motion preference. We do not claim any certification.')}</p></details>
<details id="creditos"><summary>${_('Créditos', 'Credits')}</summary><p>${Object.values(fotos).map(f => `${f.alt[i]}: ${ext(f.pag, f.autor)}, ${ext(f.licu, f.lic)}.`).join('<br>')}<br>${_('Las fotografías se redujeron de tamaño y pueden verse recortadas. Planeta: NASA Blue Marble (dominio público), con colores ajustados y nubes generadas. Mapa: Natural Earth (dominio público) y DataMaps (MIT). Aeropuertos: OpenFlights. Tipografía: Archivo (OFL).', 'Photographs were resized and may appear cropped. Globe: NASA Blue Marble (public domain), with adjusted colours and generated clouds. Map: Natural Earth (public domain) and DataMaps (MIT). Airports: OpenFlights. Typeface: Archivo (OFL).')}</p></details></div></div></section>`,
    }),

    libro: () => {
      const campo = (s, c = '') => `<div class="${c}"><span>${s}</span></div>`;
      return {
        titulo: _('Libro de Reclamaciones', 'Complaints Book'),
        desc: _('Hoja de reclamación de Jet Farm Aviación.', 'Jet Farm Aviation complaint form.'),
        html: `<section class="simple"><div class="wrap"><h1>${_('Libro de Reclamaciones', 'Complaints Book')}</h1><p class="lead">${_('Así es la hoja de reclamación y así se atiende un reclamo o una queja.', 'This is the complaint form and how a claim or complaint is handled.')}</p><p class="alerta">${_('La recepción electrónica todavía no está habilitada. Esta página muestra el formato: no registra reclamos ni recibe datos personales.', 'Electronic intake is not enabled yet. This page shows the format: it does not register complaints or receive personal data.')}</p></div></section>
<section class="libro"><div class="wrap"><div class="papel hr"><header><h2>${_('Hoja de reclamación', 'Complaint form')}</h2><p>Jet Farm E.I.R.L. · RUC ${RUC}${dato('domicilio') ? `<br>${dato('domicilio')}` : ''}</p><p>${_('Número y fecha: se asignan al registrar', 'Number and date: assigned on registration')}</p></header>
<h3>${_('1. Identificación del consumidor', '1. Consumer details')}</h3><div class="campos">${campo(_('Nombres y apellidos', 'Full name'), 'w2')}${campo(_('DNI, CE o pasaporte', 'ID or passport'))}${campo(_('Domicilio', 'Address'), 'w2')}${campo(_('Teléfono', 'Telephone'))}${campo(_('Correo electrónico', 'Email'), 'w2')}${campo(_('Madre, padre o representante, si es menor', 'Parent or representative, if a minor'))}</div>
<h3>${_('2. Bien contratado', '2. Product or service')}</h3><div class="campos">${campo(_('Producto o servicio', 'Product or service'))}${campo(_('Monto reclamado', 'Amount claimed'))}${campo(_('Descripción', 'Description'))}</div>
<h3>${_('3. Detalle y pedido', '3. Details and request')}</h3><div class="campos">${campo(_('Reclamo o queja', 'Claim or complaint'))}${campo(_('Detalle', 'Details'), 'w2 alto')}${campo(_('Pedido del consumidor', 'Consumer’s request'), 'w3 alto')}</div>
<h3>${_('4. Respuesta del proveedor', '4. Provider’s response')}</h3><div class="campos">${campo(_('Acciones adoptadas', 'Actions taken'), 'w2 alto')}${campo(_('Fecha de respuesta', 'Response date'), 'alto')}</div></div>
<aside><h3>${_('Reclamo', 'Claim')}</h3><p>${_('Disconformidad con el producto o el servicio contratado.', 'Dissatisfaction with the product or service itself.')}</p><h3>${_('Queja', 'Complaint')}</h3><p>${_('Malestar por la atención recibida, no por el producto o servicio.', 'Dissatisfaction with customer care, not with the product or service.')}</p><h3>${_('Plazo de respuesta', 'Response time')}</h3><p>${_('Máximo 15 días hábiles, sin prórroga.', 'No more than 15 business days, not extendable.')}</p><h3>${_('Reclamos de salud', 'Healthcare complaints')}</h3><p>${_('Se presentan en el Libro de Reclamaciones en Salud del establecimiento que atendió al paciente.', 'These are filed in the healthcare complaints book of the facility that treated the patient.')} ${ext('https://www.gob.pe/susalud', 'SUSALUD')}</p><h3>${_('Tus datos', 'Your data')}</h3><p>${_('Antes de habilitar el canal se informará quién trata tus datos, para qué, por cuánto tiempo y cómo ejercer tus derechos ARCO.', 'Before intake opens, we will state who processes your data, why, for how long and how to exercise your data rights.')} <a href="${u('legal', '#privacidad')}">${_('Privacidad', 'Privacy')}</a></p><p>${ext('https://consumidor.gob.pe/libro-de-reclamaciones/', _('Guía oficial de Indecopi', 'Official Indecopi guidance'))}</p></aside></div></section>`,
      };
    },
  };

  const lineas = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
  const estado = `<details class="estado wrap"><summary>${_('Sitio en revisión: qué está definido y qué falta recibir', 'Site under review: what is settled and what is still needed')}</summary><div><div><h2>${_('Definido', 'Settled')}</h2>${lineas([
    _('El nombre es Jet Farm. El mismo RUC tiene aviación y droguería, cada una con su sitio.', 'The name is Jet Farm. The same RUC covers aviation and pharmaceuticals, each with its own site.'),
    _('El servicio médico es traslado aeromédico de cama a cama.', 'The medical service is bed-to-bed aeromedical transfer.'),
    _('El sitio prepara cotizaciones. No reserva ni cobra.', 'The site prepares quote requests. It does not book or charge.'),
    _('La disponibilidad de cada ruta se confirma en la cotización.', 'Availability for each route is confirmed in the quote.'),
  ])}</div><div><h2>${_('Falta recibir', 'Still needed')}</h2>${lineas([
    !dato('whatsapp') && _('WhatsApp que recibirá las solicitudes', 'WhatsApp number to receive requests'),
    !dato('correo') && _('Correo que recibirá las solicitudes', 'Email address to receive requests'),
    !(dato('domicilio') && dato('telefono')) && _('Domicilio fiscal y teléfono', 'Registered address and telephone'),
    _('Logo y fotos propias', 'Logo and own photographs'),
    _('Dominio definitivo', 'Final domain'),
  ].filter(Boolean))}</div></div></details>`;
  const p = P[clave]();
  const enlaces = [['aeromedico', _('Traslado aeromédico', 'Aeromedical transfer')], ['charter', _('Vuelos chárter', 'Charter flights')], ['proceso', _('Cómo trabajamos', 'How we work')], ['legal', _('Normativa', 'Regulations')]]
    .map(([k, s]) => `<a href="${k === 'proceso' ? u('inicio', '#proceso') : u(k)}"${k === clave ? ' aria-current="page"' : ''}>${s}</a>`).join('');
  const idioma = ['es', 'en'].map((l, n) => `<a href="${rutas[clave][n]}?lang=${l}" data-language="${l}" lang="${l}" hreflang="${l}"${n === i ? ' aria-current="true"' : ''}>${['Español', 'English'][n]}</a>`).join('');
  const conMapa = clave === 'inicio' || clave === 'cotizar';
  const contacto = [
    [_('Domicilio', 'Address'), dato('domicilio')],
    [_('Teléfono', 'Telephone'), dato('telefono') && `<a href="tel:${dato('telefono').replace(/[^+\d]/g, '')}">${dato('telefono')}</a>`],
    [_('Correo', 'Email'), dato('correo') && `<a href="mailto:${dato('correo')}">${dato('correo')}</a>`],
  ].filter(([, v]) => v).map(([k, v]) => `<p class="dato"><span>${k}:</span> ${v}</p>`).join('');

  return `<!doctype html>
<html lang="${_('es', 'en')}" data-es="${rutas[clave][0]}" data-en="${rutas[clave][1]}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${publicado ? '' : '<meta name="robots" content="noindex,nofollow">'}
<title>${p.titulo} | ${_('Jet Farm Aviación', 'Jet Farm Aviation')}</title><meta name="description" content="${p.desc}"><link rel="canonical" href="${sitio}${rutas[clave][i]}"><link rel="alternate" hreflang="es" href="${sitio}${rutas[clave][0]}"><link rel="alternate" hreflang="en" href="${sitio}${rutas[clave][1]}">
<meta property="og:type" content="website"><meta property="og:locale" content="${_('es_PE', 'en_US')}"><meta property="og:title" content="${p.titulo}"><meta property="og:description" content="${p.desc}"><meta property="og:url" content="${sitio}${rutas[clave][i]}"><meta property="og:image" content="${sitio}/assets/compartir.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#0A5CB8">
<link rel="icon" href="/assets/icono.svg" type="image/svg+xml"><link rel="preload" href="/assets/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/design-system/tokens.css"><link rel="stylesheet" href="/estilo.css"></head>
<body class="p-${clave}"><a class="skip" href="#main">${_('Ir al contenido', 'Skip to content')}</a>
<header class="cab"><div class="wrap"><a href="${u('inicio')}" class="brand">Jet Farm <span>${_('Aviación', 'Aviation')}</span></a><nav id="nav" aria-label="${_('Navegación principal', 'Main navigation')}">${enlaces}<a class="solo-movil" href="${u('cotizar')}">${_('Cotizar un vuelo', 'Request a quote')}</a></nav><details id="language-menu" class="idioma"><summary aria-label="${_('Idioma: español', 'Language: English')}">${_('ES', 'EN')}</summary><div>${idioma}</div></details><a class="btn cta" href="${u('cotizar')}"${clave === 'cotizar' ? ' aria-current="page"' : ''}>${_('Cotizar', 'Get a quote')}</a><button class="menu" type="button" aria-expanded="false" aria-controls="nav">${_('Menú', 'Menu')}</button></div></header>
<main id="main">
${p.html}
</main>
<footer class="pie"><div class="wrap"><div><p class="brand">Jet Farm <span>${_('Aviación', 'Aviation')}</span></p><p>Jet Farm E.I.R.L.<br>RUC ${RUC} · ${_('Perú', 'Peru')}</p>${contacto}</div><div><h2>${_('Servicios', 'Services')}</h2><a href="${u('aeromedico')}">${_('Traslado aeromédico', 'Aeromedical transfer')}</a><a href="${u('charter')}">${_('Vuelos chárter', 'Charter flights')}</a><a href="${u('cotizar')}">${_('Cotizar un vuelo', 'Request a quote')}</a><a href="${u('inicio', '#preguntas')}">${_('Preguntas frecuentes', 'FAQ')}</a></div><div><h2>${_('Información legal', 'Legal information')}</h2><a href="${u('legal', '#privacidad')}">${_('Privacidad', 'Privacy')}</a><a href="${u('legal', '#terminos')}">${_('Términos de uso', 'Terms of use')}</a><a href="${u('legal', '#accesibilidad')}">${_('Accesibilidad', 'Accessibility')}</a><a href="${u('legal', '#creditos')}">${_('Créditos', 'Credits')}</a><button type="button" id="cookie-settings">${_('Configurar cookies', 'Cookie settings')}</button></div><a class="libro-enlace" href="${u('libro')}"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 8c-3-2.5-7-3-12-3v19c5 0 9 .5 12 3 3-2.5 7-3 12-3V5c-5 0-9 .5-12 3Zm0 0v19"/></svg>${_('Libro de Reclamaciones', 'Complaints Book')}</a></div><p class="wrap copy">© 2026 Jet Farm E.I.R.L.</p>${publicado ? '' : estado}</footer>
<aside id="cookie-banner" class="cookies" aria-label="Cookies" hidden><p>${_('Usamos solo cookies necesarias. Puedes aceptar o rechazar las opcionales y cambiar tu decisión cuando quieras.', 'We only use necessary cookies. You can accept or reject optional ones and change your mind at any time.')} <a href="${u('legal', '#cookies')}">${_('Política de cookies', 'Cookie policy')}</a></p><div><button id="cookie-reject" type="button">${_('Rechazar', 'Reject')}</button><button id="cookie-accept" type="button">${_('Aceptar', 'Accept')}</button></div></aside>
${conMapa ? `<script>window.AEROPUERTOS=${JSON.stringify(mapa.aeropuertos)}</script>\n` : ''}<script src="/app.js"></script>${clave === 'inicio' ? '<script src="/planeta.js" defer></script>' : ''}<script src="/locale.js"></script></body></html>
`;
}

for (const [clave, r] of Object.entries(rutas)) r.forEach((ruta, i) => {
  fs.writeFileSync(path.join(raiz, ruta === '/' ? 'index.html' : ruta.slice(1)), pagina(clave, i));
});
console.log('12 páginas generadas');
