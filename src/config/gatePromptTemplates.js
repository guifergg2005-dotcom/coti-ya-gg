/**
 * Plantilla JSON estandarizada de prompts para el Visualizador IA de Portones SERYVER G&G S.A.C.
 * Diseñada con reglas estrictas de preservación arquitectónica (Anti-Alucinación)
 * y límite máximo de 2 imágenes para optimizar el consumo de tokens en Gemini.
 */
export const DEFAULT_GATE_PROMPT_CONFIG = {
  version: '1.0.0',
  company: 'SERYVER G&G S.A.C.',
  maxImages: 2,
  preferredModel: 'gemini-3.1-flash-image-preview',
  fallbackModel: 'gemini-2.5-flash-image',
  strictPreservationRules: [
    'STRICT ARCHITECTURAL PRESERVATION: Keep 100% of the existing house facade, walls, plaster, paint color, brickwork, balconies, windows, roof, columns, lintel beam, sidewalk, street, parked cars, trees, power lines, sky, and camera perspective COMPLETELY UNCHANGED.',
    'IN-PLACE OPENING REPLACEMENT ONLY: Modify ONLY the exact garage or entrance opening area. Do not expand, shrink, move, or redesign the house structure or surrounding masonry.',
    'PIXEL-EXACT GEOMETRY LOCK: Maintain the exact camera angle, lens focal length, horizon line, and structural proportions of the original photograph.',
    'NO EXTRA DECORATIONS: Do not add fake plants, new paint on walls, extra lights not requested, new flooring, or architectural remodeling outside the gate opening.'
  ],
  lightingAndRealismRules: [
    'PHOTOREALISTIC INTEGRATION: Match the exact sunlight direction, color temperature, ambient shadows, and weather conditions of the original photograph.',
    'PHYSICAL CONTACT SHADOWS: Render realistic ambient occlusion and crisp contact shadows where the new gate frame meets the concrete columns, lintel beam, and floor.',
    'REAL MATERIALS: Authentic industrial/architectural material finishes (real wood grain or matte powder-coated steel/aluminum), subtle natural reflections, zero CGI or plastic 3D-render look.'
  ],
  gateTypes: [
    {
      id: 'seccional',
      label: 'Portón Seccional Automático',
      promptDescription: 'modern automatic overhead sectional garage door composed of horizontal insulated sandwich panels with fine horizontal micro-grooves and tight weather-sealed joints',
      structuralDetails: 'clean perimeter aluminum/steel frame fitted flush inside the garage opening, concealed top torsion system, bottom EPDM rubber weather seal resting evenly on the floor'
    },
    {
      id: 'batiente',
      label: 'Portón Batiente 2 Hojas',
      promptDescription: 'automated double-leaf swing gate (two symmetrical vertical hinged leaves meeting cleanly at the center) built with a heavy-duty structural galvanized steel frame and flush architectural cladding panels',
      structuralDetails: 'clean vertical center seam, discrete pivot hinges at side columns, rigid perimeter frame, professional residential installation'
    },
    {
      id: 'corredizo',
      label: 'Portón Corredizo Automático',
      promptDescription: 'modern automatic sliding garage gate built as a single continuous rigid structural leaf aligned along a clean bottom floor guide rail',
      structuralDetails: 'heavy-duty tubular steel perimeter frame, flush horizontal panels, precise side clearance and discrete bottom track'
    },
    {
      id: 'levadizo',
      label: 'Portón Levadizo Automático',
      promptDescription: 'single-piece counterbalanced tilt-up automatic garage door with rigid structural framing and seamless modern panel cladding',
      structuralDetails: 'uniform flat architectural facade across the entire opening, clean side jamb frames and tight floor seal'
    },
    {
      id: 'peatonal',
      label: 'Puerta Peatonal Moderna',
      promptDescription: 'modern architectural pedestrian entrance door with rigid metallic perimeter frame, flush insulated panels, and sleek stainless steel vertical pull handle',
      structuralDetails: 'precision hinges, clean lockset integration, matching residential security proportions'
    }
  ],
  panelColors: [
    {
      id: 'caoba_liso',
      label: 'Caoba Liso (Madera Oscura)',
      hex: '#5c2c16',
      promptDescription: 'smooth mahogany wood-grain architectural panel finish (rich deep reddish-brown mahogany tone)',
      surfaceFinish: 'satin architectural wood-grain laminate, warm natural mahogany streaks, non-glossy refined finish'
    },
    {
      id: 'cedro_madera',
      label: 'Cedro / Madera Natural',
      hex: '#9a5b2c',
      promptDescription: 'warm golden cedar natural wood-grain architectural panel finish',
      surfaceFinish: 'matte-satin textured wood grain, natural honey-cedar tonal variation'
    },
    {
      id: 'blanco_mate',
      label: 'Blanco Mate Arquitectónico',
      hex: '#f1f5f9',
      promptDescription: 'clean architectural matte white pre-painted galvanized steel panel finish',
      surfaceFinish: 'smooth micro-textured matte white powder-coat, clean neutral daylight reflection'
    },
    {
      id: 'gris_grafito',
      label: 'Gris Grafito / Antracita',
      hex: '#334155',
      promptDescription: 'contemporary dark anthracite graphite gray metallic architectural panel finish (RAL 7016)',
      surfaceFinish: 'fine matte textured powder-coated finish, subtle architectural satin sheen'
    },
    {
      id: 'negro_mate',
      label: 'Negro Mate Elegante',
      hex: '#18181b',
      promptDescription: 'sleek architectural matte black powder-coated steel/aluminum panel finish',
      surfaceFinish: 'deep low-glare matte black finish showing realistic edge highlights'
    },
    {
      id: 'acero_aluminio',
      label: 'Plata / Acero Cepillado',
      hex: '#94a3b8',
      promptDescription: 'modern brushed silver anodized aluminum and galvanized steel finish',
      surfaceFinish: 'fine satin metallic finish with natural outdoor daylight reflections'
    }
  ],
  extras: [
    {
      id: 'ventanas_superiores',
      label: 'Ventanas Superiores (Vidrio Templado)',
      promptDescription: 'include a neat horizontal row of slim rectangular frosted tempered glass vision windows along the top panel section with matching dark slim frames'
    },
    {
      id: 'iluminacion_led',
      label: 'Iluminación LED en Dintel',
      promptDescription: 'include subtle warm-white recessed architectural LED strip lighting tucked cleanly underneath the top lintel beam casting a soft natural glow on the top of the gate'
    },
    {
      id: 'puerta_peatonal_integrada',
      label: 'Puerta Peatonal Integrada',
      promptDescription: 'integrate a clean, flush-mounted pedestrian access door seamlessly within one side of the main gate with a discrete stainless steel handle and slim aluminum trim'
    },
    {
      id: 'acabado_acanalado',
      label: 'Panel Acanalado / Líneas Horizontales',
      promptDescription: 'accentuate crisp evenly spaced horizontal recessed architectural grooves (ribbed modern sectional slat lines) across the full width of the gate'
    },
    {
      id: 'marco_negro',
      label: 'Marco Perimetral Negro Mate',
      promptDescription: 'frame the outer perimeter of the gate cleanly with a slim matte black structural steel trim border'
    }
  ],
  variants: [
    {
      id: 'propuesta_exacta',
      label: 'Propuesta 1 · Instalación Exacta (Luz Original)',
      instruction: 'Render the newly installed gate completely closed in exact harmony with the original photo lighting and natural daytime realism. Keep every pixel of the house outside the gate opening 100% unchanged.'
    },
    {
      id: 'propuesta_acabado',
      label: 'Propuesta 2 · Acabado Arquitectónico Limpio',
      instruction: 'Render a second photorealistic visualization of the exact same installed gate with crisp panel seam definition, clean finished frame edges around the jambs and threshold, and natural architectural shadow depth, while still keeping 100% of the existing house facade and surroundings completely unchanged.'
    }
  ]
};

export const GATE_PROMPT_STORAGE_KEY = 'seryver:gate-prompt-config:v1';
