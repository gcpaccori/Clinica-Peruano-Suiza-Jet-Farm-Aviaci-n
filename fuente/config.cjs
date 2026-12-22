// Datos que la empresa debe confirmar. Lo que esté vacío no se publica.
module.exports = {
  // Canal corporativo que recibirá las solicitudes. Al llenarlo aparece el botón de envío.
  whatsapp: '', // con código de país y solo dígitos, por ejemplo 51999999999
  correo: '',
  telefono: '',
  domicilio: '',
  // En false los buscadores no muestran el sitio. Cambiar a true al lanzarlo.
  publicado: false,
};
