const MAX_IMAGES = 2;
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);

function parseDataUrl(dataUrl) {
  if (typeof dataUrl !== 'string') return null;
  const match = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/i.exec(dataUrl.trim());
  if (!match) return null;
  const mimeType = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
  if (!ALLOWED_MIME.has(mimeType)) return null;
  const data = match[2].replace(/\s+/g, '');
  if (data.length > 7_000_000) return null;
  return { mimeType, data };
}

async function generateSingleImage({ apiKey, model, parts }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey
    },
    body: JSON.stringify({
      contents: [{ role: 'user', parts }],
      generationConfig: {
        responseModalities: ['IMAGE', 'TEXT']
      }
    })
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const rawMsg = payload?.error?.message || `Error HTTP ${response.status} al consultar Gemini.`;
    const isFreeTierZero = response.status === 429 && /free_tier|limit:\s*0/i.test(rawMsg);
    const err = new Error(
      isFreeTierZero
        ? 'Tu API Key de Google AI Studio está en Nivel Gratuito (limit: 0 para imágenes). Activa facturación (Tier 1) en aistudio.google.com, configura FAL_KEY de fal.ai, o usa el botón «Usar con mi Gemini Pro (Gratis)» debajo.'
        : rawMsg
    );
    err.status = response.status;
    err.isQuotaBlock = isFreeTierZero;
    throw err;
  }

  const candidateParts = payload?.candidates?.[0]?.content?.parts || [];
  const imagePart = candidateParts.find(p => p.inlineData?.data);
  if (!imagePart) {
    const textReply = candidateParts.map(p => p.text).filter(Boolean).join(' ').trim();
    throw new Error(textReply || 'Gemini no devolvió una imagen para esta solicitud. Intenta con una foto más clara de la fachada.');
  }

  const outMime = imagePart.inlineData.mimeType || 'image/png';
  return {
    dataUrl: `data:${outMime};base64,${imagePart.inlineData.data}`,
    mimeType: outMime,
    note: candidateParts.map(p => p.text).filter(Boolean).join(' ').trim()
  };
}

async function generateFalKontextImage({ falKey, facadeDataUrl, prompt }) {
  const response = await fetch('https://fal.run/fal-ai/flux-pro/kontext', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Key ${falKey}`
    },
    body: JSON.stringify({
      prompt: prompt.slice(0, 4000),
      image_url: facadeDataUrl,
      output_format: 'jpeg',
      safety_tolerance: '2'
    })
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const rawDetail = String(payload?.detail || payload?.error || `Error HTTP ${response.status} al consultar fal.ai.`);
    if (/exhausted balance|locked/i.test(rawDetail)) {
      throw new Error('Tu cuenta de fal.ai no tiene saldo cargado todavía (requiere recarga en fal.ai/dashboard/billing). Usa el modo «Gemini Pro (Sin costo extra)» que ya tienes incluido con tu suscripción.');
    }
    throw new Error(rawDetail);
  }
  const imgUrl = payload?.images?.[0]?.url;
  if (!imgUrl) throw new Error('fal.ai no devolvió ninguna imagen.');
  const imgResp = await fetch(imgUrl);
  const buf = Buffer.from(await imgResp.arrayBuffer());
  const mime = imgResp.headers.get('content-type') || 'image/jpeg';
  return {
    dataUrl: `data:${mime};base64,${buf.toString('base64')}`,
    mimeType: mime,
    note: ''
  };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(405).json({ error: 'Método no permitido. Usa POST.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  const falKey = process.env.FAL_KEY;
  if (!apiKey && !falKey) {
    return res.status(500).json({ error: 'Falta configurar GEMINI_API_KEY o FAL_KEY en el servidor Vercel.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const facade = parseDataUrl(body.facadeImage);
    if (!facade) {
      return res.status(400).json({ error: 'Debes enviar una foto válida de la fachada (JPG, PNG o WebP).' });
    }

    const modelRef = body.modelReferenceImage ? parseDataUrl(body.modelReferenceImage) : null;
    const colorRef = body.colorSwatchImage ? parseDataUrl(body.colorSwatchImage) : null;

    const rawVariants = Array.isArray(body.variants) ? body.variants : [];
    const variants = rawVariants
      .filter(v => v && typeof v.prompt === 'string' && v.prompt.trim().length > 10)
      .slice(0, MAX_IMAGES);

    if (variants.length === 0) {
      return res.status(400).json({ error: 'Faltan las instrucciones de prompt para generar las imágenes.' });
    }

    const preferredModel = typeof body.preferredModel === 'string' && /^gemini-[a-z0-9.-]+$/i.test(body.preferredModel)
      ? body.preferredModel
      : 'gemini-3.1-flash-image-preview';
    const fallbackModel = typeof body.fallbackModel === 'string' && /^gemini-[a-z0-9.-]+$/i.test(body.fallbackModel)
      ? body.fallbackModel
      : 'gemini-2.5-flash-image';

    const results = [];
    let activeModel = apiKey ? preferredModel : 'fal-ai/flux-pro/kontext';

    for (const variant of variants) {
      let generated;
      if (activeModel === 'fal-ai/flux-pro/kontext' && falKey) {
        generated = await generateFalKontextImage({ falKey, facadeDataUrl: body.facadeImage, prompt: variant.prompt });
      } else {
        const parts = [{ inlineData: facade }];
        if (modelRef) parts.push({ inlineData: modelRef });
        if (colorRef) parts.push({ inlineData: colorRef });
        parts.push({ text: variant.prompt.slice(0, 6000) });

        try {
          generated = await generateSingleImage({ apiKey, model: activeModel, parts });
        } catch (primaryErr) {
          if (activeModel !== fallbackModel) {
            try {
              activeModel = fallbackModel;
              generated = await generateSingleImage({ apiKey, model: fallbackModel, parts });
            } catch (fallbackErr) {
              if (falKey) {
                activeModel = 'fal-ai/flux-pro/kontext';
                generated = await generateFalKontextImage({ falKey, facadeDataUrl: body.facadeImage, prompt: variant.prompt });
              } else {
                throw fallbackErr;
              }
            }
          } else if (falKey) {
            activeModel = 'fal-ai/flux-pro/kontext';
            generated = await generateFalKontextImage({ falKey, facadeDataUrl: body.facadeImage, prompt: variant.prompt });
          } else {
            throw primaryErr;
          }
        }
      }

      results.push({
        id: variant.id || `img_${results.length + 1}`,
        label: variant.label || `Propuesta ${results.length + 1}`,
        dataUrl: generated.dataUrl,
        note: generated.note,
        modelUsed: activeModel
      });
    }

    return res.status(200).json({
      images: results,
      count: results.length,
      maxAllowed: MAX_IMAGES,
      modelUsed: activeModel
    });
  } catch (error) {
    return res.status(500).json({
      error: error?.message || 'Ocurrió un error al generar las imágenes.'
    });
  }
}
