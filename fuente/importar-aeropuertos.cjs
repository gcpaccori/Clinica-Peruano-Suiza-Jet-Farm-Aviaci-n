// Crea aeropuertos.js y paises.json con datos abiertos. Solo hace falta para actualizar la lista.
// Uso: node fuente/importar-aeropuertos.cjs airports.csv countries-110m.json countries-50m.json topojson-client.js
// Fuentes: OurAirports (dominio público) y world-atlas, de Natural Earth (dominio público).
const fs = require('fs'), path = require('path');
const [csv, m110, m50, topo] = process.argv.slice(2).map(p => path.resolve(p));
const { feature } = require(topo), mapa = require('./mapa.json');

const filas = fs.readFileSync(csv, 'utf8').trim().split('\n').map(l => [...l.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|\r?$)/g)].map(m => m[1].replace(/^"|"$/g, '').replace(/""/g, '"')));
const col = filas.shift(), R = filas.map(f => Object.fromEntries(col.map((c, i) => [c, f[i]])));
const CERCA = 'PA CR NI HN SV GT BZ CU DO JM HT PR'.split(' ');
const elegido = r => /^[A-Z]{3}$/.test(r.iata_code) && r.scheduled_service === 'yes' && (r.type === 'large_airport' || r.iso_country === 'PE' || (r.type === 'medium_airport' && (r.continent === 'SA' || CERCA.includes(r.iso_country))));
// Nombres habituales en español; el resto conserva el nombre de la fuente
const ES = { 'Rio de Janeiro': 'Río de Janeiro', 'Los Angeles': 'Los Ángeles', London: 'Londres', 'New York': 'Nueva York', 'Mexico City': 'Ciudad de México', Beijing: 'Pekín', Moscow: 'Moscú', Rome: 'Roma', Milan: 'Milán', Paris: 'París', Geneva: 'Ginebra', Zurich: 'Zúrich', 'Zürich': 'Zúrich', Munich: 'Múnich', Frankfurt: 'Fráncfort', 'Frankfurt am Main': 'Fráncfort', Berlin: 'Berlín', Hamburg: 'Hamburgo', Vienna: 'Viena', Lisbon: 'Lisboa', Brussels: 'Bruselas', Copenhagen: 'Copenhague', Stockholm: 'Estocolmo', Warsaw: 'Varsovia', Prague: 'Praga', Athens: 'Atenas', Istanbul: 'Estambul', Cairo: 'El Cairo', Tokyo: 'Tokio', Seoul: 'Seúl', Shanghai: 'Shanghái', Singapore: 'Singapur', Bangkok: 'Bangkok', Dubai: 'Dubái', Doha: 'Doha', Johannesburg: 'Johannesburgo', 'Cape Town': 'Ciudad del Cabo', Sydney: 'Sídney', Montreal: 'Montreal', 'Montréal': 'Montreal', Philadelphia: 'Filadelfia', 'New Orleans': 'Nueva Orleans', Havana: 'La Habana', 'Panama City': 'Ciudad de Panamá', 'Guatemala City': 'Ciudad de Guatemala', 'São Paulo': 'São Paulo', Brasilia: 'Brasilia', 'Brasília': 'Brasilia', Marseille: 'Marsella', Lyon: 'Lyon', Nice: 'Niza', Venice: 'Venecia', Florence: 'Florencia', Naples: 'Nápoles', Turin: 'Turín', Edinburgh: 'Edimburgo', Dublin: 'Dublín', Tehran: 'Teherán', Jerusalem: 'Jerusalén', Delhi: 'Delhi', 'New Delhi': 'Nueva Delhi', Mumbai: 'Bombay', Casablanca: 'Casablanca', Algiers: 'Argel', Tunis: 'Túnez', Bucharest: 'Bucarest', Budapest: 'Budapest', Belgrade: 'Belgrado', Kyiv: 'Kiev', Cologne: 'Colonia', Riyadh: 'Riad', Amman: 'Amán', Beirut: 'Beirut', Basel: 'Basilea', Bern: 'Berna', Luxembourg: 'Luxemburgo', Antwerp: 'Amberes', Nuremberg: 'Núremberg' };
const GRANDES = new Set('MIA JFK LAX ORD ATL DFW YYZ MEX PTY BOG UIO GYE SCL EZE GRU GIG LPB VVI ASU MVD CCS HAV PUJ SJO CUN MAD BCN LHR CDG FRA ZRH FCO AMS LIS IST CAI JNB LOS NBO DXB DEL BOM BKK SIN HKG PEK PVG HND ICN SYD AKL MEL YVR SFO DOH CMN'.split(' '));
// La fuente a veces nombra el distrito del aeropuerto y no la ciudad
const CIUDAD = { PTY: 'Panama City', CCS: 'Caracas', BOG: 'Bogotá', LPB: 'La Paz', SCL: 'Santiago de Chile', MDE: 'Medellín', GRU: 'São Paulo', SJO: 'San José', EZE: 'Buenos Aires', GIG: 'Rio de Janeiro', DEL: 'New Delhi', ICN: 'Seoul', NRT: 'Tokyo', CDG: 'Paris' };
const limpia = r => (CIUDAD[r.iata_code] || r.municipality || r.name).replace(/\s*\(.*?\)/g, '').split(/[/,]/)[0].trim().replace(/ (De|Do|Da|Dos|Das|Del) /g, m => m.toLowerCase());

