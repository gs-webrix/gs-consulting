// GS Webrix · chat con preview del progetto
(() => {
  const root = document.getElementById('agent');
  if (!root) return;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hex = (v, d) => (/^#[0-9a-f]{6}$/i.test(v || '') ? v : d);
  const AGENT_URL = document.querySelector('meta[name="gsw-agent"]')?.content || '';
  const SVC = [
    { id: 'landing', n: 'Landing page' }, { id: 'sito', n: 'Sito vetrina' }, { id: 'shop', n: 'E-commerce' },
    { id: 'app', n: 'Web app e gestionali' }, { id: 'prenota', n: 'Prenotazioni online' },
    { id: 'ai', n: 'Chatbot e assistente IA' }, { id: 'bi', n: 'Dashboard e dati' }, { id: 'social', n: 'Social e campagne' },
    { id: 'grafica', n: 'Grafica e stampa' }, { id: 'video', n: 'Video aziendali' }, { id: 'foto', n: 'Fotografia' },
    { id: 'render', n: 'Rendering 3D' }, { id: 'mail', n: 'Email, lead e automation' }, { id: 'strategia', n: 'Strategia e copywriting' },
    { id: 'sicurezza', n: 'Sicurezza e hosting' }, { id: 'formazione', n: 'Formazione' }, { id: 'legale', n: 'Consulenza legale' }
  ];
  let svc = SVC[0];
  let busy = false;

  $('agentChips').innerHTML = SVC.map((s) => `<button type="button" data-s="${s.id}" aria-pressed="${s === svc}">${s.n}</button>`).join('');
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-s]'); if (!b) return;
    svc = SVC.find((s) => s.id === b.dataset.s) || svc;
    document.querySelectorAll('#agentChips [data-s]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.s === svc.id));
    document.getElementById('chatIn').focus({ preventScroll: true });
  });

  function addMsg(text, me) {
    const p = document.createElement('p');
    if (me) p.className = 'me';
    p.textContent = text;
    $('chatLog').appendChild(p);
    p.scrollIntoView({ block: 'nearest' });
  }

  function draft(text) {
    const biz = (text.match(/(?:sono|siamo|per)\s+(?:una?\s+|il\s+|lo\s+|la\s+)?([^,.;\n]{3,40})/i) || [])[1] || 'la tua attività';
    const name = biz.trim().replace(/^./, (c) => c.toUpperCase());
    const ex = {
      landing: ['La pagina che porta contatti', 'Scegli un\u2019offerta e prenota in pochi secondi.'],
      sito: ['Benvenuti da ' + name, 'Chi siete, cosa fate, come trovarvi.'],
      shop: ['Lo shop online di ' + name, 'Catalogo, carrello e pagamenti.'],
      app: ["L'area clienti di " + name, 'Accesso, documenti e appuntamenti.'],
      prenota: ['Prenota da ' + name, 'Calendario, promemoria e disdette.'],
      ai: ["Ciao! Sono l'assistente di " + name, 'Risponde ai clienti in ogni momento.'],
      bi: ['I numeri di ' + name, 'Una vista unica su incassi e clienti.'],
      social: ['Un mese di contenuti per ' + name, 'Piano editoriale e post pronti.'],
      grafica: ['La nuova immagine di ' + name, 'Brochure, cataloghi e locandine coordinati.'],
      video: ['Il video di ' + name, 'Racconto, riprese e montaggio pronti per i social.'],
      foto: ['Le foto di ' + name, 'Scatti professionali di prodotti, locali e persone.'],
      render: [name + ' in 3D', 'Il prodotto prima ancora di produrlo.'],
      mail: ['Nuovi contatti per ' + name, 'Email, lead e messaggi automatici.'],
      strategia: ['La strategia di ' + name, 'Analisi, obiettivi e testi che convincono.'],
      sicurezza: [name + ' al sicuro', 'Hosting, protezione e controlli periodici.'],
      formazione: ['Il team di ' + name + ' in crescita', 'Corsi pratici su comunicazione e strumenti.'],
      legale: ['Marchio e regole di ' + name, 'Marchi, brevetti e condizioni di vendita.']
    }[svc.id] || ['Il progetto di ' + name, 'Una proposta su misura.'];
    return {
      nome: name, colori: { primario: '#1d3557', accento: '#e9c46a' },
      hero: { titolo: ex[0], sottotitolo: text.slice(0, 160), cta: 'Contattaci' },
      blocchi: [
        { titolo: 'Struttura', testo: 'Una pagina chiara per ' + svc.n.toLowerCase() + '.' },
        { titolo: 'Stile', testo: 'Colori e font del tuo settore.' },
        { titolo: 'Azione', testo: ex[1] }
      ],
      extra_titolo: 'Da preparare', extra: ['Logo e foto', 'Testi principali', 'Contatti e orari'],
      serve: ['Logo o qualche foto', 'Testi o idee principali', 'Contatti e orari'], tempi: 'Consegna indicativa in 2 settimane'
    };
  }

  function render(d, ai) {
    const pv = $('pv');
    pv.style.setProperty('--p', hex(d.colori?.primario, '#1d3557'));
    pv.style.setProperty('--a', hex(d.colori?.accento, '#e9c46a'));
    const slug = String(d.nome || 'bozza').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'bozza';
    $('pvUrl').textContent = 'anteprima.gswebrix.it/' + slug;
    const blocks = (d.blocchi || []).slice(0, 4).map((b) => `<div><strong>${esc(b.titolo)}</strong><p>${esc(b.testo)}</p></div>`).join('');
    const ex = (d.extra || []).slice(0, 6);
    const extra = ex.length ? `<div class="pv-extra"><h5>${esc(d.extra_titolo || 'In evidenza')}</h5><div class="pv-items">${ex.map((m) => `<div>${esc(m)}</div>`).join('')}</div></div>` : '';
    pv.innerHTML = `<div class="pv-hero"><div class="pv-nav"><b>${esc(d.nome)}</b></div><h4>${esc(d.hero?.titolo)}</h4><p>${esc(d.hero?.sottotitolo)}</p><span class="pv-cta">${esc(d.hero?.cta || 'Contattaci')}</span></div><div class="pv-blocks">${blocks}</div>${extra}`;
    $('stageTag').innerHTML = ai ? `<b>Preview generata dall'IA</b> · ${esc(svc.n)}` : `<b>Preview</b> · ${esc(svc.n)}`;
    $('need').innerHTML = `<h3>Per realizzarla ci serve da te</h3><ul>${(d.serve || []).slice(0, 4).map((s) => `<li>${esc(s)}</li>`).join('')}</ul><p>${esc(d.tempi || '')}</p>`;
    $('previewBox').hidden = false;
    $('contactBox').hidden = false;
  }

  async function send(text) {
    busy = true; $('stage').classList.add('busy');
    let d = null, ai = false;
    if (AGENT_URL) {
      try {
        const r = await fetch(AGENT_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ servizio: svc.n, obiettivo: text }) });
        if (r.ok) { const j = await r.json(); if (j?.hero) { d = j; ai = true; } }
      } catch (e) { /* ricade sulla preview locale */ }
    }
    if (!d) d = draft(text);
    render(d, ai);
    addMsg('Ecco la preview. Se ti piace, scrivici: il contatto è qui sotto.', false);
    $('stage').classList.remove('busy'); busy = false;
  }

  $('chatForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = $('chatIn').value.trim();
    if (!text || busy) return;
    addMsg(text, true);
    $('chatIn').value = '';
    addMsg('Un attimo, preparo la preview…', false);
    send(text);
  });
})();
