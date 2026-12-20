// GS Webrix · Worker per l'agente bozze IA (Cloudflare Workers)
// Secret richiesti: ANTHROPIC_API_KEY. Opzionale: MODEL, ALLOW_ORIGIN.
const MODEL = 'claude-opus-5-5';
const MAX_PER_HOUR = 8;            // limite per IP, contro abusi e costi
const hits = new Map();            // memoria del singolo isolate (base; per produzione usare KV/D1)

const SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['nome', 'slogan', 'colori', 'hero', 'blocchi', 'extra_titolo', 'extra', 'serve', 'tempi'],
  properties: {
    nome: { type: 'string' }, slogan: { type: 'string' },
    colori: { type: 'object', additionalProperties: false, required: ['primario', 'accento'],
      properties: { primario: { type: 'string' }, accento: { type: 'string' } } },
    hero: { type: 'object', additionalProperties: false, required: ['titolo', 'sottotitolo', 'cta'],
      properties: { titolo: { type: 'string' }, sottotitolo: { type: 'string' }, cta: { type: 'string' } } },
    blocchi: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['titolo', 'testo'],
      properties: { titolo: { type: 'string' }, testo: { type: 'string' } } } },
    extra_titolo: { type: 'string' }, extra: { type: 'array', items: { type: 'string' } },
    serve: { type: 'array', items: { type: 'string' } }, tempi: { type: 'string' }
  }
};

const SYSTEM = `Sei l'agente bozze di GS Webrix, agenzia italiana di siti, app e intelligenza artificiale.
Prepari una BOZZA di anteprima di un servizio per un potenziale cliente, nello stile del sito GS Webrix.
Regole: testi in italiano, concreti e brevi, adatti al settore del cliente. Non inventare recensioni, premi, numeri di clienti o certificazioni.
Colori: primario scuro adatto al settore, accento chiaro e contrastante, in formato #rrggbb.
Campi "serve": 3-4 cose concrete che il cliente deve fornire. "tempi": tempo indicativo di realizzazione.`;

export default {
  async fetch(request, env) {
    const origin = env.ALLOW_ORIGIN || 'https://giuseppescordamagliaconsulting.it';
    const cors = { 'access-control-allow-origin': origin, 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type' };
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: cors });

    const ip = request.headers.get('cf-connecting-ip') || 'anon';
    const now = Date.now();
    const list = (hits.get(ip) || []).filter((t) => now - t < 3600_000);
    if (list.length >= MAX_PER_HOUR) return Response.json({ error: 'rate_limited' }, { status: 429, headers: cors });
    list.push(now); hits.set(ip, list);

    let input;
    try { input = await request.json(); } catch { return Response.json({ error: 'bad_json' }, { status: 400, headers: cors }); }
    const clip = (v, n) => String(v ?? '').slice(0, n);
    const user = `Servizio: ${clip(input.servizio, 80)}\nCliente: ${clip(input.nome, 80)}\nSettore e città: ${clip(input.settore, 120)}\nObiettivo: ${clip(input.obiettivo, 600)}`;

    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({
        model: env.MODEL || MODEL,
        max_tokens: 2000,
        output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
        system: SYSTEM,
        messages: [{ role: 'user', content: user }]
      })
    });
    if (!r.ok) return Response.json({ error: 'upstream' }, { status: 502, headers: cors });
    const msg = await r.json();
    if (msg.stop_reason === 'refusal') return Response.json({ error: 'refusal' }, { status: 422, headers: cors });
    const text = (msg.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('');
    return new Response(text, { headers: { ...cors, 'content-type': 'application/json' } });
  }
};
