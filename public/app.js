'use strict';
{
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const press = (list, on) => list.forEach((b) => b.setAttribute('aria-pressed', b === on));

const once = (target, part, fn) => { const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { io.disconnect(); fn(); } }, { threshold: part }); io.observe(target); };

/* 1. Bosh sahna: tugma stoldagi qismlarni uchiradi (stol.js) */
const sahna = $('#sahna'), holat = $('#holat'), yubor = $('#yubor'), uyumli = $('#uyumli');
let kut, stol = null, tegdimi = false;
const say = (h, t) => { holat.textContent = h; yubor.textContent = t; };
const tayyor = () => say('Hisobot tayyor', 'Qayta ko‘rish');
const oddiy = () => { stol = null; sahna.hidden = true; $('#fon').src = 'assets/kun.webp'; uyumli.style.opacity = 1; }; // WebGL bo‘lmasa, ikki rasm almashadi
const run = () => {
  clearTimeout(kut); tegdimi = true;
  if (!stol) { uyumli.style.opacity = 0; return tayyor(); }
  if (still) { stol.yakun(); return tayyor(); }
  say('AI ishlayapti…', 'Yuborish');
  stol.boshla(tayyor);
};
yubor.addEventListener('click', run);
Stol.yarat(sahna, 'assets/').then((s) => {
  stol = s; uyumli.style.transition = 'none';
  if (uyumli.style.opacity === '0') s.yakun(); else if (!still) once(sahna, 0.45, () => { if (!tegdimi) kut = setTimeout(run, 1800); }); // telefonda stol ko‘ringanda boshlanadi
  uyumli.style.opacity = 0;
  sahna.addEventListener('sahna-yoq', oddiy);
  if (still) return;
  sahna.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') sahna.style.cursor = stol && stol.sichqon(e) ? 'pointer' : ''; });
  sahna.addEventListener('pointerleave', () => stol && stol.sichqon(null));
  sahna.addEventListener('click', (e) => { // bitta qismni bossa, faqat o‘sha uchadi
    const qoldi = stol ? stol.bos(e) : 0; if (!qoldi) return;
    clearTimeout(kut); tegdimi = true; say('Qo‘lda: yana ' + (qoldi - 1) + ' ta qoldi', 'AI’ga topshirish');
    if (qoldi === 1) run();
  });
}).catch(oddiy);

/* 2. Prompt sinovi: har bo‘lak bitta ortiqcha varaqni olib ketadi */
const KASB = [
  { v: 'Dekabr xarajatlarini tahlil qil.',
    b: ['Sen tajribali buxgaltersan.', 'Ma’lumot ilovadagi Excel faylida.', 'Jadval va bitta xulosa ber.'],
    gap: 'Xarajatlarni tahlil qilish uchun ularni toifalarga ajrating va oldingi davr bilan solishtiring.',
    bor: 'Dekabrda ijaraga 42 mln, logistikaga 31 mln, reklamaga 12 mln so‘m sarflangan.',
    qator: [['Ijara', '42 mln so‘m', '0%'], ['Logistika', '31 mln so‘m', '+18%'], ['Reklama', '12 mln so‘m', '−9%']],
    rol: 'Logistika noyabrga nisbatan 18% oshgan. Avval shu qatorni tekshiring.' },
  { v: '5-sinfga kasrlar bo‘yicha test tuz.',
    b: ['Sen matematika o‘qituvchisisan.', 'O‘quvchilar har xil maxrajda adashyapti.', '3 ta savol, javobi bilan.'],
    gap: 'Kasr nima? Kasrga misol keltiring. Kasrlar qayerda ishlatiladi?',
    bor: '1/2 + 1/3 nechaga teng? 3/4 − 1/6 nechaga teng? Qaysi biri katta: 2/3 yoki 3/5?',
    qator: [['1/2 + 1/3', '5/6'], ['3/4 − 1/6', '7/12'], ['Kattasi: 2/3 yoki 3/5', '2/3']],
    rol: 'Birinchi savolga 2/5 variantini ham qo‘shing: maxrajlarni qo‘shib yuborgan o‘quvchi shuni tanlaydi.' },
  { v: 'Mijozning shikoyatiga javob yoz.',
    b: ['Sen do‘konning mijozlar xizmati xodimisan.', 'Buyurtma 2 kun kechikdi, yetkazish pulini qaytaramiz.', 'Telegram uchun, 3 jumla.'],
    gap: 'Hurmatli mijoz, murojaatingiz uchun rahmat. Muammoni ko‘rib chiqamiz.',
    bor: 'Buyurtmangiz 2 kun kechikkani uchun uzr so‘raymiz. Yetkazish pulini qaytaramiz.',
    qator: [['Buyurtmangiz 2 kun kechikdi, uzr so‘raymiz.'], ['Yetkazish pulini bugun qaytaramiz.'], ['Savolingiz bo‘lsa, shu yerga yozing.']],
    rol: 'Buyurtma raqamini ham qo‘shing: mijoz qaytadan so‘ramaydi.' }];
