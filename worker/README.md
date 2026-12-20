# Agente bozze GS Webrix (Worker)

1. `npm i -g wrangler && wrangler login`
2. `cd worker && wrangler secret put ANTHROPIC_API_KEY`
3. `wrangler deploy` → ti dà un URL tipo `https://gs-webrix-agente.<account>.workers.dev`
4. Nella pagina, aggiungi `<meta name="gsw-agent" content="URL_DEL_WORKER">` nell'head di index.html e dei servizi.

Nota: il limite di 8 bozze l'ora per IP vive in memoria del Worker. Per un limite preciso serve KV o D1.
