// ============================================================
//  Las Tablas de Titto — Configuración central
//  Edita AQUÍ tus datos reales (contacto, precios, textos).
//  Todo lo demás en la web lee de este archivo.
// ============================================================

export const site = {
  name: 'Las Tablas de Titto',
  tagline: 'Charcutería artesanal para tus mejores momentos',
  // Zona de entrega / servicio
  zona: 'Guadalajara y Zona Metropolitana, Jalisco',
};

export const contacto = {
  // Formato internacional, sin +, espacios ni guiones. 52 = México.
  whatsapp: '523314573719',
  instagram: 'LasTablasdeTitto',
  instagramUrl: 'https://instagram.com/LasTablasdeTitto',
  email: 'hola@lastablasdetitto.com',
};

// Genera un link de WhatsApp con mensaje prellenado
export function waLink(mensaje: string): string {
  return `https://wa.me/${contacto.whatsapp}?text=${encodeURIComponent(mensaje)}`;
}

// Catálogo de tablas — edita nombres, descripciones y precios
export const tablas = [
  {
    nombre: 'Tabla Clásica',
    porciones: '2 – 3 personas',
    precio: '$549',
    descripcion:
      'Selección de quesos madurados, jamón serrano, salami y frutos secos. El punto de partida perfecto.',
    destacada: false,
  },
  {
    nombre: 'Tabla Premium',
    porciones: '4 – 6 personas',
    precio: '$989',
    descripcion:
      'Quesos importados, embutidos ibéricos, mieles, mermeladas artesanales, frutas de temporada y crujientes.',
    destacada: true,
  },
  {
    nombre: 'Tabla para Compartir',
    porciones: '8 – 10 personas',
    precio: '$1,790',
    descripcion:
      'Nuestra tabla grande para reuniones: variedad completa de charcutería, quesos y acompañamientos de autor.',
    destacada: false,
  },
];

// Repostería — categorías fijas (se usan en el filtro público y en el admin)
export const categoriasPostres = ['Pasteles', 'Postres individuales', 'Galletas y bocados'] as const;

// Productos de ejemplo: se siembran una sola vez; después se editan desde /admin/reposteria
export const postres = [
  {
    nombre: 'Cheesecake de frutos rojos',
    categoria: 'Pasteles',
    presentacion: 'Pastel · 10 – 12 porciones',
    precio: '$520',
    descripcion: 'Base de galleta con mantequilla, queso crema horneado y coulis de frutos rojos.',
    destacada: true,
  },
  {
    nombre: 'Tarta de higo y queso de cabra',
    categoria: 'Pasteles',
    presentacion: 'Tarta · 8 porciones',
    precio: '$580',
    descripcion: 'Masa quebrada, crema de queso de cabra, higos frescos y miel de abeja. Ideal junto a una tabla.',
    destacada: false,
  },
  {
    nombre: 'Brownies de chocolate amargo',
    categoria: 'Postres individuales',
    presentacion: 'Caja de 12 piezas',
    precio: '$340',
    descripcion: 'Chocolate 70% cacao, nuez tostada y un toque de sal de mar.',
    destacada: false,
  },
  {
    nombre: 'Mini tartaletas de temporada',
    categoria: 'Postres individuales',
    presentacion: 'Caja de 12 piezas',
    precio: '$390',
    descripcion: 'Crema pastelera de vainilla con fruta fresca de temporada y brillo de chabacano.',
    destacada: false,
  },
  {
    nombre: 'Galletas de mantequilla',
    categoria: 'Galletas y bocados',
    presentacion: 'Caja de 12 piezas',
    precio: '$260',
    descripcion: 'Receta de la casa, horneadas el mismo día. Perfectas para regalar.',
    destacada: false,
  },
  {
    nombre: 'Trufas de chocolate y vino tinto',
    categoria: 'Galletas y bocados',
    presentacion: 'Caja de 16 piezas',
    precio: '$310',
    descripcion: 'Ganache de chocolate semiamargo con vino tinto, cubiertas de cacao. Pensadas para maridar.',
    destacada: false,
  },
];

// Galería — categorías para clasificar fotos (filtro público y admin)
export const categoriasGaleria = ['Tablas', 'Repostería', 'Eventos'] as const;

// Galería — fotos reales en /public/images (se siembran como categoría 'Tablas')
export const galeria = [
  { src: '/images/tabla-1.jpg', caption: 'Tabla premium con quesos y embutidos' },
  { src: '/images/tabla-2.jpg', caption: 'Selección de embutidos y encurtidos' },
  { src: '/images/tabla-3.jpg', caption: 'Tabla para maridar con vino' },
];
