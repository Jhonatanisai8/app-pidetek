export interface SizeOption {
  ml: number;
  label: string;
  price: number;
  originalPrice?: number;
}

import favorito1 from '../assets/favorito-1.jpg';
import favorito2 from '../assets/favorito-2.jpg';
import favorito3 from '../assets/favorito-3.jpg';
import favorito4 from '../assets/favorito-4.jpg';

export interface OlfactoryPyramid {
  top: string[];
  heart: string[];
  base: string[];
  topDescription?: string;
  heartDescription?: string;
  baseDescription?: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  gender: 'Hombre' | 'Mujer' | 'Unisex';
  family: 'Amaderada' | 'Cítrica' | 'Floral' | 'Oriental' | 'Fresca' | 'Gourmand' | 'Cuero';
  concentration: 'Eau de Parfum' | 'Eau de Toilette' | 'Parfum' | 'Extrait de Parfum' | 'Elixir';
  price: number;
  originalPrice?: number;
  rating: number;
  reviewsCount: number;
  badge?: string;
  description: string;
  story: string;
  applicationGuide: string;
  images: string[];
  sizes: SizeOption[];
  pyramid: OlfactoryPyramid;
  specs: {
    longevity: string;
    sillage: string;
    season: string;
    occasion: string;
  };
  inStock: boolean;
  featured?: boolean;
  bestSeller?: boolean;
}

