'use strict';
/* Stol sahnasi. Rasmdagi har bir buyum alohida qism: qismlar.webp ichida yotadi, harakatini shu kod hisoblaydi.
   Sahna o‘lchami 2400×1350. Hamma harakat vaqtga bog‘liq funksiya, shuning uchun orqaga ham yuradi. */
const Stol = (() => {
const KENG = 2400, BAL = 1350, ATLAS = [2048, 640];
// nom, turi, sahnadagi x, y, eni, bo‘yi, atlasdagi x, y (orqadan oldinga)
const QISM = [
  ["b19","dasta",1410,689,216,76,1156,233],
  ["b18","dasta",1407,613,219,92,0,233],
  ["b17","dasta",1406,572,230,57,1385,471],
  ["b16","dasta",1396,522,230,66,1236,329],
  ["b15","papka",1395,474,239,64,481,402],
  ["b14","dasta",1395,444,223,61,200,471],
  ["b13","dasta",1395,375,229,85,223,233],
  ["b12","dasta",1395,339,233,52,462,537],
  ["b11","dasta",1369,288,289,67,460,329],
  ["b10","dasta",1399,241,236,63,724,402],
  ["b06","dasta",1175,691,217,82,456,233],
  ["b05","dasta",1175,626,223,81,677,233],
  ["b04","dasta",1171,572,229,70,1665,233],
  ["b03","papka",1171,531,234,57,1619,471],
  ["b02","dasta",1170,475,232,65,0,402],
  ["b01","dasta",1172,441,234,50,1303,537],
  ["b00","dasta",1174,412,232,45,1541,537],
  ["b34","dasta",1895,691,202,67,753,329],
  ["b33","dasta",1897,641,208,66,1470,329],
  ["b32","dasta",1896,591,198,66,1682,329],
  ["b31","dasta",1893,544,210,63,964,402],
  ["b30","dasta",1873,508,215,52,699,537],
  ["b29","dasta",1653,707,210,57,0,537],
  ["b28","dasta",1640,664,236,59,427,471],
  ["b27","papka",1639,624,237,59,667,471],
  ["b26","papka",1639,574,228,59,908,471],
  ["b25","papka",1629,521,244,62,1429,402],
  ["b24","papka",1629,484,244,57,214,537],
  ["b23","dasta",1630,441,241,65,236,402],
  ["b22","dasta",1629,418,259,39,0,598],
  ["b21","papka",1608,372,284,62,1677,402],
  ["b20","dasta",1641,339,247,63,1178,402],
  ["varaq1","varaq",1146,405,196,62,0,471],
  ["osilgan_ong","varaq",1790,757,386,124,669,0],
  ["egri_ong","varaq",1497,654,207,134,458,0],
  ["osilgan_chap","varaq",1277,771,230,103,1484,0],
  ["fl3","papka",1109,715,270,69,0,329],
  ["egri_chap","varaq",1326,665,185,119,1059,0],
  ["fl2","dasta",1089,657,315,94,1718,0],
  ["fl1","papka",1116,599,285,75,1376,233],
  ["qiya","papka",1857,546,151,229,0,0],
  ["fr3","dasta",1666,707,248,77,904,233],
  ["fr2","dasta",1670,671,241,58,1140,471],
  ["fr1","papka",1643,613,273,67,959,329],
  ["fr0","varaq",1656,533,232,117,1248,0],
  ["kalkulyator","buyum",1384,717,182,68,274,329],
  ["varaq_tayyor","varaq",1120,745,262,41,1777,537],
  ["noutbuk","buyum",1589,733,381,51,918,537],
  ["qopqoq","buyum",1688,543,299,217,155,0]];

/* Sozlamalar: tezlik va kuchni shu yerdan o‘zgartirasiz (soniya) */
const SOZ = { uchish: 1.5, oraliq: 2.1, noutbuk: 2.75, qopqoq: 3.25, varaq: 3.3, hisobot: 4.0, tugash: 5.2, orqaga: 2.6 };

const VS = `#version 300 es
in vec2 g; uniform vec4 joy, uv; uniform vec2 ekran; uniform vec3 siljish, buril; uniform vec4 koch; uniform float egil, tolqin, yumshoq, qavat;
uniform vec2 tort[4]; uniform bool tortB; out vec2 q; out float yor; out vec2 g2;
mat3 X(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,s,0,-s,c);}
mat3 Y(float a){float c=cos(a),s=sin(a);return mat3(c,0,-s,0,1,0,s,0,c);}
mat3 Z(float a){float c=cos(a),s=sin(a);return mat3(c,s,0,-s,c,0,0,0,1);}
vec3 egri(vec2 p){float k=p.x*.8+p.y*.6;return vec3(p*joy.zw, egil*joy.z*(k*k*1.6-.2)+tolqin*joy.z*.16*sin(k*6.+tolqin*9.));}
void main(){
  g2=g; q=mix(uv.xy,uv.zw,g); vec2 P; float w=1., chuq=0.;
  if(tortB){ P=mix(mix(tort[0],tort[1],g.x),mix(tort[2],tort[3],g.x),g.y); yor=1.; }
  else{
    vec2 p=g-.5; mat3 R=Z(buril.z)*Y(buril.y)*X(buril.x);
    vec3 a=R*egri(p), n=normalize(cross(R*egri(p+vec2(.02,0.))-a, R*egri(p+vec2(0.,.02))-a));
    vec3 t=a+vec3(joy.xy,0.)+siljish; w=max(.12,1.-t.z/2200.); chuq=clamp(a.z/500.,-.45,.45);
    P=vec2(1500.,560.)+(t.xy-vec2(1500.,560.))/w;
    float l=abs(dot(n,normalize(vec3(-.35,-.55,.76))));
    yor=mix(1.,.3+.85*l, yumshoq);
  }
  vec2 s=(P*koch.xy+koch.zw)/ekran*2.-1.;
  gl_Position=vec4(s.x,-s.y,1.-(qavat+chuq)/200.,1.); // har qism o‘z qavatida, buklangan varaq o‘zini to‘sadi
}`;
const FS = `#version 300 es
precision mediump float; in vec2 q,g2; in float yor; uniform sampler2D r; uniform int tur; uniform vec4 rang; out vec4 o;
vec3 soya(float y){ return mix(vec3(.86,.74,.5),vec3(1.),smoothstep(.15,1.12,y)); } // devordan qaytgan iliq nur
void main(){
  if(tur==1){ vec2 d=min(g2,1.-g2); float a=smoothstep(0.,.012,min(d.x,d.y)); o=vec4(vec3(.99,.98,.965)*soya(yor),1.)*a; }
  else if(tur==2){ float a=texture(r,q).a; o=vec4(rang.rgb,1.)*a; }
  else o=texture(r,q)*vec4(soya(yor),1.);
  o*=rang.a; if(o.a<.01) discard; }`;

const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const yum = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
const chiq = (x) => 1 - (1 - cl(x)) ** 3;
const sakra = (x) => { x = cl(x); const c = 1.4; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
const tasodif = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const rasm = (s) => new Promise((ok, yoq) => { const i = new Image(); i.onload = () => ok(i); i.onerror = yoq; i.src = s; });

/* Noutbuk ekranidagi hisobot ham kod bilan chiziladi */
const hisobot = document.createElement('canvas'); hisobot.width = 512; hisobot.height = 352;
function chizHisobot(t) {
  const c = hisobot.getContext('2d'), Q = '#1B170E';
  c.fillStyle = '#FFFBEF'; c.fillRect(0, 0, 512, 352);
  c.globalAlpha = cl(t * 4); c.fillStyle = Q; c.font = '800 34px "Rethink Sans",Arial,sans-serif'; c.fillText('Dekabr hisoboti', 34, 58);
  [0.42, 0.6, 0.5, 0.78, 1].forEach((h, i) => { const k = chiq(t * 1.7 - i * 0.16), H = 190 * h * k; c.fillStyle = i === 4 ? '#EDB92C' : Q; c.fillRect(34 + i * 56, 306 - H, 42, H); });
  [150, 118, 134, 92].forEach((w, i) => { c.fillStyle = i ? '#CFC6B0' : Q; c.fillRect(336, 122 + i * 34, w * chiq(t * 1.8 - 0.35 - i * 0.14), 12); });
  c.globalAlpha = 1;
}

async function yarat(cv, papka, { tur = 'bosh' } = {}) {
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) throw new Error('webgl2 yo‘q');
  const [atlas, s1, s2] = await Promise.all(['qismlar', 'soya1', 'soya2'].map((n) => rasm(papka + n + '.webp')));
  if (document.fonts) await Promise.race([document.fonts.load('800 34px "Rethink Sans"'), new Promise((r) => setTimeout(r, 1500))]).catch(() => {});

  const pr = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(pr, h); }
  gl.linkProgram(pr); gl.useProgram(pr);
  const U = new Proxy({}, { get: (o, n) => (n in o ? o[n] : (o[n] = gl.getUniformLocation(pr, n))) });
  const N = 14, v = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = x / N, b = y / N, d = 1 / N; v.push(a, b, a + d, b, a, b + d, a + d, b, a + d, b + d, a, b + d); }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(pr, 'g'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const tekstura = (i) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  const T = { atlas: tekstura(atlas), s1: tekstura(s1), s2: tekstura(s2) }; chizHisobot(0); T.ekran = tekstura(hisobot);

  /* Qismlar: kim qachon va qayoqqa uchadi */
  const hammasi = QISM.map(([nom, t, x, y, w, h, u, V], i) => ({ nom, t, i, x, y, w, h, cx: x + w / 2, cy: y + h / 2, uv: [u / ATLAS[0], V / ATLAS[1], (u + w) / ATLAS[0], (V + h) / ATLAS[1]] }));
  const top = Object.fromEntries(hammasi.map((q) => [q.nom, q]));
  const uyum = tur === 'bosh' ? hammasi.slice(0, -4) : [];
  uyum.forEach((q, i) => {
    const r = (n) => tasodif(i * 7 + n), yengil = q.t === 'varaq';
    q.old = i > 28; q.yengil = yengil;
    q.boshla = ((q.cy - 240) / 620 * 0.72 + r(1) * 0.12 + (q.old ? 0 : 0.14)) * SOZ.oraliq; // yuqoridagisi oldin uchadi
    if (yengil && q.nom !== 'varaq1') q.boshla = r(1) * 0.5;
    q.vx = (q.cx - 1500) * 1.5 + (r(2) - 0.35) * 1300; q.vy = -1150 - r(3) * 700 - q.cy * 0.35; q.vz = -500 + r(4) * 1700;
    q.rx = (r(5) - 0.5) * (yengil ? 7 : 1.5); q.ry = (r(6) - 0.5) * (yengil ? 6 : 1.7); q.rz = (r(7) - 0.5) * (yengil ? 5 : 3.4); q.yoy = (r(8) - 0.5) * 520;
    q.ozi = 0; q.maqsad = 0;
  });
  /* Dastalardan ajralib chiqadigan yakka varaqlar */
  const varaqlar = [];
  uyum.filter((q) => q.t === 'dasta').forEach((q, a) => { for (let k = 0; k < 4; k++) { const r = (n) => tasodif(a * 53 + k * 11 + n);
    varaqlar.push({ ona: q, kech: 0.05 + k * 0.085, x: q.cx + (r(1) - 0.5) * q.w * 0.4, y: q.cy + (r(2) - 0.5) * q.h * 0.6, vx: (q.cx - 1500) * 1.7 + (r(3) - 0.4) * 1900, vy: -900 - r(4) * 1100, vz: -400 + r(5) * 1900, rx: 1.42 + (r(6) - 0.5) * 9, ry: (r(7) - 0.5) * 8, rz: (r(8) - 0.5) * 6, yoy: (r(9) - 0.5) * 700, e: 0.25 + r(10) * 0.5 }); } });

  let vaqt = 0, holat = 'kut', oldin = 0, raf = 0, korin = true, sich = null, shamol = 0, masht = [1, 1, 0, 0], ekran = [1, 1], cq = -1, tugadi = null, boshqa = 0, qavat = 0;

  const olcham = () => {
    const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w || !h) return;
    cv.width = Math.round(w * d); cv.height = Math.round(h * d); gl.viewport(0, 0, cv.width, cv.height);
    const s = Math.max(w / KENG, h / BAL), st = getComputedStyle(cv), px = parseFloat(st.getPropertyValue('--px')) / 100, py = parseFloat(st.getPropertyValue('--py')) / 100; // object-fit: cover bilan bir xil
    ekran = [w, h]; masht = [s, s, (w - KENG * s) * px, (h - BAL * s) * py]; chiz();
  };
  const NOL = [0, 0, 0];
  const qoy = (tx, joy, uv, sil = NOL, bur = NOL, o = {}) => {
    gl.uniform1f(U.qavat, ++qavat); gl.bindTexture(gl.TEXTURE_2D, tx); gl.uniform4f(U.joy, ...joy); gl.uniform4f(U.uv, ...uv); gl.uniform3f(U.siljish, ...sil); gl.uniform3f(U.buril, ...bur);
    gl.uniform1f(U.egil, o.egil || 0); gl.uniform1f(U.tolqin, o.tolqin || 0); gl.uniform1f(U.yumshoq, o.yumshoq || 0); gl.uniform1i(U.tur, o.tur || 0); gl.uniform4f(U.rang, ...(o.rang || [1, 1, 1, 1]));
    gl.uniform1i(U.tortB, o.tort ? 1 : 0); if (o.tort) gl.uniform2fv(U['tort[0]'] || U.tort, o.tort.flat()); gl.drawArrays(gl.TRIANGLES, 0, N * N * 6);
  };
  const TOLA = [0, 0, 1, 1], butun = [KENG / 2, BAL / 2, KENG, BAL];
  const bosqich = (q) => Math.max(cl((vaqt - q.boshla) / SOZ.uchish), q.ozi);
  const yol = (q, p) => { const e = p * p * (1.9 - 0.9 * p); return [q.vx * e + Math.sin(p * Math.PI) * q.yoy * p, q.vy * e + Math.sin(p * Math.PI * 2) * 40 * (1 - p), q.vz * p * p]; };

  function noutbuk(ochiq, sil, xira) { // ochiq: 0 yopiq, 1 ochiq
    const b = top.noutbuk, l = top.qopqoq, [sx, sy] = sil, ko = { rang: [1, 1, 1, xira] };
    qoy(T.atlas, [b.cx, b.cy, b.w, b.h], b.uv, [sx, sy, 0], NOL, ko);
    const a = ochiq * Math.PI / 2, s = Math.sin(a), c = Math.cos(a);
    const chap = [1692, 741], ong = [1965, 755], tepa = [[1711, 548], [1981, 552]], old = [[1599, 760], [1872, 778]];
    const P = (h, t, o) => [h[0] + (t[0] - h[0]) * s + (o[0] - h[0]) * c + sx, h[1] + (t[1] - h[1]) * s + (o[1] - h[1]) * c + sy];
    const A = P(chap, tepa[0], old[0]), B = P(ong, tepa[1], old[1]), D = [chap[0] + sx, chap[1] + sy], E = [ong[0] + sx, ong[1] + sy];
    const orqa = (A[1] + B[1]) > (D[1] + E[1]); // hali tashqi tomoni ko‘rinadi
    if (orqa) { qoy(T.atlas, [0, 0, 1, 1], [(b.uv[0] + b.uv[2]) / 2, b.uv[3] - 0.012, (b.uv[0] + b.uv[2]) / 2 + 0.002, b.uv[3] - 0.01], NOL, NOL, { tort: [A, B, D, E], tur: 3, rang: [1, 1, 1, xira] }); return; }
    // qopqoq burchaklari rasmdagi to‘rtburchakdan chiqariladi
    const ichi = (x, y) => { const v = (y - 548) / (748 - 548), u = (x - (1711 + (1692 - 1711) * v)) / 271, m = (p, q, k) => p + (q - p) * k; return [m(m(A[0], B[0], u), m(D[0], E[0], u), v), m(m(A[1], B[1], u), m(D[1], E[1], u), v)]; };
    qoy(T.atlas, [0, 0, 1, 1], l.uv, NOL, NOL, { ...ko, tort: [ichi(l.x, l.y), ichi(l.x + l.w, l.y), ichi(l.x, l.y + l.h), ichi(l.x + l.w, l.y + l.h)] });
    qoy(T.ekran, [0, 0, 1, 1], TOLA, NOL, NOL, { ...ko, tort: [ichi(1721.5, 562.5), ichi(1966.5, 566), ichi(1705.5, 724), ichi(1951.5, 735)] });
  }

  function chiz() {
    gl.uniform2f(U.ekran, ...ekran); gl.uniform4f(U.koch, ...masht); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); qavat = 0;
    const oxir = tur === 'oxir', J = [0.478, 0.259, 0];
    const kel = oxir ? 1 : cl((vaqt - SOZ.noutbuk) / 0.65), qop = oxir ? 1 - yum((vaqt - 0.75) / 1.1) : yum((vaqt - SOZ.qopqoq) / 0.8), kv = oxir ? 1 : cl((vaqt - SOZ.varaq) / 1.25), hs = oxir ? 1 : cl((vaqt - SOZ.hisobot) / 1.1);
    if (hs !== cq) { cq = hs; chizHisobot(hs); gl.bindTexture(gl.TEXTURE_2D, T.ekran); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, hisobot); gl.generateMipmap(gl.TEXTURE_2D); }
    if (!oxir) { // uyum soyasi qismlar ketgan sari yo‘qoladi
      const qoldi = uyum.reduce((s, q) => s + 1 - yum(bosqich(q) * 2.5), 0) / uyum.length;
      if (qoldi > 0.01) qoy(T.s1, butun, TOLA, NOL, NOL, { tur: 2, rang: [...J, qoldi] });
    }
    const s2 = oxir ? 1 - yum((vaqt - 0.2) / 1.2) * 0.4 : yum(kel);
    if (s2 > 0) qoy(T.s2, butun, TOLA, NOL, NOL, { tur: 2, rang: [...J, s2] });

    const uchgan = [];
    if (kel > 0) noutbuk(qop, [0, -Math.abs(1 - sakra(kel)) * 900], 1);
    const kal = top.kalkulyator, kh = oxir ? 0 : Math.sin(cl((vaqt - SOZ.noutbuk - 0.5) / 0.35) * Math.PI) * -16;
    const kalkulyator = () => qoy(T.atlas, [kal.cx, kal.cy, kal.w, kal.h], kal.uv, [0, kh, 0], [0, 0, kh * 0.002]);
    let kchiz = false;
    for (const q of uyum) {
      const p = bosqich(q);
      if (p >= 1) continue;
      let sil = yol(q, p), k = yum(p * 3), bur = [q.rx * p * p, q.ry * p * p, q.rz * p * p], ku = 0;
      if (p < 0.12) { const t = p / 0.12; bur[2] += Math.sin(t * 19 + q.i) * 0.02 * Math.sin(t * Math.PI); }
      if (sich && shamol > 0.01) { const dx = q.cx - sich[0], dy = q.cy - sich[1]; ku = Math.exp(-(dx * dx + dy * dy) / 26000) * shamol * (1 - k); const s = Math.sin(performance.now() / 150 + q.i * 1.7); bur[2] += ku * (q.yengil ? 0.07 : 0.022) * s; sil[1] -= ku * (q.yengil ? 13 : 5) * (1 + s * 0.4); sil[0] += ku * 5 * s; }
      const buyruq = () => qoy(T.atlas, [q.cx, q.cy, q.w, q.h], q.uv, sil, bur, { yumshoq: k, egil: q.yengil ? 0.35 * k + ku * 0.1 : 0, tolqin: q.yengil ? 0.5 * k * Math.sin(p * 9 + q.i) : 0 });
      if (k > 0.04) uchgan.push([sil[2] + q.i * 0.01, buyruq]); else buyruq();
      if (q.nom === 'egri_chap') { kalkulyator(); kchiz = true; }
    }
    if (!kchiz) kalkulyator();
    for (const w of varaqlar) {
      const p0 = bosqich(w.ona); if (p0 <= w.kech || p0 >= 1) continue;
      const p = (p0 - w.kech) / (1 - w.kech), sil = yol(w, p);
      uchgan.push([sil[2], () => qoy(T.atlas, [w.x, w.y, 215 * (0.75 + 0.25 * cl(p * 6)), 152], TOLA, sil, [w.rx * (0.18 + 0.82 * p) + (1 - p) * 1.1, w.ry * p, w.rz * p], { tur: 1, yumshoq: 1, egil: w.e * cl(p * 4), tolqin: 0.7 * Math.sin(p * 11 + w.e * 20) * cl(p * 4), rang: [1, 1, 1, cl(p * 60)] })]);
    }
    if (kv > 0) { const q = top.varaq_tayyor, t = oxir ? yum(vaqt / 1.1) : 1 - chiq(kv), y = oxir ? -t : t; if (t < 1) uchgan.push([5000, () => qoy(T.atlas, [q.cx, q.cy, q.w, q.h], q.uv, [Math.sin(t * 7) * 170 * t - (oxir ? 500 * t * t : 0), -1000 * t * t - 40 * Math.sin(t * Math.PI), 0], [t * 1.1 * Math.cos(t * 6), t * 0.5, Math.sin(t * 8) * 0.55 * t], { yumshoq: yum(t * 3), egil: 0.4 * t, tolqin: 0.4 * t * Math.sin(t * 12) })]); }
    uchgan.sort((a, b) => a[0] - b[0]).forEach((u) => u[1]());
  }

  function kadr(hozir) {
    raf = 0; const dt = Math.min(0.05, (hozir - oldin) / 1000 || 0.016); oldin = hozir; let davom = false;
    if (holat === 'yur') { vaqt += dt; davom = true; if (vaqt >= (tur === 'oxir' ? 2 : SOZ.tugash)) { vaqt = tur === 'oxir' ? 2 : SOZ.tugash; holat = 'tugadi'; tugadi && tugadi(); } }
    else if (holat === 'orqaga') { vaqt -= dt * SOZ.orqaga; davom = true; uyum.forEach((q) => { q.maqsad = 0; }); if (vaqt <= 0) { vaqt = 0; holat = 'kut'; const f = boshqa; boshqa = 0; f && setTimeout(f, 450); } }
    for (const q of uyum) if (q.ozi !== q.maqsad) { q.ozi = q.maqsad ? Math.min(1, q.ozi + dt / SOZ.uchish) : Math.max(0, q.ozi - dt * 1.6); davom = true; }
    if (sich && holat === 'kut') { shamol = Math.min(1, shamol + dt * 3); davom = true; } else if (shamol > 0) { shamol = Math.max(0, shamol - dt * 3); davom = true; }
    chiz(); if (davom) uygot();
  }
  const uygot = () => { if (!raf && korin && !document.hidden) { raf = requestAnimationFrame(kadr); if (performance.now() - oldin > 100) oldin = performance.now(); } };

  const sahnada = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - masht[2]) / masht[0], (e.clientY - r.top - masht[3]) / masht[1]]; };
  const topil = (p) => { for (let i = uyum.length - 1; i >= 0; i--) { const q = uyum[i]; if (bosqich(q) < 0.05 && p[0] > q.x && p[0] < q.x + q.w && p[1] > q.y && p[1] < q.y + q.h) return q; } return null; };
  new ResizeObserver(olcham).observe(cv);
  new IntersectionObserver((e) => { korin = e[0].isIntersecting; if (korin) uygot(); }).observe(cv);
  document.addEventListener('visibilitychange', uygot);
  cv.addEventListener('webglcontextlost', () => cv.dispatchEvent(new Event('sahna-yoq')));
  olcham();

  return {
    boshla(f) { tugadi = f; const yur = () => { holat = 'yur'; uygot(); }; if (vaqt > 0) { boshqa = yur; holat = 'orqaga'; uygot(); } else yur(); },
    yakun() { vaqt = tur === 'oxir' ? 2 : SOZ.tugash; holat = 'tugadi'; chiz(); },
    borish(t) { vaqt = t; holat = 'tugadi'; chiz(); }, // sinov uchun: istalgan lahzani ko‘rsatish
    sichqon(e) { sich = e ? sahnada(e) : null; if (holat === 'kut') { uygot(); return !!(sich && topil(sich)); } return false; },
    bos(e) { if (holat !== 'kut') return 0; const q = topil(sahnada(e)); if (!q) return 0; q.maqsad = 1; uygot(); return uyum.filter((u) => !u.maqsad).length + 1; },
    get holat() { return holat; },
  };
}
return { yarat };
})();
