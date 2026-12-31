// Configuración por defecto del Gestor Web (CMS) y Base de Conocimiento del Asesor IA
// Espejo estructurado del sitio público SERYVER-PIURA-DEV (https://seryver-piura.vercel.app/)

export const FIREBASE_PROJECT_ID = 'coty-ya-app';
export const PUBLIC_CMS_COLLECTION = 'publicSite';
export const PUBLIC_CMS_DOC_ID = 'seryver-piura';

export const PUBLIC_FIRESTORE_RULES_SNIPPET = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /publicSite/{docId} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == 'W3QG1ByqJagZEH8bZVW8z1HgrWO2';
    }
    match /{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == 'W3QG1ByqJagZEH8bZVW8z1HgrWO2';
    }
  }
}`;

export const DEFAULT_ADVISOR_KNOWLEDGE = [
  {
    id: 'err-control-remoto',
    title: 'El control remoto no responde o tiene poco alcance',
    gateType: 'Todos los sistemas',
    symptoms: 'control, mando, pilas, no abre, boton, alcance, transmisor, luz led',
    clarifyingQuestions: [
      '¿Al presionar el botón del control se enciende la luz LED del control?',
      '¿El portón sí funciona desde el pulsador de pared o solo falla el control?'
    ],
    steps: [
      'Verifica si el LED del control parpadea débil o no prende: de ser así, reemplaza la pila (normalmente CR2032 o 27A 12V).',
      'Comprueba si el botón de bloqueo (Lock / Vacation) del pulsador de pared no está activado por accidente.',
      'Prueba acercarte a menos de 2 metros del motor; si solo funciona de cerca, puede haber interferencia o antena doblada en el receptor.'
    ],
    safetyWarning: 'No abras la tarjeta electrónica del motor con la corriente conectada.',
    escalateToWhatsapp: true,
    videoUrl: ''
  },
  {
    id: 'err-puerta-regresa',
    title: 'La puerta baja un tramo y se regresa sola',
    gateType: 'Puerta Seccional / Levadiza',
    symptoms: 'baja y regresa, se devuelve, rebota, fotocelda, sensor, obstaculo, cierra y abre',
    clarifyingQuestions: [
      '¿La luz del motor parpadea cuando la puerta se regresa?',
      '¿Has revisado si hay polvo, telarañas o algún objeto frente a los sensores inferiores (fotoceldas)?'
    ],
    steps: [
      'Limpia con un paño seco los lentes de ambas fotoceldas ubicadas a los costados de la entrada.',
      'Verifica que ambas fotoceldas estén alineadas frente a frente (su luz indicadora debe estar fija, no parpadeando).',
      'Revisa que no haya piedras, agua acumulada o ramas en el riel o en el piso donde cierra la goma inferior.'
    ],
    safetyWarning: 'Nunca puentees ni desactives las fotoceldas de seguridad: evitan atrapamientos de personas o vehículos.',
    escalateToWhatsapp: true,
    videoUrl: ''
  },
  {
    id: 'err-motor-suena-no-mueve',
    title: 'El motor suena o gira, pero el portón no se mueve',
    gateType: 'Seccional / Corredizo',
    symptoms: 'suena, gira, no mueve, desenganchado, embrague, carrito, cadena, cremallera, resorte',
    clarifyingQuestions: [
      '¿Jalaron recientemente la cuerda roja de desbloqueo manual o giraron la llave del motor?',
      '¿Se escucha un golpe fuerte o notas algún resorte suelto en la parte superior?'
    ],
    steps: [
      'En puertas seccionales, verifica que el carro deslizador esté enganchado nuevamente al riel (jala la cuerda roja hacia el motor y acciona el control hasta escuchar el clic).',
      'En portones corredizos, revisa que la llave de destrabe manual del motor esté completamente cerrada y asegurada.',
      'Si escuchas un zumbido pero la hoja está pesada o un resorte superior está partido, detén el uso inmediatamente.'
    ],
    safetyWarning: 'NUNCA intentes manipular ni tensar los resortes de torsión o cables de acero: están bajo alta tensión y requieren técnico especializado.',
    escalateToWhatsapp: true,
    videoUrl: ''
  },
  {
    id: 'err-corte-luz',
    title: 'Corte de energía eléctrica: cómo abrir manualmente',
    gateType: 'Todos los sistemas',
    symptoms: 'sin luz, corte de luz, apagon, manual, abrir a mano, cuerda roja, llave',
    clarifyingQuestions: [
      '¿Tu portón es seccional (sube al techo), corredizo (lateral) o batiente?',
      '¿El portón está completamente cerrado en este momento?'
    ],
    steps: [
      'Puerta Seccional: Con la puerta CERRADA, jala hacia abajo la cuerda roja de emergencia para liberar el carrito y levanta la hoja suavemente con ambas manos.',
      'Portón Corredizo: Inserta la llave de destrabe en la cerradura lateral del motor, gira 90°/180° según el modelo y desliza la hoja manualmente.',
      'Cuando regrese la luz, vuelve a enganchar el sistema antes de usar el control remoto.'
    ],
    safetyWarning: 'Nunca jales la cuerda roja si la puerta seccional está abierta en lo alto, ya que podría caer bruscamente si los resortes están descompensados.',
    escalateToWhatsapp: false,
    videoUrl: ''
  },
  {
    id: 'err-ruido-chirrido',
    title: 'Ruidos fuertes, chirridos o movimiento lento',
    gateType: 'Puerta Seccional / Corredizo',
    symptoms: 'ruido, chirrido, rechina, lento, duro, vibracion, mantenimiento, lubricar, grasa',
    clarifyingQuestions: [
      '¿Hace cuánto tiempo fue el último mantenimiento preventivo de tu portón?',
      '¿El ruido proviene de las bisagras/rodillos o directamente de la caja del motor?'
    ],
    steps: [
      'Mantén los rieles libres de arena y polvo (muy común en Piura) usando una brocha seca o soplador.',
      'No apliques grasa gruesa en los rieles porque atrapa arena y acelera el desgaste de los rodillos; usa lubricante seco o silicona en bisagras.',
      'Se recomienda mantenimiento preventivo profesional cada 6 meses para calibrar resortes, tensión y fuerza del motor.'
    ],
    safetyWarning: 'Si el portón se inclina de un lado o se traba, no insistas con el motor para evitar quemar la tarjeta electrónica.',
    escalateToWhatsapp: true,
    videoUrl: ''
  },
  {
    id: 'err-cotizacion-nueva',
    title: 'Cotizar instalación de puerta automática o motor nuevo',
    gateType: 'Asesoría Comercial',
    symptoms: 'precio, cotizar, cotizacion, cuanto cuesta, instalar, medidas, porton nuevo, catalogo',
    clarifyingQuestions: [
      '¿Qué tipo de puerta te interesa (seccional, corrediza o levadiza)?',
      '¿Tienes las medidas aproximadas de ancho y alto del vano y en qué distrito de Piura te encuentras?'
    ],
    steps: [
      'Toma una foto frontal de tu fachada y mide el ancho y alto aproximado del espacio.',
      'Ofrecemos visita técnica en Piura, Castilla, Catacaos, Sullana, Paita y Talara.',
      'Todas nuestras instalaciones incluyen garantía real de 12 meses y repuestos originales.'
    ],
    safetyWarning: '',
    escalateToWhatsapp: true,
    videoUrl: ''
  }
];

export const DEFAULT_WEB_CMS = {
  version: 1,
  updatedAt: '',
  site: {
    brandName: 'SERYVER',
    ventasPhone: '51928848576',
    ventasDisplay: '928 848 576',
    soportePhone: '51902874946',
    soporteDisplay: '902 874 946',
    liveUrl: 'https://seryver-piura.vercel.app/',
    portfolioPdfUrl: 'https://drive.google.com/file/d/1i2P4N8l0C2z99aT12Y2m7K38zX5s8B3H/view?usp=sharing'
  },
  hero: {
    badge: 'Cobertura en Todo Piura, Sullana, Paita y Talara',
    titleStart: 'Tecnología y Seguridad para tu',
    titleHighlight: 'Hogar en Piura',
    subtitle: 'Instalación, automatización y mantenimiento de puertas automáticas seccionales, corredizas y levadizas con garantía real.',
    ctaPrimaryLabel: 'Cotizar por WhatsApp',
    ctaSecondaryLabel: 'Ver Soluciones',
    coverImage: 'portada seryver.png',
    stats: [
      { value: '12 Meses', label: 'Garantía Total' },
      { value: '24/7', label: 'Soporte Técnico' },
      { value: '100%', label: 'A Medida' }
    ]
  },
  products: [
    {
      id: 'prod-seccional',
      title: 'Puertas Seccionales',
      badge: 'Más Vendida',
      description: 'Elegancia residencial y máximo aprovechamiento del espacio con aislamiento térmico y operación ultrasilenciosa.',
      image: 'CATACAOS-PIURA (5).jpg',
      specs: ['Paneles térmicos de acero o acabado madera', 'Motor silencioso con luces LED y apertura suave', 'Sensores fotocelda anti-aplastamiento'],
      whatsappText: 'Hola SERYVER, quiero cotizar una Puerta Seccional Automática.',
      phoneType: 'ventas'
    },
    {
      id: 'prod-corredizo',
      title: 'Sistemas Corredizos',
      badge: 'Alto Tránsito',
      description: 'Motores de alto torque para portones pesados residenciales, condominios e industriales con apertura rápida.',
      image: 'puerta-corredera-acceso-finca-480x320.png',
      specs: ['Motores industriales y residenciales (400kg a 2000kg)', 'Cremallera de acero reforzado o nylon silencioso', 'Destrabe manual con llave para cortes de luz'],
      whatsappText: 'Hola SERYVER, deseo información sobre Sistemas Corredizos.',
      phoneType: 'ventas'
    },
    {
      id: 'prod-levadizo',
      title: 'Puertas Levadizas',
      badge: 'Clásico y Robusto',
      description: 'Sistema contrapesado clásico o automatizado con brazos hidráulicos/electromecánicos de alta durabilidad.',
      image: 'puertas-levadizas-de-metal-peru.webp',
      specs: ['Estructura metálica reforzada y pintura anticorrosiva', 'Sistema de resorte o contrapeso calibrado', 'Compatible con control remoto y apertura Wi-Fi'],
      whatsappText: 'Hola SERYVER, me interesa cotizar una Puerta Levadiza.',
      phoneType: 'ventas'
    },
    {
      id: 'prod-soporte',
      title: 'Servicio Técnico 24/7',
      badge: 'Emergencias',
      description: 'Mantenimiento preventivo, cambio de resortes, programación de controles y reparación de tarjetas electrónicas.',
      image: 'CATACAOS-PIURA (10).jpg',
      specs: ['Atención rápida en Piura, Castilla y Catacaos', 'Repuestos originales LiftMaster, Rossi, PPA y más', 'Informe técnico digital con fotos y garantía'],
      whatsappText: 'Hola SERYVER, necesito Servicio Técnico para mi puerta automática.',
      phoneType: 'soporte'
    }
  ],
  projects: [
    {
      id: 'proj-1',
      title: 'Puerta Seccional Automática',
      location: 'Catacaos, Piura',
      image: 'CATACAOS-PIURA (1).jpg'
    },
    {
      id: 'proj-2',
      title: 'Sistema Seccional Acabado Madera',
      location: 'Piura Residencial',
      image: 'CATACAOS-PIURA (7).jpg'
    },
    {
      id: 'proj-3',
      title: 'Instalación de Motor y Rieles',
      location: 'Castilla, Piura',
      image: 'CATACAOS-PIURA (8).jpg'
    },
    {
      id: 'proj-4',
      title: 'Automatización Completa',
      location: 'Piura',
      image: 'CATACAOS-PIURA (11).jpg'
    }
  ],
  faqs: [
    {
      id: 'faq-1',
      question: '¿Cuánto cuesta instalar una puerta automática en Piura?',
      answer: 'El precio depende del ancho y alto del vano, el tipo de sistema (seccional, corredizo o levadizo) y el acabado elegido. Realizamos visitas técnicas y cotizaciones formales sin compromiso.'
    },
    {
      id: 'faq-2',
      question: '¿Qué pasa si se corta la luz eléctrica?',
      answer: 'Todos nuestros sistemas cuentan con desbloqueo manual de emergencia (cuerda roja en puertas seccionales o llave mecánica en motores corredizos) y también ofrecemos baterías de respaldo opcionales.'
    },
    {
      id: 'faq-3',
      question: '¿Cuánto tiempo demora la fabricación e instalación?',
      answer: 'Una instalación estándar de motor o puerta seccional a medida toma entre 1 a 2 días en obra una vez fabricados los componentes, dejando todo calibrado y probado.'
    },
    {
      id: 'faq-4',
      question: '¿Tienen garantía y repuestos en Piura?',
      answer: 'Sí, ofrecemos garantía escrita de 12 meses en instalación y motores, además de stock permanente de controles remotos, resortes, tarjetas y servicio técnico propio.'
    },
    {
      id: 'faq-5',
      question: '¿Pueden automatizar un portón que ya tengo instalado?',
      answer: 'En la mayoría de casos sí. Evaluamos el estado estructural, rieles, bisagras y peso actual para recomendarte el motor exacto que garantice durabilidad.'
    }
  ],
  advisor: {
    enabled: true,
    assistantName: 'Asesor Técnico SERYVER IA',
    subtitle: 'Diagnóstico guiado de portones y soporte rápido',
    greeting: '¡Hola! Soy el Asesor Técnico IA de SERYVER Piura. Cuéntame qué pasa con tu portón o qué necesitas cotizar y te ayudo paso a paso.',
    whatsappNumber: '51902874946',
    apiEndpoint: 'https://coti-ya-gg.vercel.app/api/advisor',
    quickPrompts: [
      'El control remoto no responde',
      'La puerta baja y se regresa sola',
      'El motor suena pero el portón no se mueve',
      'No hay luz, ¿cómo abro manualmente?',
      'Quiero cotizar una puerta seccional'
    ],
    knowledgeBase: DEFAULT_ADVISOR_KNOWLEDGE
  }
};

export function mergeWebCmsConfig(raw = {}) {
  if (!raw || typeof raw !== 'object') return structuredClone(DEFAULT_WEB_CMS);
  return {
    ...DEFAULT_WEB_CMS,
    ...raw,
    site: { ...DEFAULT_WEB_CMS.site, ...(raw.site || {}) },
    hero: {
      ...DEFAULT_WEB_CMS.hero,
      ...(raw.hero || {}),
      stats: Array.isArray(raw.hero?.stats) && raw.hero.stats.length > 0
        ? raw.hero.stats
        : DEFAULT_WEB_CMS.hero.stats
    },
    products: Array.isArray(raw.products) && raw.products.length > 0 ? raw.products : DEFAULT_WEB_CMS.products,
    projects: Array.isArray(raw.projects) && raw.projects.length > 0 ? raw.projects : DEFAULT_WEB_CMS.projects,
    faqs: Array.isArray(raw.faqs) && raw.faqs.length > 0 ? raw.faqs : DEFAULT_WEB_CMS.faqs,
    advisor: {
      ...DEFAULT_WEB_CMS.advisor,
      ...(raw.advisor || {}),
      quickPrompts: Array.isArray(raw.advisor?.quickPrompts) && raw.advisor.quickPrompts.length > 0
        ? raw.advisor.quickPrompts
        : DEFAULT_WEB_CMS.advisor.quickPrompts,
      knowledgeBase: Array.isArray(raw.advisor?.knowledgeBase) && raw.advisor.knowledgeBase.length > 0
        ? raw.advisor.knowledgeBase
        : DEFAULT_WEB_CMS.advisor.knowledgeBase
    }
  };
}
