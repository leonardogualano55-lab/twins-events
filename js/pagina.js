/* ===== DA COMPLETARE: numero WhatsApp del locale, con prefisso, es. '+39 333 1234567' ===== */
const TELEFONO = '';

{
const $ = id => document.getElementById(id), calma = matchMedia('(prefers-reduced-motion:reduce)');

/* menu */
const testa = $('testa'), menu = $('menu'), voci = [...document.querySelectorAll('#voci a:not(.tasto)')];
const apri = si => { testa.classList.toggle('aperta', si); menu.setAttribute('aria-expanded', si); menu.setAttribute('aria-label', si ? 'Chiudi il menu' : 'Apri il menu'); document.body.style.overflow = si ? 'hidden' : ''; };
menu.addEventListener('click', () => apri(!testa.classList.contains('aperta')));
$('voci').addEventListener('click', e => { if (e.target.closest('a')) apri(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && testa.classList.contains('aperta')) { apri(false); menu.focus(); } });
matchMedia('(min-width:821px)').addEventListener('change', () => apri(false));
/* scorrimento morbido solo quando si sceglie un collegamento della pagina: la rotella e il dito restano immediati */
let attesa = 0; addEventListener('click', e => { if (!e.target.closest?.('a[href^="#"]')) return; const h = document.documentElement; h.classList.add('morbido'); clearTimeout(attesa); attesa = setTimeout(() => h.classList.remove('morbido'), 400); }, true);

/* tutto quello che segue lo scorrimento, in un solo giro */
const modulo = $('richiesta'), film = $('film'), parete = $('feste'), forma = document.querySelector('.richiesta'), invito = forma.firstElementChild, sezioni = voci.map(a => document.querySelector(a.hash));
let giro = 0; const chiedi = () => { if (!giro) giro = requestAnimationFrame(passo); };
function passo() {
  giro = 0; const h = innerHeight; const unito = document.documentElement.classList.contains('unito'), pf = film.getBoundingClientRect().bottom, alto = film.firstElementChild.offsetHeight; testa.classList.toggle('piena', pf < (unito ? alto + 40 : 70)); const f = forma.getBoundingClientRect(); testa.classList.toggle('sfumata', unito && pf < alto * 1.9 && (!invito.classList.contains('letta') || f.bottom < 70)); { const r = modulo.getBoundingClientRect(); testa.classList.toggle('qui', r.top < h * .8 && r.bottom > 90); }      // davanti al modulo il tasto "Chiedi una data" non serve
  let att = -1; sezioni.forEach((s, i) => { const r = s.getBoundingClientRect(); if ((unito && !i ? pf - alto - h * .1 : i === 2 ? r.top + h : r.top) < h * .45 && r.bottom - (unito && !i ? forma.offsetHeight : 0) > h * .2) att = i; }); voci.forEach((a, i) => i === att ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}
addEventListener('scroll', chiedi, { passive: true }); addEventListener('resize', chiedi); chiedi();

/* i collegamenti delle feste scelgono gia' la voce giusta nel modulo */
document.querySelectorAll('[data-tipo]').forEach(a => a.addEventListener('click', () => { $('r-tipo').value = a.dataset.tipo; $('pronto').hidden = true; }));

/* la parete delle feste diventa viva quando sta per arrivare; senza 3D o con le animazioni ridotte restano le immagini ferme */
const si3d = () => { try { return !new URLSearchParams(location.search).has('senza3d') && !!document.createElement('canvas').getContext('webgl2'); } catch (_) { return false; } };
if (!calma.matches && si3d()) { parete.classList.add('viva'); document.documentElement.classList.add('unito'); lettera(); new ResizeObserver(() => document.documentElement.style.setProperty('--forma', forma.offsetHeight + 'px')).observe(forma); let chiamata = false; const chiama = () => { if (chiamata) return; chiamata = true; import('./parete.js').catch(() => { parete.classList.remove('viva'); document.documentElement.classList.remove('unito'); }); }; film.addEventListener('primo', () => setTimeout(chiama, 60), { once: true });      // la parete si prepara subito, prima che si cominci a scorrere
 new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); chiama(); } }, { rootMargin: '160% 0px' }).observe(parete); }

