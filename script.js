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
const targets = document.querySelectorAll('.section-head, .card, .timeline li, .steps li, .case-tiles div, .picker, .contact-list, .faq, .feature-grid li, .result-box');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } });
  }, { threshold: .12 });
  targets.forEach(t => { t.classList.add('reveal'); io.observe(t); });
}

const y = document.getElementById('year');
if (y) y.textContent = new Date().getFullYear();
