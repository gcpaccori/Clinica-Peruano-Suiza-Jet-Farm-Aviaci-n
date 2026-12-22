# JETFAR Aviation

Sitio institucional de JETFAR E.I.R.L. (traslado aeromédico de cama a cama y vuelos chárter), en español e inglés. Es un prototipo para revisión: no procesa pagos, pedidos ni reservas, no recibe datos personales y no se indexa en buscadores. No incluir datos personales ni documentos internos en este repositorio público.

## Páginas

| Español | Inglés | Contenido |
|---|---|---|
| `index.html` | `en.html` | Planificador con mapa, servicios, proceso y preguntas |
| `traslado-aeromedico.html` | `traslado-aeromedico-en.html` | Traslado de cama a cama |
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

Para que el sitio aparezca en Google, cambia `publicado` a `true` en el mismo archivo.

También faltan las fotos propias y el logo, que prepara marketing.

## Requerimientos de las reuniones

- El servicio se llama «traslado aeromédico, de cama a cama». No usar «ambulancia aérea» en ninguna parte (56, 13:03 a 13:34).
- No explicar la modalidad de contratación de los aviones (56, 12:31). Solo se menciona en los términos de uso.
- El sitio cotiza; no reserva vuelos en línea (55, 19:21).
- Colores claros y alegres (56, 14:09 a 14:38).

## Datos

El tiempo de vuelo es una estimación: distancia en línea recta a 700 km/h (jet ligero) o 450 km/h (turbohélice), más 20 minutos. El mapa viene de Natural Earth (dominio público) y DataMaps (MIT). Las coordenadas y altitudes de los aeropuertos vienen de OpenFlights. La tipografía es Archivo (OFL).
