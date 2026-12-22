# JETFAR Aviation

Sitio institucional de JETFAR E.I.R.L. (ambulancia aérea y vuelos chárter con operadores contratados), en español e inglés. Es un prototipo para revisión: no procesa pagos, pedidos ni reservas, no recibe datos personales y no se indexa en buscadores. No incluir datos personales ni documentos internos en este repositorio público.

## Páginas

| Español | Inglés | Contenido |
|---|---|---|
| `index.html` | `en.html` | Planificador con mapa, servicios, proceso y preguntas |
| `ambulancia-aerea.html` | `ambulancia-aerea-en.html` | Traslados médicos |
| `vuelos-charter.html` | `vuelos-charter-en.html` | Vuelos privados y aeropuertos de altura |
| `cotizar.html` | `cotizar-en.html` | Solicitud completa y hoja para copiar o imprimir |
| `legal.html` | `legal-en.html` | Normativa, privacidad, cookies, términos y créditos |
| `libro-reclamaciones.html` | `libro-reclamaciones-en.html` | Formato de la hoja de reclamación |

## Editar

Las páginas se generan. Cambia los textos en `fuente/generar.cjs` (español e inglés van juntos) y ejecuta, sin instalar nada:

```
node fuente/generar.cjs
```

Los estilos están en `estilo.css`, los colores en `design-system/tokens.css` y el planificador en `app.js`.

Para verlo: `python3 -m http.server` en la raíz y abrir `http://localhost:8000/?lang=es`.

## Pendiente de la empresa

`fuente/config.cjs` tiene vacíos el WhatsApp, el correo, el teléfono y el domicilio. Al llenarlos y volver a generar, aparecen los datos de contacto y los botones para enviar la solicitud. Los requisitos para habilitar el Libro de Reclamaciones están en [CUMPLIMIENTO-PE.md](CUMPLIMIENTO-PE.md).

## Datos

El tiempo de vuelo es una estimación: distancia en línea recta a 700 km/h (jet ligero) o 450 km/h (turbohélice), más 20 minutos. El mapa viene de Natural Earth (dominio público) y DataMaps (MIT). Las coordenadas y altitudes de los aeropuertos vienen de OpenFlights. La tipografía es Archivo (OFL).