/* la lettera: la palla e' uscita (parete.js), la busta arriva, il lembo si apre, la lettera esce e diventa la richiesta. T conta gli schermi da quando la richiesta entra dal basso */
function lettera() {
  const el = (t, c, p) => { const e = document.createElement(t); e.className = c; p.append(e); return e; }, img = (n, c, p) => { const e = el('img', c, p); e.alt = ''; e.decoding = 'async'; e.src = `img/${n}.webp`; e.decode().catch(() => {}); return e; };
  const dietro = document.createElement('div'), davanti = document.createElement('div'); dietro.className = 'busta retro'; davanti.className = 'busta davanti'; dietro.ariaHidden = davanti.ariaHidden = 'true'; forma.prepend(dietro, davanti); el('div', 'corsa', forma);
  const A = el('div', '', dietro), B = el('div', '', davanti); img('busta-dentro', 'dentro', A); const lemboD = img('busta-lembo-dentro', 'lembo', A); img('busta-tasca', 'tasca', B); const lemboF = img('busta-lembo', 'lembo', B); const carta = [new Image(), new Image()]; carta[0].src = 'img/invito-carta.webp'; carta[1].src = 'img/invito-oro.webp'; carta.forEach(i => i.decode().catch(() => {}));
  const buio = el('div', 'buio', parete.querySelector('.scena')); let veloce = 0; const FINE = 3.34, tra = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, dolce = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x < .5 ? 4 * x * x * x : 1 - (2 - 2 * x) ** 3 / 2; }, mix = (a, b, x) => a + (b - a) * x;
  let T = 0, t0 = 0, vivo = false, largo = 0;
  const posa = () => {
    const W = forma.clientWidth, H = dietro.offsetHeight, w = Math.min(W * .9, H * .74, 900), h = w * 960 / 1400, su = H * .585 - h / 2, finita = T >= FINE;
    if (w !== largo) { largo = w; A.style.width = B.style.width = w + 'px'; }
    dietro.style.visibility = davanti.style.visibility = finita ? 'hidden' : 'visible'; buio.style.opacity = tra(.3, 1.15, T).toFixed(3);
    const a = 1 - tra(.45, 1.36, T), giu = dolce(2.5, 3.24, T) * (H - su + h * .2), mossa = `translate3d(-50%,${(su + a * H * .3 + giu).toFixed(1)}px,0) rotateX(${(a * 40).toFixed(2)}deg) rotateY(${(a * -18).toFixed(2)}deg) rotateZ(${(a * -12).toFixed(2)}deg)`; A.style.transform = B.style.transform = mossa;
    const g = dolce(1.48, 2.06, T) * 180, giro = `rotateX(${g.toFixed(2)}deg)`, luce = `brightness(${(1 - .42 * Math.sin(g * Math.PI / 180)).toFixed(3)})`; for (const [e, si] of [[lemboF, g < 90], [lemboD, g >= 90]]) { e.style.visibility = si ? 'inherit' : 'hidden'; if (si) { e.style.transform = giro; e.style.filter = luce; } }
    invito.classList.toggle('fuori', T > 1.5); invito.classList.toggle('letta', finita);
    if (finita || T <= 1.5) { invito.style.cssText = ''; return; }
    const esce = dolce(1.96, 2.56, T), cresce = dolce(2.5, FINE, T), k = mix(w * .93 / W, 1, cresce), y = mix(mix(su + h * .04, Math.max(H * .09, su - h * .62), esce), 0, cresce), alta = invito.offsetHeight, taglio = Math.max(0, alta - (su + h + giu - h * .02 - y) / k);
    invito.style.cssText = `transform:translate3d(0,${y.toFixed(1)}px,0) scale(${k.toFixed(4)}) perspective(1700px) rotateX(${(-9 * Math.sin(cresce * Math.PI)).toFixed(2)}deg);clip-path:inset(-120px -120px ${taglio > 0 ? taglio.toFixed(1) : -120}px -120px)`;
  };
  const giro = t => {
    const f = forma.getBoundingClientRect(), H = dietro.offsetHeight || innerHeight, si = document.documentElement.classList.contains('unito');
    if (!si) { invito.style.cssText = ''; vivo = false; return; }
    const m = Math.min(4, Math.max(0, 1 - f.top / H)), dt = Math.min(.05, t0 ? (t - t0) / 1000 : .016); t0 = t; if (Math.abs(m - T) > 1.6) { T = m; veloce = 0; } else { const w = 10, d = T - m, e = Math.exp(-w * dt), q = (veloce + w * d) * dt; T = m + (d + q) * e; veloce = (veloce - w * q) * e; if (Math.abs(T - m) < .0005 && Math.abs(veloce) < .004) { T = m; veloce = 0; } } posa(); chiedi();
    if (T !== m) requestAnimationFrame(giro); else { vivo = false; t0 = 0; }
  };
  const sveglia = () => { if (!vivo) { vivo = true; requestAnimationFrame(giro); } };
  addEventListener('scroll', sveglia, { passive: true }); addEventListener('resize', sveglia); sveglia();
  invito.addEventListener('focusin', e => { if (invito.classList.contains('letta') || !document.documentElement.classList.contains('unito')) return; forma.scrollIntoView({ behavior: 'instant' }); T = 4; posa(); e.target.scrollIntoView({ block: 'nearest', behavior: 'instant' }); });
}

