/* MY FITNESS — Acompanhamento do progresso */
window.MF = window.MF || {}; MF.views = MF.views || {};

(function () {
  const weightForm = (w = {}) => `<form class="form" novalidate>
    <div class="form-row">
      <div class="field"><label for="w-date">Data</label><input class="input" type="date" id="w-date" value="${w.date || MF.dateKey()}" max="${MF.dateKey()}" required></div>
      <div class="field"><label for="w-kg">Peso (kg)</label><input class="input" type="number" id="w-kg" inputmode="decimal" step="0.1" min="30" max="300" value="${w.kg ?? ''}" placeholder="kg" required></div>
    </div></form>`;

  const readWeight = m => {
    const date = m.querySelector('#w-date').value, kg = MF.parseNum(m.querySelector('#w-kg').value);
    if (!date || date > MF.dateKey()) { MF.toast('Indica uma data válida (não futura).', 'error'); return null; }
    if (kg === null || kg < 30 || kg > 300) { m.querySelector('#w-kg').classList.add('invalid'); MF.toast('Indica um peso entre 30 e 300 kg.', 'error'); return null; }
    return { date, kg: Math.round(kg * 10) / 10 };
  };

  MF.views.progress = async (el) => {
    const p = MF.store.profile;
    const [weights, sessions, trained] = await Promise.all([MF.store.weights(), MF.store.sessions(), MF.store.trainedExercises()]);
    const w = weights.length ? weights[weights.length - 1].kg : p.weight;
    const bmi = w && p.height ? w / Math.pow(p.height / 100, 2) : null;

    // Frequência semanal (últimas 8 semanas)
    const freq = [];
    for (let k = -7; k <= 0; k++) {
      const r = MF.store.weekRange(k);
      freq.push({ label: MF.fmtDate(r.start), value: sessions.filter(s => s.date >= r.start && s.date <= r.end).length, highlight: k === 0 });
    }
    const weeksWithData = freq.filter(f => f.value).length;
    const avgFreq = weeksWithData ? freq.reduce((t, f) => t + f.value, 0) / freq.length : 0;

    // Comparação de semanas
    const sumWeek = list => list.reduce((t, s) => { const st = MF.store.sessionStats(s); return { n: t.n + 1, sets: t.sets + st.sets, vol: t.vol + st.volume, time: t.time + (s.durationMs || 0) }; }, { n: 0, sets: 0, vol: 0, time: 0 });
    const [thisW, lastW] = await Promise.all([MF.store.sessionsInWeek(0), MF.store.sessionsInWeek(-1)]);
    const a = sumWeek(thisW), b = sumWeek(lastW);
    const delta = (x, y, fmt) => { const d = x - y; if (!d) return '<span class="faint">=</span>'; return `<span class="${d > 0 ? 'delta-up' : 'delta-down'}">${d > 0 ? '▲' : '▼'} ${fmt(Math.abs(d))}</span>`; };
    const monthKey = MF.dateKey().slice(0, 7);

    el.innerHTML = `
      <div class="page-head"><div><span class="eyebrow">Evolução</span><h1>Progresso</h1><p>Acompanha o teu corpo, a frequência e a evolução das cargas.</p></div>
        <button class="btn btn-primary" id="add-weight">${MF.icon('plus', 18)} Registar peso</button></div>

      <div class="grid grid-2 grid-4">
        <div class="card stat"><span class="stat-label">${MF.icon('scale', 14)} Peso</span><span class="stat-value">${w ? MF.num(w) : '—'}<small>kg</small></span>
          <span class="stat-sub">${weights.length ? 'Registado a ' + MF.fmtDate(weights[weights.length - 1].date) : 'Sem registos'}</span></div>
        <div class="card stat"><span class="stat-label">${MF.icon('user', 14)} Altura</span><span class="stat-value">${p.height ? MF.num(p.height) : '—'}<small>cm</small></span>
          <button class="link-btn" style="padding:0;justify-content:flex-start" data-edit-body>Atualizar</button></div>
        <div class="card stat"><span class="stat-label">${MF.icon('calendar', 14)} Idade</span><span class="stat-value">${p.age ?? '—'}<small>anos</small></span>
          <button class="link-btn" style="padding:0;justify-content:flex-start" data-edit-body>Atualizar</button></div>
        <div class="card stat"><span class="stat-label">${MF.icon('target', 14)} IMC</span><span class="stat-value">${bmi ? MF.num(bmi) : '—'}</span>
          <span class="stat-sub">${bmi ? (bmi < 18.5 ? 'Abaixo do peso' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Excesso de peso' : 'Obesidade') : 'Precisa de peso e altura'}</span></div>
      </div>

      <div class="two-col" style="margin-top:12px">
        <div class="card">
          <div class="section-title" style="margin-top:0"><h2>Histórico de peso</h2>
            ${weights.length >= 2 ? `<span class="${weights[weights.length - 1].kg - weights[0].kg >= 0 ? 'delta-up' : 'delta-down'}" style="font-weight:700;font-size:14px">${weights[weights.length - 1].kg - weights[0].kg >= 0 ? '+' : ''}${MF.num(weights[weights.length - 1].kg - weights[0].kg)} kg</span>` : ''}</div>
          ${weights.length >= 2 ? MF.lineChart(weights.slice(-20).map(x => ({ label: MF.fmtDate(x.date), value: x.kg })), { unit: 'kg', width: 400, height: 200 }) : ''}
          ${weights.length ? `<div class="list" style="margin-top:8px;max-height:300px;overflow:auto">${weights.slice().reverse().map((x, i, arr) => {
            const prev = arr[i + 1];
            return `<div class="list-item">
              <div class="grow"><div class="title">${MF.num(x.kg)} kg</div><div class="sub">${MF.fmtDate(x.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</div></div>
              ${prev ? `<span style="font-size:13px" class="${x.kg - prev.kg >= 0 ? 'delta-up' : 'delta-down'}">${x.kg - prev.kg >= 0 ? '+' : ''}${MF.num(x.kg - prev.kg)}</span>` : ''}
              <div class="row-actions"><button class="icon-btn" data-wedit="${x.id}" aria-label="Editar registo">${MF.icon('edit', 16)}</button>
                <button class="icon-btn danger" data-wdel="${x.id}" aria-label="Eliminar registo">${MF.icon('trash', 16)}</button></div>
            </div>`; }).join('')}</div>`
            : `<div class="empty">${MF.icon('scale', 30)}<p>Ainda não registaste o teu peso.</p></div>`}
        </div>

        <div>
          <div class="card">
            <div class="section-title" style="margin-top:0"><h2>Frequência semanal</h2><span class="muted" style="font-size:13px">média ${MF.num(avgFreq)}/semana</span></div>
            ${MF.barChart(freq, { unit: 'treinos', max: 4, width: 420, height: 190 })}
            <div class="grid grid-2" style="margin-top:14px">
              <div class="stat"><span class="stat-label">Treinos realizados</span><span class="stat-value">${sessions.length}</span></div>
              <div class="stat"><span class="stat-label">Este mês</span><span class="stat-value">${sessions.filter(s => s.date.startsWith(monthKey)).length}</span></div>
            </div>
          </div>
          <div class="card">
            <h2 style="font-size:17px;margin-bottom:14px">Comparação entre semanas</h2>
            <div class="compare">
              <span class="h">Indicador</span><span class="h" style="text-align:right">Esta</span><span class="h" style="text-align:right">Anterior</span>
              <span>Treinos</span><span class="v">${a.n} ${delta(a.n, b.n, v => v)}</span><span class="v muted">${b.n}</span>
              <span>Séries</span><span class="v">${a.sets} ${delta(a.sets, b.sets, v => v)}</span><span class="v muted">${b.sets}</span>
              <span>Volume (kg)</span><span class="v">${MF.num(a.vol, 0)} ${delta(a.vol, b.vol, v => MF.num(v, 0))}</span><span class="v muted">${MF.num(b.vol, 0)}</span>
              <span>Tempo</span><span class="v">${MF.fmtMinutes(a.time)}</span><span class="v muted">${MF.fmtMinutes(b.time)}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="section-title"><h2>Evolução das cargas</h2></div>
      <div class="card">
        ${trained.length ? `<div class="field" style="max-width:360px"><label for="load-ex">Exercício</label>
          <select class="input" id="load-ex">${trained.map(id => `<option value="${id}">${MF.esc(MF.EXERCISES[id].name)}</option>`).join('')}</select></div>
          <div id="load-chart" style="margin-top:12px"></div>`
          : `<div class="empty">${MF.icon('dumbbell', 30)}<p>Regista o peso utilizado nas séries durante os treinos para veres aqui a evolução das cargas.</p></div>`}
      </div>`;

    async function renderLoad() {
      const sel = el.querySelector('#load-ex'); if (!sel) return;
      const hist = await MF.store.loadHistory(sel.value);
      const box = el.querySelector('#load-chart');
      if (!hist.length) { box.innerHTML = '<p class="muted">Sem dados.</p>'; return; }
      const first = hist[0].value, last = hist[hist.length - 1].value, best = Math.max(...hist.map(h => h.value));
      box.innerHTML = `<div class="grid grid-3" style="grid-template-columns:repeat(3,1fr);margin-bottom:8px">
          <div class="stat"><span class="stat-label">Inicial</span><b style="font-size:18px">${MF.num(first)} kg</b></div>
          <div class="stat"><span class="stat-label">Atual</span><b style="font-size:18px">${MF.num(last)} kg</b></div>
          <div class="stat"><span class="stat-label">Recorde</span><b style="font-size:18px" class="accent">${MF.num(best)} kg</b></div></div>
        ${MF.lineChart(hist.slice(-20).map(h => ({ label: MF.fmtDate(h.date), value: h.value })), { unit: 'kg', color: 'var(--orange)' })}
        <p class="hint">Carga máxima utilizada em cada treino.</p>`;
    }
    renderLoad();
    el.querySelector('#load-ex')?.addEventListener('change', renderLoad);

    const editWeight = async (entry) => {
      const r = await MF.modal({
        title: entry ? 'Editar registo de peso' : 'Registar peso', body: weightForm(entry || { kg: w }),
        actions: [{ label: 'Cancelar', value: null }, { label: 'Guardar', cls: 'btn-primary', type: 'submit', handler: async m => {
          const v = readWeight(m); if (!v) return false;
          const all = await MF.store.weights();
          const clash = all.find(x => x.date === v.date && (!entry || x.id !== entry.id));
          if (clash) { await MF.store.deleteWeight(clash.id); } // um registo por dia
          await MF.store.saveWeight(entry ? { ...entry, ...v } : v);
          return true;
        } }]
      });
      if (r) { MF.toast('Peso guardado.'); MF.refresh(); }
    };

    el.addEventListener('click', async e => {
      if (e.target.closest('#add-weight')) return editWeight(null);
      const ed = e.target.closest('[data-wedit]');
      if (ed) return editWeight(weights.find(x => x.id === +ed.dataset.wedit));
      const dl = e.target.closest('[data-wdel]');
      if (dl) {
        if (!(await MF.confirm('Eliminar registo', 'Eliminar este registo de peso?', 'Eliminar', true))) return;
        await MF.store.deleteWeight(+dl.dataset.wdel); MF.toast('Registo eliminado.'); MF.refresh();
        return;
      }
      if (e.target.closest('[data-edit-body]')) {
        const r = await MF.modal({
          title: 'Atualizar altura e idade', body: `<form class="form" novalidate><div class="form-row">
            <div class="field"><label for="b-h">Altura (cm)</label><input class="input" id="b-h" type="number" inputmode="decimal" min="100" max="250" step="0.5" value="${p.height ?? ''}"></div>
            <div class="field"><label for="b-a">Idade</label><input class="input" id="b-a" type="number" inputmode="numeric" min="12" max="100" value="${p.age ?? ''}"></div></div></form>`,
          actions: [{ label: 'Cancelar', value: null }, { label: 'Guardar', cls: 'btn-primary', type: 'submit', handler: async m => {
            const h = MF.parseNum(m.querySelector('#b-h').value), ag = MF.parseNum(m.querySelector('#b-a').value);
            if (h !== null && (h < 100 || h > 250)) { MF.toast('Altura inválida (100–250 cm).', 'error'); return false; }
            if (ag !== null && (ag < 12 || ag > 100 || !Number.isInteger(ag))) { MF.toast('Idade inválida (12–100).', 'error'); return false; }
            await MF.store.saveProfile({ ...MF.store.profile, height: h, age: ag });
            return true;
          } }]
        });
        if (r) { MF.toast('Dados atualizados.'); MF.refresh(); }
      }
    });
  };
})();
