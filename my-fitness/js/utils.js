/* MY FITNESS — utilitários: ícones, datas, UI (toast, modal), vídeos e gráficos. */
window.MF = window.MF || {};

(function () {
  /* ---------- Ícones (SVG em linha, traço 2px) ---------- */
  const P = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
    dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
    library: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="m10 8.5 5 2.5-5 2.5z"/><path d="M7 21h10"/>',
    chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-7"/>',
    apple: '<path d="M12 7c-1.5-1.3-4-1.6-5.6-.2C4.3 8.6 4.6 13 6.5 16.5 7.7 18.8 9.3 21 11 20.5c.6-.2.9-.4 1-.4s.4.2 1 .4c1.7.5 3.3-1.7 4.5-4 1.9-3.5 2.2-7.9.1-9.7C16 5.4 13.5 5.7 12 7Z"/><path d="M12 7c0-2 1-3.5 3-4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
    play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none"/>',
    pause: '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    flame: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.2 1-3.6 2-4.5.2 1.8 1 2.8 2 3.2C11 9 11 6 12 3Z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
    scale: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 9a5 5 0 0 1 8 0l-3 3"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    chevronR: '<path d="m9 6 6 6-6 6"/>',
    chevronL: '<path d="m15 6-6 6 6 6"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/>',
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M10 2h4"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    skip: '<path d="M5 5v14l9-7zM19 5v14"/>',
    muscle: '<path d="M7 14c-2-1-3-3-2-5s3-3 5-2l2-3 2 1-1 4c3 0 6 2 6 6a4 4 0 0 1-4 4H9c-2 0-3-1-3-3"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    upload: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
    drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z"/>',
    bolt: '<path d="M13 3 5 13h6l-1 8 8-10h-6z"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'
  };
  MF.icon = (name, size = 20, cls = '') =>
    `<svg class="ico ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`;

  /* ---------- Texto ---------- */
  MF.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  MF.num = (n, d = 1) => (n === null || n === undefined || isNaN(n)) ? '—' :
    Number(n).toLocaleString('pt-PT', { maximumFractionDigits: d, minimumFractionDigits: 0 });
  MF.cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  MF.parseNum =v => { if (v === '' || v === null || v === undefined) return null; const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? null : n; };

  /* ---------- Datas (sempre em hora local, formato AAAA-MM-DD) ---------- */
  const pad = n => String(n).padStart(2, '0');
  MF.dateKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  MF.fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  MF.addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  MF.weekStart = (d = new Date()) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); const wd = (x.getDay() + 6) % 7; return MF.addDays(x, -wd); };
  MF.fmtDate = (k, opts = { day: 'numeric', month: 'short' }) => MF.fromKey(k).toLocaleDateString('pt-PT', opts);
  MF.fmtLong = (d = new Date()) => d.toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  MF.fmtDuration = ms => {
    const s = Math.max(0, Math.round(ms / 1000));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    return h ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
  };
  MF.fmtMinutes = ms => { const m = Math.round(ms / 60000); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };
  MF.ageFrom = birth => { if (!birth) return null; const b = MF.fromKey(birth), n = new Date(); let a = n.getFullYear() - b.getFullYear(); if (n < new Date(n.getFullYear(), b.getMonth(), b.getDate())) a--; return a; };

  /* ---------- Toast ---------- */
  MF.toast = (msg, type = 'ok') => {
    const root = document.getElementById('toasts');
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');
    el.innerHTML = `${MF.icon(type === 'error' ? 'alert' : type === 'info' ? 'info' : 'check', 18)}<span>${MF.esc(msg)}</span>`;
    root.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, type === 'error' ? 5000 : 2600);
  };

  /* ---------- Modal ---------- */
  MF.modal = ({ title, body, actions = [], onMount, wide = false }) => new Promise(resolve => {
    const root = document.getElementById('modal-root');
    const wrap = document.createElement('div');
    wrap.className = 'modal-backdrop';
    wrap.innerHTML = `<div class="modal ${wide ? 'modal-wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-head"><h3 id="modal-title">${MF.esc(title)}</h3>
        <button class="icon-btn" data-close aria-label="Fechar">${MF.icon('x')}</button></div>
      <div class="modal-body">${body}</div>
      ${actions.length ? `<div class="modal-actions">${actions.map((a, i) => `<button class="btn ${a.cls || 'btn-ghost'}" data-act="${i}" ${a.type === 'submit' ? 'data-submit' : ''}>${a.label}</button>`).join('')}</div>` : ''}
    </div>`;
    const close = val => { wrap.classList.remove('show'); document.removeEventListener('keydown', onKey); setTimeout(() => wrap.remove(), 200); resolve(val); };
    const onKey = e => { if (e.key === 'Escape') close(null); };
    wrap.addEventListener('click', async e => {
      if (e.target === wrap || e.target.closest('[data-close]')) return close(null);
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const a = actions[+b.dataset.act];
      if (a.handler) {
        try {
          const r = await a.handler(wrap);
          if (r === false) return; // validação falhou: mantém aberto
          close(r === undefined ? a.value ?? true : r);
        } catch (err) { MF.toast(err.message || 'Ocorreu um erro.', 'error'); }
      } else close(a.value ?? true);
    });
    wrap.addEventListener('submit', e => { e.preventDefault(); const s = wrap.querySelector('[data-submit]'); if (s) s.click(); });
    document.addEventListener('keydown', onKey);
    root.appendChild(wrap);
    requestAnimationFrame(() => wrap.classList.add('show'));
    if (onMount) onMount(wrap);
    const first = wrap.querySelector('input,select,textarea');
    if (first) setTimeout(() => first.focus(), 50);
  });

  MF.confirm = (title, text, okLabel = 'Confirmar', danger = false) => MF.modal({
    title, body: `<p class="muted">${MF.esc(text)}</p>`,
    actions: [{ label: 'Cancelar', value: false }, { label: okLabel, cls: danger ? 'btn-danger' : 'btn-primary', value: true }]
  }).then(v => v === true);

  /* ---------- Vídeo (carregamento diferido: miniatura → iframe ao clicar) ---------- */
  MF.videoBlock = (exId, opts = {}) => {
    const ex = MF.EXERCISES[exId];
    if (!ex || !ex.video || !ex.video.id) {
      return `<div class="video video-missing">${MF.icon('alert', 28)}<p>Vídeo demonstrativo indisponível para este exercício.</p></div>`;
    }
    const v = ex.video;
    return `<div class="video" data-video="${v.id}" data-title="${MF.esc(ex.name)}">
      <button class="video-thumb" type="button" aria-label="Reproduzir vídeo: ${MF.esc(ex.name)}">
        <img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" loading="lazy" decoding="async"
             onerror="this.closest('.video-thumb').classList.add('thumb-error')">
        <span class="video-play">${MF.icon('play', 26)}</span>
        <span class="video-badge">${opts.compact ? '' : 'Ver demonstração'}</span>
      </button>
      <div class="video-meta">
        <span>${MF.esc(v.channel)} · YouTube${v.lang ? ' · ' + v.lang : ''}</span>
        <a href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">Abrir no YouTube ${MF.icon('external', 13)}</a>
      </div>
    </div>`;
  };

  // Delegação global: ao clicar na miniatura, substitui por iframe do YouTube (sem cookies).
  document.addEventListener('click', e => {
    const btn = e.target.closest('.video-thumb');
    if (!btn) return;
    const box = btn.closest('.video');
    const id = box.dataset.video;
    if (location.protocol === 'file:') {
      MF.toast('Para reproduzir aqui, abre a app através de um servidor (ver LEIA-ME). A abrir no YouTube…', 'info');
      window.open(`https://www.youtube.com/watch?v=${id}`, '_blank', 'noopener');
      return;
    }
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1&modestbranding=1`;
    iframe.title = 'Demonstração: ' + box.dataset.title;
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.allowFullscreen = true;
    iframe.className = 'video-frame';
    btn.replaceWith(iframe);
    if (!navigator.onLine) MF.toast('Sem ligação à internet: o vídeo pode não carregar.', 'error');
  });

  /* ---------- Gráficos SVG ---------- */
  // Linha: points = [{label, value}]
  MF.lineChart = (points, { unit = '', height = 180, color = 'var(--accent)', decimals = 1, width = 600 } = {}) => {
    if (!points.length) return '';
    const W = width, H = height, pl = 54, pr = 16, pt = 16, pb = 30;
    const vals = points.map(p => p.value);
    let min = Math.min(...vals), max = Math.max(...vals);
    if (min === max) { min -= 1; max += 1; }
    const pad = (max - min) * 0.15; min -= pad; max += pad;
    const x = i => points.length === 1 ? (pl + (W - pl - pr) / 2) : pl + i * (W - pl - pr) / (points.length - 1);
    const y = v => pt + (1 - (v - min) / (max - min)) * (H - pt - pb);
    const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');
    const area = `${path} L${x(points.length - 1).toFixed(1)},${H - pb} L${x(0).toFixed(1)},${H - pb} Z`;
    const ticks = [0, 0.5, 1].map(t => min + t * (max - min));
    const step = Math.ceil(points.length / 6);
    const gid = 'g' + Math.random().toString(36).slice(2, 8);
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de evolução">
      <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".28"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
      ${ticks.map(t => `<line x1="${pl}" x2="${W - pr}" y1="${y(t)}" y2="${y(t)}" class="grid"/><text x="${pl - 6}" y="${y(t) + 4}" text-anchor="end" class="axis">${MF.num(t, decimals)}</text>`).join('')}
      <path d="${area}" fill="url(#${gid})"/>
      <path d="${path}" fill="none" stroke="${color}" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>
      ${points.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.value)}" r="4" fill="var(--bg)" stroke="${color}" stroke-width="2" vector-effect="non-scaling-stroke"><title>${MF.esc(p.label)}: ${MF.num(p.value, decimals)} ${unit}</title></circle>`).join('')}
      ${points.map((p, i) => (i % step === 0 || i === points.length - 1) ? `<text x="${x(i)}" y="${H - 6}" text-anchor="middle" class="axis">${MF.esc(p.label)}</text>` : '').join('')}
    </svg>`;
  };

  // Barras: points = [{label, value, highlight}]
  MF.barChart = (points, { height = 160, unit = '', max: forcedMax, decimals = 0, width = 600 } = {}) => {
    if (!points.length) return '';
    const W = width, H = height, pl = 40, pr = 8, pt = 24, pb = 30;
    const max = Math.max(forcedMax || 0, ...points.map(p => p.value), 1);
    const bw = (W - pl - pr) / points.length;
    const y = v => pt + (1 - v / max) * (H - pt - pb);
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de barras">
      <line x1="${pl}" x2="${W - pr}" y1="${H - pb}" y2="${H - pb}" class="grid"/>
      <text x="${pl - 6}" y="${pt + 4}" text-anchor="end" class="axis">${MF.num(max, decimals)}</text>
      ${points.map((p, i) => {
        const h = Math.max(p.value ? 3 : 0, (H - pt - pb) * p.value / max);
        const bx = pl + i * bw + bw * 0.2, w = bw * 0.6;
        return `<rect x="${bx}" y="${H - pb - h}" width="${w}" height="${h}" rx="4" class="${p.highlight ? 'bar bar-hi' : 'bar'}"><title>${MF.esc(p.label)}: ${MF.num(p.value, decimals)} ${unit}</title></rect>
        ${p.value ? `<text x="${bx + w / 2}" y="${H - pb - h - 5}" text-anchor="middle" class="axis val">${MF.num(p.value, decimals)}</text>` : ''}
        ${bw >= 55 || (points.length - 1 - i) % 2 === 0 ? `<text x="${bx + w / 2}" y="${H - 6}" text-anchor="middle" class="axis">${MF.esc(p.label)}</text>` : ''}`;
      }).join('')}
    </svg>`;
  };

  // Anel de progresso
  MF.ring = (pct, { size = 64, stroke = 7, color = 'var(--accent)', label = '' } = {}) => {
    const r = (size - stroke) / 2, c = 2 * Math.PI * r, p = Math.max(0, Math.min(100, pct));
    return `<div class="ring" style="width:${size}px;height:${size}px">
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--surface-3)" stroke-width="${stroke}"/>
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round"
          stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p / 100)}" transform="rotate(-90 ${size / 2} ${size / 2})" class="ring-fg"/>
      </svg><span class="ring-label">${label || Math.round(p) + '%'}</span></div>`;
  };
})();
