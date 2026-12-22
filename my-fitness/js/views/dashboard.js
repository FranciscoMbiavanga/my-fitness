/* MY FITNESS — Página inicial (dashboard) */
window.MF = window.MF || {}; MF.views = MF.views || {};

(function () {
  const greeting = () => { const h = new Date().getHours(); return h < 6 ? 'Boa noite' : h < 13 ? 'Bom dia' : h < 20 ? 'Boa tarde' : 'Boa noite'; };
  const estMinutes = day => Math.round(day.items.reduce((t, it) => {
    const ex = MF.EXERCISES[it.ex];
    if (ex.type !== 'reps') return t + (parseInt(it.reps) || 10) * 60;
    return t + it.sets * (45 + ex.rest);
  }, 0) / 60);
  MF.estMinutes = estMinutes;

  MF.views.dashboard = async (el) => {
    const p = MF.store.profile;
    const today = new Date();
    const todayKey = MF.dateKey(today);
    const dayIdx = today.getDay();
    const day = MF.PLAN[dayIdx];
    const [active, sessions, weights, weekSessions] = await Promise.all([
      MF.store.getActive(), MF.store.sessions(), MF.store.weights(), MF.store.sessionsInWeek(0)
    ]);
    const weight = weights.length ? weights[weights.length - 1].kg : p.weight;
    const firstW = weights.length ? weights[0].kg : null;
    const doneToday = sessions.filter(s => s.date === todayKey);

    // Semana
    const ws = MF.weekStart(today);
    const doneDays = new Set(weekSessions.map(s => s.date));
    const plannedDone = weekSessions.filter(s => !MF.PLAN[s.dayIdx]?.optional).map(s => s.dayIdx);
    const planned = MF.WEEK_ORDER.filter(i => !MF.PLAN[i].rest && !MF.PLAN[i].optional).length; // 4
    const weekPct = Math.min(100, Math.round(new Set(plannedDone).size / planned * 100));
    const weekSets = weekSessions.reduce((t, s) => t + MF.store.sessionStats(s).sets, 0);
    const weekTime = weekSessions.reduce((t, s) => t + (s.durationMs || 0), 0);

    // Hero do treino de hoje
    let hero;
    if (active) {
      const d = MF.PLAN[active.dayIdx];
      const total = active.exercises.reduce((t, e) => t + e.sets.length, 0);
      const done = active.exercises.reduce((t, e) => t + e.sets.filter(s => s.done).length, 0);
      hero = `<div class="card hero">
        <span class="chip chip-orange">${MF.icon('timer', 14)} Treino em curso</span>
        <h2>${MF.esc(d.title)}</h2>
        <div class="meta"><span>${MF.icon('check', 16)} ${done}/${total} séries</span><span>${MF.icon('calendar', 16)} ${MF.esc(d.day)}</span></div>
        <div class="progress-bar" style="margin-bottom:18px"><span style="width:${total ? done / total * 100 : 0}%"></span></div>
        <button class="btn btn-primary btn-lg btn-block" data-go="treino">${MF.icon('play', 18)} CONTINUAR TREINO</button>
      </div>`;
    } else if (day.rest) {
      hero = `<div class="card hero hero-rest">
        <span class="chip chip-orange">${MF.icon('moon', 14)} ${MF.esc(day.day)}</span>
        <h2>Dia de descanso</h2>
        <p class="muted" style="margin:6px 0 18px">A recuperação é quando o músculo cresce. Dorme bem, hidrata-te e cumpre a tua proteína diária.</p>
        <button class="btn btn-ghost btn-block" data-go="treinos">${MF.icon('list', 18)} Ver plano semanal</button>
      </div>`;
    } else {
      const doneMsg = doneToday.length ? `<p class="accent" style="font-weight:600;margin-bottom:12px">${MF.icon('check', 16)} Já concluíste um treino hoje.</p>` : '';
      hero = `<div class="card hero">
        <span class="chip chip-accent">${MF.icon('flame', 14)} Treino de hoje · ${MF.esc(day.day)}</span>
        <h2>${MF.esc(day.title)}</h2>
        <div class="meta">
          <span>${MF.icon('dumbbell', 16)} ${day.items.length} exercícios</span>
          <span>${MF.icon('list', 16)} ${day.items.reduce((t, i) => t + i.sets, 0)} séries</span>
          <span>${MF.icon('clock', 16)} ~${estMinutes(day)} min</span>
          ${day.optional ? '<span class="orange">Opcional</span>' : ''}
        </div>
        ${doneMsg}
        <button class="btn btn-primary btn-lg btn-block" data-start="${dayIdx}">${MF.icon('play', 18)} ${doneToday.length ? 'REPETIR TREINO' : 'COMEÇAR TREINO'}</button>
      </div>`;
    }

    // Últimos exercícios
    const recent = [];
    const seen = new Set();
    for (let i = sessions.length - 1; i >= 0 && recent.length < 6; i--) {
      const s = sessions[i];
      for (const e of s.exercises) {
        const done = e.sets.filter(x => x.done);
        if (!done.length || seen.has(e.ex)) continue;
        seen.add(e.ex);
        const best = done.reduce((b, x) => (x.kg || 0) > (b.kg || 0) ? x : b, done[0]);
        recent.push({ ex: e.ex, date: s.date, sets: done.length, best });
        if (recent.length >= 6) break;
      }
    }

    // Histórico de evolução
    let history;
    if (weights.length >= 2) {
      const pts = weights.slice(-12).map(w => ({ label: MF.fmtDate(w.date), value: w.kg }));
      history = `<p class="stat-sub">Peso corporal (últimos registos)</p><div class="chart-box">${MF.lineChart(pts, { unit: 'kg', width: 400, height: 200 })}</div>`;
    } else if (sessions.length) {
      const pts = [];
      for (let k = -5; k <= 0; k++) {
        const r = MF.store.weekRange(k);
        pts.push({ label: MF.fmtDate(r.start), value: sessions.filter(s => s.date >= r.start && s.date <= r.end).length, highlight: k === 0 });
      }
      history = `<p class="stat-sub">Treinos por semana</p><div class="chart-box">${MF.barChart(pts, { unit: 'treinos', max: 4, width: 400, height: 190 })}</div>`;
    } else {
      history = `<div class="empty">${MF.icon('chart', 30)}<p>Ainda não há histórico. Regista o teu peso e conclui treinos para veres aqui a tua evolução.</p>
        <button class="btn btn-ghost btn-sm" data-go="progresso">Registar peso</button></div>`;
    }

    el.innerHTML = `
      <div class="page-head">
        <div><p class="muted">${MF.esc(MF.cap(MF.fmtLong(today)))}</p>
          <h1>${greeting()}, ${MF.esc(p.name)} 👋</h1></div>
        <span class="chip chip-accent">${MF.icon('target', 14)} Objetivo: ${MF.esc(p.goal || 'Ganhar massa muscular')}</span>
      </div>

      <div class="dash-grid">
        <div>
          ${hero}
          <div class="section-title"><h2>Esta semana</h2><a href="#/progresso">Ver progresso ${MF.icon('chevronR', 14)}</a></div>
          <div class="card">
            <div style="display:flex;align-items:center;gap:16px;margin-bottom:16px">
              ${MF.ring(weekPct, { size: 72 })}
              <div><b style="font-size:16px">${new Set(plannedDone).size} de ${planned} treinos planeados</b>
                <p class="stat-sub">${weekSessions.length} sessões · ${weekSets} séries · ${MF.fmtMinutes(weekTime)}</p></div>
            </div>
            <div class="week">
              ${MF.WEEK_ORDER.map((i, n) => {
                const d = MF.addDays(ws, n), k = MF.dateKey(d), pd = MF.PLAN[i];
                const cls = [doneDays.has(k) ? 'done' : '', pd.rest ? 'rest' : '', k === todayKey ? 'today' : ''].join(' ');
                return `<div class="week-day ${cls}" title="${MF.esc(pd.day + ' — ' + pd.title)}">${pd.short}<span class="dot">${doneDays.has(k) ? MF.icon('check', 14) : pd.rest ? '' : d.getDate()}</span></div>`;
              }).join('')}
            </div>
          </div>

          <div class="section-title"><h2>Últimos exercícios</h2><a href="#/biblioteca">Biblioteca ${MF.icon('chevronR', 14)}</a></div>
          <div class="card">
            ${recent.length ? `<div class="list">${recent.map(r => `
              <div class="list-item">
                <div class="avatar">${MF.icon('dumbbell', 18)}</div>
                <div class="grow"><div class="title">${MF.esc(MF.EXERCISES[r.ex].name)}</div>
                  <div class="sub">${MF.fmtDate(r.date)} · ${r.sets} séries</div></div>
                <b>${r.best.kg ? MF.num(r.best.kg) + ' kg' : r.best.min ? r.best.min + ' min' : '✓'}</b>
              </div>`).join('')}</div>`
              : `<div class="empty">${MF.icon('dumbbell', 30)}<p>Ainda não realizaste nenhum treino. Quando concluíres séries, aparecem aqui.</p></div>`}
          </div>
        </div>

        <div>
          <div class="grid grid-2">
            <div class="card stat">
              <span class="stat-label">${MF.icon('scale', 14)} Peso atual</span>
              <span class="stat-value">${weight ? MF.num(weight) : '—'}<small>kg</small></span>
              <span class="stat-sub">${weights.length >= 2 ? `<span class="${weight - firstW >= 0 ? 'delta-up' : 'delta-down'}">${weight - firstW >= 0 ? '+' : ''}${MF.num(weight - firstW)} kg</span> desde o 1.º registo` : weights.length === 1 ? `Registado a ${MF.fmtDate(weights[0].date)}` : '<a href="#/progresso">Registar peso</a>'}</span>
            </div>
            <div class="card stat">
              <span class="stat-label">${MF.icon('trophy', 14)} Treinos</span>
              <span class="stat-value">${sessions.length}</span>
              <span class="stat-sub">no total</span>
            </div>
          </div>
          <div class="section-title"><h2>Histórico de evolução</h2></div>
          <div class="card">${history}</div>
          <div class="card" style="margin-top:12px">
            <div style="display:flex;gap:12px;align-items:center">
              <div class="avatar">${MF.icon('target', 20)}</div>
              <div><div class="stat-label">Objetivo principal</div><b style="font-size:16px">${MF.esc(p.goal || 'Ganhar massa muscular')}</b></div>
            </div>
          </div>
        </div>
      </div>`;

    el.addEventListener('click', e => {
      const go = e.target.closest('[data-go]');
      if (go) return MF.go(go.dataset.go);
      const st = e.target.closest('[data-start]');
      if (st) MF.startWorkout(+st.dataset.start);
    });
  };
})();
