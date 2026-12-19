// Menú, lista de tratamientos, acordeón y consulta guiada.
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];

const nav = $('#navbar');
const alBajar = () => nav.classList.toggle('scrolled', scrollY > 60);
addEventListener('scroll', alBajar, { passive: true }); alBajar();

const boton = $('.hamburger'), menu = $('.nav-links');
const abrir = si => {
  boton.classList.toggle('open', si); menu.classList.toggle('open', si);
  boton.setAttribute('aria-expanded', si); document.body.style.overflow = si ? 'hidden' : '';
};
boton.addEventListener('click', () => abrir(!menu.classList.contains('open')));
addEventListener('keydown', e => { if (e.key === 'Escape') abrir(false); });
$$('.has-dropdown > a').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  const li = a.parentElement, estaba = li.classList.contains('open');
  $$('.has-dropdown.open').forEach(x => x.classList.remove('open'));
  li.classList.toggle('open', !estaba);
}));

// La imagen cambia al pasar el mouse o enfocar; en pantallas táctiles el enlace abre la página.
const activar = (items, item, alCambiar) => () => { items.forEach(i => i.classList.toggle('active', i === item)); alCambiar(item); };
const serv = $$('.hover-slider-item'), orto = $$('.orto-list-side .benefit-item');
serv.forEach(i => ['mouseenter', 'focus'].forEach(ev => i.addEventListener(ev,
  activar(serv, i, x => $$('.hover-slider-img').forEach(img => img.classList.toggle('active', img.dataset.index === x.dataset.index))))));
orto.forEach(i => ['mouseenter', 'click'].forEach(ev => i.addEventListener(ev,
  activar(orto, i, x => { $('#dynamic-ortho-img').src = x.dataset.image; }))));

$$('.specialty-intro').forEach(el => new IntersectionObserver(([e], o) => {
  if (e.isIntersecting) { el.classList.add('in-view'); o.disconnect(); }
}, { threshold: .15 }).observe(el));

$$('.faq-question').forEach(b => b.addEventListener('click', () => {
  const item = b.closest('.faq-item'), abierto = item.classList.contains('open');
  $$('.faq-item').forEach(i => { i.classList.remove('open'); $('.faq-question', i).setAttribute('aria-expanded', false); });
  item.classList.toggle('open', !abierto); b.setAttribute('aria-expanded', !abierto);
}));

// Consulta: no hay WhatsApp confirmado, así que arma el mensaje para copiarlo o llamar.
const d = document.createElement('dialog');
d.className = 'consulta';
d.setAttribute('aria-labelledby', 'consulta-t');
d.innerHTML = `<button class="cerrar" aria-label="Cerrar">×</button>
<h2 id="consulta-t">¿Qué le pasa?</h2>
<div class="opciones">${['Me duele un diente', 'Limpieza o revisión', 'Frenillos', 'Me falta una pieza', 'Es para un niño', 'Otra cosa']
  .map(t => `<button type="button" aria-pressed="false">${t}</button>`).join('')}</div>
<label for="detalle">Algo más que quiera contar</label>
<textarea id="detalle" rows="3"></textarea>
<div class="acciones"><button type="button" class="copiar">Copiar mensaje</button><a class="btn-primary" href="tel:+50624830336">Llamar a la clínica</a></div>`;
document.body.append(d);
$$('.opciones button', d).forEach(b => b.addEventListener('click', () =>
  $$('.opciones button', d).forEach(x => x.setAttribute('aria-pressed', x === b))));
$('.cerrar', d).addEventListener('click', () => d.close());
d.addEventListener('click', e => { if (e.target === d) d.close(); });
$('.copiar', d).addEventListener('click', async e => {
  const motivo = $('[aria-pressed="true"]', d)?.textContent || 'Quiero una cita';
  try { await navigator.clipboard.writeText(`${motivo}. ${$('#detalle', d).value}`.trim()); e.target.textContent = 'Copiado'; }
  catch { e.target.textContent = 'No se pudo copiar'; }
});
$$('[data-consulta]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); abrir(false); d.showModal(); }));

if (window.AOS) AOS.init({ duration: 800, once: true, offset: 40, easing: 'ease-out-cubic' });
else $$('[data-aos]').forEach(el => el.removeAttribute('data-aos'));

// Partes propias de cada apartado: selectores, deslizadores y listas para marcar.
$$('[data-grupo]').forEach(g => {
  const ver = i => {
    $$('[data-ver]', g).forEach(b => b.setAttribute('aria-pressed', b.dataset.ver === i));
    $$('[data-panel]', g).forEach(p => { p.hidden = p.dataset.panel !== i; });
    $$('[data-parte]', g).forEach(p => p.classList.toggle('on', p.dataset.parte === i));
  };
  $$('[data-ver], [data-parte]', g).forEach(el => el.addEventListener('click', () => ver(el.dataset.ver ?? el.dataset.parte)));
  if ($('[data-ver]', g)) ver('0');
  $('[data-var]', g)?.addEventListener('input', e => g.style.setProperty('--v', e.target.value / 100));
});
$$('[data-lista]').forEach(l => l.addEventListener('change', () => {
  const n = $$('input:checked', l).length, t = $$('input', l).length;
  $('[data-salida]', l).textContent = (n === 0 ? l.dataset.cero : n === t ? l.dataset.todo : l.dataset.algo).replace('{n}', n).replace('{t}', t);
}));

// Menú: cerrar al tocar fuera y dejar abierta la sección en la que está la persona.
document.addEventListener('click', e => { if (!e.target.closest('.has-dropdown')) $$('.has-dropdown.open').forEach(x => x.classList.remove('open')); });
$$('.has-dropdown').forEach(li => {
  if ($$('.dropdown-menu a', li).some(a => a.pathname === location.pathname) && matchMedia('(max-width: 768px)').matches) li.classList.add('open');
});