export const PRODUCTS: Product[] = [
  {
    id: 'dior-sauvage-edp',
    name: 'Sauvage Eau de Parfum',
    brand: 'DIOR',
    gender: 'Hombre',
    family: 'Amaderada',
    concentration: 'Eau de Parfum',
    price: 480,
    originalPrice: 580,
    rating: 4.9,
    reviewsCount: 128,
    badge: 'MÁS VENDIDO',
    featured: true,
    bestSeller: true,
    inStock: true,
    description: 'Una interpretación sobria y noble inspirada en el desierto en la hora mágica del crepúsculo. Sauvage Eau de Parfum despliega acentos ahumados de vainilla de Papúa Nueva Guinea envueltos en la frescura jugosa de la bergamota de Calabria.',
    story: 'Creada por François Demachy, Perfumista-Creador de Dior, esta fragancia conjura un instante teñido de un azul nocturno profundo, donde el calor del desierto se encuentra con la frescura de la noche.',
    applicationGuide: 'Vaporizar en puntos de pulso: cuello, interior de las muñecas y detrás de las orejas a una distancia de 15 cm para una fijación óptima de más de 12 horas.',
    images: [
      favorito1,
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBVRs-inkXTxa2SamDh37Z32F8yC-nlZD6HmOxrcMLLehLieSOkxfTFHTaAF9Rh49-B5PqEM57rrCwMvhjgpH0t17wuzL5RZu0xQRZ9ce5HFouwNmXgBBxNdrbRiStKOUd5n3HsjR87ONUVpvTTEJFimQgeSxEGRakfnjUlQTRSxLTQxklRSTmvt8me8c24JEglaOGsGGQyW5PpW1rqo82jqWvn1Wjnf3ErPjAcs-Fk',
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBorAXX02t4fnEvAeF4nPWjgdEZ93MfomCKWBCxyQDmam7P_xUnyX_yqqQO2YPKVMdolwrYCigZnT_mipBNT8p4_MpQbJMTYOMLURO0t6qsGf68aVk0fPlUvMR7CJOyoufIHX0purzK1Y-Dc1MGWmatxu0OwTDqThyTG-DZgZEPsIiBaIb2Xwu6l96Boc5IwDPGCEga-1QDB-_lpwLfoBwMUBSQhtiFpjyRunq41WPS'
    ],
    sizes: [
      { ml: 60, label: '60 ml', price: 380, originalPrice: 450 },
      { ml: 100, label: '100 ml', price: 480, originalPrice: 580 },
      { ml: 200, label: '200 ml Recargable', price: 690, originalPrice: 820 }
    ],
    pyramid: {
      top: ['Bergamota de Calabria', 'Pimienta de Sichuan', 'Elemí'],
      heart: ['Lavanda de Provenza', 'Pimienta Rosa', 'Anís Estrellado', 'Nuez Moscada'],
      base: ['Ambroxan Noble', 'Vainilla de Papúa Nueva Guinea', 'Cedro del Atlas'],
      topDescription: 'Explosión cítrica luminosa y vibrante con matices picantes.',
      heartDescription: 'Cuerpo especiado aromático de elegancia refinada.',
      baseDescription: 'Estela ambarina envolvente con tonalidades ahumadas.'
    },
    specs: {
      longevity: '10 - 12 Horas',
      sillage: 'Pesada / Radiante',
      season: 'Todo el año • Versátil',
      occasion: 'Noche, Citas, Eventos de Impacto'
    }
  },
  {
    id: 'ysl-libre-edp',
    name: 'Libre Eau de Parfum',
    brand: 'YVES SAINT LAURENT',
    gender: 'Mujer',
    family: 'Floral',
    concentration: 'Eau de Parfum',
    price: 520,
    originalPrice: 620,
    rating: 4.8,
    reviewsCount: 94,
    badge: 'TENDENCIA',
    featured: true,
    bestSeller: true,
    inStock: true,
    description: 'La fragancia de la mujer fuerte, audaz y libre. Una tensión sensual entre la lavanda francesa y la ardiente flor de naranjo de Marruecos, realzada por el absoluto de vainilla.',
    story: 'Libre representa la libertad sin concesiones. Una estructura floral fougère reinterpretada con audacia femenina por Anne Flipo y Carlos Benaïm.',
    applicationGuide: 'Aplicar en el escote y puntos de pulso. Déjalo secar de forma natural sin frotar las muñecas para conservar la pureza de sus aceites esenciales.',
    images: [
      favorito2,
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBmXunfHqaevWwMOh6m9osHMFbjFpRJ6I4FyJ10-L2qLbiqfOEATjD1nDuSjGTWYRFHqa2_4aPfJxpD2LlVwyWlobSndqHWODcYinIbDUZnceruPvyLNt3FZgStReJV1UL030ZSubozAXTMmYWkFjKu1MO-ZQIyrb9WlkX8A-EKDpG-OmjSe50JPRrfzZHNtsBSJpeBHFsisTtLAbqj1XWGsHLvuPE-CZNvK1d2mpQN'
    ],
    sizes: [
      { ml: 50, label: '50 ml', price: 420, originalPrice: 490 },
      { ml: 90, label: '90 ml', price: 520, originalPrice: 620 }
    ],
    pyramid: {
      top: ['Aceite de Mandarina', 'Lavanda Francesa', 'Grosella Negra', 'Petitgrain'],
      heart: ['Flor de Naranjo de Marruecos', 'Jazmín Sambac', 'Lavanda'],
      base: ['Vainilla de Madagascar', 'Ámbar Gris', 'Cedro', 'Almizcle Blanco'],
      topDescription: 'Frescura cítrica y aromática chispeante.',
      heartDescription: 'Ramo floral blanco ardiente y seductor.',
      baseDescription: 'Fondo cremoso avainillado con sutil toque ambarino.'
    },
    specs: {
      longevity: '8 - 10 Horas',
      sillage: 'Moderada a Fuerte',
      season: 'Otoño / Invierno / Noche',
      occasion: 'Alta Costura, Galas y Noches Especiales'
    }
  },
  {
    id: 'versace-eros-flame',
    name: 'Eros Flame Eau de Parfum',
    brand: 'VERSACE',
    gender: 'Hombre',
    family: 'Cítrica',
    concentration: 'Eau de Parfum',
    price: 390,
    originalPrice: 470,
    rating: 4.7,
    reviewsCount: 76,
    badge: '-17% OFERTA',
    featured: true,
    bestSeller: false,
    inStock: true,
    description: 'Un claroscuro de contrastes apasionados donde las notas más nobles y elegantes de cítricos italianos se inflaman con pimienta negra salvaje y romero fresco.',
    story: 'Eros Flame va directo al corazón con un mensaje importante sobre la dignidad del amor y el poder de la diversidad.',
    applicationGuide: 'Rociar en cuello y pecho antes de una velada nocturna para desatar su calidez y estela magnética.',
    images: [
      favorito3
    ],
    sizes: [
      { ml: 100, label: '100 ml', price: 390, originalPrice: 470 },
      { ml: 200, label: '200 ml', price: 540, originalPrice: 650 }
    ],
    pyramid: {
      top: ['Mandarina Italiana', 'Pimienta Negra de Madagascar', 'Chinotto', 'Romero'],
      heart: ['Pimienta Rosa', 'Geranio', 'Rosa de Damasco'],
      base: ['Haba Tonka', 'Vainilla', 'Sándalo', 'Cedro de Texas', 'Pachulí'],
      topDescription: 'Salida cítrica chispeante con especias cálidas.',
      heartDescription: 'Corazón floral especiado apasionado.',
      baseDescription: 'Fondo sensual de maderas orientales y haba tonka dulce.'
    },
    specs: {
      longevity: '9 - 11 Horas',
      sillage: 'Fuerte y Seductora',
      season: 'Otoño / Primavera / Noche',
      occasion: 'Fiestas, Salidas Nocturnas y Conquista'
    }
  },
  {
    id: 'ch-good-girl',
    name: 'Good Girl Eau de Parfum',
    brand: 'CAROLINA HERRERA',
    gender: 'Mujer',
    family: 'Oriental',
    concentration: 'Eau de Parfum',
    price: 495,
    originalPrice: 560,
    rating: 4.9,
    reviewsCount: 142,
    badge: 'ICÓNICO',
    featured: true,
    bestSeller: true,
    inStock: true,
    description: 'Una audaz combinación de elementos oscuros y claros para una mujer de misterio irresistible. Dulces propiedades del jazmín combinadas con el misterio del cacao y el haba tonka.',
    story: 'Inspirada en la visión de Carolina Herrera sobre la dualidad de la mujer moderna. Presentada en su icónico stiletto de cristal azul medianoche con tacón de oro fino.',
    applicationGuide: 'Aplicar en el escote, detrás de las rodillas y muñecas. Su fijación de alta intensidad dura toda la noche.',
    images: [
      favorito4
    ],
    sizes: [
      { ml: 50, label: '50 ml', price: 410, originalPrice: 470 },
      { ml: 80, label: '80 ml', price: 495, originalPrice: 560 }
    ],
    pyramid: {
      top: ['Almendra', 'Café Tostado', 'Bergamota', 'Limón'],
      heart: ['Nardos de la India', 'Jazmín Sambac', 'Azahar', 'Raíz de Lirio'],
      base: ['Haba Tonka', 'Cacao Puro', 'Vainilla', 'Praliné', 'Sándalo', 'Ámbar'],
      topDescription: 'Contraste goloso de café amargo y almendras dulces.',
      heartDescription: 'Exuberancia de flores blancas opulentas.',
      baseDescription: 'Base adictiva gourmand de cacao, praliné y tonka.'
    },
    specs: {
      longevity: '10 - 12 Horas',
      sillage: 'Envolvente y Notoria',
      season: 'Noches Frías / Invierno',
      occasion: 'Cenas Románticas y Eventos Exclusivos'
    }
  },
  {
    id: 'mfk-baccarat-rouge-540',
    name: 'Baccarat Rouge 540 Extrait',
    brand: 'MAISON FRANCIS KURKDJIAN',
    gender: 'Unisex',
    family: 'Oriental',
    concentration: 'Extrait de Parfum',
    price: 1350,
    originalPrice: 1550,
    rating: 5.0,
    reviewsCount: 88,
    badge: 'NICHE PRIVÉ',
    featured: true,
    bestSeller: true,
    inStock: true,
    description: 'La máxima exaltación del mito 540. Una estela resplandeciente e infinitamente sofisticada donde el jazmín de Egipto y la almendra amarga de Marruecos se funden en un soplo ambarino mineral.',
    story: 'Nacida del encuentro entre Francis Kurkdjian y la legendaria manufactura de cristal Baccarat con motivo de su 250 aniversario.',
    applicationGuide: 'Un único o dos toques son suficientes. Su concentración Extrait de Parfum ofrece una proyección y fijación legendaria superior a 24 horas.',
    images: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBzL52waDmvs8vBBseJJTFRoyGxsRzpkhJmtE0rwNNqoY5G0PfMf7Es7nkJQHqyb-_-VFZ2EI2dlG2ir46UWvvPvbYPpeW8QgtBe-JaepqbfKaLBjJ9uQfbvYAA-rZTBOon0IiDvonRwmz3COB7GqtExXCL4XpRx9fUXw1j4TkIETWxz3V2E42-evaTsFC_RQziCAH4tebC_XvCNrSxDvbURHqhBCDOWsQ-exww36Y6'
    ],
    sizes: [
      { ml: 70, label: '70 ml Flacon', price: 1350, originalPrice: 1550 },
      { ml: 200, label: '200 ml Grand Flacon', price: 2950, originalPrice: 3400 }
    ],
    pyramid: {
      top: ['Almendra Amarga de Marruecos', 'Azafrán Rojo'],
      heart: ['Jazmín Grandiflorum de Egipto', 'Cedro del Atlas'],
      base: ['Ámbar Gris Mineral', 'Acorde Amaderado', 'Almizcles Cálidos'],
      topDescription: 'Toque especiado de azafrán con la exquisitez de la almendra.',
      heartDescription: 'Floración diáfana y mística de jazmín blanco.',
      baseDescription: 'El legendario acorde dulce, mineral y ambarino inimitable.'
    },
    specs: {
      longevity: 'Más de 24 Horas',
      sillage: 'Inconmensurable / Firma Olfativa',
      season: 'Atemporal',
      occasion: 'Citas de Prestigio, Negocios y Momentos Cumbre'
    }
  },
  {
    id: 'chanel-bleu-parfum',
    name: 'Bleu de Chanel Parfum',
    brand: 'CHANEL',
    gender: 'Hombre',
    family: 'Amaderada',
    concentration: 'Parfum',
    price: 620,
    originalPrice: 720,
    rating: 4.9,
    reviewsCount: 110,
    badge: 'EXCLUSIVO',
    featured: true,
    bestSeller: false,
    inStock: true,
    description: 'El elogio de la libertad en una fragancia aromática amaderada con una estela cautivadora. La concentración más intensa de Bleu de Chanel, dominada por la nobleza del sándalo de Nueva Caledonia.',
    story: 'Bleu de Chanel es el perfume de un hombre que rechaza lo establecido y desafía los convencionalismos cotidianos.',
    applicationGuide: 'Vaporizar generosamente sobre la ropa y el torso para crear una presencia aromática limpia e imponente.',
    images: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBrc93NX07hPcthlIMIVX3sI4D_6-rPFnqHqSgsbpU1cI6U-XbzSZ1JkLtK5VBiLSa6gzs5ofu2O1KNegR4im5kjCwOSBNd_Lr9dfSTFMMgLcAzysOCP2PIJzimvJMF4ZV9MQHoS2O8HdRze5jEGnP3DoIJSSAurfapg1SVorPavBBcJ5n8aDHFtLp9Nsr-dsj0kVQv5O5l8p0A5KnCy1Th2kcgJ9aryZImaT1-w_aE'
    ],
    sizes: [
      { ml: 50, label: '50 ml', price: 490, originalPrice: 560 },
      { ml: 100, label: '100 ml', price: 620, originalPrice: 720 }
    ],
    pyramid: {
      top: ['Corteza de Limón', 'Bergamota', 'Menta Piperita', 'Artemisia'],
      heart: ['Lavanda', 'Geranio', 'Piña', 'Notas Verdes'],
      base: ['Sándalo de Nueva Caledonia', 'Cedro', 'Amberwood', 'Haba Tonka'],
      topDescription: 'Frescura cítrica aterciopelada y aromática.',
      heartDescription: 'Corazón herbal sofisticado de gran pulcritud.',
      baseDescription: 'Fondo amaderado cremoso y opulento de sándalo puro.'
    },
    specs: {
      longevity: '10 - 12 Horas',
      sillage: 'Moderada / Elegante',
      season: 'Todo el año • Versátil',
      occasion: 'Oficina Ejecutiva, Eventos de Etiqueta'
    }
  },
  {
    id: 'creed-aventus',
    name: 'Aventus Millésime',
    brand: 'CREED',
    gender: 'Hombre',
    family: 'Amaderada',
    concentration: 'Parfum',
    price: 1480,
    originalPrice: 1700,
    rating: 4.9,
    reviewsCount: 98,
    badge: 'ROYAL HERITAGE',
    featured: true,
    bestSeller: true,
    inStock: true,
    description: 'La fragancia más exitosa en la historia de The House of Creed. Aventus celebra la fuerza, el poder, el éxito y la herencia real en una armonía frutal amaderada legendaria.',
    story: 'Inspirada en la dramática vida de emperadores históricos, destilada a mano con ingredientes de la más alta graduación dinástica.',
    applicationGuide: 'Aplicar dos pulverizaciones en la base del cuello. Deja una estela inconfundible de éxito y determinación.',
    images: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBV7iwfWSqGDRBhReP3uJX3kkb8rlpH448QVrmkq_nrZZW_l-2rJFLvv60rQszCtvaEmAnt2UFOh5zaJJPAvDLc3YrKyZcWo-K472V2OnqtjL92ImruBZwlSDsPdpV8_MGbMq0kpgvaI4tleHN0OcYDMNkNFC8MpG1M332EOWirFAyL7mwj-5AJy-L0o5ZtthSFNtTU6gl9mm78c-2cfVO2MhnbK_tJ76y2YydPpG5l'
    ],
    sizes: [
      { ml: 50, label: '50 ml', price: 1100, originalPrice: 1250 },
      { ml: 100, label: '100 ml', price: 1480, originalPrice: 1700 }
    ],
    pyramid: {
      top: ['Piña Real', 'Bergamota Italiana', 'Grosella Negra', 'Manzana Francesa'],
      heart: ['Abedul Ahumado', 'Pachulí Terroso', 'Jazmín de Marruecos', 'Rosa'],
      base: ['Almizcle', 'Musgo de Roble', 'Ámbar Gris', 'Vainilla'],
      topDescription: 'Efervescencia frutal crujiente y jugosa.',
      heartDescription: 'Notas de abedul con carácter ahumado y noble.',
      baseDescription: 'Fondo aristocrático de musgo y ámbar gris natural.'
    },
    specs: {
      longevity: '12 - 14 Horas',
      sillage: 'Proyección Monstruosa',
      season: 'Todo el año',
      occasion: 'Reuniones de Alto Impacto, Liderazgo y Éxito'
    }
  },
  {
    id: 'tom-ford-ombre-leather',
    name: 'Ombré Leather Eau de Parfum',
    brand: 'TOM FORD',
    gender: 'Unisex',
    family: 'Cuero',
    concentration: 'Eau de Parfum',
    price: 680,
    originalPrice: 790,
    rating: 4.8,
    reviewsCount: 82,
    badge: 'ALTA GAMA',
    featured: true,
    bestSeller: false,
    inStock: true,
    description: 'La inmensidad táctil del corazón del desierto del oeste americano. Un cuero floral oscuro que captura una sensualidad desinhibida, envuelto en notas de cardamomo y jazmín sambac.',
    story: 'Tom Ford concibió Ombré Leather como una segunda piel; una fragancia con textura que se siente como rozar la gamuza más refinada bajo las estrellas del desierto.',
    applicationGuide: 'Ideal para aplicar en prendas de cuero, abrigos o directamente en cuello y muñecas.',
    images: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuD8_jcN0k_vx8mJMzqhbrLCgsOPfF79SWHhciORquo7OPXHBSl4PzDrar9baRhBbT86Y-ePZPiZbW33lzx22qNH15kkpn_aSD_pRIZzzTQXEiBK0pOz_1bpSDeIIIBRso3EtwHXSxUbay1gBdBtojLMYFtow6owyr5WIq9sk7Isd3k0ygKnEYaOSf9lWwEEDWZaga2aYmfm1EAzmchX7Dqwap5DXeH-yh3cJHDi1dQj'
    ],
    sizes: [
      { ml: 50, label: '50 ml', price: 540, originalPrice: 620 },
      { ml: 100, label: '100 ml', price: 680, originalPrice: 790 }
    ],
    pyramid: {
      top: ['Cardamomo Especiado'],
      heart: ['Cuero Negro Puro', 'Jazmín Sambac'],
      base: ['Ámbar', 'Musgo Blanco', 'Pachulí'],
      topDescription: 'Toque aromático especiado seco de cardamomo.',
      heartDescription: 'Cuero curtido de lujo bañado por flores nocturnas.',
      baseDescription: 'Estela cálida terrosa y ambarina duradera.'
    },
    specs: {
      longevity: '10 - 12 Horas',
      sillage: 'Fuerte e Íntima a la vez',
      season: 'Otoño / Invierno',
      occasion: 'Salidas de Noche, Looks de Cuero y Cazadoras'
    }
  },
  {
    id: 'jpg-le-male-elixir',
    name: 'Le Male Elixir Parfum',
    brand: 'JEAN PAUL GAULTIER',
    gender: 'Hombre',
    family: 'Gourmand',
    concentration: 'Elixir',
    price: 490,
    originalPrice: 570,
    rating: 4.9,
    reviewsCount: 65,
    badge: 'NUEVO',
    featured: true,
    bestSeller: false,
    inStock: true,
    description: 'Un viaje sensual ardiente que enciende los sentidos a su paso. El torso dorado estriado oculta una concentración de ámbar aromático amaderado enriquecido con miel y tabaco.',
    story: 'La intensidad más ardiente de la saga Le Male, concebida para dejar una huella incandescente y profundamente magnética.',
    applicationGuide: 'Rociar en puntos de calor como cuello y muñecas. Su fondo amielado florece con el calor corporal.',
    images: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBMFKxjPC_GP8Z4WahqqpZ_YWhMJ22qhNtny77agWAelC25QmrDPUiJT1Ff8Xr7yKPYqHQvHHZSTIt_toYeEOicp_XiynUxKaNuBINNp0yZk_d76r9S-NHWNpc9SoLfJjGfed29jven6gHcIvL0CoiZtjB-BgvEnnq3Hhl7NpxANUj_mIrNUg344rb7Dz8LoTJLPy2sT5-OQKeACSG3lp7mc8etcf-8V_okXEZasClO'
    ],
    sizes: [
      { ml: 75, label: '75 ml', price: 410, originalPrice: 480 },
      { ml: 125, label: '125 ml', price: 490, originalPrice: 570 }
    ],
    pyramid: {
      top: ['Lavanda Aromática', 'Menta Fresca'],
      heart: ['Vainilla de Madagascar', 'Benjuí'],
      base: ['Miel Dorada', 'Haba Tonka', 'Tabaco Rubro'],
      topDescription: 'Contraste fresco de menta y lavanda suave.',
      heartDescription: 'Calidez envolvente de vainilla y bálsamo benjuí.',
      baseDescription: 'Acorde irresistible de miel pura y hojas de tabaco.'
    },
    specs: {
      longevity: '12+ Horas',
      sillage: 'Proyección Seductora',
      season: 'Otoño / Invierno',
      occasion: 'Club, Fiestas Nocturnas y Momentos de Conquista'
    }
  },
  {
    id: 'pdm-delina-exclusif',
    name: 'Delina Exclusif',
    brand: 'PARFUMS DE MARLY',
    gender: 'Mujer',
    family: 'Floral',
    concentration: 'Eau de Parfum',
    price: 1120,
    originalPrice: 1290,
    rating: 5.0,
    reviewsCount: 54,
    badge: 'NICHE PRIVÉ',
    featured: false,
    bestSeller: false,
    inStock: true,
    description: 'Una suntuosa oda a la rosa turca, envuelta en un velo aterciopelado de lichi, incienso y ámbar que irradia una femineidad aristocrática insuperable.',
    story: 'Inspirada en los jardines reales de Versalles del siglo XVIII bajo el reinado de Luis XV, famosa por las fiestas ecuestres de la corte francesa.',
    applicationGuide: 'Pulverizar en las clavículas y el cabello para una estela etérea que permanece durante días.',
    images: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAGUTlkgsFm0KKi_xzKz1Ez6Y-2Jq0sQbTHJvvdkCsjK_RGMb61yvXJpBb-LiOv4gKhX0hRNgqpkv9WzK4E5nBMJdo19TA1RP8rLct1Qey0FSum0LLk440Wg4CRCD3NGm6CjLltfLU1Ny0bUnb-GlawxUMa2usqF5v9WaW4c3A4_8fmhlpfJO8SBkhgJhb9pBFEhT5SMtNJ7-0Z1baaICsBul_zLVigCWyHKe8rEDmb'
    ],
    sizes: [
      { ml: 75, label: '75 ml Flacon Rose', price: 1120, originalPrice: 1290 }
    ],
    pyramid: {
      top: ['Lichi Exótico', 'Pera Dulce', 'Bergamota'],
      heart: ['Rosa Turca', 'Incienso Místico', 'Oud Suave'],
      base: ['Vainilla Bourbon', 'Ámbar Cálido', 'Notas Amaderadas'],
      topDescription: 'Acorde afrutado luminoso y chispeante.',
      heartDescription: 'Reina de las flores vestida de resinas y humo sagrado.',
      baseDescription: 'Suavidad dulce cremosa y aristocrática.'
    },
    specs: {
      longevity: '14+ Horas',
      sillage: 'Estela Real Majestuosa',
      season: 'Primavera / Otoño / Galas',
      occasion: 'Bodas, Alta Sociedad y Celebraciones Nobles'
    }
  },
  {
    id: 'armani-acqua-di-gio-parfum',
    name: 'Acqua Di Giò Parfum',
    brand: 'GIORGIO ARMANI',
    gender: 'Hombre',
    family: 'Fresca',
    concentration: 'Parfum',
    price: 460,
    originalPrice: 530,
    rating: 4.8,
    reviewsCount: 71,
    badge: 'FRESCO',
    featured: false,
    bestSeller: false,
    inStock: true,
    description: 'La fuerza de los elementos del mar fusionada con la profundidad de las rocas volcánicas. Una firma acuática intensa, enriquecida con incienso ahumado y romero mediterráneo.',
    story: 'Una oda contemporánea a la isla de Pantelleria, el refugio volcánico privado de Giorgio Armani en el Mediterráneo.',
    applicationGuide: 'Excelente para el día a día en Lima, oficinas y eventos al aire libre.',
    images: [
      favorito3
    ],
    sizes: [
      { ml: 75, label: '75 ml', price: 410, originalPrice: 470 },
      { ml: 125, label: '125 ml', price: 460, originalPrice: 530 }
    ],
    pyramid: {
      top: ['Notas Marinas Oceánicas', 'Bergamota de Calabria'],
      heart: ['Romero', 'Salvia Esclarea', 'Geranio'],
      base: ['Incienso Místico', 'Pachulí de Guatemala'],
      topDescription: 'Brisa marina salina vigorizante.',
      heartDescription: 'Hierbas aromáticas tostadas bajo el sol del sur.',
      baseDescription: 'Roca volcánica y humo mineral enigmático.'
    },
    specs: {
      longevity: '8 - 10 Horas',
      sillage: 'Moderada y Muy Agradable',
      season: 'Primavera / Verano / Días Cálidos',
      occasion: 'Casual Elegante, Trabajo y Noches de Terraza'
    }
  },
  {
    id: 'margiela-by-the-fireplace',
    name: 'Replica - By the Fireplace',
    brand: 'MAISON MARGIELA',
    gender: 'Unisex',
    family: 'Gourmand',
    concentration: 'Eau de Toilette',
    price: 560,
    originalPrice: 640,
    rating: 4.8,
    reviewsCount: 49,
    badge: 'REPLICA',
    featured: false,
    bestSeller: false,
    inStock: true,
    description: 'Chamonix, 1971. El calor reconfortante de un fuego de leña crepitante en pleno invierno, mientras cae la nieve afuera. Castañas asadas, madera ahumada y suave vainilla.',
    story: 'Parte de la célebre colección REPLICA de Maison Margiela, diseñada para evocar memorias olfativas colectivas e íntimas.',
    applicationGuide: 'Aplicar sobre bufandas, suéteres de cachemira y cuello para revivir la acogedora calidez del fuego invernal.',
    images: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuD8_jcN0k_vx8mJMzqhbrLCgsOPfF79SWHhciORquo7OPXHBSl4PzDrar9baRhBbT86Y-ePZPiZbW33lzx22qNH15kkpn_aSD_pRIZzzTQXEiBK0pOz_1bpSDeIIIBRso3EtwHXSxUbay1gBdBtojLMYFtow6owyr5WIq9sk7Isd3k0ygKnEYaOSf9lWwEEDWZaga2aYmfm1EAzmchX7Dqwap5DXeH-yh3cJHDi1dQj'
    ],
    sizes: [
      { ml: 30, label: '30 ml Travel', price: 340, originalPrice: 390 },
      { ml: 100, label: '100 ml Atelier Flacon', price: 560, originalPrice: 640 }
    ],
    pyramid: {
      top: ['Clavo de Olor', 'Pimienta Rosa', 'Flor de Azahar'],
      heart: ['Castañas Asadas', 'Madera de Guayaco', 'Enebro'],
      base: ['Vainilla', 'Bálsamo del Perú', 'Cachemira'],
      topDescription: 'Chispa especiada que recuerda a las brasas recién encendidas.',
      heartDescription: 'Aroma tostado adictivo de castañas sobre maderas.',
      baseDescription: 'Abrazo dulce y reconfortante de vainilla y bálsamo del Perú.'
    },
    specs: {
      longevity: '9 - 11 Horas',
      sillage: 'Media / Acogedora',
      season: 'Otoño / Invierno',
      occasion: 'Tardes de café, Citas íntimas y Clima frío'
    }
  }
];