const kasb = $$('#kasb button'), bits = $$('.bit'), uyum = $$('#uyum b'), javob = $('#javob');
let k = 0, on = [false, false, false], tegdi = false;
const el = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; };
const draw = () => {
  const d = KASB[k], [rol, kon, fmt] = on, n = on.filter(Boolean).length, out = [];
  $('#vazifa').textContent = d.v;
  bits.forEach((b, i) => { b.setAttribute('aria-pressed', on[i]); b.querySelector('span span').textContent = d.b[i]; });
  uyum.forEach((s, i) => s.classList.toggle('off', on[i]));
  $('#baho').textContent = ['Umumiy gap', 'Hali xom', 'Deyarli tayyor', 'Ishga tayyor'][n];
  if (kon && fmt) d.qator.forEach((r) => { const e = el('p', '', 'row'); r.forEach((c, i) => e.append(el(i ? 'span' : 'strong', c))); out.push(e); });
  else if (kon) out.push(el('p', d.bor));
  else { out.push(el('p', d.gap)); if (fmt) out.push(el('p', 'Shakli to‘g‘ri, lekin aniq ma’lumot yo‘q: uni siz bermagansiz.')); }
  if (rol) out.push(kon ? el('strong', d.rol) : el('p', 'Ohangi mutaxassisniki, lekin sizning ishingiz haqida emas.'));
  out.forEach((e, i) => e.style.setProperty('--i', i));
  javob.replaceChildren(...out);
};
kasb.forEach((b, i) => b.addEventListener('click', () => { tegdi = true; k = i; press(kasb, b); draw(); }));
bits.forEach((b, i) => b.addEventListener('click', () => { tegdi = true; on[i] = !on[i]; draw(); }));
if (still) { on = [true, true, true]; draw(); }

/* 3. Ko‘ringanda: sinov o‘zi bir marta ishlaydi, oxirgi sahnada kech kiradi */
once($('#uyum'), 0.6, () => { if (!still) [1, 0, 2].forEach((b, i) => setTimeout(() => { if (!tegdi) { on[b] = true; draw(); } }, 1100 + i * 1700)); });
once($('.end'), 0.01, () => { // oxirgi sahna: varaq olinadi, noutbuk yopiladi, kech kiradi
  if (still) return $('.end').classList.add('dusk');
  Stol.yarat($('#oxirgi'), 'assets/', { tur: 'oxir' }).then((s) => { $('#kun').src = 'assets/bosh.webp'; return s; }).catch(() => { $('#oxirgi').hidden = true; })
    .then((s) => once($('.scene'), 0.45, () => { s && s.boshla(); $('.end').classList.add('dusk'); }));
});

/* 4. Guruhlar: o‘tgan sana yashirinadi, shahar filtri, tanlov formaga o‘tadi */
const t = new Date(), bugun = [t.getFullYear(), String(t.getMonth() + 1).padStart(2, '0'), String(t.getDate()).padStart(2, '0')].join('-');
const ochiq = $$('#royxat li').filter((li) => li.dataset.d > bugun || (li.remove(), false));
const guruh = $('#guruh'), shahar = $$('#shahar button');
ochiq.forEach((li) => {
  const nom = [li.querySelector('strong').textContent, li.querySelector('span').firstChild.textContent, li.querySelector('small')?.textContent].filter(Boolean).join(', ');
  guruh.add(new Option(nom, nom));
  li.querySelector('a').setAttribute('aria-label', nom + ' guruhini tanlash');
  li.querySelector('a').addEventListener('click', () => { guruh.value = nom; });
});
guruh.add(new Option('Boshqa filial yoki sana'));
const saralash = (s) => {
  ochiq.forEach((li) => { li.hidden = !!s && li.dataset.s !== s; });
  $('#bosh-royxat').hidden = ochiq.some((li) => !li.hidden);
  $$('.price [data-n]').forEach((p) => p.classList.toggle('dim', !!s && (p.dataset.n === 'Toshkent') !== (s === 'Toshkent')));
};
shahar.forEach((b) => b.addEventListener('click', () => { press(shahar, b); saralash(b.dataset.s); }));
saralash('');

/* 5. Ariza */
const form = $('#ariza'), tel = $('#telefon'), ism = $('#ism');
const raqam = (v) => { let d = v.replace(/\D/g, ''); if (d.startsWith('998')) d = d.slice(3); return d.slice(0, 9); };
tel.addEventListener('input', () => {
  if (tel.selectionStart !== tel.value.length) return;
  const d = raqam(tel.value);
  tel.value = '+998 ' + [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(' ');
});
const check = (input, ok) => { input.setAttribute('aria-invalid', !ok); $('#' + input.id + '-x').hidden = ok; return ok; };
const okIsm = () => ism.value.trim().length > 1, okTel = () => raqam(tel.value).length === 9;
ism.addEventListener('input', () => ism.getAttribute('aria-invalid') === 'true' && check(ism, okIsm()));
tel.addEventListener('input', () => tel.getAttribute('aria-invalid') === 'true' && check(tel, okTel()));
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const a = check(ism, okIsm()), b = check(tel, okTel());
  if (!a || !b) return (a ? tel : ism).focus();
  const btn = form.querySelector('.btn'), xato = $('#xato');
  btn.disabled = true; xato.hidden = true;
  const utm = {};
  new URLSearchParams(location.search).forEach((v, n) => { if (/^utm_(source|medium|campaign|content|term)$/.test(n)) utm[n] = v; });
  try {
    const r = await fetch('api/ariza', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ism: ism.value.trim(), telefon: '+998' + raqam(tel.value), guruh: guruh.value, sayt: form.elements.sayt.value, utm }) });
    if (!r.ok || !(await r.json()).ok) throw 0;
    form.hidden = true; $('#rahmat').hidden = false; $('#rahmat').focus();
  } catch { xato.hidden = false; }
  btn.disabled = false;
});

/* 6. Telefonda pastki tugma: bosh sahna bilan forma orasida ko‘rinadi */
const bar = $('#bar'), korinadi = new Set();
const bio = new IntersectionObserver((es) => { es.forEach((x) => korinadi[x.isIntersecting ? 'add' : 'delete'](x.target)); bar.hidden = korinadi.size > 0; });
[$('.lead'), $('.end')].forEach((s) => bio.observe(s));
}