const peru = new Map(mapa.aeropuertos.map(a => [a.c, a]));
const lista = R.filter(r => elegido(r) && !peru.has(r.iata_code)).map(r => ({ r, en: limpia(r) }));
const veces = {}; for (const x of lista) { const k = x.en + x.r.iso_country; veces[k] = (veces[k] || 0) + 1; }
const salida = mapa.aeropuertos.map(a => [a.c, a.n, '', 'PE', +a.lat.toFixed(3), +a.lon.toFixed(3), 2]);
for (const { r, en } of lista) {
  let extra = '';
  if (veces[en + r.iso_country] > 1) extra = r.name.replace(/\b(International|Airport|Intercontinental|Regional|Aeropuerto|Internacional)\b/gi, '').replace(en, '').replace(/[–/-]\s*$/, '').replace(/^[\s–/-]+/, '').replace(/\s+/g, ' ').split(/[–/]| - /)[0].replace(/\(.*?\)/g, '').trim();
  const es = [ES[en] || en, extra].filter(Boolean).join(', '), ing = [en, extra].filter(Boolean).join(', ');
  salida.push([r.iata_code, es, ing === es ? '' : ing, r.iso_country, +(+r.latitude_deg).toFixed(3), +(+r.longitude_deg).toFixed(3), r.iso_country === 'PE' ? 2 : GRANDES.has(r.iata_code) ? 1 : 0]);
}
const raiz = path.join(__dirname, '..');
fs.writeFileSync(path.join(raiz, 'aeropuertos.js'), `// Generado por fuente/importar-aeropuertos.cjs. Fuente: OurAirports (dominio público).\n// Código, nombre, nombre en inglés si cambia, país, latitud, longitud, relevancia\nwindow.AEROPUERTOS=${JSON.stringify(salida)};\n`);

// Países en baja resolución y el Perú con más detalle
const corta = g => JSON.parse(JSON.stringify(g), (k, v) => (typeof v === 'number' ? +v.toFixed(2) : v));
const lee = f => { const t = JSON.parse(fs.readFileSync(f)); return feature(t, t.objects.countries).features; };
const paises = lee(m110).filter(f => f.id !== '604' && f.id !== '010').map(f => ({ g: corta(f.geometry) }));
paises.push({ pe: 1, g: corta(lee(m50).find(f => f.id === '604').geometry) });
fs.writeFileSync(path.join(raiz, 'assets/paises.json'), JSON.stringify(paises));
console.log(`${salida.length} aeropuertos, ${paises.length} países`);
