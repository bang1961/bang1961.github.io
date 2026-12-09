/* Portfolio charts. Every number here comes from the experiment result files (2026-08 ~ 2026-12). */
{
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pct = v => v.toFixed(2);

const CH = {
  hero: {
    type: 'db', max: 25, unit: '%', ticks: [0, 5, 10, 15, 20, 25],
    legend: [['before', '학습 전'], ['after', '학습 후'], ['cmp', '비교 엔진']],
    rows: [
      {l: '물류사 A사 콜센터', d: 'Qwen3-ASR 1.7B 원본 → 도메인 LoRA', a: 16.63, b: 7.00, c: 22.65, cl: '기존 운영 엔진'},
      {l: '공공기관 B사 인증 단어', d: '0.6B 원본 → 재발화 추가 LoRA', a: 17.89, b: 2.36},
      {l: '3개 업종 180콜', d: '1.7B 원본 → 의사라벨 12k 학습', a: 16.91, b: 13.18, c: 18.69, cl: '통신사 상용 STT'},
      {l: '증권사 D사 녹취 BMT', d: 'Qwen3-ASR 원본 → 금융 LoRA', a: 5.86, b: 4.39, c: 4.45, cl: '기존 운영 엔진'}
    ]
  },
  load: {
    type: 'line', unit: '초', ymax: 12, ticks: [0, 3, 6, 9, 12], xtitle: '동시 통화 수',
    xs: ['63', '128', '192', '256', '320', '384', '448', '512'],
    band: {to: 3.5, label: 'SLA: 발화 종료 후 p95 3.5초 이내'},
    series: [
      {name: 'p95 최대', cls: 's1', ys: [1.967, 0.998, 1.019, 1.541, 3.019, 5.650, 7.891, 11.761], show: [4, 5]},
      {name: 'p95 중앙', cls: 's2', ys: [1.812, 0.963, 0.988, 1.264, 2.554, 4.650, 7.006, 11.035]}
    ]
  },
  curveA: {
    type: 'line', unit: '%', ymax: 25, ticks: [0, 5, 10, 15, 20, 25], xtitle: '학습 데이터 사용량 (100% = 53.4시간)',
    xs: ['원본', '25%', '50%', '100%'],
    ref: {y: 22.65, label: '기존 운영 엔진 22.65%'},
    series: [
      {name: '0.6B', cls: 's2', ys: [19.97, 10.03, 9.29, 8.55], show: [3]},
      {name: '1.7B', cls: 's1', ys: [16.63, 8.01, 7.41, 7.00], show: [0, 3]}
    ]
  },
  curveB: {
    type: 'line', unit: '%', ymax: 20, ticks: [0, 5, 10, 15, 20], xtitle: '학습 데이터 사용량 (100% = 8,157개)',
    xs: ['원본', '25%', '50%', '100%'],
    series: [
      {name: '실제 발화', cls: 's2', ys: [17.97, 10.07, 8.26, 6.56], show: [3]},
      {name: '전체', cls: 's1', ys: [11.43, 5.44, 4.40, 3.42], show: [0, 3]},
      {name: 'TTS 합성', cls: 's3', ys: [7.21, 2.46, 1.92, 1.40]}
    ]
  },
  bWord: {
    type: 'bars', max: 20, unit: '%', note: '고정 시험셋 787클립, CER',
    rows: [
      {l: 'Qwen3-ASR 0.6B 원본', v: 17.89},
      {l: '1차 LoRA (2,480클립)', v: 5.28},
      {l: '재발화 추가 LoRA (4,732클립)', v: 2.36, hi: 1}
    ]
  },
  bGen: {
    type: 'bars', max: 40, unit: '%', note: '학습에 쓰지 않은 타 업종 통화 15건, CER',
    rows: [
      {l: 'Qwen3-ASR 원본', v: 15.07},
      {l: '재발화 추가 LoRA', v: 33.97, warn: 1}
    ]
  },
  post: {
    type: 'bars', max: 20, unit: '%', note: '3개 업종 180통화 중 평가용 90통화(3,067구간) · beam 8 n-best · 기준은 학습 모델 1순위',
    rows: [
      {l: '학습 모델 1순위 (기준)', v: 15.43},
      {l: '단어장 퍼지 교정', v: 15.43},
      {l: '단일 모델 MBR 합의', v: 15.68},
      {l: '학습 재순위화 v1', v: 18.83, warn: 1},
      {l: '교차 모델 재순위화', v: 14.14, hi: 1},
      {l: '상한: 학습 모델 n-best', v: 12.65, ora: 1},
      {l: '상한: 두 모델 n-best 합집합', v: 10.95, ora: 1}
    ]
  },
  bench: {
    type: 'bars', max: 25, unit: '%', note: '3개 업종 180콜 · 동일 Silero 구간 5,796개 · micro CER',
    rows: [
      {l: 'Qwen3-ASR 1.7B 의사라벨 학습', v: 13.18, hi: 1},
      {l: 'Qwen3-ASR 1.7B 원본', v: 16.91},
      {l: '통신사 상용 STT', v: 18.69},
      {l: 'Qwen3-ASR 0.6B 원본', v: 19.75}
    ]
  }
};

function legendHTML(items) {
  return '<div class="lg">' + items.map(([k, t]) => `<span><i class="k-${k}"></i>${esc(t)}</span>`).join('') + '</div>';
}

function dumbbell(el, c) {
  const p = v => (v / c.max * 100).toFixed(2) + '%';
  const rows = c.rows.map(r => {
    const lo = Math.min(r.a, r.b), hi = Math.max(r.a, r.b);
    const cmp = r.c ? `<i class="dot cmp" style="left:${p(r.c)}" title="${esc(r.cl)} ${pct(r.c)}%"></i>` : '';
    return `<div class="dbr"><div class="dbl"><b>${esc(r.l)}</b><small>${esc(r.d)}</small></div>
      <div class="dbt"><span class="dbx" style="left:${p(lo)};width:${p(hi - lo)}"></span>${cmp}
      <i class="dot before" style="left:${p(r.a)}" title="학습 전 ${pct(r.a)}%"></i>
      <i class="dot after" style="left:${p(r.b)}" title="학습 후 ${pct(r.b)}%"></i></div>
      <div class="dbv"><s>${pct(r.a)}</s> → <b>${pct(r.b)}%</b>${r.c ? `<small>${esc(r.cl)} ${pct(r.c)}%</small>` : ''}</div></div>`;
  }).join('');
  const axis = `<div class="dbr dbaxis"><div></div><div class="dbt">${c.ticks.map(t => `<em style="left:${p(t)}">${t}${c.unit}</em>`).join('')}</div><div></div></div>`;
  el.innerHTML = legendHTML(c.legend) + rows + axis;
}

function bars(el, c) {
  el.innerHTML = (c.note ? `<p class="bn">${esc(c.note)}</p>` : '') + c.rows.map(r =>
    `<div class="br${r.hi ? ' hi' : ''}${r.warn ? ' warn' : ''}${r.ora ? ' ora' : ''}"><span class="bl">${esc(r.l)}</span>
     <span class="bt"><span style="width:${(r.v / c.max * 100).toFixed(2)}%"></span></span>
     <span class="bv">${pct(r.v)}${c.unit}</span></div>`).join('');
}

function line(el, c) {
  el.innerHTML = legendHTML(c.series.map(s => [s.cls, s.name]).concat(c.ref ? [['ref', c.ref.label]] : [])) +
    '<div class="fig"><svg role="img"></svg></div>';
  const s = el.querySelector('svg');
  const draw = () => {
    const W = s.clientWidth, H = s.clientHeight;
    if (!W || !H) return;
    const narrow = W < 520;
    const m = {l: 48, r: 24, t: 24, b: 52};
    const iw = W - m.l - m.r, ih = H - m.t - m.b, n = c.xs.length;
    const pad = n > 5 ? 0 : iw * 0.06;
    const x = i => m.l + pad + i * (iw - 2 * pad) / (n - 1);
    const y = v => m.t + ih - Math.min(v, c.ymax) / c.ymax * ih;
    let o = '';
    if (c.band) o += `<rect x="${m.l}" y="${y(c.band.to)}" width="${iw}" height="${y(0) - y(c.band.to)}" class="band"/>`;
    c.ticks.forEach(t => {
      o += `<line x1="${m.l}" x2="${m.l + iw}" y1="${y(t)}" y2="${y(t)}" class="${t ? 'grid' : 'base'}"/>`;
      o += `<text x="${m.l - 8}" y="${y(t) + 5}" class="tick" text-anchor="end">${t}${c.unit}</text>`;
    });
    if (c.band) o += `<text x="${m.l + iw - 8}" y="${y(c.band.to) + 18}" class="tick" text-anchor="end">${esc(narrow ? 'SLA 3.5초' : c.band.label)}</text>`;
    c.xs.forEach((l, i) => { if (!(narrow && n > 6 && i % 2)) o += `<text x="${x(i)}" y="${m.t + ih + 22}" class="tick" text-anchor="middle">${esc(l)}</text>`; });
    o += `<text x="${m.l + iw / 2}" y="${H - 6}" class="tick" text-anchor="middle">${esc(c.xtitle)}</text>`;
    if (c.ref) o += `<line x1="${m.l}" x2="${m.l + iw}" y1="${y(c.ref.y)}" y2="${y(c.ref.y)}" class="ref"/>`;
    c.series.forEach(se => {
      const pts = se.ys.map((v, i) => [x(i), y(v)]);
      o += `<polyline points="${pts.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ')}" class="ln ${se.cls}"/>`;
      pts.forEach((q, i) => { o += `<circle cx="${q[0]}" cy="${q[1]}" r="5.5" class="pt ${se.cls}"><title>${esc(se.name)} · ${esc(c.xs[i])}: ${se.ys[i]}${c.unit}</title></circle>`; });
      (se.show || []).forEach(i => {
        const above = !(se.cls === 's2' && c === CH.load);
        o += `<text x="${pts[i][0] + (i === n - 1 ? -10 : 0)}" y="${pts[i][1] + (above ? -14 : 24)}" class="val" text-anchor="${i === n - 1 ? 'end' : i === 0 ? 'start' : 'middle'}">${pct(se.ys[i])}${c.unit}</text>`;
      });
    });
    s.innerHTML = o;
  };
  const ro = new ResizeObserver(draw);
  ro.observe(s);
  draw();
}

function render(root) {
  (root || document).querySelectorAll('[data-chart]').forEach(el => {
    const c = CH[el.dataset.chart];
    if (!c) return;
    el.classList.add('chart', 'chart-' + c.type);
    ({db: dumbbell, bars: bars, line: line})[c.type](el, c);
  });
}
window.PortfolioCharts = {render, CH};
render();
}
