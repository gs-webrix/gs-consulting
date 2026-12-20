// GS Webrix · agente bozza IA
// Se nella pagina c'è <meta name="gsw-agent" content="https://..."> la bozza viene
// generata dal server IA (vedi /worker). Altrimenti si usa una bozza di esempio locale.
(() => {
  const root = document.getElementById('agent');
  if (!root) return;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hex = (v, d) => (/^#[0-9a-f]{6}$/i.test(v || '') ? v : d);
  const AGENT_URL = document.querySelector('meta[name="gsw-agent"]')?.content || '';

  const SVC = [
    { id: 'landing', n: 'Landing page', price: 'da 1.200 €' },
    { id: 'sito', n: 'Sito vetrina', price: 'da 2.000 €' },
    { id: 'shop', n: 'E-commerce', price: 'da 6.000 €' },
    { id: 'app', n: 'Web app e gestionali', price: 'da 20.000 €' },
    { id: 'prenota', n: 'Prenotazioni online', price: 'da 2.000 €' },
    { id: 'ai', n: 'Chatbot e assistente IA', price: 'da 3.000 €' },
    { id: 'bi', n: 'Dashboard e dati', price: 'da 4.000 €' },
    { id: 'social', n: 'Social e campagne', price: 'da 800 € al mese' }
  ];
  let svc = SVC.find((s) => s.id === new URLSearchParams(location.search).get('servizio')) || SVC[0];
  let last = null;
  let busy = false;

  const EX = {
    nome: 'Pizzeria Da Gino',
    slogan: 'Impasto a lunga lievitazione e forno a legna',
    colori: { primario: '#7a1f1f', accento: '#f2c14e' },
    hero: { titolo: 'La pizza del weekend si prenota in 30 secondi', sottotitolo: 'Scegli il tavolo, ordina in anticipo e salta la fila. Ti aspettiamo da venerdì a domenica.', cta: 'Prenota il tavolo' },
    blocchi: [
      { titolo: 'Forno a legna', testo: 'Cottura ad alta temperatura per un cornicione alto e leggero.' },
      { titolo: '48 ore di lievitazione', testo: 'Un impasto più digeribile, ogni giorno.' },
      { titolo: 'Asporto e consegna', testo: 'Ordina online e ritira senza attese.' }
    ],
    extra_titolo: 'Le più richieste',
    extra: ['Margherita', 'Diavola', 'Capricciosa', 'Ortolana'],
    serve: ['Logo e due o tre foto del locale', 'Menù aggiornato con prezzi', 'Numero WhatsApp per le prenotazioni'],
    tempi: 'Online in circa 2 settimane'
  };

  $('agentChips').innerHTML = SVC.map((s) => `<button type="button" data-s="${s.id}" aria-pressed="${s === svc}">${s.n}</button>`).join('');

  function localDraft() {
    const biz = $('agBiz').value.trim() || EX.nome;
    const sec = $('agSector').value.trim();
    const desc = $('agDesc').value.trim();
    const d = JSON.parse(JSON.stringify(EX));
    d.nome = biz;
    if (sec) d.slogan = sec;
    if (desc) d.hero.sottotitolo = desc.slice(0, 180);
    const by = {
      landing: [EX.hero.titolo, 'Prenota il tavolo'],
      sito: ['Benvenuti da ' + biz, 'Scopri di più'],
      shop: ['Lo shop online di ' + biz, 'Vai al catalogo'],
      app: ["L'area clienti di " + biz, 'Accedi'],
      prenota: ['Prenota da ' + biz + ' in tre clic', 'Scegli data e ora'],
      ai: ["Ciao! Sono l'assistente di " + biz, 'Scrivimi ora'],
      bi: ['I numeri di ' + biz + ' a colpo d\u2019occhio', 'Apri la dashboard'],
      social: ['Un mese di contenuti per ' + biz, 'Vedi il calendario']
    }[svc.id];
    d.hero.titolo = by[0];
    d.hero.cta = by[1];
    const ex = {
      app: ['Anagrafiche', 'Documenti', 'Appuntamenti', 'Comunicazioni'],
      prenota: ['Calendario disponibilità', 'Promemoria automatici', 'Pagamento anticipato', 'Gestione disdette'],
      ai: ['Siete aperti domenica sera?', 'Sì, dalle 19 alle 23:30. Vuoi che ti prenoti un tavolo?', 'Per 4 persone alle 20:30', 'Fatto! Ti ho mandato la conferma su WhatsApp.'],
      bi: ['Incassi del mese', 'Clienti nuovi', 'Scontrino medio', 'Prodotti più venduti'],
      social: ['Lunedì · Dietro le quinte', 'Mercoledì · Il prodotto della settimana', 'Venerdì · Offerta del weekend', 'Domenica · Le foto dei clienti']
    }[svc.id];
    if (ex) { d.extra = ex; d.extra_titolo = svc.id === 'ai' ? 'Esempio di conversazione' : 'Cosa contiene'; }
    return d;
  }

  function render(d, ai) {
    const pv = $('pv');
    pv.style.setProperty('--p', hex(d.colori?.primario, '#1d3557'));
    pv.style.setProperty('--a', hex(d.colori?.accento, '#e9c46a'));
    const slug = String(d.nome || 'bozza').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'bozza';
    $('pvUrl').textContent = 'anteprima.gswebrix.it/' + slug;
    const menu = {
      sito: '<span>Chi siamo</span><span>Servizi</span><span>Contatti</span>',
      shop: '<span>Catalogo</span><span>Offerte</span><span>Carrello</span>',
      app: '<span>Area clienti</span>', prenota: '<span>Prenota</span>', ai: '<span>Online ora</span>',
      bi: '<span>Mese corrente</span>', social: '<span>@' + esc(slug.replace(/-/g, '')) + '</span>'
    }[svc.id] || '';
    const blocks = (d.blocchi || []).slice(0, 4).map((b) => `<div><strong>${esc(b.titolo)}</strong><p>${esc(b.testo)}</p></div>`).join('');
    const ex = (d.extra || []).slice(0, 6);
    let extra = '';
    if (svc.id === 'ai') extra = `<div class="pv-extra"><h5>${esc(d.extra_titolo || 'Esempio di conversazione')}</h5><div class="pv-chat">${ex.map((m, i) => `<p class="${i % 2 ? '' : 'me'}">${esc(m)}</p>`).join('')}</div></div>`;
    else if (ex.length) extra = `<div class="pv-extra"><h5>${esc(d.extra_titolo || 'In evidenza')}</h5><div class="pv-items">${ex.map((m) => `<div>${esc(m)}</div>`).join('')}</div></div>`;
    const form = svc.id === 'landing' ? `<div class="pv-form"><span>Nome</span><span>Telefono o email</span><b>${esc(d.hero?.cta || 'Invia')}</b></div>` : '';
    pv.innerHTML = `<div class="pv-hero"><div class="pv-nav"><b>${esc(d.nome)}</b><span>${menu}</span></div><h4>${esc(d.hero?.titolo)}</h4><p>${esc(d.hero?.sottotitolo)}</p><span class="pv-cta">${esc(d.hero?.cta || 'Contattaci')}</span></div><div class="pv-blocks">${blocks}</div>${extra}${form}`;
    $('stageTag').innerHTML = ai
      ? `<b>Bozza generata dall'IA</b> · ${esc(svc.n)} per ${esc(d.nome)}`
      : `<b>Bozza di esempio</b> · ${esc(svc.n)}: descrivi la tua attività per personalizzarla`;
    const msg = `Ciao GS Webrix, ho generato una bozza sul sito: ${svc.n} per ${d.nome}. Vorrei parlarne.`;
    $('need').innerHTML = `<h3>Per realizzarla ci serve da te</h3><ul>${(d.serve || []).slice(0, 5).map((s) => `<li>${esc(s)}</li>`).join('')}</ul><p>${esc(svc.n)} ${esc(svc.price)} · ${esc(d.tempi || '')}</p><div class="cta-row"><a class="btn btn-gold" href="https://wa.me/393922808753?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Voglio questo progetto →</a><a class="btn btn-ghost-light" href="/prezzi/">Vedi i prezzi</a></div>`;
  }

  function pick(id) {
    svc = SVC.find((s) => s.id === id) || svc;
    root.querySelectorAll('[data-s]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.s === svc.id));
    if (!last) render(localDraft(), false);
  }
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (b) pick(b.dataset.s); });

  async function generate() {
    if (busy) return;
    const body = { servizio: svc.n, nome: $('agBiz').value.trim(), settore: $('agSector').value.trim(), obiettivo: $('agDesc').value.trim() };
    if (!body.nome && !body.obiettivo) { $('agHint').textContent = "Scrivi almeno il nome dell'attività o cosa ti serve."; $('agBiz').focus(); return; }
    if (!AGENT_URL) { last = localDraft(); render(last, false); $('agHint').textContent = 'Anteprima di esempio: l’agente IA si attiva quando il servizio è online.'; return; }
    busy = true; $('agGo').disabled = true; $('stage').classList.add('busy'); $('agHint').textContent = '';
    try {
      const r = await fetch(AGENT_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
      if (r.status === 429) throw new Error('limite');
      if (!r.ok) throw new Error('errore');
      const d = await r.json();
      if (!d?.hero) throw new Error('vuota');
      last = d; render(d, true);
    } catch (err) {
      $('agHint').textContent = err.message === 'limite' ? 'Hai già generato diverse bozze: riprova tra un po’ o scrivici.' : 'Non siamo riusciti a generare la bozza, ecco un esempio.';
      last = localDraft(); render(last, false);
    } finally {
      busy = false; $('agGo').disabled = false; $('stage').classList.remove('busy');
    }
  }
  $('agGo').addEventListener('click', generate);
  render(svc.id === 'landing' ? EX : localDraft(), false);
})();
