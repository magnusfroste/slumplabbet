'use strict';
// Slumplabbet: probability for åk 7–9. core.js (stations, stars, sound, result) stays as it is; this is the content.

// ---------- numbers ----------
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
class F {
  constructor(n, d = 1) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; this.n = n / g; this.d = d / g; }
  add(o) { return new F(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { return new F(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { return new F(this.n * o.n, this.d * o.d); }
  eq(o) { return this.n === o.n && this.d === o.d; }
  get v() { return this.n / this.d; }
  toString() { return this.d === 1 ? String(this.n) : `${this.n}/${this.d}`; }
}
const ONE = new F(1);
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
// a decimal the Swedish way: up to `max` decimals, no trailing zeros
const dec = (v, max = 3) => { const r = Math.round(v * 10 ** max) / 10 ** max; return r.toLocaleString('sv-SE', { maximumFractionDigits: max }); };
const exact = (v, max) => Math.abs(Math.round(v * 10 ** max) - v * 10 ** max) < 1e-9;
const pct = (v) => (exact(v * 100, 1) ? '' : '≈ ') + dec(v * 100, 1) + ' %';
const decTxt = (v) => (exact(v, 3) ? '' : '≈ ') + dec(v, 3);
// "6/36 = 1/6 ≈ 0,167 ≈ 16,7 %"
function forms(n, d) {
  const f = new F(n, d); const parts = [`${n}/${d}`];
  if (f.n !== n && f.d !== 1) parts.push(String(f));
  return `${parts.join(' = ')} ${decTxt(f.v).startsWith('≈') ? '' : '= '}${decTxt(f.v)} ${pct(f.v).startsWith('≈') ? '' : '= '}${pct(f.v)}`.replace(/\s+/g, ' ');
}
const big = (n) => n.toLocaleString('sv-SE');

// ---------- pictures (SVG) ----------
const COLORS = { R: ['#d1495b', 'röd', 'röda'], B: ['#2e6fb7', 'blå', 'blå'], G: ['#3a9a5b', 'grön', 'gröna'], S: ['#33363d', 'svart', 'svarta'] };
function bagSvg(counts) {
  const balls = []; for (const [c, k] of Object.entries(counts)) for (let i = 0; i < k; i++) balls.push(c);
  const per = Math.min(6, balls.length); const rows = Math.ceil(balls.length / per); const r = 22; const w = per * 52 + 20; const h = rows * 52 + 20;
  const dots = balls.map((c, i) => { const x = 36 + (i % per) * 52; const y = 36 + Math.floor(i / per) * 52;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${COLORS[c][0]}"/><text x="${x}" y="${y + 7}" text-anchor="middle" font-size="20" font-weight="700" fill="#fff">${c}</text>`; }).join('');
  return `<svg viewBox="0 0 ${w} ${h}" class="picsvg" role="img" aria-label="${Object.entries(counts).map(([c, k]) => `${k} ${k === 1 ? COLORS[c][1] : COLORS[c][2]}`).join(', ')} kulor"><rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="24" fill="#f3efe6" stroke="#c9bfa8" stroke-width="3"/>${dots}</svg>`;
}
function wheelSvg(fields) {
  const n = fields.length; const R = 90; const cx = 100; const cy = 100; let s = '';
  fields.forEach((c, i) => {
    const a0 = (i / n) * 2 * Math.PI - Math.PI / 2; const a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2; const am = (a0 + a1) / 2;
    s += `<path d="M${cx},${cy} L${cx + R * Math.cos(a0)},${cy + R * Math.sin(a0)} A${R},${R} 0 0 1 ${cx + R * Math.cos(a1)},${cy + R * Math.sin(a1)} Z" fill="${COLORS[c][0]}" stroke="#fff" stroke-width="3"/>`;
    s += `<text x="${cx + R * 0.66 * Math.cos(am)}" y="${cy + R * 0.66 * Math.sin(am) + 7}" text-anchor="middle" font-size="20" font-weight="700" fill="#fff">${c}</text>`;
  });
  return `<svg viewBox="0 0 200 215" class="picsvg wheel" role="img" aria-label="Lyckohjul med ${n} lika stora fält">${s}<polygon points="100,0 90,-1 100,22 110,-1" fill="#1b2440" transform="translate(0,2)"/><circle cx="100" cy="100" r="8" fill="#1b2440"/></svg>`;
}
const dieSvg = () => '<svg viewBox="0 0 100 100" class="picsvg die" role="img" aria-label="En vanlig sexsidig tärning"><rect x="6" y="6" width="88" height="88" rx="18" fill="#fff" stroke="#1b2440" stroke-width="5"/>' +
  [[30, 30], [70, 30], [30, 50], [70, 50], [30, 70], [70, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#1b2440"/>`).join('') + '</svg>';
const cardSvg = () => '<svg viewBox="0 0 150 100" class="picsvg die" role="img" aria-label="En kortlek med 52 kort"><rect x="10" y="10" width="60" height="84" rx="8" fill="#fff" stroke="#1b2440" stroke-width="3" transform="rotate(-8 40 52)"/><rect x="45" y="6" width="60" height="84" rx="8" fill="#fff" stroke="#1b2440" stroke-width="3"/><text x="75" y="60" text-anchor="middle" font-size="34" fill="#d1495b">♥</text><rect x="80" y="10" width="60" height="84" rx="8" fill="#fff" stroke="#1b2440" stroke-width="3" transform="rotate(8 110 52)"/><text x="112" y="62" text-anchor="middle" font-size="34" fill="#1b2440" transform="rotate(8 110 52)">♠</text></svg>';

// ---------- one-shot choices: a wrong answer shows the right one and an explanation ----------
// answers: list of HTML strings, the first is right. onPick(ok) once.
function pick(box, answers, onPick) {
  box.innerHTML = ''; let done = false; const btns = [];
  for (const a of shuffle(answers)) {
    const b = document.createElement('button'); b.type = 'button'; b.innerHTML = a; btns.push([b, a]);
    b.onclick = () => {
      if (done) return; done = true; const ok = a === answers[0];
      for (const [bb, aa] of btns) { bb.disabled = true; if (aa === answers[0]) { bb.classList.add('right'); bb.innerHTML = '✓ ' + aa; } }
      if (!ok) { b.classList.add('wrong'); b.innerHTML = '✗ ' + a; G.sk('hint'); }
      onPick(ok);
    };
    box.append(b);
  }
}
const uniq = (arr) => [...new Map(arr.map((x) => [String(x), x])).values()];

const G = game({ id: 'slumplabbet', stations: [
  { id: 'line', max: 6, start: startLine },
  { id: 'hidden', max: 4, start: startHidden },
  { id: 'dice', max: 6, start: startDice },
  { id: 'tree', max: 5, start: startTree },
  { id: 'fair', max: 5, start: startFair },
  { id: 'streak', max: 5, start: startStreak },
  { id: 'quiz', max: 8, start: startQuiz },
] });
const { feedback, finish } = G;
const verdict = (got, max) => (got === max ? 'Alla rätt – snyggt!' : got >= max * 0.7 ? 'Bra jobbat.' : 'Kör en gång till – uppgifterna blandas.');
function endRound(prefix, sid, got, max) {
  $(prefix + '-q').innerHTML = ''; $(prefix + '-count').textContent = '';
  $(sid).classList.add('ended'); window.scrollTo(0, 0);
  finish(sid, got, max, $(prefix + '-done'), `rätt. ${verdict(got, max)}`);
}
// a new round shows the whole station again
const fresh = (sid) => $(sid).classList.remove('ended');

// =====================================================================================
// Station 1: the probability line
// =====================================================================================
function lineTasks() {
  const bag = () => {
    const keys = shuffle(['R', 'B', 'G', 'S']).slice(0, rnd(2, 3)); const counts = {}; keys.forEach((k) => { counts[k] = rnd(1, 5); });
    const total = Object.values(counts).reduce((a, b) => a + b, 0); const c = pickOne(keys); const not = Math.random() < 0.35; const k = not ? total - counts[c] : counts[c];
    return { q: `Du drar en kula utan att titta. Hur stor är chansen att den ${not ? `<b>inte</b> är ${COLORS[c][1]}` : `är <b>${COLORS[c][1]}</b>`}?`, pic: bagSvg(counts), n: k, d: total,
      why: `${not ? `Kulor som inte är ${COLORS[c][2]}` : `${COLORS[c][2][0].toUpperCase() + COLORS[c][2].slice(1)} kulor`}: ${k} av ${total}. P = ${forms(k, total)}.` };
  };
  const die = () => {
    const [txt, k, list] = pickOne([['en sexa', 1, '6'], ['ett jämnt tal', 3, '2, 4, 6'], ['minst 5', 2, '5, 6'], ['mindre än 3', 2, '1, 2'], ['ett primtal', 3, '2, 3, 5'],
      ['en sjua', 0, 'inga – tärningen har bara 1–6'], ['ett tal från 1 till 6', 6, '1, 2, 3, 4, 5, 6'], ['något annat än en etta', 5, '2, 3, 4, 5, 6'], ['ett tal delbart med 3', 2, '3, 6']]);
    return { q: `Du kastar en vanlig tärning. Hur stor är chansen att du får <b>${txt}</b>?`, pic: dieSvg(), n: k, d: 6,
      why: `Gynnsamma utfall: ${list}. Det är ${k} av 6 möjliga. P = ${k === 0 ? '0 – omöjligt' : k === 6 ? '6/6 = 1 – säkert' : forms(k, 6)}.` };
  };
  const wheel = () => {
    const n = pickOne([4, 5, 8, 10]); const k = rnd(1, n - 1); const other = pickOne(['B', 'G', 'S']);
    const fields = shuffle([...Array(k).fill('R'), ...Array(n - k).fill(other)]);
    return { q: `Lyckohjulet har ${n} lika stora fält. Du vinner om det stannar på <b>röd (R)</b>. Hur stor är chansen?`, pic: wheelSvg(fields), n: k, d: n,
      why: `${k} av ${n} lika stora fält är röda. P = ${forms(k, n)}.` };
  };
  const cards = () => {
    const [txt, k, why] = pickOne([['ett hjärter', 13, 'En kortlek har fyra färger med 13 kort var.'], ['ett ess', 4, 'Det finns ett ess i varje färg: 4 ess.'],
      ['ett rött kort', 26, 'Hjärter och ruter är röda: 2 · 13 = 26 kort.'], ['en kung, dam eller knekt', 12, 'Tre klädda kort i varje färg: 3 · 4 = 12.'], ['spader ess', 1, 'Det finns bara ett spader ess.']]);
    return { q: `Du drar ett kort ur en vanlig kortlek med 52 kort. Hur stor är chansen att det är <b>${txt}</b>?`, pic: cardSvg(), n: k, d: 52, why: `${why} P = ${forms(k, 52)}.` };
  };
  const text = () => {
    const [q, n, d, why] = pickOne([
      ['Väderappen säger 30 % risk för regn i morgon. Hur stor är chansen att det <b>inte</b> regnar?', 7, 10, 'Regn och inte regn är komplement: 1 − 0,3 = 0,7 = 70 %.'],
      ['Bussen är sen 15 % av dagarna. Hur stor är chansen att den är i tid?', 85, 100, '1 − 0,15 = 0,85 = 85 %.'],
      ['Var fjärde lott vinner. Hur stor är chansen att din lott vinner?', 1, 4, '"Var fjärde" betyder 1 av 4: 1/4 = 0,25 = 25 %.'],
      ['I en klass på 25 elever har 10 en katt. Du väljer en elev på måfå. Hur stor är chansen att eleven har katt?', 10, 25, 'P = 10/25 = 2/5 = 0,4 = 40 %.'],
      ['En straffskytt sätter 4 av 5 straffar. Hur stor är chansen att nästa straff går in, om det fortsätter så?', 4, 5, 'P ≈ 4/5 = 0,8 = 80 %.'],
      ['Chansen för vinst i ett spel är 0,45. Hur stor är chansen att du inte vinner?', 55, 100, 'Komplementet: 1 − 0,45 = 0,55 = 55 %.'],
    ]);
    return { q, pic: '', n, d, why };
  };
  return shuffle([bag(), die(), wheel(), cards(), text(), pickOne([bag, die, wheel, text])()]);
}
function startLine() {
  fresh('line');
  const tasks = lineTasks(); let i = 0; let got = 0; let val = 0.5; let locked = false;
  const svg = $('line-svg'); const X0 = 30; const X1 = 370;
  const x = (v) => X0 + v * (X1 - X0);
  $('line-done').innerHTML = '';
  function draw(answer) {
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => `<line x1="${x(t)}" y1="46" x2="${x(t)}" y2="66" stroke="#1b2440" stroke-width="2"/><text x="${x(t)}" y="86" text-anchor="middle" font-size="15">${dec(t, 2)}</text>`).join('');
    const minor = Array.from({ length: 21 }, (_, k) => k / 20).map((t) => `<line x1="${x(t)}" y1="52" x2="${x(t)}" y2="60" stroke="#1b2440" stroke-width="1" opacity=".5"/>`).join('');
    const words = `<text x="${X0}" y="108" text-anchor="middle" font-size="13" fill="#555">omöjligt</text><text x="${x(0.5)}" y="108" text-anchor="middle" font-size="13" fill="#555">lika troligt</text><text x="${X1}" y="108" text-anchor="middle" font-size="13" fill="#555">säkert</text>`;
    const ans = answer == null ? '' : `<g><polygon points="${x(answer)},48 ${x(answer) - 10},32 ${x(answer) + 10},32" style="fill:var(--right)"/><text x="${Math.min(352, Math.max(48, x(answer)))}" y="24" text-anchor="middle" font-size="14" font-weight="700" style="fill:var(--right)">✓ ${dec(answer, 3)}</text></g>`;
    svg.innerHTML = `<rect x="0" y="0" width="400" height="120" fill="transparent"/><line x1="${X0}" y1="56" x2="${X1}" y2="56" stroke="#1b2440" stroke-width="4" stroke-linecap="round"/>${minor}${ticks}${words}${ans}
      <g class="marker"><circle cx="${x(val)}" cy="56" r="14" style="fill:var(--accent)" stroke="#fff" stroke-width="3"/></g>`;
    svg.setAttribute('aria-valuenow', String(val)); svg.setAttribute('aria-valuetext', `${dec(val, 2)}, ${dec(val * 100, 0)} procent`);
    $('line-val').innerHTML = `Ditt svar: <b>${dec(val, 2)}</b> = <b>${dec(val * 100, 0)} %</b>`;
  }
  const setFrom = (ev) => { const r = svg.getBoundingClientRect(); const v = ((ev.clientX - r.left) / r.width * 400 - X0) / (X1 - X0); val = Math.round(Math.min(1, Math.max(0, v)) * 100) / 100; draw(); };
  let dragging = false;
  svg.onpointerdown = (ev) => { if (locked) return; dragging = true; svg.setPointerCapture(ev.pointerId); setFrom(ev); };
  svg.onpointermove = (ev) => { if (dragging && !locked) setFrom(ev); };
  svg.onpointerup = svg.onpointercancel = () => { dragging = false; };
  const nudge = (d) => { if (locked) return; val = Math.round(Math.min(1, Math.max(0, val + d)) * 100) / 100; draw(); };
  svg.onkeydown = (ev) => { if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') { nudge(0.01); ev.preventDefault(); } if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') { nudge(-0.01); ev.preventDefault(); } };
  $('line-minus').onclick = () => nudge(-0.01); $('line-plus').onclick = () => nudge(0.01);
  function show() {
    const t = tasks[i]; locked = false; val = 0.5;
    $('line-count').textContent = `${i + 1}/${tasks.length}`; $('line-q').innerHTML = t.q; $('line-pic').innerHTML = t.pic; $('line-pic').hidden = !t.pic;
    $('line-fb').textContent = ''; $('line-fb').className = 'feedback'; $('line-ok').hidden = false; $('line-next').hidden = true;
    $('line-minus').disabled = $('line-plus').disabled = false; draw();
  }
  $('line-ok').onclick = () => {
    if (locked) return; locked = true; const t = tasks[i]; const p = t.n / t.d; const ok = Math.abs(val - p) <= 0.035;
    if (ok) got++; else G.sk('hint');
    draw(p); $('line-minus').disabled = $('line-plus').disabled = true;
    feedback($('line-fb'), ok, ok ? `✓ Rätt! ${t.why}` : `✗ Inte riktigt – du satte ${dec(val, 2)}. Så här blir det: ${t.why}`);
    $('line-ok').hidden = true; $('line-next').hidden = false; $('line-next').textContent = i < tasks.length - 1 ? 'Nästa' : 'Se resultatet';
  };
  $('line-next').onclick = () => {
    i++; if (i < tasks.length) { show(); return; }
    $('line-next').hidden = true; $('line-ok').hidden = true; $('line-pic').innerHTML = ''; $('line-fb').textContent = '';
    endRound('line', 'line', got, tasks.length);
  };
  show();
}

// =====================================================================================
// Station 2: the hidden bag – estimate a probability from a simulation
// =====================================================================================
function hiddenTasks() {
  const bag = () => { const k = rnd(1, 9); return { kind: 'bag', p: k / 10, yes: 'R', no: 'B', unit: 'röd',
    q: 'En påse har <b>10 kulor</b>, röda och blå. Du ser inte i den. Dra en kula, notera färgen och lägg tillbaka den.',
    ask: 'Hur många av de 10 kulorna är röda?', right: `${k} röda`, wrong: uniq([k - 2, k - 1, k + 1, k + 2, k + 3, k - 3].filter((x) => x >= 1 && x <= 9 && x !== k)).slice(0, 3).map((x) => `${x} röda`),
    why: (rf, n) => `Påsen hade ${k} röda av 10, så P(röd) = ${k}/10 = ${dec(k / 10)}. Efter ${big(n)} dragningar var den relativa frekvensen ${dec(rf, 3)}.` }; };
  const wheel = () => { const k = rnd(1, 7); return { kind: 'wheel', p: k / 8, yes: 'V', no: '–', unit: 'vinst',
    q: 'Ett lyckohjul har <b>8 lika stora fält</b>. Några är vinst, resten nitlotter. Du ser inte hjulet – bara vad det stannar på.',
    ask: 'Hur många av de 8 fälten är vinst?', right: `${k} fält`, wrong: uniq([k - 2, k - 1, k + 1, k + 2, k + 3, k - 3].filter((x) => x >= 1 && x <= 7 && x !== k)).slice(0, 3).map((x) => `${x} fält`),
    why: (rf, n) => `Hjulet hade ${k} vinstfält av 8, så P(vinst) = ${forms(k, 8)}. Efter ${big(n)} snurr var den relativa frekvensen ${dec(rf, 3)}.` }; };
  const die = () => { const opts = [[1, 6], [1, 4], [1, 3], [1, 2]]; const [a, b] = pickOne(opts); return { kind: 'die', p: a / b, yes: '6', no: '·', unit: 'sexa',
    q: 'En tärning kan vara <b>fusk</b> – kanske blir det sexa oftare än vanligt. Kasta den och räkna sexorna.',
    ask: 'Hur stor är chansen för en sexa med den här tärningen?', right: `${a}/${b}${b === 6 ? ' (en vanlig tärning)' : ''}`,
    wrong: opts.filter(([x, y]) => y !== b).map(([x, y]) => `${x}/${y}${y === 6 ? ' (en vanlig tärning)' : ''}`),
    why: (rf, n) => `Tärningen gav sexa med sannolikheten ${a}/${b} ${decTxt(a / b).startsWith('≈') ? '' : '= '}${decTxt(a / b)}. Efter ${big(n)} kast var den relativa frekvensen ${dec(rf, 3)}.` }; };
  const coin = () => { const opts = [50, 60, 70, 80]; const p = pickOne(opts); return { kind: 'coin', p: p / 100, yes: 'K', no: 'L', unit: 'krona',
    q: 'Ett mynt är lite böjt. Kanske landar det oftare på <b>krona</b>. Kasta det och se.',
    ask: 'Hur stor är chansen för krona med det här myntet?', right: `${p} %`, wrong: opts.filter((x) => x !== p).map((x) => `${x} %`),
    why: (rf, n) => `Myntet gav krona med sannolikheten ${p} % = ${dec(p / 100)}. Efter ${big(n)} kast var den relativa frekvensen ${dec(rf, 3)}.` }; };
  return shuffle([bag(), wheel(), die(), coin()]);
}
function startHidden() {
  fresh('hidden');
  const tasks = hiddenTasks(); let i = 0; let got = 0; let t; let hits = 0; let n = 0; let series = []; let last = []; let anim = 0; let revealed = false;
  const MAX = 5000; const NEED = 50;
  const cv = $('hid-chart');
  $('hid-done').innerHTML = '';
  G.cleanups.push(() => cancelAnimationFrame(anim));
  function chart() {
    const dpr = window.devicePixelRatio || 1; const W = cv.clientWidth || 300; const H = cv.clientHeight || 180;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const L = 40; const R = 10; const T = 10; const B = 26; const pw = W - L - R; const ph = H - T - B;
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.font = '12px system-ui, sans-serif'; g.fillStyle = '#444'; g.strokeStyle = '#d8dce6'; g.lineWidth = 1;
    for (const y of [0, 0.25, 0.5, 0.75, 1]) { const py = T + ph * (1 - y); g.beginPath(); g.moveTo(L, py); g.lineTo(L + pw, py); g.stroke(); g.textAlign = 'right'; g.fillText(dec(y, 2), L - 5, py + 4); }
    const xmax = Math.max(100, n); g.textAlign = 'center'; g.fillText('0', L, H - 8); g.fillText(big(xmax), L + pw - 14, H - 8); g.fillText('antal försök', L + pw / 2, H - 8);
    if (revealed) { const py = T + ph * (1 - t.p); g.setLineDash([6, 5]); g.strokeStyle = '#1f8a6f'; g.lineWidth = 2; g.beginPath(); g.moveTo(L, py); g.lineTo(L + pw, py); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#1f8a6f'; g.textAlign = 'right'; g.font = 'bold 13px system-ui, sans-serif'; g.fillText(`sannolikhet ${dec(t.p, 3)}`, L + pw - 4, t.p > 0.85 ? py + 16 : py - 7); }
    if (series.length) {
      g.strokeStyle = '#e0702a'; g.lineWidth = 2.5; g.beginPath(); const step = Math.max(1, Math.floor(series.length / (pw * 2)));
      for (let k = 0; k < series.length; k += step) { const px = L + pw * (k + 1) / xmax; const py = T + ph * (1 - series[k]); k ? g.lineTo(px, py) : g.moveTo(px, py); }
      const k = series.length - 1; g.lineTo(L + pw * (k + 1) / xmax, T + ph * (1 - series[k])); g.stroke();
    }
  }
  function read() {
    $('hid-read').innerHTML = n ? `${big(n)} försök · ${t.unit}: ${big(hits)} · relativ frekvens <b>${dec(hits / n, 3)}</b> (${dec(100 * hits / n, 1)} %)` : 'Inga försök än. Tryck på en knapp.';
    $('hid-strip').textContent = last.length ? 'Senaste: ' + last.join(' ') : '';
    const enough = n >= NEED;
    if (enough && !$('hid-choices').children.length && !revealed) {
      $('hid-ask').innerHTML = t.ask + ' <small>(Du kan fortsätta simulera innan du svarar.)</small>';
      pick($('hid-choices'), [t.right, ...t.wrong], (ok) => {
        revealed = true; if (ok) got++; chart(); setButtons(false);
        feedback($('hid-fb'), ok, (ok ? '✓ Rätt! ' : '✗ Inte riktigt. ') + t.why(hits / n, n) + (ok ? '' : ' Med fler försök hamnar den relativa frekvensen oftast närmare sannolikheten – stora talens lag.'));
        $('hid-next').hidden = false; $('hid-next').textContent = i < tasks.length - 1 ? 'Nästa' : 'Se resultatet';
      });
    } else if (!enough) { $('hid-ask').textContent = `Gör minst ${NEED} försök – sedan får du svara.`; }
  }
  function setButtons(on) { for (const k of [1, 10, 100, 1000]) $('hid-' + k).disabled = !on || n >= MAX; }
  function run(k) {
    k = Math.min(k, MAX - n); if (k <= 0) return; setButtons(false); let left = k; const per = Math.max(1, Math.ceil(k / 30));
    G.tone(520 + Math.random() * 200, 0.05, 0.06);
    const frame = () => {
      const m = Math.min(per, left);
      for (let j = 0; j < m; j++) { const yes = Math.random() < t.p; if (yes) hits++; n++; series.push(hits / n); last.push(yes ? t.yes : t.no); }
      if (last.length > 16) last = last.slice(-16);
      left -= m; chart(); read();
      if (left > 0) anim = requestAnimationFrame(frame); else setButtons(!revealed);
    };
    frame();
  }
  for (const k of [1, 10, 100, 1000]) $('hid-' + k).onclick = () => run(k);
  function show() {
    t = tasks[i]; hits = 0; n = 0; series = []; last = []; revealed = false;
    $('hid-count').textContent = `${i + 1}/${tasks.length}`; $('hid-q').innerHTML = t.q; $('hid-choices').innerHTML = ''; $('hid-fb').textContent = ''; $('hid-fb').className = 'feedback';
    $('hid-next').hidden = true; setButtons(true); chart(); read();
  }
  $('hid-next').onclick = () => {
    i++; if (i < tasks.length) { show(); return; }
    $('hid-next').hidden = true; $('hid-ask').textContent = ''; $('hid-choices').innerHTML = ''; $('hid-fb').textContent = ''; setButtons(false);
    endRound('hid', 'hidden', got, tasks.length);
  };
  const onResize = () => chart(); window.addEventListener('resize', onResize); G.cleanups.push(() => window.removeEventListener('resize', onResize));
  show();
}

// =====================================================================================
// Station 3: two dice – the 36 outcomes
// =====================================================================================
const DICE_EVENTS = [
  ['summan är 7', (a, b) => a + b === 7], ['summan är 8', (a, b) => a + b === 8], ['summan är 6', (a, b) => a + b === 6], ['summan är 5', (a, b) => a + b === 5],
  ['summan är 9', (a, b) => a + b === 9], ['summan är 4', (a, b) => a + b === 4], ['summan är 10', (a, b) => a + b === 10], ['summan är minst 10', (a, b) => a + b >= 10],
  ['summan är högst 4', (a, b) => a + b <= 4], ['båda visar samma (dubbel)', (a, b) => a === b], ['minst en tärning visar sexa', (a, b) => a === 6 || b === 6],
  ['skillnaden mellan tärningarna är 1', (a, b) => Math.abs(a - b) === 1], ['skillnaden är 3', (a, b) => Math.abs(a - b) === 3], ['produkten är 12', (a, b) => a * b === 12],
  ['produkten är 6', (a, b) => a * b === 6], ['båda visar udda tal', (a, b) => a % 2 === 1 && b % 2 === 1], ['summan är 11 eller 12', (a, b) => a + b >= 11],
  ['båda visar minst 5', (a, b) => a >= 5 && b >= 5], ['produkten är minst 20', (a, b) => a * b >= 20], ['den röda visar mer än den blå', (a, b) => a > b],
];
function startDice() {
  fresh('dice');
  const evs = shuffle(DICE_EVENTS).slice(0, 6).map(([txt, f]) => { const set = new Set(); for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (f(a, b)) set.add(`${a}${b}`); return { txt, set }; })
    .sort((x, y) => x.set.size - y.set.size);
  let i = 0; let got = 0; let missed = false; let marked = new Set(); let checked = false;
  const grid = $('dice-grid'); $('dice-done').innerHTML = '';
  function build() {
    grid.innerHTML = '<span class="corner" aria-hidden="true"><span class="rd">röd</span>\\<span class="bl">blå</span></span>';
    for (let b = 1; b <= 6; b++) grid.insertAdjacentHTML('beforeend', `<span class="hd bl" aria-hidden="true">${b}</span>`);
    for (let a = 1; a <= 6; a++) {
      grid.insertAdjacentHTML('beforeend', `<span class="hd rd" aria-hidden="true">${a}</span>`);
      for (let b = 1; b <= 6; b++) {
        const c = document.createElement('button'); c.type = 'button'; c.className = 'cell'; c.dataset.k = `${a}${b}`;
        c.innerHTML = `<span class="rd">${a}</span><span class="bl">${b}</span>`; c.setAttribute('aria-label', `Röd ${a}, blå ${b}`); c.setAttribute('aria-pressed', 'false');
        c.onclick = () => { if (checked) return; const k = c.dataset.k; marked.has(k) ? marked.delete(k) : marked.add(k); paint(); G.tone(marked.has(k) ? 700 : 500, 0.05, 0.05); };
        grid.append(c);
      }
    }
  }
  function paint(showTruth) {
    const ev = evs[i];
    for (const c of grid.querySelectorAll('.cell')) {
      const k = c.dataset.k; const on = marked.has(k); c.classList.toggle('on', on); c.setAttribute('aria-pressed', String(on));
      c.classList.remove('miss', 'extra', 'hit');
      if (showTruth) { if (on && !ev.set.has(k)) c.classList.add('extra'); else if (!on && ev.set.has(k)) c.classList.add('miss'); else if (on) c.classList.add('hit'); }
    }
    $('dice-sel').innerHTML = `Markerade: <b>${marked.size}</b> av 36 utfall`;
  }
  function show() {
    const ev = evs[i]; marked = new Set(); missed = false; checked = false;
    $('dice-count').textContent = `${i + 1}/${evs.length}`; $('dice-q').innerHTML = `Markera alla utfall där <b>${ev.txt}</b>.`;
    $('dice-fb').textContent = ''; $('dice-fb').className = 'feedback'; $('dice-ok').hidden = false; $('dice-clear').hidden = false; $('dice-next').hidden = true; paint();
  }
  $('dice-clear').onclick = () => { if (checked) return; marked.clear(); paint(); };
  $('dice-ok').onclick = () => {
    const ev = evs[i]; const extra = [...marked].filter((k) => !ev.set.has(k)).length; const miss = [...ev.set].filter((k) => !marked.has(k)).length;
    const n = ev.set.size;
    if (!extra && !miss) {
      checked = true; if (!missed) got++; paint(true);
      feedback($('dice-fb'), true, `✓ Rätt! ${n} gynnsamma av 36 möjliga. P(${ev.txt}) = ${forms(n, 36)}.`);
      $('dice-ok').hidden = true; $('dice-clear').hidden = true; $('dice-next').hidden = false; $('dice-next').textContent = i < evs.length - 1 ? 'Nästa' : 'Se resultatet';
      return;
    }
    if (!missed) { missed = true; G.sk('hint'); paint(true);
      feedback($('dice-fb'), false, `✗ Nästan. ${miss ? `${miss} utfall saknas (streckade ○).` : ''} ${extra ? `${extra} hör inte dit (✗).` : ''} Ändra och kontrollera igen.`);
      return; }
    // second miss: show the answer
    checked = true; marked = new Set(ev.set); paint(true); G.sk('hint');
    feedback($('dice-fb'), false, `✗ Här är alla ${n}: varje ruta är ett lika troligt utfall, och ${n} av de 36 uppfyller villkoret. P = ${forms(n, 36)}.`);
    $('dice-ok').hidden = true; $('dice-clear').hidden = true; $('dice-next').hidden = false; $('dice-next').textContent = i < evs.length - 1 ? 'Nästa' : 'Se resultatet';
  };
  $('dice-next').onclick = () => {
    i++; if (i < evs.length) { show(); return; }
    $('dice-next').hidden = true; $('dice-ok').hidden = true; $('dice-clear').hidden = true; $('dice-fb').textContent = ''; marked.clear(); paint();
    endRound('dice', 'dice', got, evs.length);
  };
  build(); show();
}

// =====================================================================================
// Station 4: tree diagrams
// =====================================================================================
function treeTasks() {
  const bag = (replace) => {
    const r = rnd(2, 5); const b = rnd(2, 5); const T = r + b;
    const p1 = new F(r, T); const q1 = new F(b, T);
    const p2r = replace ? p1 : new F(r - 1, T - 1); const p2b = replace ? q1 : new F(b, T - 1); const q2r = replace ? p1 : new F(r, T - 1); const q2b = replace ? q1 : new F(b - 1, T - 1);
    const raw = replace ? [[r, T], [b, T], [r, T], [b, T], [r, T], [b, T]] : [[r, T], [b, T], [r - 1, T - 1], [b, T - 1], [r, T - 1], [b - 1, T - 1]];
    return { q: `En påse har ${r} röda (R) och ${b} blå (B) kulor. Du drar två kulor ${replace ? '<b>och lägger tillbaka</b> den första' : '<b>utan att lägga tillbaka</b> den första'}.`,
      a: 'R', b: 'B', name: 'röd', probs: [p1, q1, p2r, p2b, q2r, q2b], labels: raw.map(([n, d]) => `${n}/${d}`), mode: 'frac',
      note: replace ? 'Kulan läggs tillbaka, så andra dragningen har samma chanser som den första.' : 'Utan återläggning blir det en kula färre, och chanserna i steg 2 ändras.' };
  };
  const shots = () => {
    const p = pickOne([6, 7, 8, 9]); const P = new F(p, 10); const Q = new F(10 - p, 10); const l = [dec(p / 10), dec(1 - p / 10)];
    return { q: `Elsa sätter en straff med sannolikheten ${dec(p / 10)}. Hon skjuter två straffar. M = mål, X = miss.`, a: 'M', b: 'X', name: 'mål',
      probs: [P, Q, P, Q, P, Q], labels: [l[0], l[1], l[0], l[1], l[0], l[1]], mode: 'dec', note: 'Skotten påverkar inte varandra, så chanserna är samma i båda stegen.' };
  };
  const bus = () => {
    const p = pickOne([1, 2, 3]); const P = new F(p, 10); const Q = new F(10 - p, 10); const l = [dec(p / 10), dec(1 - p / 10)];
    return { q: `Bussen till skolan är sen (S) med sannolikheten ${dec(p / 10)} varje dag, annars i tid (T). Titta på måndag och tisdag.`, a: 'S', b: 'T', name: 'sen',
      probs: [P, Q, P, Q, P, Q], labels: [l[0], l[1], l[0], l[1], l[0], l[1]], mode: 'dec', note: 'Dagarna antas inte påverka varandra.' };
  };
  const coin = () => { const h = new F(1, 2); return { q: 'Du kastar ett mynt två gånger. K = krona, L = klave.', a: 'K', b: 'L', name: 'krona',
    probs: [h, h, h, h, h, h], labels: ['1/2', '1/2', '1/2', '1/2', '1/2', '1/2'], mode: 'frac', note: 'Myntet har inget minne: 1/2 i varje kast.' }; };
  const events = (t) => [
    { txt: `båda blir ${t.a}`, leaves: [0] }, { txt: `minst en blir ${t.a}`, leaves: [0, 1, 2] }, { txt: `exakt en blir ${t.a}`, leaves: [1, 2] }, { txt: `ingen blir ${t.a}`, leaves: [3] }, { txt: 'båda blir likadana', leaves: [0, 3] },
  ];
  const makers = shuffle([() => bag(false), () => bag(false), () => bag(true), shots, bus, coin]).slice(0, 5);
  return makers.map((mk) => { const t = mk(); t.ev = pickOne(events(t)); return t; });
}
function startTree() {
  fresh('tree');
  const tasks = treeTasks(); let i = 0; let got = 0; let t; let marked = new Set(); let stage = 1; let missed = false;
  const svg = $('tree-svg'); $('tree-done').innerHTML = '';
  const fmtP = (f) => (t.mode === 'dec' ? dec(f.v, 4) : String(f));
  const leafP = (k) => { const [a, b] = [[0, 2], [0, 3], [1, 4], [1, 5]][k]; return t.probs[a].mul(t.probs[b]); };
  const leafName = (k) => [t.a + t.a, t.a + t.b, t.b + t.a, t.b + t.b][k];
  function draw(showP) {
    const root = [24, 150]; const mid = [[170, 80], [170, 220]]; const leaves = [[318, 36], [318, 108], [318, 192], [318, 264]];
    const line = (p, q, lab, up) => { const mx = (p[0] + q[0]) / 2; const my = (p[1] + q[1]) / 2;
      return `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="#1b2440" stroke-width="2.5"/><rect x="${mx - 26}" y="${my - (up ? 26 : -4)}" width="52" height="22" rx="6" fill="#fff"/><text x="${mx}" y="${my + (up ? -10 : 20)}" text-anchor="middle" font-size="16" font-weight="700" fill="#26408b">${lab}</text>`; };
    let s = line(root, mid[0], t.labels[0], true) + line(root, mid[1], t.labels[1], false);
    s += line(mid[0], [leaves[0][0] - 36, leaves[0][1]], t.labels[2], true) + line(mid[0], [leaves[1][0] - 36, leaves[1][1]], t.labels[3], false);
    s += line(mid[1], [leaves[2][0] - 36, leaves[2][1]], t.labels[4], true) + line(mid[1], [leaves[3][0] - 36, leaves[3][1]], t.labels[5], false);
    s += `<circle cx="${root[0]}" cy="${root[1]}" r="8" fill="#1b2440"/>`;
    s += mid.map((m, k) => `<circle cx="${m[0]}" cy="${m[1]}" r="17" fill="#fff" stroke="#1b2440" stroke-width="2.5"/><text x="${m[0]}" y="${m[1] + 6}" text-anchor="middle" font-size="17" font-weight="700">${k ? t.b : t.a}</text>`).join('');
    s += leaves.map((l, k) => { const on = marked.has(k);
      return `<g class="leaf${on ? ' on' : ''}" data-k="${k}" role="button" tabindex="0" aria-pressed="${on}" aria-label="Utfall ${leafName(k)}"><rect x="${l[0] - 36}" y="${l[1] - 30}" width="80" height="60" rx="12" fill="${on ? '#ffe2c4' : '#fff'}" stroke="${on ? '#e0702a' : '#1b2440'}" stroke-width="${on ? 4 : 2}"/>
        <text x="${l[0] + 4}" y="${l[1] + (showP ? -2 : 7)}" text-anchor="middle" font-size="19" font-weight="700">${on ? '✓ ' : ''}${leafName(k)}</text>${showP ? `<text x="${l[0] + 4}" y="${l[1] + 18}" text-anchor="middle" font-size="13">${fmtP(leafP(k))}</text>` : ''}</g>`; }).join('');
    svg.innerHTML = s;
    svg.querySelectorAll('.leaf').forEach((g) => { const act = () => { if (stage !== 1) return; const k = +g.dataset.k; marked.has(k) ? marked.delete(k) : marked.add(k); G.tone(650, 0.05, 0.05); draw(); };
      g.addEventListener('click', act); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } }); });
  }
  function show() {
    t = tasks[i]; marked = new Set(); stage = 1; missed = false;
    $('tree-count').textContent = `${i + 1}/${tasks.length}`; $('tree-q').innerHTML = t.q;
    $('tree-ask').innerHTML = `Steg 1: tryck på de utfall längst till höger där <b>${t.ev.txt}</b>.`;
    $('tree-row').hidden = false; $('tree-choices').innerHTML = ''; $('tree-fb').textContent = ''; $('tree-fb').className = 'feedback'; $('tree-next').hidden = true; draw();
  }
  const sum = (ks) => ks.reduce((acc, k) => acc.add(leafP(k)), new F(0));
  function step2() {
    stage = 2; $('tree-row').hidden = true; draw(true);
    const ks = t.ev.leaves; const right = sum(ks);
    $('tree-ask').innerHTML = `Steg 2: hur stor är sannolikheten att <b>${t.ev.txt}</b>? <small>Multiplicera längs grenen, addera grenarna.</small>`;
    const cands = [sum([ks[0]]), sum([0, 1, 2, 3].filter((k) => !ks.includes(k))), t.probs[0].mul(t.probs[0]), t.probs[0], sum([0, 3]), sum([1, 2]), sum([0]), new F(1, 2), new F(1, 4)];
    const wrong = uniq(cands.filter((f) => !f.eq(right) && f.n > 0).map(fmtP)).filter((s) => s !== fmtP(right)).slice(0, 3);
    const path = (k) => { const [a, b] = [[0, 2], [0, 3], [1, 4], [1, 5]][k]; return `${t.labels[a]} · ${t.labels[b]}`; };
    const how = ks.map((k) => `${leafName(k)}: ${path(k)} = ${fmtP(leafP(k))}`).join('; ');
    const total = ks.length > 1 ? ` Summa: ${ks.map((k) => fmtP(leafP(k))).join(' + ')} = ${fmtP(right)}` : '';
    pick($('tree-choices'), [fmtP(right), ...wrong], (ok) => {
      if (ok && !missed) got++;
      feedback($('tree-fb'), ok, `${ok ? '✓ Rätt!' : '✗ Inte riktigt.'} ${how}.${total} ${t.mode === 'frac' ? `(${pct(right.v)})` : `(${pct(right.v)})`}. ${t.note}`);
      $('tree-next').hidden = false; $('tree-next').textContent = i < tasks.length - 1 ? 'Nästa' : 'Se resultatet';
    });
  }
  $('tree-ok').onclick = () => {
    const want = new Set(t.ev.leaves); const same = want.size === marked.size && [...want].every((k) => marked.has(k));
    if (same) { feedback($('tree-fb'), true, `✓ Rätt grenar: ${t.ev.leaves.map(leafName).join(', ')}.`); step2(); return; }
    missed = true; G.sk('hint'); marked = new Set(want);
    feedback($('tree-fb'), false, `✗ Inte riktigt. "${t.ev.txt}" är utfallen ${t.ev.leaves.map(leafName).join(', ')} – de är markerade nu.`); step2();
  };
  $('tree-next').onclick = () => {
    i++; if (i < tasks.length) { show(); return; }
    $('tree-next').hidden = true; $('tree-ask').textContent = ''; $('tree-choices').innerHTML = ''; $('tree-fb').textContent = ''; svg.innerHTML = '';
    endRound('tree', 'tree', got, tasks.length);
  };
  show();
}

// =====================================================================================
// Station 5: is the game fair?
// =====================================================================================
const SPACES = {
  die: { all: [1, 2, 3, 4, 5, 6].map((a) => [a]), name: 'en tärning', show: (o) => String(o[0]) },
  dice2: { all: [1, 2, 3, 4, 5, 6].flatMap((a) => [1, 2, 3, 4, 5, 6].map((b) => [a, b])), name: 'två tärningar', show: (o) => `${o[0]}+${o[1]}` },
  coin2: { all: ['KK', 'KL', 'LK', 'LL'].map((s) => s.split('')), name: 'två mynt', show: (o) => o.join('') },
  coin3: { all: ['KKK', 'KKL', 'KLK', 'KLL', 'LKK', 'LKL', 'LLK', 'LLL'].map((s) => s.split('')), name: 'tre mynt', show: (o) => o.join('') },
};
const sumOf = (o) => o[0] + o[1]; const kr = (o) => o.filter((c) => c === 'K').length;
const GAMES = [
  ['dice2', 'Ni kastar två tärningar. Blir summan 2–6 får du 1 poäng. Blir den 7–12 får kompisen 1 poäng.', (o) => (sumOf(o) <= 6 ? 1 : 0), (o) => (sumOf(o) >= 7 ? 1 : 0)],
  ['dice2', 'Två tärningar. Jämn summa: du får 1 poäng. Udda summa: kompisen får 1 poäng.', (o) => (sumOf(o) % 2 === 0 ? 1 : 0), (o) => (sumOf(o) % 2 ? 1 : 0)],
  ['dice2', 'Två tärningar. Är produkten jämn får du 1 poäng, är den udda får kompisen 1 poäng.', (o) => ((o[0] * o[1]) % 2 === 0 ? 1 : 0), (o) => ((o[0] * o[1]) % 2 ? 1 : 0)],
  ['dice2', 'Två tärningar. Blir summan 7 får du 5 poäng. Annars får kompisen 1 poäng.', (o) => (sumOf(o) === 7 ? 5 : 0), (o) => (sumOf(o) !== 7 ? 1 : 0)],
  ['die', 'En tärning. Blir det 1 eller 2 får du 2 poäng. Blir det 3–6 får kompisen 1 poäng.', (o) => (o[0] <= 2 ? 2 : 0), (o) => (o[0] >= 3 ? 1 : 0)],
  ['coin2', 'Två mynt. Lika sidor (KK eller LL): du får 1 poäng. Olika sidor: kompisen får 1 poäng.', (o) => (o[0] === o[1] ? 1 : 0), (o) => (o[0] !== o[1] ? 1 : 0)],
  ['coin2', 'Två mynt. Två krona: du får 1 poäng. Allt annat: kompisen får 1 poäng.', (o) => (kr(o) === 2 ? 1 : 0), (o) => (kr(o) < 2 ? 1 : 0)],
  ['coin2', 'Två mynt. Två krona: du får 3 poäng. Allt annat: kompisen får 1 poäng.', (o) => (kr(o) === 2 ? 3 : 0), (o) => (kr(o) < 2 ? 1 : 0)],
  ['dice2', 'Två tärningar. Dubbel (lika tal): du får 5 poäng. Annars får kompisen 1 poäng.', (o) => (o[0] === o[1] ? 5 : 0), (o) => (o[0] !== o[1] ? 1 : 0)],
  ['dice2', 'Två tärningar. Visar båda 4 eller mer får du 3 poäng. Annars får kompisen 1 poäng.', (o) => (o[0] >= 4 && o[1] >= 4 ? 3 : 0), (o) => (o[0] < 4 || o[1] < 4 ? 1 : 0)],
  ['dice2', 'Två tärningar. Minst en sexa: du får 1 poäng. Ingen sexa: kompisen får 1 poäng.', (o) => (o.includes(6) ? 1 : 0), (o) => (o.includes(6) ? 0 : 1)],
  ['dice2', 'Två tärningar. Skiljer de sig med högst 1 (t.ex. 3 och 4, eller 5 och 5) får du 1 poäng. Annars kompisen.', (o) => (Math.abs(o[0] - o[1]) <= 1 ? 1 : 0), (o) => (Math.abs(o[0] - o[1]) > 1 ? 1 : 0)],
  ['die', 'En tärning. Primtal (2, 3 eller 5): du får 1 poäng. Annars (1, 4, 6): kompisen får 1 poäng.', (o) => ([2, 3, 5].includes(o[0]) ? 1 : 0), (o) => ([2, 3, 5].includes(o[0]) ? 0 : 1)],
  ['coin3', 'Tre mynt. Minst två krona: du får 1 poäng. Annars får kompisen 1 poäng.', (o) => (kr(o) >= 2 ? 1 : 0), (o) => (kr(o) < 2 ? 1 : 0)],
  ['coin3', 'Tre mynt. Alla lika (KKK eller LLL): du får 3 poäng. Annars får kompisen 1 poäng.', (o) => (kr(o) % 3 === 0 ? 3 : 0), (o) => (kr(o) % 3 ? 1 : 0)],
  ['dice2', 'Två tärningar. Visar den högsta tärningen 5 eller 6 får du 1 poäng. Annars kompisen.', (o) => (Math.max(...o) >= 5 ? 1 : 0), (o) => (Math.max(...o) < 5 ? 1 : 0)],
  ['die', 'En tärning. Sexa: du får 4 poäng. Annars får kompisen 1 poäng.', (o) => (o[0] === 6 ? 4 : 0), (o) => (o[0] !== 6 ? 1 : 0)],
  ['dice2', 'Två tärningar. Summa 8 eller mer: du får 1 poäng. Summa 6 eller mindre: kompisen får 1 poäng. Summa 7: ingen får något.', (o) => (sumOf(o) >= 8 ? 1 : 0), (o) => (sumOf(o) <= 6 ? 1 : 0)],
];
function startFair() {
  fresh('fair');
  const tasks = shuffle(GAMES).slice(0, 5); let i = 0; let got = 0; let you = 0; let fr = 0; let rounds = 0; let answered = false;
  $('fair-done').innerHTML = '';
  function bars() {
    const m = Math.max(1, you, fr);
    $('fair-bars').innerHTML = `<div class="bar-row"><span>Du</span><div class="meter"><i style="width:${100 * you / m}%;background:var(--accent)"></i></div><b>${big(you)}</b></div>
      <div class="bar-row"><span>Kompisen</span><div class="meter"><i style="width:${100 * fr / m}%;background:var(--brand)"></i></div><b>${big(fr)}</b></div>`;
    $('fair-read').textContent = rounds ? `${big(rounds)} omgångar spelade.` : 'Inga omgångar än – spela och se vad som händer.';
  }
  function play(k) {
    const [sp, , fy, ff] = tasks[i]; const all = SPACES[sp].all;
    for (let j = 0; j < k; j++) { const o = pickOne(all); you += fy(o); fr += ff(o); }
    rounds += k; bars(); G.tone(600, 0.05, 0.06);
  }
  $('fair-10').onclick = () => play(10); $('fair-100').onclick = () => play(100);
  function show() {
    const [sp, text, fy, ff] = tasks[i]; you = 0; fr = 0; rounds = 0; answered = false;
    $('fair-count').textContent = `${i + 1}/${tasks.length}`; $('fair-q').textContent = text; $('fair-fb').textContent = ''; $('fair-fb').className = 'feedback'; $('fair-next').hidden = true;
    $('fair-10').disabled = $('fair-100').disabled = false; bars();
    const all = SPACES[sp].all; const N = all.length;
    const yEv = all.reduce((a, o) => a + fy(o), 0); const fEv = all.reduce((a, o) => a + ff(o), 0);
    const yWin = all.filter((o) => fy(o) > 0); const fWin = all.filter((o) => ff(o) > 0);
    const right = yEv === fEv ? 'Rättvist' : yEv > fEv ? 'Fördel för dig' : 'Fördel för kompisen';
    const pts = (list, f) => { const p = f(list[0]); return p === 1 ? `${list.length} av ${N} utfall` : `${list.length} av ${N} utfall · ${p} poäng = ${list.length * p}`; };
    const why = `Alla ${N} lika troliga utfall med ${SPACES[sp].name}: du får poäng i ${pts(yWin, fy)}, kompisen i ${pts(fWin, ff)}. Per omgång väntas du få ${new F(yEv, N)} poäng och kompisen ${new F(fEv, N)}. ${yEv === fEv ? 'Lika – spelet är rättvist, även om simuleringen sällan blir exakt jämn.' : 'Olika – spelet är inte rättvist.'}`;
    pick($('fair-choices'), [right, ...['Rättvist', 'Fördel för dig', 'Fördel för kompisen'].filter((x) => x !== right)], (ok) => {
      answered = true; if (ok) got++;
      feedback($('fair-fb'), ok, `${ok ? '✓ Rätt!' : '✗ Inte riktigt.'} ${why}`);
      $('fair-next').hidden = false; $('fair-next').textContent = i < tasks.length - 1 ? 'Nästa' : 'Se resultatet';
    });
  }
  $('fair-next').onclick = () => {
    i++; if (i < tasks.length) { show(); return; }
    $('fair-next').hidden = true; $('fair-choices').innerHTML = ''; $('fair-fb').textContent = ''; $('fair-10').disabled = $('fair-100').disabled = true;
    endRound('fair', 'fair', got, tasks.length);
  };
  show();
}

// =====================================================================================
// Station 6: the gambler's fallacy
// =====================================================================================
function flips(n, p = 0.5) { const a = new Array(n); for (let k = 0; k < n; k++) a[k] = Math.random() < p; return a; }
function streakTasks() {
  const coinStreak = () => { const k = rnd(4, 7); return {
    q: `Ett vanligt mynt har landat på <b>krona ${k} gånger i rad</b>. Hur stor är chansen att nästa kast också blir krona?`,
    a: ['50 %, som vanligt', 'Mindre än 50 % – klave är "på väg"', 'Mer än 50 % – krona är "het"', '0 % – så många i rad händer inte'],
    why: 'Myntet minns inte vad det visat. Varje kast är oberoende, så chansen är 1/2 varje gång – också efter en lång rad.',
    lab: `Datorn kastar 200 000 mynt och letar upp alla ställen med ${k} krona i rad. Vad kom sedan?`,
    sim() { const a = flips(200000); let run = 0; let next = 0; let yes = 0; for (let j = 0; j < a.length - 1; j++) { run = a[j] ? run + 1 : 0; if (run >= k) { next++; if (a[j + 1]) yes++; } }
      return `Efter ${k} krona i rad (${big(next)} gånger): krona igen ${dec(100 * yes / next, 1)} %, klave ${dec(100 - 100 * yes / next, 1)} %.`; } }; };
  const dieDrought = () => { const m = rnd(12, 20); return {
    q: `En vanlig tärning har <b>inte gett en sexa på ${m} kast</b>. Hur stor är chansen för sexa i nästa kast?`,
    a: ['1/6, som i alla kast', 'Större än 1/6 – sexan är "på väg"', 'Mindre än 1/6 – tärningen "gillar inte" sexor', '1/2'],
    why: 'Tärningen har inget minne. Långa rader utan sexa händer ibland av ren slump, men chansen i nästa kast är fortfarande 1/6 ≈ 16,7 %.',
    lab: `Datorn kastar 300 000 gånger och tittar på varje kast som kommer efter minst 8 kast utan sexa.`,
    sim() { let drought = 0; let n = 0; let six = 0; for (let j = 0; j < 300000; j++) { const s = Math.random() < 1 / 6; if (drought >= 8) { n++; if (s) six++; } drought = s ? 0 : drought + 1; }
      return `Efter 8+ kast utan sexa (${big(n)} gånger): sexa i ${dec(100 * six / n, 1)} % av fallen. 1/6 ≈ 16,7 %.`; } }; };
  const seq = () => { const [s1, s2] = pickOne([['KKKKK', 'KLKKL'], ['LLLLL', 'LKKLK'], ['KLKLK', 'KKLLK']]); return {
    q: `Du kastar ett mynt fem gånger. Vilken följd är mest trolig: <b>${s1}</b> eller <b>${s2}</b>?`,
    a: ['Lika troliga', `${s2} – den ser mer slumpmässig ut`, `${s1}`, 'Det går inte att säga'],
    why: `Varje bestämd följd av fem kast har sannolikheten (1/2)⁵ = 1/32. ${s1} ser speciell ut, men den är precis lika trolig som ${s2}. Det som är vanligare är "någon blandad följd" – för det finns det många av.`,
    lab: 'Datorn kastar fem mynt 64 000 gånger och räknar båda följderna.',
    sim() { let c1 = 0; let c2 = 0; for (let j = 0; j < 64000; j++) { let s = ''; for (let k = 0; k < 5; k++) s += Math.random() < 0.5 ? 'K' : 'L'; if (s === s1) c1++; if (s === s2) c2++; }
      return `${s1}: ${big(c1)} gånger · ${s2}: ${big(c2)} gånger. Väntat för varje: 64 000/32 = 2 000.`; } }; };
  const wheelLoss = () => { const m = rnd(6, 10); return {
    q: `Hugo snurrar ett lyckohjul där vinstchansen är 1/4. Han har <b>förlorat ${m} gånger i rad</b> och säger: "Nu måste det bli vinst snart!" Hur stor är chansen att han vinner nästa snurr?`,
    a: ['1/4, som vanligt', 'Mer än 1/4 – vinsten är "skyldig" honom', 'Nära 1 – det har gått så många gånger', 'Mindre än 1/4'],
    why: 'Det här är spelarens misstag: att tro att slumpen jämnar ut sig genom att ändra chansen. Hjulet vet inte vad som hänt. Chansen är 1/4 varje snurr.',
    lab: `Datorn snurrar 200 000 gånger och tittar på varje snurr efter ${Math.min(m, 6)} förluster i rad.`,
    sim() { const L = Math.min(m, 6); let loss = 0; let n = 0; let w = 0; for (let j = 0; j < 200000; j++) { const win = Math.random() < 0.25; if (loss >= L) { n++; if (win) w++; } loss = win ? 0 : loss + 1; }
      return `Efter ${L}+ förluster i rad (${big(n)} gånger): vinst i ${dec(100 * w / n, 1)} %. 1/4 = 25 %.`; } }; };
  const afterTen = () => { const h = rnd(7, 9); return {
    q: `Du har kastat ett vanligt mynt 10 gånger och fått <b>${h} krona</b>. Du kastar 1 000 gånger till. Ungefär hur många av de nya kasten blir krona?`,
    a: ['Ungefär 500', `Färre än 500 – för att jämna ut de ${h} kronorna`, 'Fler än 500 – myntet är "inne på" krona', 'Exakt 500'],
    why: `Myntet "jämnar inte ut" något. De nya kasten blir ungefär hälften krona. Andelen krona totalt hamnar ändå nära 50 %: (${h} + ca 500)/1 010 ≈ ${dec(100 * (h + 500) / 1010, 1)} %. De ${h} första blir bara en liten del – det är stora talens lag.`,
    lab: 'Datorn kastar 1 000 nya mynt, fem gånger.',
    sim() { const r = Array.from({ length: 5 }, () => flips(1000).filter(Boolean).length); return `Krona i de nya kasten: ${r.map(big).join(', ')}. Andelen totalt: ${r.map((x) => dec(100 * (x + h) / 1010, 1) + ' %').join(', ')}.`; } }; };
  const lotto = () => ({
    q: 'Du ska välja en lottorad. Vilken rad har störst chans att vinna: 1-2-3-4-5-6-7 eller 4-11-17-23-28-30-35?',
    a: ['Lika stor chans', '4-11-17-23-28-30-35 – den ser mer slumpmässig ut', '1-2-3-4-5-6-7 – den är lättare att dra', 'Det beror på förra veckans dragning'],
    why: 'Varje bestämd rad är precis lika trolig. Kulorna vet inte om siffrorna bildar ett mönster eller vad som drogs förra veckan.', lab: '', sim: null });
  const hot = () => ({
    q: 'Rasmus har fått tre sexor i rad med en vanlig tärning och säger: "Jag har tur i dag, det blir sexa igen." Stämmer det?',
    a: ['Nej – chansen är 1/6 som vanligt', 'Ja – tur är som en svit', 'Nej – nu blir det säkert ingen sexa', 'Ja – chansen ökar med 1/6 för varje sexa'],
    why: 'Att tro på en "het hand" är samma misstag åt andra hållet. Tärningen har inget minne: 1/6 i varje kast.',
    lab: 'Datorn kastar 300 000 gånger och tittar på kasten direkt efter tre sexor i rad.',
    sim() { let run = 0; let n = 0; let six = 0; for (let j = 0; j < 300000; j++) { const s = Math.random() < 1 / 6; if (run >= 3) { n++; if (s) six++; } run = s ? run + 1 : 0; }
      return `Efter tre sexor i rad (${big(n)} gånger): sexa igen i ${dec(100 * six / n, 1)} %. 1/6 ≈ 16,7 %.`; } });
  return shuffle([coinStreak(), dieDrought(), seq(), wheelLoss(), afterTen(), lotto(), hot()]).slice(0, 5);
}
function startStreak() {
  fresh('streak');
  const tasks = streakTasks(); let i = 0; let got = 0;
  $('streak-done').innerHTML = '';
  function show() {
    const t = tasks[i];
    $('streak-count').textContent = `${i + 1}/${tasks.length}`; $('streak-q').innerHTML = t.q; $('streak-fb').textContent = ''; $('streak-fb').className = 'feedback';
    $('streak-next').hidden = true; $('streak-lab').hidden = !t.sim; $('streak-labtext').textContent = t.lab; $('streak-res').textContent = ''; $('streak-sim').disabled = false;
    $('streak-sim').onclick = () => { $('streak-res').textContent = 'Simulerar …'; G.tone(600, 0.05, 0.06); setTimeout(() => { $('streak-res').textContent = t.sim(); }, 30); };
    pick($('streak-choices'), t.a, (ok) => {
      if (ok) got++; feedback($('streak-fb'), ok, `${ok ? '✓ Rätt!' : '✗ Inte riktigt.'} ${t.why}`);
      $('streak-next').hidden = false; $('streak-next').textContent = i < tasks.length - 1 ? 'Nästa' : 'Se resultatet';
    });
  }
  $('streak-next').onclick = () => {
    i++; if (i < tasks.length) { show(); return; }
    $('streak-next').hidden = true; $('streak-choices').innerHTML = ''; $('streak-fb').textContent = ''; $('streak-lab').hidden = true;
    endRound('streak', 'streak', got, tasks.length);
  };
  show();
}

// =====================================================================================
// The final quiz: [question, right, wrong, wrong, wrong, explanation]
// =====================================================================================
const BANK = [
  ['Vilket tal är samma sannolikhet som 3/4?', '0,75 = 75 %', '0,34 = 34 %', '0,7 = 70 %', '0,43 = 43 %', '3/4 = 3 ÷ 4 = 0,75, och 0,75 = 75 hundradelar = 75 %.'],
  ['Vilken sannolikhet är störst?', '2/5', '0,35', '30 %', '1/4', '2/5 = 0,4. De andra: 0,35, 0,30 och 0,25.'],
  ['Skriv 0,05 i procent.', '5 %', '0,05 %', '50 %', '0,5 %', '0,05 = 5 hundradelar = 5 %.'],
  ['En händelse har sannolikheten 0. Vad betyder det?', 'Den är omöjlig', 'Den är säker', 'Den händer varannan gång', 'Den har inte hänt än', 'P = 0 är omöjligt, P = 1 är säkert. Allt annat ligger mellan.'],
  ['Chansen att vinna är 0,2. Hur stor är chansen att inte vinna?', '0,8', '0,2', '0,02', '1,2', 'Komplementhändelse: 1 − 0,2 = 0,8.'],
  ['Du kastar en tärning 600 gånger. Ungefär hur många sexor väntar du dig?', 'Ungefär 100', 'Exakt 100', 'Ungefär 60', 'Ungefär 300', '600 · 1/6 = 100. Ungefär – inte exakt, slumpen varierar.'],
  ['Hur många utfall finns när man kastar två tärningar?', '36', '12', '11', '6', 'Varje av 6 utfall på den första kan kombineras med 6 på den andra: 6 · 6 = 36.'],
  ['Vilken summa är vanligast med två tärningar?', '7', '12', '6 och 8 lika vanliga, mer än 7', 'Alla summor är lika vanliga', '7 kan bildas på 6 sätt (1+6, 2+5, 3+4, 4+3, 5+2, 6+1) – fler än någon annan summa.'],
  ['Hur stor är chansen för summan 2 med två tärningar?', '1/36', '1/12', '2/36', '1/11', 'Bara 1+1 ger summan 2: 1 av 36 utfall.'],
  ['Du kastar ett mynt två gånger. Hur stor är chansen för två krona?', '1/4', '1/2', '2/4', '1/3', 'Utfall: KK, KL, LK, LL. Ett av fyra. Eller: 1/2 · 1/2 = 1/4.'],
  ['Du kastar ett mynt tre gånger. Hur stor är chansen att alla blir krona?', '1/8', '1/6', '1/3', '3/8', '1/2 · 1/2 · 1/2 = 1/8.'],
  ['I ett träddiagram: vad gör du längs en gren?', 'Multiplicerar sannolikheterna', 'Adderar sannolikheterna', 'Tar den största', 'Subtraherar dem', 'Längs en gren multiplicerar man. Mellan olika grenar som alla uppfyller händelsen adderar man.'],
  ['En påse har 2 röda och 3 blå kulor. Du drar två utan återläggning. P(båda röda)?', '1/10', '4/25', '2/5', '1/5', '2/5 · 1/4 = 2/20 = 1/10. Efter första röda finns 1 röd kvar av 4.'],
  ['Samma påse (2 röda, 3 blå), men du lägger tillbaka den första. P(båda röda)?', '4/25', '1/10', '2/5', '4/10', 'Med återläggning: 2/5 · 2/5 = 4/25.'],
  ['P(mål) = 0,7 per straff. Hur stor är chansen för två mål på två straffar?', '0,49', '1,4', '0,7', '0,21', '0,7 · 0,7 = 0,49.'],
  ['P(mål) = 0,7. Hur stor är chansen för minst ett mål på två straffar?', '0,91', '0,49', '1,4', '0,7', 'Komplementet till två missar: 1 − 0,3 · 0,3 = 1 − 0,09 = 0,91.'],
  ['Vad betyder att ett spel är rättvist?', 'Spelarna väntas få lika många poäng per omgång', 'Båda vinner lika ofta i varje omgång på 10', 'Den som börjar vinner', 'Spelet har lika många regler för alla', 'Rättvist = samma väntade poäng per omgång. Ett utfall som är ovanligt kan vara rättvist om det ger fler poäng.'],
  ['Ett mynt har visat klave 5 gånger i rad. Chansen för klave nästa gång?', '1/2', 'Mindre än 1/2', 'Mer än 1/2', '1/32', 'Kasten är oberoende. 1/32 är chansen för fem klave i rad innan man kastat – inte för nästa kast.'],
  ['Vad säger stora talens lag?', 'Med många försök hamnar relativa frekvensen nära sannolikheten', 'Efter många försök blir utfallen exakt jämna', 'Ju fler försök, desto större chans för ovanliga utfall i nästa kast', 'Stora tal är mer sannolika än små', 'Den relativa frekvensen närmar sig sannolikheten – men antalet kan fortfarande skilja en del från det väntade.'],
  ['Du drar 1 000 gånger ur en hemlig påse (med återläggning) och får röd 412 gånger. Bästa uppskattningen av P(röd)?', 'Ungefär 0,41', 'Exakt 0,412', 'Ungefär 0,5', 'Det går inte att säga', 'Relativ frekvens 412/1 000 ≈ 0,41 är en bra uppskattning – men inte exakt sannolikheten.'],
  ['Relativ frekvens är …', 'antal gånger händelsen inträffade delat med antal försök', 'sannolikheten räknad med formel', 'antal försök delat med antal gånger', 'samma sak som frekvens', 'Relativ frekvens = frekvens / antal försök, t.ex. 31/100 = 0,31.'],
  ['En kortlek har 52 kort. Hur stor är chansen att dra ett ess?', '1/13', '1/52', '4/13', '1/4', '4 ess av 52 kort: 4/52 = 1/13.'],
  ['Ett lyckohjul har 8 lika stora fält, 3 är vinst. Chansen att inte vinna?', '5/8', '3/8', '3/5', '5/3', '8 − 3 = 5 fält är inte vinst: 5/8.'],
  ['Vad är sannolikheten för "summan är minst 2" med två tärningar?', '1', '35/36', '0', '1/36', 'Minsta möjliga summa är 1 + 1 = 2. Händelsen är säker: P = 1.'],
  ['Två tärningar: hur stor är chansen för en dubbel?', '1/6', '1/36', '1/12', '2/6', 'Dubblar: 11, 22, 33, 44, 55, 66 – 6 av 36 = 1/6.'],
  ['Vilket är troligast med tre mynt?', 'Exakt två krona', 'Tre krona', 'Noll krona', 'Alla lika troliga', 'Exakt två krona: KKL, KLK, LKK = 3/8. Tre krona eller noll krona: 1/8 vardera.'],
];
function startQuiz() {
  fresh('quiz');
  const qs = shuffle(BANK).slice(0, 8); let i = 0; let got = 0;
  $('q-done').innerHTML = '';
  const show = () => {
    const [q, right, w1, w2, w3, why] = qs[i];
    $('q-count').textContent = `${i + 1}/${qs.length}`; $('q-text').innerHTML = q; $('q-fb').textContent = ''; $('q-fb').className = 'feedback'; $('q-next').hidden = true;
    pick($('q-choices'), [right, w1, w2, w3], (ok) => {
      if (ok) got++; feedback($('q-fb'), ok, `${ok ? '✓ Rätt!' : `✗ Rätt svar: ${right}.`} ${why}`);
      $('q-next').hidden = false; $('q-next').textContent = i < qs.length - 1 ? 'Nästa fråga' : 'Se resultatet';
    });
  };
  $('q-next').onclick = () => {
    i++; if (i < qs.length) { show(); return; }
    $('q-next').hidden = true; $('q-choices').innerHTML = ''; $('q-fb').textContent = ''; $('q-text').textContent = ''; $('q-count').textContent = '';
    $('quiz').classList.add('ended'); window.scrollTo(0, 0);
    finish('quiz', got, qs.length, $('q-done'), `rätt. ${verdict(got, qs.length)}`);
  };
  show();
}
