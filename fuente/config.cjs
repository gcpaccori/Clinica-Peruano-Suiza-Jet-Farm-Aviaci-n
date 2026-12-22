// Datos que debe dar la empresa. Mientras `valor` esté vacío, el sitio en revisión
// muestra «Por completar» en ese lugar. No escribir valores inventados.
// Al ejecutar `node fuente/generar.cjs` se actualiza también DATOS-PENDIENTES.md.
exports.sitio = 'https://cps-jet-farm-aviacion.vercel.app'; // cambiar al dominio definitivo

// En false: los buscadores no muestran el sitio y se ven las marcas «Por completar».
// En true: el sitio se indexa y los datos vacíos se ocultan.
exports.publicado = false;

exports.datos = {
  whatsapp: { valor: '', nombre: 'WhatsApp que recibe las solicitudes', formato: 'Con código de país y solo dígitos, por ejemplo 51 y nueve dígitos', quien: 'Gerencia', uso: 'Botón «Enviar por WhatsApp» en Cotizar', fuente: '55, 14:31 (lo piden para la web de la ONG)' },
  correo: { valor: '', nombre: 'Correo que recibe las solicitudes', formato: 'Correo corporativo', quien: 'Gerencia', uso: 'Botón «Enviar por correo» en Cotizar y pie de página', fuente: '55, 20:23 (el cliente pide la cotización por la web)' },
  telefono: { valor: '', nombre: 'Teléfono de atención', formato: 'Con código de país', quien: 'Gerencia', uso: 'Pie de página', fuente: 'No figura en las grabaciones' },
  domicilio: { valor: '', nombre: 'Domicilio fiscal', formato: 'Como figura en la ficha RUC', quien: 'Contabilidad', uso: 'Pie de página y Libro de Reclamaciones', fuente: 'No figura en las grabaciones' },
};

// Datos que no van en un campo del sitio, pero hacen falta para terminarlo o para cotizar.
exports.otros = [
  { nombre: 'Razón social exacta', formato: 'Ficha RUC del 20616905245. El repositorio decía JETFAR E.I.R.L. y ahora dice Jet Farm E.I.R.L.', quien: 'Contabilidad', uso: 'Pie de página, legal y Libro de Reclamaciones', fuente: '55, 20:37' },
  { nombre: 'Logo de Jet Farm', formato: 'SVG o PNG con fondo transparente', quien: 'Marketing', uso: 'Cabecera, pie e ícono', fuente: '56, 15:07 a 15:34' },
  { nombre: 'Fotos propias', formato: 'Cabina con camilla, avión en pista, equipo médico y traslado por tierra, con permiso de uso', quien: 'Marketing', uso: 'Inicio, traslado aeromédico y chárter', fuente: '56, 13:34' },
  { nombre: 'Contratos vigentes de aviones', formato: 'Operador, tipo de avión, capacidad, base y vigencia. Uso interno: no se publica en el sitio', quien: 'Gerencia', uso: 'Preparar cotizaciones', fuente: '55, 20:03 a 20:15 (todo se maneja por contratos, sin automatización)' },
  { nombre: 'Tarifas y condiciones', formato: 'Precio por ruta u hora, moneda, vigencia, cambios, cancelación y reembolso', quien: 'Gerencia', uso: 'Preparar cotizaciones', fuente: '55, 18:32 y 19:21' },
  { nombre: 'Aeropuertos y ciudades que sí se atienden', formato: 'Marcar en la lista de 23 aeropuertos del sitio', quien: 'Gerencia', uso: 'Mapa y formulario', fuente: 'No figura en las grabaciones' },
  { nombre: 'Alcance de «cama a cama»', formato: 'Confirmar que el equipo médico acompaña todo el viaje, también por tierra', quien: 'Responsable médico', uso: 'Página de traslado aeromédico', fuente: '56, 13:03' },
  { nombre: 'Dominio del sitio', formato: 'Dirección web definitiva', quien: 'Gerencia', uso: 'Publicidad y buscadores', fuente: '55, 20:17 a 20:27' },
  { nombre: 'Responsable del Libro de Reclamaciones', formato: 'Nombre, cargo y canal de recepción', quien: 'Gerencia', uso: 'Habilitar el libro', fuente: 'CUMPLIMIENTO-PE.md' },
];
