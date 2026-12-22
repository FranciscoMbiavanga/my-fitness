/* MY FITNESS — Modo de treino e resumo final */
window.MF = window.MF || {}; MF.views = MF.views || {};

(function () {
  const firstInt = s => { const m = String(s).match(/\d+/); return m ? parseInt(m[0], 10) : null; };

  /* ---------- Iniciar treino ---------- */
  MF.startWorkout = async dayIdx => {
    const day = MF.PLAN[dayIdx];
    if (!day || day.rest || !day.items.length) return MF.toast('Este dia é de descanso.', 'info');
    const active = await MF.store.getActive();
    if (active) {
      if (active.dayIdx === dayIdx) return MF.go('treino');
      const ok = await MF.confirm('Treino em curso', `Tens o treino “${MF.PLAN[active.dayIdx].title}” por terminar. Queres descartá-lo e começar “${day.title}”?`, 'Descartar e começar', true);
      if (!ok) return;
    }
    const exercises = [];
    for (const it of day.items) {
      const ex = MF.EXERCISES[it.ex];
      const last = ex.type === 'reps' ? await MF.store.lastSetsFor(it.ex) : null;
      const sets = Array.from({ length: it.sets }, (_, i) => {
        const prev = last ? (last[i] || last[last.length - 1]) : null;
        return {
          kg: prev && prev.kg ? prev.kg : null,
          reps: ex.type === 'reps' ? firstInt(it.reps) : null,
          min: ex.type === 'time' ? firstInt(it.reps) : null,
          done: false
        };
      });
      exercises.push({ ex: it.ex, target: { sets: it.sets, reps: it.reps }, sets });
    }
    await MF.store.setActive({
      dayIdx, title: day.title, date: MF.dateKey(), startedAt: Date.now(),
      pausedTotal: 0, pausedAt: null, current: 0, restEndsAt: null, restLeft: null, restFor: null, exercises
    });
    MF.go('treino');
  };

  const elapsed = a => (a.pausedAt || Date.now()) - a.startedAt - a.pausedTotal;
  const counts = a => {
    let total = 0, done = 0;
    a.exercises.forEach(e => { total += e.sets.length; done += e.sets.filter(s => s.done).length; });
    return { total, done, pct: total ? Math.round(done / total * 100) : 0 };
  };
  const exState = e => { const d = e.sets.filter(s => s.done).length; return d === 0 ? '' : d === e.sets.length ? 'full' : 'partial'; };

  let audioCtx = null;
  const beep = () => {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.25, 0.5].forEach(t => {
        const o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.frequency.value = t === 0.5 ? 1046 : 880; o.connect(g); g.connect(audioCtx.destination);
        g.gain.setValueAtTime(0.0001, audioCtx.currentTime + t);
        g.gain.exponentialRampToValueAtTime(0.25, audioCtx.currentTime + t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + t + 0.2);
        o.start(audioCtx.currentTime + t); o.stop(audioCtx.currentTime + t + 0.22);
      });
    } catch { /* sem áudio */ }
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  };

  /* ---------- Vista: treino em curso ---------- */
  MF.views.workout = async (el) => {
    let a = await MF.store.getActive();
    if (!a) {
      el.innerHTML = `<div class="card empty" style="margin-top:20px">${MF.icon('dumbbell', 34)}
        <p><b>Não tens nenhum treino em curso.</b></p><p class="muted">Escolhe um treino no plano semanal ou começa o treino de hoje.</p>
        <div style="display:flex;gap:10px;justify-content:center;margin-top:14px;flex-wrap:wrap">
          <button class="btn btn-ghost" onclick="MF.go('treinos')">Ver plano</button>
          <button class="btn btn-primary" onclick="MF.go('inicio')">Início</button></div></div>`;
      return;
    }

    let advanceTimer = null, restDoneShown = false, restHideTimer = null;
    const save = () => MF.store.setActive(a).catch(e => MF.toast('Erro ao guardar o progresso: ' + e.message, 'error'));

    el.innerHTML = `
      <div class="wk-top">
        <button class="icon-btn" id="wk-back" aria-label="Sair (o treino fica guardado)">${MF.icon('chevronL', 20)}</button>
        <div class="grow"><p class="muted" style="font-size:12px">${MF.esc(MF.PLAN[a.dayIdx].day)} · Modo de treino</p><h1>${MF.esc(a.title)}</h1></div>
        <div class="wk-clock" id="wk-clock" aria-label="Duração do treino">00:00</div>
      </div>
      <div class="wk-progress"><div class="progress-bar"><span id="wk-bar"></span></div><b id="wk-pct">0%</b></div>
      <div id="wk-paused"></div>
      <div class="wk-layout">
        <section class="card" id="wk-current"></section>
        <aside>
          <div class="card"><div class="section-title" style="margin:0 0 4px"><h2>Exercícios</h2><span class="muted" id="wk-count" style="font-size:13px"></span></div>
            <div class="list wk-list" id="wk-list"></div></div>
          <div class="wk-bottom">
            <button class="btn btn-ghost" id="wk-pause"></button>
            <button class="btn btn-danger" id="wk-finish">${MF.icon('flag', 18)} Terminar</button>
          </div>
        </aside>
      </div>
      <div id="wk-rest"></div>`;

    const $ = s => el.querySelector(s);

    function renderProgress() {
      const c = counts(a);
      $('#wk-bar').style.width = c.pct + '%';
      $('#wk-pct').textContent = c.pct + '%';
      $('#wk-count').textContent = `${c.done}/${c.total} séries`;
    }

    function renderList() {
      $('#wk-list').innerHTML = a.exercises.map((e, i) => {
        const st = exState(e), d = e.sets.filter(s => s.done).length;
        return `<div class="list-item ${i === a.current ? 'current' : ''}" data-goto="${i}" role="button" tabindex="0">
          <span class="wk-status ${st}">${st === 'full' ? MF.icon('check', 14) : i + 1}</span>
          <div class="grow"><div class="title">${MF.esc(MF.EXERCISES[e.ex].name)}</div><div class="sub">${d}/${e.sets.length} · ${MF.esc(MF.setsLabel({ ex: e.ex, ...e.target }))}</div></div>
          ${i === a.current ? MF.icon('chevronR', 16, 'accent') : ''}
        </div>`;
      }).join('');
    }

    function setsHTML(e) {
      const ex = MF.EXERCISES[e.ex];
      if (ex.type === 'reps') {
        return `<div class="sets-head"><span>Série</span><span>Peso</span><span>Reps</span><span></span></div>
          <div class="sets">${e.sets.map((s, i) => `
            <div class="set-row ${s.done ? 'done' : ''}" data-set="${i}">
              <span class="set-n">${i + 1}</span>
              <div class="set-input"><input class="input" type="number" inputmode="decimal" min="0" max="500" step="0.5" data-field="kg" value="${s.kg ?? ''}" placeholder="—" aria-label="Peso da série ${i + 1} (kg)"><small>kg</small></div>
              <div class="set-input"><input class="input" type="number" inputmode="numeric" min="0" max="100" step="1" data-field="reps" value="${s.reps ?? ''}" placeholder="—" aria-label="Repetições da série ${i + 1}"><small>rep</small></div>
              <button class="set-check" data-check="${i}" aria-pressed="${s.done}" aria-label="Marcar série ${i + 1} como concluída">${MF.icon('check', 20)}</button>
            </div>`).join('')}</div>
          <p class="hint" style="margin-top:8px">Deixa o peso vazio em exercícios com o peso do corpo.</p>`;
      }
      return `<div class="sets">${e.sets.map((s, i) => `
        <div class="set-row single ${s.done ? 'done' : ''}" data-set="${i}">
          <span class="set-n">${i + 1}</span>
          ${ex.type === 'time'
            ? `<div class="set-input"><input class="input" type="number" inputmode="numeric" min="0" max="180" data-field="min" value="${s.min ?? ''}" placeholder="—" aria-label="Minutos"><small>min</small></div>`
            : `<span class="muted" style="font-size:14px">${e.sets.length > 1 ? 'Série ' + (i + 1) : 'Concluído quando terminares'}</span>`}
          <button class="set-check" data-check="${i}" aria-pressed="${s.done}" aria-label="Marcar como concluído">${MF.icon('check', 20)}</button>
        </div>`).join('')}</div>`;
    }

    function renderCurrent() {
      const e = a.exercises[a.current];
      const ex = MF.EXERCISES[e.ex];
      $('#wk-current').innerHTML = `
        <div id="wk-video">${MF.videoBlock(e.ex)}</div>
        <div class="wk-ex-title">
          <div><p class="muted" style="font-size:12px">Exercício ${a.current + 1} de ${a.exercises.length}</p><h2>${MF.esc(ex.name)}</h2></div>
          <button class="icon-btn" data-info aria-label="Ver execução correta">${MF.icon('info', 18)}</button>
        </div>
        <div class="wk-target">
          <span class="chip chip-accent">${MF.icon('muscle', 13)} ${MF.esc(ex.muscle)}</span>
          <span class="chip">${MF.icon('list', 13)} ${MF.esc(MF.setsLabel({ ex: e.ex, ...e.target }))}</span>
          ${ex.rest ? `<span class="chip">${MF.icon('timer', 13)} Descanso ${MF.restLabel(ex.rest)}</span>` : ''}
        </div>
        <div id="wk-sets">${setsHTML(e)}</div>
        <div class="wk-nav">
          <button class="btn btn-ghost" data-nav="-1" ${a.current === 0 ? 'disabled' : ''}>${MF.icon('chevronL', 18)} Anterior</button>
          <button class="btn btn-ghost" data-nav="1" ${a.current === a.exercises.length - 1 ? 'disabled' : ''}>Seguinte ${MF.icon('chevronR', 18)}</button>
        </div>`;
    }

    function renderSets() { $('#wk-sets').innerHTML = setsHTML(a.exercises[a.current]); }

    function renderPause() {
      const p = !!a.pausedAt;
      $('#wk-pause').innerHTML = p ? `${MF.icon('play', 18)} Retomar` : `${MF.icon('pause', 18)} Pausar`;
      $('#wk-pause').className = 'btn ' + (p ? 'btn-orange' : 'btn-ghost');
      $('#wk-paused').innerHTML = p ? `<div class="paused-banner">${MF.icon('pause', 18)} Treino em pausa — o cronómetro está parado.</div>` : '';
      $('#wk-clock').classList.toggle('paused', p);
    }

    function nextIncomplete(from) {
      const n = a.exercises.length;
      for (let k = 1; k <= n; k++) { const i = (from + k) % n; if (exState(a.exercises[i]) !== 'full') return i; }
      return -1;
    }

    function goto(i) {
      if (i < 0 || i >= a.exercises.length || i === a.current) return;
      clearTimeout(advanceTimer);
      a.current = i; save();
      renderCurrent(); renderList();
      $('#wk-current').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function renderRest() {
      const box = $('#wk-rest');
      if (!a.restEndsAt && !a.restLeft) { box.innerHTML = ''; return; }
      const left = a.restEndsAt ? Math.max(0, a.restEndsAt - Date.now()) : a.restLeft;
      const nextE = a.exercises[a.current];
      const done = left <= 0;
      if (done && !restDoneShown) {
        restDoneShown = true; beep();
        clearTimeout(restHideTimer);
        restHideTimer = setTimeout(() => { a.restEndsAt = null; a.restLeft = null; save(); renderRest(); }, 4000);
      }
      const html = `<div class="rest-timer ${done ? 'done' : ''}" role="timer" aria-live="off">
          <div class="t">${done ? MF.icon('check', 28) : MF.fmtDuration(left)}</div>
          <div class="grow"><div class="lbl">${done ? 'Descanso terminado — vamos!' : a.pausedAt ? 'Descanso em pausa' : 'Descanso'}</div>
            <div class="next">A seguir: ${MF.esc(MF.EXERCISES[nextE.ex].name)}</div></div>
          ${done ? '' : `<button class="btn btn-ghost btn-sm" data-rest="+15">+15 s</button>`}
          <button class="btn ${done ? 'btn-primary' : 'btn-orange'} btn-sm" data-rest="skip">${done ? 'OK' : 'Saltar'}</button>
        </div>`;
      // Atualiza apenas o número quando possível (evita recriar botões a cada segundo)
      if (done && box.querySelector('.rest-timer.done')) return;
      const t = box.querySelector('.t');
      if (t && !done && !box.querySelector('.rest-timer.done') && box.dataset.mode === (a.pausedAt ? 'p' : 'r')) { t.textContent = MF.fmtDuration(left); return; }
      box.dataset.mode = a.pausedAt ? 'p' : 'r';
      box.innerHTML = html;
    }

    function startRest(seconds) {
      if (!seconds) return;
      restDoneShown = false; clearTimeout(restHideTimer);
      a.restEndsAt = Date.now() + seconds * 1000; a.restLeft = null;
      save();
      $('#wk-rest').innerHTML = ''; renderRest();
    }

    function tick() {
      $('#wk-clock').textContent = MF.fmtDuration(elapsed(a));
      if (a.restEndsAt) renderRest();
    }

    async function finish(skipConfirm = false) {
      const c = counts(a);
      if (c.done === 0) {
        if (await MF.confirm('Terminar treino', 'Ainda não concluíste nenhuma série. O treino será descartado sem ser registado.', 'Descartar treino', true)) {
          await MF.store.clearActive(); MF.toast('Treino descartado.', 'info'); MF.go('inicio');
        }
        return;
      }
      if (!skipConfirm && !(await MF.confirm('Terminar treino', c.done < c.total ? `Concluíste ${c.done} de ${c.total} séries. Queres terminar e guardar o treino?` : 'Guardar e terminar o treino?', 'Terminar e guardar'))) return;
      if (a.pausedAt) { a.pausedTotal += Date.now() - a.pausedAt; a.pausedAt = null; }
      const endedAt = Date.now();
      const session = {
        date: a.date, dayIdx: a.dayIdx, title: a.title, startedAt: a.startedAt, endedAt,
        durationMs: endedAt - a.startedAt - a.pausedTotal, completed: c.done === c.total,
        exercises: a.exercises.map(e => ({ ex: e.ex, target: e.target, sets: e.sets }))
      };
      try {
        const id = await MF.store.saveSession(session);
        await MF.store.clearActive();
        MF.go('resumo/' + id);
      } catch (err) { MF.toast('Não foi possível guardar o treino: ' + err.message, 'error'); }
    }

    /* --- Eventos --- */
    el.addEventListener('input', e => {
      const inp = e.target.closest('[data-field]'); if (!inp) return;
      const i = +inp.closest('[data-set]').dataset.set;
      const v = MF.parseNum(inp.value);
      a.exercises[a.current].sets[i][inp.dataset.field] = v !== null && v >= 0 ? v : null;
    });
    el.addEventListener('change', e => { if (e.target.closest('[data-field]')) save(); });

    el.addEventListener('click', async e => {
      const t = e.target;
      if (t.closest('#wk-back')) return MF.go('inicio');
      if (t.closest('#wk-finish')) return finish();
      if (t.closest('[data-info]')) return MF.showExercise(a.exercises[a.current].ex);
      const nav = t.closest('[data-nav]'); if (nav) return goto(a.current + +nav.dataset.nav);
      const g = t.closest('[data-goto]'); if (g) return goto(+g.dataset.goto);

      if (t.closest('#wk-pause')) {
        if (a.pausedAt) {
          a.pausedTotal += Date.now() - a.pausedAt; a.pausedAt = null;
          if (a.restLeft) { a.restEndsAt = Date.now() + a.restLeft; a.restLeft = null; }
          MF.toast('Treino retomado.');
        } else {
          a.pausedAt = Date.now();
          if (a.restEndsAt) { a.restLeft = Math.max(0, a.restEndsAt - Date.now()); a.restEndsAt = null; }
          MF.toast('Treino em pausa.', 'info');
        }
        save(); renderPause(); $('#wk-rest').dataset.mode = ''; renderRest(); tick();
        return;
      }

      const r = t.closest('[data-rest]');
      if (r) {
        if (r.dataset.rest === 'skip') { a.restEndsAt = null; a.restLeft = null; clearTimeout(restHideTimer); }
        else if (a.restEndsAt) a.restEndsAt += 15000;
        else if (a.restLeft) a.restLeft += 15000;
        save(); $('#wk-rest').dataset.mode = ''; renderRest();
        return;
      }

      const chk = t.closest('[data-check]');
      if (chk) {
        if (a.pausedAt) return MF.toast('O treino está em pausa. Toca em “Retomar” para continuar.', 'info');
        const e0 = a.exercises[a.current], ex = MF.EXERCISES[e0.ex];
        const i = +chk.dataset.check, s = e0.sets[i];
        // Lê os valores atuais dos campos (caso o evento "change" ainda não tenha ocorrido)
        chk.closest('[data-set]').querySelectorAll('[data-field]').forEach(inp => { const v = MF.parseNum(inp.value); s[inp.dataset.field] = v !== null && v >= 0 ? v : null; });
        if (!s.done && ex.type === 'reps' && !s.reps) {
          chk.closest('[data-set]').querySelector('[data-field="reps"]').classList.add('invalid');
          return MF.toast('Indica o número de repetições realizadas.', 'error');
        }
        s.done = !s.done;
        if (s.done) {
          // propaga o peso para as séries seguintes ainda vazias
          if (s.kg) e0.sets.forEach((x, k) => { if (k > i && !x.done && !x.kg) x.kg = s.kg; });
          if (navigator.vibrate) navigator.vibrate(30);
          audioCtx = audioCtx || (window.AudioContext ? new AudioContext() : null); // desbloqueia o som num gesto do utilizador
        }
        await save();
        renderSets(); renderList(); renderProgress();

        if (s.done) {
          const c = counts(a);
          if (c.done === c.total) {
            a.restEndsAt = null; a.restLeft = null; renderRest();
            const go = await MF.modal({
              title: 'Treino concluído! 💪', body: `<p class="muted">Completaste todas as ${c.total} séries de hoje em ${MF.fmtMinutes(elapsed(a))}. Excelente trabalho!</p>`,
              actions: [{ label: 'Rever', value: false }, { label: 'Ver resumo', cls: 'btn-primary', value: true }]
            });
            if (go) finish(true);
            return;
          }
          const exFull = exState(e0) === 'full';
          if (!exFull || ex.rest) startRest(ex.rest);
          if (exFull) {
            const nxt = nextIncomplete(a.current);
            if (nxt >= 0) {
              MF.toast(`Exercício concluído! A seguir: ${MF.EXERCISES[a.exercises[nxt].ex].name}`);
              advanceTimer = setTimeout(() => goto(nxt), 1200);
            }
          }
        }
      }
    });
    el.addEventListener('keydown', e => { if (e.key === 'Enter') { const g = e.target.closest('[data-goto]'); if (g) goto(+g.dataset.goto); } });

    renderCurrent(); renderList(); renderProgress(); renderPause(); renderRest(); tick();
    const iv = setInterval(tick, 500);
    const onVis = () => { if (!document.hidden) tick(); };
    document.addEventListener('visibilitychange', onVis);
    return () => { clearInterval(iv); clearTimeout(advanceTimer); clearTimeout(restHideTimer); document.removeEventListener('visibilitychange', onVis); };
  };

  /* ---------- Vista: resumo do treino ---------- */
  MF.views.summary = async (el, params) => {
    const s = await MF.store.getSession(+params[0]);
    if (!s) {
      el.innerHTML = `<div class="card empty">${MF.icon('alert', 30)}<p>Treino não encontrado.</p><button class="btn btn-ghost" onclick="MF.go('treinos')">Voltar</button></div>`;
      return;
    }
    const st = MF.store.sessionStats(s);
    const fmtSet = (x, ex) => ex.type === 'time' ? `${x.min ?? '—'} min` : ex.type === 'free' ? 'feito' : `${x.kg ? MF.num(x.kg) + ' kg' : 'PC'} × ${x.reps ?? '—'}`;
    let editing = false;

    const render = () => {
      el.innerHTML = `
        <div class="card summary-hero">
          <div class="trophy">${MF.icon('trophy', 34)}</div>
          <span class="eyebrow">Resumo do treino</span>
          <h1 style="margin-top:6px">${MF.esc(s.title)}</h1>
          <p class="muted" style="margin-top:6px">${MF.esc(MF.cap(MF.fromKey(s.date).toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })))}
            · ${new Date(s.startedAt).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}</p>
          ${s.completed ? '' : '<p class="orange" style="margin-top:8px;font-size:13px">Treino terminado antes de concluir todas as séries.</p>'}
        </div>
        <div class="grid grid-2 grid-4" style="margin-top:12px">
          <div class="card stat"><span class="stat-label">${MF.icon('dumbbell', 14)} Exercícios concluídos</span><span class="stat-value">${st.exDone}<small>/ ${s.exercises.length}</small></span></div>
          <div class="card stat"><span class="stat-label">${MF.icon('list', 14)} Total de séries</span><span class="stat-value">${st.sets}</span></div>
          <div class="card stat"><span class="stat-label">${MF.icon('clock', 14)} Duração</span><span class="stat-value" style="font-size:22px">${MF.fmtMinutes(s.durationMs)}</span></div>
          <div class="card stat"><span class="stat-label">${MF.icon('bolt', 14)} Volume</span><span class="stat-value">${MF.num(st.volume, 0)}<small>kg</small></span></div>
        </div>
        <div class="section-title"><h2>Pesos utilizados</h2>
          <button class="link-btn" id="edit-toggle">${editing ? 'Cancelar' : MF.icon('edit', 14) + ' Editar registos'}</button></div>
        <div class="card"><div class="table-wrap"><table class="table">
          <thead><tr><th>Exercício</th><th>Séries realizadas</th></tr></thead>
          <tbody>${s.exercises.map((e, ei) => {
            const ex = MF.EXERCISES[e.ex];
            const done = e.sets.map((x, si) => ({ x, si })).filter(o => o.x.done);
            return `<tr><td><b>${MF.esc(ex.name)}</b><div class="sub muted" style="font-size:12px">${MF.esc(MF.setsLabel({ ex: e.ex, ...e.target }))}</div></td>
              <td class="num">${!done.length ? '<span class="faint">Não realizado</span>' : editing && ex.type === 'reps'
                ? done.map(o => `<div style="display:flex;gap:6px;align-items:center;margin-bottom:6px">
                    <input class="input" style="width:84px;min-height:38px" type="number" step="0.5" min="0" data-e="${ei}" data-s="${o.si}" data-f="kg" value="${o.x.kg ?? ''}" aria-label="Peso (kg)"> kg ×
                    <input class="input" style="width:70px;min-height:38px" type="number" min="1" data-e="${ei}" data-s="${o.si}" data-f="reps" value="${o.x.reps ?? ''}" aria-label="Repetições"></div>`).join('')
                : done.map(o => fmtSet(o.x, ex)).join('<br>')}</td></tr>`;
          }).join('')}</tbody></table></div>
          ${editing ? `<button class="btn btn-primary btn-block" id="save-edit" style="margin-top:12px">Guardar alterações</button>` : ''}
        </div>
        <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap">
          <button class="btn btn-primary" style="flex:1" onclick="MF.go('inicio')">${MF.icon('home', 18)} Início</button>
          <button class="btn btn-ghost" style="flex:1" onclick="MF.go('progresso')">${MF.icon('chart', 18)} Ver progresso</button>
          <button class="btn btn-danger" id="del-session">${MF.icon('trash', 18)} Eliminar</button>
        </div>`;
    };
    render();

    el.addEventListener('click', async e => {
      if (e.target.closest('#edit-toggle')) { editing = !editing; render(); return; }
      if (e.target.closest('#save-edit')) {
        let ok = true;
        el.querySelectorAll('[data-f]').forEach(inp => {
          const v = MF.parseNum(inp.value), set = s.exercises[+inp.dataset.e].sets[+inp.dataset.s];
          if (inp.dataset.f === 'reps' && (!v || v < 1)) { ok = false; inp.classList.add('invalid'); return; }
          set[inp.dataset.f] = v !== null && v >= 0 ? v : null;
        });
        if (!ok) return MF.toast('As repetições têm de ser pelo menos 1.', 'error');
        await MF.store.saveSession(s);
        editing = false; MF.toast('Registos atualizados.'); render();
        return;
      }
      if (e.target.closest('#del-session')) {
        if (!(await MF.confirm('Eliminar treino', 'Este treino será eliminado permanentemente. Continuar?', 'Eliminar', true))) return;
        await MF.store.deleteSession(s.id); MF.toast('Treino eliminado.'); MF.go('treinos');
      }
    });
  };
})();
