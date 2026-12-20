// Mobile menu
const toggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('nav');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
}));

// Area picker -> prefilled WhatsApp message
const cta = document.getElementById('picker-cta');
const chips = document.querySelectorAll('.chips button');
if (cta) chips.forEach(btn => btn.addEventListener('click', () => {
  chips.forEach(b => b.setAttribute('aria-pressed', 'false'));
  btn.setAttribute('aria-pressed', 'true');
  const area = btn.dataset.area;
  const text = area === 'altro'
    ? 'Ciao GS Webrix, ho visitato il vostro sito e vorrei parlarti di un progetto.'
    : `Ciao GS Webrix, ho visitato il vostro sito e vorrei semplificare l'area: ${area}.`;
  cta.href = 'https://wa.me/393922808753?text=' + encodeURIComponent(text);
  cta.textContent = `Parliamo di ${btn.textContent.toLowerCase()} →`;
}));
chips.forEach(b => b.setAttribute('aria-pressed', 'false'));

// Reveal on scroll
const targets = document.querySelectorAll('.svc-card, .steps-c > div, .feature-strip li, .plan, .section-head, .card, .timeline li, .steps li, .case-tiles div, .picker, .contact-list, .faq, .feature-grid li, .result-box, .reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } });
  }, { threshold: .12 });
  targets.forEach(t => { t.classList.add('reveal'); io.observe(t); });
}

const y = document.getElementById('year');
if (y) y.textContent = new Date().getFullYear();

// Stagger delle schede nella stessa griglia
document.querySelectorAll('.svc-grid, .steps-c, .feature-strip').forEach(g => [...g.children].forEach((c, i) => c.style.setProperty('--d', (i % 4) * 0.08 + 's')));

// Effetto al tocco (ripple) su pulsanti, schede e chip
document.addEventListener('pointerdown', e => {
  const el = e.target.closest('.btn, .svc-card, .chips button');
  if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = el.getBoundingClientRect(), s = Math.max(r.width, r.height);
  const dot = document.createElement('span');
  dot.className = 'ripple';
  dot.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
  el.appendChild(dot);
  setTimeout(() => dot.remove(), 650);
});

// Carosello servizi: frecce e tasti
const row = document.getElementById('svcRow');
if (row) {
  const step = () => row.querySelector('.svc-card').getBoundingClientRect().width + 22;
  document.querySelector('.car-btn.prev')?.addEventListener('click', () => row.scrollBy({ left: -step(), behavior: 'smooth' }));
  document.querySelector('.car-btn.next')?.addEventListener('click', () => row.scrollBy({ left: step(), behavior: 'smooth' }));
  row.addEventListener('keydown', e => { if (e.key === 'ArrowRight') row.scrollBy({ left: step(), behavior: 'smooth' }); if (e.key === 'ArrowLeft') row.scrollBy({ left: -step(), behavior: 'smooth' }); });
}