/* con la tastiera: la foto del locale sta dietro il muro, quindi prima lo si alza */
$('dove').addEventListener('focusin', () => { if (forma.getBoundingClientRect().bottom > innerHeight * .3) scrollTo({ top: forma.getBoundingClientRect().bottom + scrollY, behavior: 'instant' }); });

/* richiesta */
const campi = { data: $('r-data'), persone: $('r-persone'), nome: $('r-nome') };
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const oggi = () => iso(new Date());
campi.data.min = oggi();
const regole = {
  data: v => !v ? 'Scegli un giorno.' : v < oggi() ? 'Questo giorno è già passato.' : '',
  persone: v => !/^\d+$/.test(v) || +v < 1 ? 'Scrivi quante persone siete.' : +v > 500 ? 'Il massimo è 500 persone.' : '',
  nome: v => v.trim().length < 2 ? 'Scrivi il tuo nome.' : ''
};
const verifica = k => { const e = regole[k](campi[k].value); $('e-' + k).textContent = e; campi[k].setAttribute('aria-invalid', !!e); return !e; };
for (const k in campi) { campi[k].addEventListener('blur', () => { if (campi[k].value || campi[k].hasAttribute('aria-invalid')) verifica(k); }); campi[k].addEventListener('input', () => { if (campi[k].getAttribute('aria-invalid') === 'true') verifica(k); }); }      // l'errore appare quando lasci il campo e sparisce appena lo correggi
const cifre = TELEFONO.replace(/\D/g, '');
if (cifre) { $('riga-tel').hidden = false; $('tel').textContent = TELEFONO; $('tel').href = 'tel:+' + cifre; }
modulo.addEventListener('input', () => { $('pronto').hidden = true; });
modulo.addEventListener('submit', e => {
  e.preventDefault();
  const male = Object.keys(campi).filter(k => !verifica(k));
  if (male.length) { $('pronto').hidden = true; campi[male[0]].focus(); return; }
  const [a, m, g] = campi.data.value.split('-').map(Number);
  const giorno = new Date(a, m - 1, g).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const n = +campi.persone.value, note = $('r-note').value.trim();
  const testo = 'Ciao Twins! Sono ' + campi.nome.value.trim() + '.\nVorrei prenotare: ' + $('r-tipo').value.toLowerCase() + '\nGiorno: ' + giorno + '\nPersone: ' + n + (note ? '\nNote: ' + note : '') + '\nÈ possibile?';
  $('msg').textContent = testo;
  if (cifre) { $('invia').textContent = 'Invia su WhatsApp'; $('invia').href = 'https://wa.me/' + cifre + '?text=' + encodeURIComponent(testo); $('esito').textContent = 'Si apre WhatsApp con il messaggio già scritto.'; }
  else $('esito').textContent = 'Copialo, apri Instagram e incollalo in un messaggio a @twinseventss.';
  $('pronto').hidden = false; $('pronto').focus({ preventScroll: true }); $('pronto').scrollIntoView({ block: 'center', behavior: calma.matches ? 'auto' : 'smooth' });
});
$('copia').addEventListener('click', async () => {
  let ok = false;
  try { await navigator.clipboard.writeText($('msg').textContent); ok = true; } catch (_) {
    const s = getSelection(), r = document.createRange(); r.selectNodeContents($('msg')); s.removeAllRanges(); s.addRange(r);
    try { ok = document.execCommand('copy'); } catch (_) {}
  }
  $('esito').textContent = ok ? 'Copiato. Ora apri Instagram e incollalo in un messaggio a @twinseventss.' : 'Il testo è selezionato: tieni premuto e scegli Copia.';
});
}