export const CROSS_SELL_ITEMS = [
  {
    id: 'cs-atomizer',
    name: 'Atomizador de Bolsillo en Aluminio Anodizado',
    category: 'Accesorio Atelier',
    price: 45,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBMFKxjPC_GP8Z4WahqqpZ_YWhMJ22qhNtny77agWAelC25QmrDPUiJT1Ff8Xr7yKPYqHQvHHZSTIt_toYeEOicp_XiynUxKaNuBINNp0yZk_d76r9S-NHWNpc9SoLfJjGfed29jven6gHcIvL0CoiZtjB-BgvEnnq3Hhl7NpxANUj_mIrNUg344rb7Dz8LoTJLPy2sT5-OQKeACSG3lp7mc8etcf-8V_okXEZasClO',
    description: '5 ml recargable sin derrames con acabado negro mate y sello hermético.'
  },
  {
    id: 'cs-emulsion',
    name: 'Emulsión Corporal Hidratante Sin Fragancia',
    category: 'Cuidado & Fijación',
    price: 75,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAGUTlkgsFm0KKi_xzKz1Ez6Y-2Jq0sQbTHJvvdkCsjK_RGMb61yvXJpBb-LiOv4gKhX0hRNgqpkv9WzK4E5nBMJdo19TA1RP8rLct1Qey0FSum0LLk440Wg4CRCD3NGm6CjLltfLU1Ny0bUnb-GlawxUMa2usqF5v9WaW4c3A4_8fmhlpfJO8SBkhgJhb9pBFEhT5SMtNJ7-0Z1baaICsBul_zLVigCWyHKe8rEDmb',
    description: 'Fórmula enriquecida con ácido hialurónico para multiplicar la fijación de tu perfume.'
  },
  {
    id: 'cs-discovery',
    name: 'Set Discovery: 5 Muestras Niche de Autor (2ml)',
    category: 'Curaduría Privée',
    price: 110,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBzL52waDmvs8vBBseJJTFRoyGxsRzpkhJmtE0rwNNqoY5G0PfMf7Es7nkJQHqyb-_-VFZ2EI2dlG2ir46UWvvPvbYPpeW8QgtBe-JaepqbfKaLBjJ9uQfbvYAA-rZTBOon0IiDvonRwmz3COB7GqtExXCL4XpRx9fUXw1j4TkIETWxz3V2E42-evaTsFC_RQziCAH4tebC_XvCNrSxDvbURHqhBCDOWsQ-exww36Y6',
    description: 'Selección curada por nuestro sommelier en Lima para explorar familias olfativas.'
  }
];
