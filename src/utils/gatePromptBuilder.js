import { DEFAULT_GATE_PROMPT_CONFIG } from '../config/gatePromptTemplates';

export const MAX_GENERATED_IMAGES = 2;

export function parsePromptConfigJson(jsonText) {
  let parsed;
  try {
    parsed = typeof jsonText === 'string' ? JSON.parse(jsonText) : jsonText;
  } catch {
    throw new Error('El JSON de prompts tiene un error de sintaxis. Revisa comas y comillas.');
  }
  if (!parsed || typeof parsed !== 'object') throw new Error('La configuración JSON debe ser un objeto válido.');
  if (!Array.isArray(parsed.gateTypes) || parsed.gateTypes.length === 0) throw new Error('El JSON debe incluir al menos un tipo de portón en "gateTypes".');
  if (!Array.isArray(parsed.panelColors) || parsed.panelColors.length === 0) throw new Error('El JSON debe incluir al menos un color en "panelColors".');
  if (!Array.isArray(parsed.strictPreservationRules) || parsed.strictPreservationRules.length === 0) {
    throw new Error('El JSON debe incluir "strictPreservationRules" para proteger la fachada.');
  }
  return {
    ...DEFAULT_GATE_PROMPT_CONFIG,
    ...parsed,
    maxImages: Math.min(MAX_GENERATED_IMAGES, Math.max(1, Number(parsed.maxImages) || MAX_GENERATED_IMAGES))
  };
}

export function buildGateVariantPrompts(configInput, selections) {
  const config = parsePromptConfigJson(configInput || DEFAULT_GATE_PROMPT_CONFIG);
  const gateType = config.gateTypes.find(g => g.id === selections.gateTypeId) || config.gateTypes[0];
  const color = config.panelColors.find(c => c.id === selections.colorId) || config.panelColors[0];
  const selectedExtras = (config.extras || []).filter(ex => (selections.extraIds || []).includes(ex.id));

  const width = String(selections.widthMeters || '').trim();
  const height = String(selections.heightMeters || '').trim();
  const dimensionsText = width && height
    ? `Approximate real opening dimensions: ${width} meters wide by ${height} meters high (scale panel heights, slat count, and frame proportions accurately to these real-world dimensions).`
    : 'Scale panel proportions accurately to fit the exact existing opening in the photograph.';

  const customNote = String(selections.customNote || '').trim();
  const hasModelRef = Boolean(selections.hasModelRef);
  const hasColorRef = Boolean(selections.hasColorRef);

  const referenceInstructions = [];
  if (hasModelRef && hasColorRef) {
    referenceInstructions.push('MULTI-IMAGE REFERENCE GUIDE: Image 1 is the client house facade to preserve. Image 2 is the SERYVER sectional door model reference (copy its exact panel layout). Image 3 is the real SERYVER sectional panel color & wood-grain sample — copy ONLY the panel color tone and horizontal wood grain from inside the sample panel (strictly ignore any grass, floor, wall, or metal edge clips visible around the sample in Image 3).');
  } else if (hasModelRef) {
    referenceInstructions.push('MULTI-IMAGE REFERENCE GUIDE: Image 1 is the client house facade to preserve. Image 2 is the SERYVER sectional door model reference — replicate its exact structural design and panel layout inside the garage opening of Image 1.');
  } else if (hasColorRef) {
    referenceInstructions.push('MULTI-IMAGE REFERENCE GUIDE: Image 1 is the client house facade to preserve. Image 2 is the real SERYVER sectional panel color & wood-grain sample — apply this exact color tone, surface finish, and horizontal wood grain to the sectional garage door installed inside the opening of Image 1 (strictly ignore any grass, floor, wall, or silver side edge clips visible around the sample in Image 2).');
  }

  const variants = (config.variants || DEFAULT_GATE_PROMPT_CONFIG.variants).slice(0, MAX_GENERATED_IMAGES);

  return variants.map((variant, idx) => {
    const sections = [
      'TASK: Photorealistic architectural in-place gate installation photo editing.',
      ...(referenceInstructions.length ? referenceInstructions : []),
      '1. STRICT FACADE PRESERVATION (DO NOT VIOLATE):',
      ...config.strictPreservationRules.map((r, i) => `   ${i + 1}. ${r}`),
      '2. NEW GATE SPECIFICATION TO INSTALL INSIDE THE EXISTING OPENING ONLY:',
      `   - Gate Type: ${gateType.label} — ${gateType.promptDescription}.`,
      `   - Structural Details: ${gateType.structuralDetails}.`,
      `   - Dimensions & Scale: ${dimensionsText}`,
      `   - Color & Surface Finish: ${color.label} — ${color.promptDescription}. ${color.surfaceFinish}.`,
      ...(selectedExtras.length ? [`   - Additional Features: ${selectedExtras.map(ex => ex.promptDescription).join('; ')}.`] : []),
      ...(customNote ? [`   - Specific Client / Site Note: ${customNote}.`] : []),
      '3. LIGHTING, SHADOWS & PHOTOREALISM:',
      ...(config.lightingAndRealismRules || []).map((r, i) => `   ${i + 1}. ${r}`),
      `4. VARIANT DIRECTIVE (${idx + 1} of ${variants.length}):`,
      `   ${variant.instruction}`
    ];

    return {
      id: variant.id || `variant_${idx + 1}`,
      label: variant.label || `Propuesta ${idx + 1}`,
      prompt: sections.join('\n')
    };
  });
}

export function buildWhatsappSummary({ clientName, gateLabel, colorLabel, widthMeters, heightMeters, extrasLabels = [] }) {
  const lines = [
    `Hola${clientName ? ' ' + clientName.trim() : ''}, le saluda *SERYVER G&G S.A.C.* (Puertas Automáticas).`,
    'Le compartimos la propuesta visual referencial de cómo quedaría instalado su proyecto en su fachada:',
    `• *Modelo:* ${gateLabel}`,
    `• *Color / Acabado:* ${colorLabel}`
  ];
  if (widthMeters && heightMeters) {
    lines.push(`• *Medidas estimadas:* ${widthMeters} m ancho × ${heightMeters} m alto`);
  }
  if (extrasLabels.length) {
    lines.push(`• *Detalles:* ${extrasLabels.join(', ')}`);
  }
  lines.push('Quedamos atentos a sus comentarios para coordinar su cotización final.');
  return lines.join('\n');
}

export function compressImageFile(file, maxDim = 1280, quality = 0.85) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type || !file.type.startsWith('image/')) {
      reject(new Error('Selecciona un archivo de imagen válido (JPG, PNG o WebP).'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('No se pudo procesar la imagen.'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const width = Math.max(1, Math.round((img.width || 1) * scale));
        const height = Math.max(1, Math.round((img.height || 1) * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export function loadImageUrlAsDataUrl(url, maxDim = 768, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onerror = () => reject(new Error('No se pudo cargar la imagen de muestra de color.'));
    img.onload = () => {
      const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const width = Math.max(1, Math.round((img.width || 1) * scale));
      const height = Math.max(1, Math.round((img.height || 1) * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.src = url;
  });
}
