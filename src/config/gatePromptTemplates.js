/**
 * Plantilla JSON estandarizada de prompts para Puertas Seccionales SERYVER G&G S.A.C.
 * Incluye los 11 colores reales de paneles seccionales con vetas de madera,
 * reglas estrictas de preservación arquitectónica (Anti-Alucinación)
 * y límite máximo de 2 imágenes para optimizar el consumo de tokens en Gemini.
 */
export const DEFAULT_GATE_PROMPT_CONFIG = {
  version: '2.0.0',
  company: 'SERYVER G&G S.A.C.',
  category: 'Puertas Seccionales',
  maxImages: 2,
  preferredModel: 'gemini-3.1-flash-image-preview',
  fallbackModel: 'gemini-2.5-flash-image',
  strictPreservationRules: [
    'STRICT ARCHITECTURAL PRESERVATION: Keep 100% of the existing house facade, walls, plaster, paint color, brickwork, balconies, windows, roof, columns, lintel beam, sidewalk, street, parked cars, trees, power lines, sky, and camera perspective COMPLETELY UNCHANGED.',
    'IN-PLACE GARAGE OPENING REPLACEMENT ONLY: Modify ONLY the exact garage opening area. Do not expand, shrink, move, or redesign the house structure or surrounding masonry.',
    'PIXEL-EXACT GEOMETRY LOCK: Maintain the exact camera angle, lens focal length, horizon line, and structural proportions of the original photograph.',
    'NO EXTRA DECORATIONS: Do not add fake plants, new paint on walls, extra lights not requested, new flooring, or architectural remodeling outside the garage opening.'
  ],
  lightingAndRealismRules: [
    'PHOTOREALISTIC INTEGRATION: Match the exact sunlight direction, color temperature, ambient shadows, and weather conditions of the original photograph.',
    'PHYSICAL CONTACT SHADOWS: Render realistic ambient occlusion and crisp contact shadows where the sectional garage door perimeter frame meets the concrete columns, lintel beam, and floor.',
    'AUTHENTIC SECTIONAL PANEL MATERIAL: Replicate the exact wood-grain texture, horizontal wood veins, subtle horizontal section seams, and satin-matte architectural finish of the provided SERYVER panel sample. Zero plastic CGI look.'
  ],
  gateTypes: [
    {
      id: 'seccional_liso',
      label: 'Puerta Seccional · Panel Liso',
      promptDescription: 'modern automatic overhead sectional garage door made of 4 to 5 wide horizontal flush insulated sandwich panels with crisp subtle horizontal section joints and smooth surface showing continuous horizontal grain',
      structuralDetails: 'clean perimeter aluminum/steel frame fitted flush inside the garage opening, concealed top torsion mechanism, bottom black EPDM rubber weather seal resting evenly on the floor'
    },
    {
      id: 'seccional_acanalado',
      label: 'Puerta Seccional · Panel Acanalado',
      promptDescription: 'modern automatic overhead sectional garage door made of horizontal insulated sandwich panels with evenly spaced fine horizontal architectural ribs/grooves (acanalado modern linear profile)',
      structuralDetails: 'clean perimeter aluminum/steel frame fitted flush inside the garage opening, crisp parallel horizontal shadow lines across every panel section, bottom EPDM rubber weather seal'
    },
    {
      id: 'seccional_ventanas',
      label: 'Puerta Seccional · Con Ventanas Superiores',
      promptDescription: 'modern automatic overhead sectional garage door made of horizontal insulated sandwich panels featuring a clean horizontal row of slim rectangular frosted tempered glass vision windows in the top panel section',
      structuralDetails: 'matching dark slim window frames on the top panel, clean perimeter aluminum/steel frame fitted flush inside the opening, bottom EPDM rubber weather seal'
    }
  ],
  panelColors: [
    {
      id: 'caoba_liso',
      label: 'Caoba Liso',
      hex: '#5c331c',
      swatchUrl: './panel-colors/caoba-liso.jpeg',
      promptDescription: 'deep rich mahogany brown wood-grain sectional panel (Caoba Liso) with refined horizontal dark wood veins',
      surfaceFinish: 'satin architectural wood-grain steel laminate matching the exact mahogany tone and horizontal wood grain of the reference panel sample'
    },
    {
      id: 'cedro_dorado',
      label: 'Cedro Dorado',
      hex: '#9d5e27',
      swatchUrl: './panel-colors/cedro-dorado.jpeg',
      promptDescription: 'warm golden amber cedar wood-grain sectional panel (Cedro Dorado) with fine horizontal golden-brown wood veins',
      surfaceFinish: 'satin-matte architectural wood-grain finish matching the exact golden cedar tone and grain of the reference panel sample'
    },
    {
      id: 'cedro_natural',
      label: 'Cedro Natural',
      hex: '#8c4b23',
      swatchUrl: './panel-colors/cedro-natural.jpeg',
      promptDescription: 'warm natural reddish-brown cedar wood-grain sectional panel (Cedro Natural) with authentic horizontal cedar wood veins',
      surfaceFinish: 'satin-matte architectural wood-grain finish matching the exact natural cedar tone and grain of the reference panel sample'
    },
    {
      id: 'cerezo_natural',
      label: 'Cerezo Natural',
      hex: '#7b381e',
      swatchUrl: './panel-colors/cerezo-natural.jpeg',
      promptDescription: 'warm reddish cherry wood-grain sectional panel (Cerezo Natural) with organic horizontal wood grain lines',
      surfaceFinish: 'satin architectural wood-grain steel laminate matching the exact cherry wood tone and grain of the reference panel sample'
    },
    {
      id: 'nogal_liso',
      label: 'Nogal Liso',
      hex: '#69462d',
      swatchUrl: './panel-colors/nogal-liso.jpeg',
      promptDescription: 'medium walnut brown smooth wood-grain sectional panel (Nogal Liso) with fine balanced horizontal walnut veins',
      surfaceFinish: 'smooth satin wood-grain finish matching the exact walnut tone and grain of the reference panel sample'
    },
    {
      id: 'nogal_oscuro',
      label: 'Nogal Oscuro',
      hex: '#3f281a',
      swatchUrl: './panel-colors/nogal-oscuro.jpeg',
      promptDescription: 'deep dark espresso walnut wood-grain sectional panel (Nogal Oscuro) with subtle dark horizontal wood veins',
      surfaceFinish: 'refined satin-matte dark walnut finish matching the exact dark walnut tone and grain of the reference panel sample'
    },
    {
      id: 'roble_liso',
      label: 'Roble Liso',
      hex: '#a97a47',
      swatchUrl: './panel-colors/roble-liso.jpeg',
      promptDescription: 'light honey oak smooth wood-grain sectional panel (Roble Liso) with delicate natural horizontal oak veins',
      surfaceFinish: 'satin architectural light oak finish matching the exact oak tone and grain of the reference panel sample'
    },
    {
      id: 'teka_natural',
      label: 'Teka Natural',
      hex: '#84542a',
      swatchUrl: './panel-colors/teka-natural.jpeg',
      promptDescription: 'rich warm teak wood-grain sectional panel (Teka Natural) with pronounced horizontal teak wood veins',
      surfaceFinish: 'natural matte-satin wood-grain finish matching the exact teak tone and grain of the reference panel sample'
    },
    {
      id: 'ebano_natural',
      label: 'Ébano Natural',
      hex: '#2b2420',
      swatchUrl: './panel-colors/ebano-natural.jpeg',
      promptDescription: 'charcoal-black ebony wood-grain sectional panel (Ébano Natural) with subtle dark smoked horizontal wood veins',
      surfaceFinish: 'architectural low-sheen dark ebony wood-grain finish matching the exact reference panel sample'
    },
    {
      id: 'blanco',
      label: 'Blanco',
      hex: '#f1f5f9',
      swatchUrl: './panel-colors/blanco.jpeg',
      promptDescription: 'clean architectural pure white sectional garage door panel (Blanco) with subtle micro-textured finish',
      surfaceFinish: 'clean satin-matte white pre-painted galvanized steel finish matching the exact reference panel sample'
    },
    {
      id: 'negro',
      label: 'Negro',
      hex: '#18181b',
      swatchUrl: './panel-colors/negro.jpeg',
      promptDescription: 'sleek architectural matte black sectional garage door panel (Negro) with refined low-glare surface',
      surfaceFinish: 'deep matte black powder-coated steel finish matching the exact reference panel sample'
    }
  ],
  extras: [
    {
      id: 'iluminacion_led',
      label: 'Iluminación LED en Dintel',
      promptDescription: 'include subtle warm-white recessed architectural LED strip lighting tucked cleanly underneath the top lintel beam casting a soft natural glow on the top of the sectional door'
    },
    {
      id: 'puerta_peatonal_integrada',
      label: 'Puerta Peatonal Integrada',
      promptDescription: 'integrate a clean, flush-mounted pedestrian access door seamlessly within one side of the sectional garage door with a discrete stainless steel handle and slim matching aluminum trim'
    },
    {
      id: 'marco_negro',
      label: 'Marco Perimetral Negro Mate',
      promptDescription: 'frame the outer perimeter of the sectional door cleanly with a slim matte black structural trim border'
    }
  ],
  variants: [
    {
      id: 'propuesta_exacta',
      label: 'Propuesta 1 · Instalación Exacta (Luz Original)',
      instruction: 'Render the newly installed sectional garage door completely closed in exact harmony with the original photo lighting and natural daytime realism. Match the exact panel color and horizontal wood grain from the color sample. Keep every pixel of the house outside the garage opening 100% unchanged.'
    },
    {
      id: 'propuesta_acabado',
      label: 'Propuesta 2 · Detalle de Vetas y Acabado Limpio',
      instruction: 'Render a second photorealistic visualization of the exact same installed sectional garage door with crisp horizontal panel seam definition, authentic wood-grain texture clarity, clean finished perimeter seals, and realistic contact shadow depth, while keeping 100% of the existing house facade and surroundings completely unchanged.'
    }
  ]
};

export const GATE_PROMPT_STORAGE_KEY = 'seryver:gate-prompt-config:v2';
