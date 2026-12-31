import { DEFAULT_ADVISOR_KNOWLEDGE, DEFAULT_WEB_CMS } from '../src/config/webCmsDefaults.js';

function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function normalizeText(value = '') {
  return String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function findBestGuide(message, knowledgeBase) {
  const normMsg = normalizeText(message);
  let best = null;
  let bestScore = 0;

  for (const guide of knowledgeBase) {
    const tokens = normalizeText(`${guide.title || ''} ${guide.symptoms || ''} ${guide.gateType || ''}`)
      .split(/[\s,;/.-]+/)
      .filter((t) => t.length >= 3);

    let score = 0;
    for (const token of tokens) {
      if (normMsg.includes(token)) score += token.length >= 5 ? 2 : 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = guide;
    }
  }
  return bestScore >= 2 ? best : null;
}

function buildWhatsappUrl(phone, userMessage, guideTitle) {
  const cleanPhone = String(phone || DEFAULT_WEB_CMS.site.soportePhone).replace(/\D/g, '') || '51902874946';
  const summary = guideTitle
    ? `Hola SERYVER, usé el Asesor IA por: "${guideTitle}". Mi consulta fue: "${String(userMessage || '').slice(0, 160)}". Necesito apoyo técnico.`
    : `Hola SERYVER, usé el Asesor IA y necesito ayuda técnica con mi portón: "${String(userMessage || '').slice(0, 180)}".`;
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(summary)}`;
}

function buildDeterministicReply(message, matchedGuide, whatsappUrl) {
  if (!matchedGuide) {
    return {
      reply: [
        '¡Con gusto te ayudo! Para darte un diagnóstico preciso, cuéntame un poco más:',
        '1. ¿Qué tipo de portón tienes (seccional, corredizo o levadizo)?',
        '2. ¿Qué ocurre exactamente cuando presionas el control (no hace nada, suena el motor, baja y se regresa, o hace ruido fuerte)?',
        '',
        'Si prefieres atención inmediata con un técnico en Piura, puedes escribirnos directo por WhatsApp con el botón de abajo.'
      ].join('\n'),
      suggestedQuestions: [
        'El control remoto no responde',
        'La puerta baja y se regresa sola',
        'El motor suena pero el portón no se mueve'
      ],
      matchedGuide: null,
      whatsappUrl,
      provider: 'local-fallback'
    };
  }

  const lines = [`Detecté un posible caso de: **${matchedGuide.title}** (${matchedGuide.gateType}).`];

  if (Array.isArray(matchedGuide.clarifyingQuestions) && matchedGuide.clarifyingQuestions.length > 0) {
    lines.push('', 'Para confirmarlo, cuéntame:');
    matchedGuide.clarifyingQuestions.forEach((q, idx) => lines.push(`${idx + 1}. ${q}`));
  }

  if (Array.isArray(matchedGuide.steps) && matchedGuide.steps.length > 0) {
    lines.push('', 'Mientras tanto, puedes revisar esto de forma segura:');
    matchedGuide.steps.forEach((s, idx) => lines.push(`• Paso ${idx + 1}: ${s}`));
  }

  if (matchedGuide.safetyWarning) {
    lines.push('', `⚠️ Seguridad: ${matchedGuide.safetyWarning}`);
  }

  if (matchedGuide.videoUrl) {
    lines.push('', `🎥 Video tutorial disponible: ${matchedGuide.videoUrl}`);
  }

  lines.push('', 'Si el problema continúa después de revisar estos pasos, pulsa el botón de WhatsApp para derivar tu caso a nuestro equipo técnico en Piura.');

  return {
    reply: lines.join('\n'),
    suggestedQuestions: matchedGuide.clarifyingQuestions || [],
    matchedGuide: {
      id: matchedGuide.id,
      title: matchedGuide.title,
      videoUrl: matchedGuide.videoUrl || ''
    },
    whatsappUrl,
    provider: 'local-fallback'
  };
}

async function callGeminiText(apiKey, model, systemInstruction, contents) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents,
      generationConfig: {
        temperature: 0.35,
        maxOutputTokens: 520
      }
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini ${model} (${response.status}): ${errText.slice(0, 200)}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts
    ?.map((p) => p.text || '')
    .join('')
    .trim();

  if (!text) throw new Error(`Gemini ${model} devolvió respuesta vacía.`);
  return text;
}

export default async function handler(req, res) {
  setCorsHeaders(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const message = String(body.message || '').trim();
    if (!message) return res.status(400).json({ error: 'Falta el mensaje del usuario.' });

    const knowledgeBase = Array.isArray(body.knowledgeBase) && body.knowledgeBase.length > 0
      ? body.knowledgeBase
      : DEFAULT_ADVISOR_KNOWLEDGE;

    const soportePhone = body.siteInfo?.soportePhone || DEFAULT_WEB_CMS.site.soportePhone;
    const ventasPhone = body.siteInfo?.ventasPhone || DEFAULT_WEB_CMS.site.ventasPhone;
    const history = Array.isArray(body.history) ? body.history.slice(-8) : [];

    const matchedGuide = findBestGuide(message, knowledgeBase);
    const isSalesQuery = /cotiz|precio|cuesta|nuevo|instalar/.test(normalizeText(message));
    const whatsappUrl = buildWhatsappUrl(isSalesQuery ? ventasPhone : soportePhone, message, matchedGuide?.title);

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(200).json(buildDeterministicReply(message, matchedGuide, whatsappUrl));
    }

    const kbContext = knowledgeBase
      .map((g, i) => [
        `[${i + 1}] ${g.title} (${g.gateType || 'General'})`,
        `Síntomas: ${g.symptoms || ''}`,
        `Preguntas guía: ${(g.clarifyingQuestions || []).join(' | ')}`,
        `Pasos seguros: ${(g.steps || []).join(' -> ')}`,
        g.safetyWarning ? `Advertencia: ${g.safetyWarning}` : '',
        g.videoUrl ? `Video tutorial: ${g.videoUrl}` : ''
      ].filter(Boolean).join('\n'))
      .join('\n\n');

    const systemInstruction = [
      'Eres el Asesor Técnico Oficial de SERYVER G&G S.A.C. en Piura, Perú (especialistas en puertas automáticas seccionales, corredizas, levadizas y mantenimiento 24/7).',
      'Tu trabajo:',
      '1. Responder en español claro, cercano, profesional y conciso (máximo 140 palabras).',
      '2. Si aún no sabes qué tipo de portón tiene o falta un dato clave, haz 1 o 2 preguntas cortas para diagnosticar mejor.',
      '3. Da pasos seguros de verificación usando la base de conocimiento oficial.',
      '4. NUNCA recomiendes manipular resortes de torsión, cables bajo tensión ni tarjetas eléctricas energizadas.',
      '5. Si existe un video tutorial en la guía correspondiente, compártelo explícitamente.',
      '6. Si el problema requiere visita técnica, repuesto o cotización, invítalo a pulsar el botón de WhatsApp directo con SERYVER.',
      '',
      'BASE DE CONOCIMIENTO OFICIAL SERYVER:',
      kbContext
    ].join('\n');

    const contents = [
      ...history
        .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && m.text)
        .map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: String(m.text).slice(0, 600) }]
        })),
      { role: 'user', parts: [{ text: message.slice(0, 800) }] }
    ];

    let replyText = '';
    let provider = 'gemini-2.5-flash';

    try {
      replyText = await callGeminiText(apiKey, 'gemini-2.5-flash', systemInstruction, contents);
    } catch {
      try {
        provider = 'gemini-2.5-flash-lite';
        replyText = await callGeminiText(apiKey, 'gemini-2.5-flash-lite', systemInstruction, contents);
      } catch {
        return res.status(200).json(buildDeterministicReply(message, matchedGuide, whatsappUrl));
      }
    }

    return res.status(200).json({
      reply: replyText,
      suggestedQuestions: matchedGuide?.clarifyingQuestions || [],
      matchedGuide: matchedGuide
        ? { id: matchedGuide.id, title: matchedGuide.title, videoUrl: matchedGuide.videoUrl || '' }
        : null,
      whatsappUrl,
      provider
    });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Error interno en el Asesor IA.' });
  }
}
