// Datos públicos de contacto, tomados de la tarjeta de presentación de la empresa.
export const EMPRESA = {
  nombre: "Terraformas Construcciones S.A.S.",
  nombreCorto: "Terraformas",
  lema: "Materializando ideas",
  ciudad: "Bogotá, Colombia",
  direccion: "Av. Carrera 1 No. 93-09 Sur, Bogotá",
  telefonos: ["314 353 6216", "311 473 8084"],
  whatsapp: "573143536216",
  correo: "infoterraforma@gmail.com",
  director: "Néstor Danilo Castillo, director de proyectos",
  eslogan: "Proyectamos el futuro, construimos la realidad",
  subtitulo: "Diseño funcional, la armonía entre el trazo y el entorno urbano.",
  equipo: [
    { nombre: "Néstor Castillo", cargo: "Director de proyectos" },
    { nombre: "Arq. Janna Castillo", cargo: "Diseño arquitectónico" },
  ],
  // Texto basado en el brochure de servicios y en lo que contó el director.
  descripcion: [
    "En Terraformas Construcciones S.A.S. no solo levantamos estructuras: buscamos el equilibrio entre la visión técnica y la estética. Bajo la dirección de proyectos de Néstor Castillo y el diseño arquitectónico de la Arq. Janna Castillo, unimos diseño funcional y entorno para crear espacios con propósito.",
    "Acompañamos cada obra de principio a fin: tramitamos las licencias, levantamos la estructura, hacemos los acabados y mantenemos la construcción, con puntualidad y cuidado en cada detalle.",
  ],
};

export const enlaceWhatsApp = (texto: string) => `https://wa.me/${EMPRESA.whatsapp}?text=${encodeURIComponent(texto)}`;
