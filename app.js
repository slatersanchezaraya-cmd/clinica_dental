const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
document.documentElement.classList.add('js');

addEventListener('scroll', () => $('.top').classList.toggle('baja', scrollY > 8), { passive: true });

const menu = $('.menu'), nav = $('#nav');
const abrirMenu = v => { menu.setAttribute('aria-expanded', v); nav.classList.toggle('abierto', v); };
menu.onclick = () => abrirMenu(menu.getAttribute('aria-expanded') !== 'true');
addEventListener('keydown', e => { if (e.key === 'Escape') abrirMenu(false); });

const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
$$('.rv').forEach((el, i) => { el.style.transitionDelay = (i % 3) * 70 + 'ms'; io.observe(el); });

const sel = $('#molestia');
if (sel) $$('[data-i]', sel).forEach(b => b.onclick = () => {
  const i = +b.dataset.i;
  $$('[data-i]', sel).forEach(x => x.setAttribute('aria-pressed', x === b));
  $('canvas', sel).dataset.modo = b.dataset.m;
  $$('.sel-txt>div', sel).forEach((d, n) => d.hidden = n !== i);
});

// Capas: cada paso cambia la muela al llegar al centro de la pantalla
const capa = $('#por-dentro canvas');
if (capa) {
  const ob = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    capa.dataset.modo = e.target.dataset.capa;
    $$('.paso').forEach(p => p.classList.toggle('activo', p === e.target));
  }), { rootMargin: '-55% 0px -35% 0px' });
  $$('.paso').forEach(p => ob.observe(p));
}

const car = $('.carrusel');
if (car) $$('[data-mover]').forEach(b => b.onclick = () => car.scrollBy({ left: b.dataset.mover * Math.max(car.clientWidth * .8, 260), behavior: 'smooth' }));

// brillo que sigue el cursor
$$('.carta, .fila, .citas figure').forEach(c => c.addEventListener('pointermove', e => {
  const r = c.getBoundingClientRect(); c.style.setProperty('--x', e.clientX - r.left + 'px'); c.style.setProperty('--y', e.clientY - r.top + 'px');
}));

const num = $('[data-cuenta]');
if (num && !matchMedia('(prefers-reduced-motion: reduce)').matches) new IntersectionObserver(([e], o) => {
  if (!e.isIntersecting) return; o.disconnect();
  const fin = +num.dataset.cuenta, t0 = performance.now();
  const paso = t => { const k = Math.min((t - t0) / 1400, 1); num.textContent = (fin * (1 - (1 - k) ** 3)).toFixed(1).replace('.', ','); if (k < 1) requestAnimationFrame(paso); };
  requestAnimationFrame(paso);
}).observe(num);

// Chat: pregunta el motivo y arma el mensaje
const chat = $('#chat'), form = $('form', chat), fin = $('[data-fin]', chat), motivos = $('[data-motivos]', chat);
const wa = document.body.dataset.wa;
let motivo = '';
$$('[data-chat]').forEach(b => b.onclick = () => { abrirMenu(false); form.reset(); form.hidden = fin.hidden = true; motivos.hidden = false; chat.showModal(); });
$('[data-cerrar]', chat).onclick = () => chat.close();
chat.onclick = e => { if (e.target === chat) chat.close(); };
$$('button', motivos).forEach(b => b.onclick = () => {
  motivo = b.textContent; motivos.hidden = true; form.hidden = false;
  $('[data-eco]', chat).textContent = motivo; form.nombre.focus();
});
form.onsubmit = e => {
  e.preventDefault();
  const det = form.detalle.value.trim();
  const msg = `Hola, soy ${form.nombre.value.trim()}. Quisiera consultar por: ${motivo.toLowerCase()}.${det ? ' ' + det : ''}`;
  form.hidden = true; fin.hidden = false;
  $('[data-msg]', chat).textContent = msg;
  const enviar = $('[data-enviar]', chat);
  enviar.textContent = wa ? 'Enviar por WhatsApp' : 'Llamar a la clínica';
  enviar.href = wa ? `https://wa.me/${wa}?text=${encodeURIComponent(msg)}` : document.body.dataset.tel;
  if (wa) { enviar.target = '_blank'; enviar.rel = 'noopener'; }
  $('[data-guia]', chat).textContent = wa ? 'Este es su mensaje. Envíelo y le respondemos.' : 'Este es su resumen. Llame y coméntelo, o cópielo.';
};
$('[data-copiar]', chat).onclick = async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText($('[data-msg]', chat).textContent); b.textContent = 'Copiado'; }
  catch { b.textContent = 'Selecciónelo y cópielo'; }
  setTimeout(() => b.textContent = 'Copiar mensaje', 2000);
};
