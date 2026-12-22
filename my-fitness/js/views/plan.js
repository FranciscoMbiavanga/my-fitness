/* MY FITNESS — Os meus treinos (plano semanal + histórico de sessões) */
window.MF = window.MF || {}; MF.views = MF.views || {};

(function () {
  MF.setsLabel = it => {
    const ex = MF.EXERCISES[it.ex];
    if (ex.type === 'time') return it.reps;
    if (ex.type === 'free' || it.reps === 'livre') return it.sets > 1 ? `${it.sets} séries` : 'Livre';
    return `${it.sets} × ${it.reps}`;
  };

  MF.views.plan = async (el) => {
    const todayIdx = new Date().getDay();
    const sessions = (await MF.store.sessions()).slice().reverse();
    const active = await MF.store.getActive();

    el.innerHTML = `
      <div class="page-head"><div><span class="eyebrow">Plano semanal</span><h1>Os meus treinos</h1>
        <p>Toca num exercício para ver o vídeo e a execução correta.</p></div></div>

      <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr))">
        ${MF.WEEK_ORDER.map(i => {
          const d = MF.PLAN[i];
          const isToday = i === todayIdx;
          return `<div class="card day-card ${d.rest ? 'is-rest' : ''} ${isToday ? 'is-today' : ''}">
            <div class="day-head">
              <div class="day-badge">${d.short.toUpperCase()}</div>
              <div style="flex:1;min-width:0"><p class="muted" style="font-size:12px">${MF.esc(d.day)}${isToday ? ' · <span class="accent">Hoje</span>' : ''}</p>
                <h3>${MF.esc(d.title)}</h3></div>
              ${d.optional ? '<span class="chip chip-orange">Opcional</span>' : ''}
            </div>
            ${d.rest ? `<p class="muted" style="margin-top:12px;font-size:14px">${MF.icon('moon', 16)} Dia de descanso — recuperação muscular.</p>` : `
              <div style="margin-top:12px">${d.items.map((it, n) => `
                <div class="ex-row" data-ex="${it.ex}" role="button" tabindex="0">
                  <span class="ex-num">${n + 1}</span><span class="ex-name">${MF.esc(MF.EXERCISES[it.ex].name)}</span>
                  <span class="ex-sets">${MF.esc(MF.setsLabel(it))}</span>
                </div>`).join('')}</div>
              <button class="btn ${isToday ? 'btn-primary' : 'btn-ghost'} btn-block" style="margin-top:12px" data-start="${i}" ${active ? 'disabled title="Já tens um treino em curso"' : ''}>
                ${MF.icon('play', 16)} Começar este treino</button>`}
          </div>`;
        }).join('')}
      </div>

      ${active ? `<div class="card" style="margin-top:12px;display:flex;align-items:center;gap:12px;flex-wrap:wrap">
        <span class="chip chip-orange">${MF.icon('timer', 14)} Treino em curso</span><b style="flex:1">${MF.esc(MF.PLAN[active.dayIdx].title)}</b>
        <button class="btn btn-primary btn-sm" data-go="treino">Continuar</button></div>` : ''}

      <div class="section-title"><h2>Histórico de treinos</h2><span class="muted" style="font-size:13px">${sessions.length} no total</span></div>
      <div class="card">
        ${sessions.length ? `<div class="list">${sessions.map(s => {
          const st = MF.store.sessionStats(s);
          return `<div class="list-item">
            <div class="avatar">${MF.icon(s.completed ? 'trophy' : 'flag', 18)}</div>
            <div class="grow" data-summary="${s.id}" style="cursor:pointer">
              <div class="title">${MF.esc(s.title)}</div>
              <div class="sub">${MF.fmtDate(s.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })} · ${st.sets} séries · ${MF.fmtMinutes(s.durationMs || 0)}${s.completed ? '' : ' · terminado mais cedo'}</div>
            </div>
            <div class="row-actions">
              <button class="icon-btn" data-summary="${s.id}" aria-label="Ver resumo">${MF.icon('chevronR', 18)}</button>
              <button class="icon-btn danger" data-del="${s.id}" aria-label="Eliminar treino">${MF.icon('trash', 18)}</button>
            </div>
          </div>`;
        }).join('')}</div>` : `<div class="empty">${MF.icon('calendar', 30)}<p>Ainda não há treinos registados.</p></div>`}
      </div>`;

    const openEx = id => MF.showExercise(id);
    el.addEventListener('click', async e => {
      const ex = e.target.closest('[data-ex]'); if (ex) return openEx(ex.dataset.ex);
      const st = e.target.closest('[data-start]'); if (st) return MF.startWorkout(+st.dataset.start);
      const go = e.target.closest('[data-go]'); if (go) return MF.go(go.dataset.go);
      const sm = e.target.closest('[data-summary]'); if (sm) return MF.go('resumo/' + sm.dataset.summary);
      const del = e.target.closest('[data-del]');
      if (del) {
        if (!(await MF.confirm('Eliminar treino', 'Este treino e as cargas registadas serão eliminados. Continuar?', 'Eliminar', true))) return;
        await MF.store.deleteSession(+del.dataset.del);
        MF.toast('Treino eliminado.');
        MF.refresh();
      }
    });
    el.addEventListener('keydown', e => { if (e.key === 'Enter') { const ex = e.target.closest('[data-ex]'); if (ex) openEx(ex.dataset.ex); } });
  };
})();
