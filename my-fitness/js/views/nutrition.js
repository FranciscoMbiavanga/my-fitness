/* MY FITNESS — Alimentação para ganho de massa muscular */
window.MF = window.MF || {}; MF.views = MF.views || {};

(function () {
  let currentDate = null; // mantém o dia escolhido entre re-renderizações

  const guessType = () => { const h = new Date().getHours(); return h < 10 ? 'Pequeno-almoço' : h < 12 ? 'Lanche da manhã' : h < 15 ? 'Almoço' : h < 19 ? 'Lanche' : h < 22 ? 'Jantar' : 'Ceia'; };

  const mealForm = (m = {}, food = null) => `<form class="form" id="meal-form" novalidate>
    <div class="form-row">
      <div class="field"><label for="m-type">Refeição</label>
        <select class="input" id="m-type">${MF.MEAL_TYPES.map(t => `<option ${t === (m.type || guessType()) ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      <div class="field"><label for="m-date">Data</label><input class="input" id="m-date" type="date" value="${m.date}" max="${MF.dateKey()}"></div>
    </div>
    <div class="field"><label for="m-name">Descrição</label>
      <input class="input" id="m-name" maxlength="80" value="${MF.esc(m.name || '')}" placeholder="ex.: Arroz com frango e salada" required></div>
    <div class="field"><label for="m-food">Calcular a partir de um alimento <span class="faint">(opcional)</span></label>
      <div class="form-row" style="grid-template-columns:2fr 1fr">
        <select class="input" id="m-food"><option value="">— Introduzir valores manualmente —</option>
          ${MF.FOODS.map((f, i) => `<option value="${i}" ${food === i ? 'selected' : ''}>${MF.esc(f.name)}</option>`).join('')}</select>
        <div class="set-input"><input class="input" id="m-grams" type="number" inputmode="numeric" min="1" max="2000" value="${food !== null ? 100 : ''}" placeholder="g" aria-label="Quantidade em gramas"><small>g</small></div>
      </div></div>
    <div class="form-row">
      <div class="field"><label for="m-kcal">Calorias (kcal)</label><input class="input" id="m-kcal" type="number" inputmode="numeric" min="0" max="5000" value="${m.kcal ?? ''}"></div>
      <div class="field"><label for="m-p">Proteínas (g)</label><input class="input" id="m-p" type="number" inputmode="decimal" min="0" max="500" step="0.1" value="${m.p ?? ''}"></div>
    </div>
    <div class="form-row">
      <div class="field"><label for="m-c">Hidratos de carbono (g)</label><input class="input" id="m-c" type="number" inputmode="decimal" min="0" max="1000" step="0.1" value="${m.c ?? ''}"></div>
      <div class="field"><label for="m-f">Gorduras (g)</label><input class="input" id="m-f" type="number" inputmode="decimal" min="0" max="500" step="0.1" value="${m.f ?? ''}"></div>
    </div>
    <p class="hint">Valores de alimentos aproximados por 100 g. Ajusta se tiveres o rótulo do produto.</p>
  </form>`;

  const bindFoodCalc = m => {
    const calc = () => {
      const i = m.querySelector('#m-food').value; if (i === '') return;
      const f = MF.FOODS[+i], g = MF.parseNum(m.querySelector('#m-grams').value) || 0, k = g / 100;
      m.querySelector('#m-kcal').value = Math.round(f.kcal * k);
      m.querySelector('#m-p').value = Math.round(f.p * k * 10) / 10;
      m.querySelector('#m-c').value = Math.round(f.c * k * 10) / 10;
      m.querySelector('#m-f').value = Math.round(f.f * k * 10) / 10;
      const name = m.querySelector('#m-name');
      if (!name.value || name.dataset.auto) { name.value = `${f.name} (${g} g)`; name.dataset.auto = '1'; }
    };
    m.querySelector('#m-food').addEventListener('change', () => { const gr = m.querySelector('#m-grams'); if (!gr.value) gr.value = 100; calc(); });
    m.querySelector('#m-grams').addEventListener('input', calc);
    m.querySelector('#m-name').addEventListener('input', e => { delete e.target.dataset.auto; });
    if (m.querySelector('#m-food').value !== '') calc();
  };

  const readMeal = m => {
    const q = s => m.querySelector(s);
    const name = q('#m-name').value.trim();
    const date = q('#m-date').value;
    const vals = ['kcal', 'p', 'c', 'f'].map(k => MF.parseNum(q('#m-' + k).value));
    if (!name) { q('#m-name').classList.add('invalid'); MF.toast('Indica a descrição da refeição.', 'error'); return null; }
    if (!date || date > MF.dateKey()) { MF.toast('Data inválida.', 'error'); return null; }
    if (vals.some(v => v !== null && v < 0)) { MF.toast('Os valores não podem ser negativos.', 'error'); return null; }
    if (vals.every(v => v === null)) { MF.toast('Indica pelo menos as calorias ou um macronutriente.', 'error'); return null; }
    const [kcal, p, c, f] = vals.map(v => v ?? 0);
    return { type: q('#m-type').value, name, date, kcal: Math.round(kcal), p, c, f };
  };

  MF.views.nutrition = async (el) => {
    const today = MF.dateKey();
    if (!currentDate || currentDate > today) currentDate = today;
    const date = currentDate;
    const p = MF.store.profile;
    const [allMeals, goalsSaved, weight] = await Promise.all([MF.store.meals(), MF.store.goals(), MF.store.currentWeight()]);
    const sugg = MF.store.suggestedGoals(p, weight);
    const goals = { protein: goalsSaved.protein ?? sugg.protein ?? null, kcal: goalsSaved.kcal ?? sugg.kcal ?? null };
    const dayMeals = allMeals.filter(m => m.date === date);
    const t = MF.store.totals(dayMeals);
    const pctP = goals.protein ? t.p / goals.protein * 100 : 0;
    const pctK = goals.kcal ? t.kcal / goals.kcal * 100 : 0;

    // Histórico (últimos 14 dias com dados ou não)
    const hist = [];
    for (let k = 13; k >= 0; k--) {
      const d = MF.dateKey(MF.addDays(new Date(), -k));
      const tt = MF.store.totals(allMeals.filter(m => m.date === d));
      hist.push({ date: d, ...tt });
    }
    const hasHist = hist.some(h => h.kcal || h.p);
    const groups = MF.MEAL_TYPES.map(type => ({ type, items: dayMeals.filter(m => m.type === type) })).filter(g => g.items.length);
    const dateLabel = date === today ? 'Hoje' : date === MF.dateKey(MF.addDays(new Date(), -1)) ? 'Ontem' : MF.fmtDate(date, { weekday: 'short', day: 'numeric', month: 'short' });

    el.innerHTML = `
      <div class="page-head"><div><span class="eyebrow">Ganho de massa muscular</span><h1>Alimentação</h1><p>Regista as refeições e cumpre a tua meta diária de proteína.</p></div>
        <button class="btn btn-primary" id="add-meal">${MF.icon('plus', 18)} Adicionar refeição</button></div>

      <div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
        <div class="date-nav">
          <button class="icon-btn" data-day="-1" aria-label="Dia anterior">${MF.icon('chevronL', 18)}</button>
          <span class="lbl">${MF.esc(MF.cap(dateLabel))}</span>
          <button class="icon-btn" data-day="1" aria-label="Dia seguinte" ${date >= today ? 'disabled' : ''}>${MF.icon('chevronR', 18)}</button>
        </div>
        ${date !== today ? '<button class="btn btn-ghost btn-sm" data-day="0">Hoje</button>' : ''}
        <button class="link-btn" id="edit-goals">${MF.icon('target', 14)} Objetivos diários</button>
      </div>

      <div class="card">
        <div class="macro-grid">
          <div class="macro">${MF.ring(pctP, { size: 64, label: goals.protein ? Math.round(pctP) + '%' : '—' })}
            <div><b>${MF.num(t.p, 0)}<span class="muted" style="font-size:13px"> / ${goals.protein ?? '—'} g</span></b><span>Proteínas</span></div></div>
          <div class="macro">${MF.ring(pctK, { size: 64, color: 'var(--orange)', label: goals.kcal ? Math.round(pctK) + '%' : '—' })}
            <div><b>${MF.num(t.kcal, 0)}<span class="muted" style="font-size:13px"> / ${goals.kcal ?? '—'}</span></b><span>Calorias (kcal)</span></div></div>
          <div class="macro"><div class="avatar">${MF.icon('bolt', 18)}</div><div><b>${MF.num(t.c, 0)} g</b><span>Hidratos de carbono</span></div></div>
          <div class="macro"><div class="avatar">${MF.icon('drop', 18)}</div><div><b>${MF.num(t.f, 0)} g</b><span>Gorduras</span></div></div>
        </div>
        ${goals.protein && t.p < goals.protein && date === today ? `<p class="hint" style="margin-top:14px">${MF.icon('info', 14)} Faltam <b class="accent">${MF.num(goals.protein - t.p, 0)} g</b> de proteína para atingires o objetivo de hoje.</p>` : ''}
        ${goals.protein && t.p >= goals.protein ? `<p class="accent" style="margin-top:14px;font-weight:600">${MF.icon('check', 16)} Objetivo de proteína atingido!</p>` : ''}
        ${!goals.protein ? `<p class="hint" style="margin-top:14px">Regista o teu peso ou define os objetivos diários para acompanhares as metas.</p>` : ''}
      </div>

      <div class="two-col" style="margin-top:12px">
        <div>
          <div class="section-title" style="margin-top:6px"><h2>Refeições</h2><span class="muted" style="font-size:13px">${dayMeals.length} registo(s)</span></div>
          <div class="card">
            ${groups.length ? groups.map(g => `
              <p class="block-label">${MF.esc(g.type)}</p>
              <div class="list">${g.items.map(m => `
                <div class="list-item">
                  <div class="grow"><div class="title">${MF.esc(m.name)}</div>
                    <div class="sub">${MF.num(m.kcal, 0)} kcal · P ${MF.num(m.p)} g · H ${MF.num(m.c)} g · G ${MF.num(m.f)} g</div></div>
                  <div class="row-actions"><button class="icon-btn" data-medit="${m.id}" aria-label="Editar refeição">${MF.icon('edit', 16)}</button>
                    <button class="icon-btn danger" data-mdel="${m.id}" aria-label="Eliminar refeição">${MF.icon('trash', 16)}</button></div>
                </div>`).join('')}</div>`).join('')
              : `<div class="empty">${MF.icon('apple', 30)}<p>Sem refeições registadas neste dia.</p><button class="btn btn-ghost btn-sm" id="add-meal-2">${MF.icon('plus', 16)} Adicionar refeição</button></div>`}
          </div>
        </div>
        <div>
          <div class="section-title" style="margin-top:6px"><h2>Histórico alimentar</h2><span class="muted" style="font-size:13px">14 dias</span></div>
          <div class="card">
            ${hasHist ? `<p class="stat-sub">Proteína diária (g)${goals.protein ? ` · objetivo ${goals.protein} g` : ''}</p>
              ${MF.barChart(hist.map(h => ({ label: MF.fromKey(h.date).getDate() + '', value: Math.round(h.p), highlight: goals.protein ? h.p >= goals.protein : h.date === date })), { unit: 'g', max: goals.protein || 0, width: 440, height: 170 })}
              <p class="stat-sub" style="margin-top:12px">Calorias diárias (kcal)</p>
              ${MF.barChart(hist.map(h => ({ label: MF.fromKey(h.date).getDate() + '', value: h.kcal, highlight: h.date === date })), { unit: 'kcal', width: 440, height: 170 })}
              <p class="hint">Toca numa barra para ver o valor. Barras verdes na proteína = objetivo cumprido.</p>`
              : `<div class="empty">${MF.icon('chart', 30)}<p>O histórico aparece quando começares a registar refeições.</p></div>`}
          </div>
        </div>
      </div>

      <div class="section-title"><h2>Sugestões para ganhar massa muscular</h2><span class="muted" style="font-size:13px">por 100 g · toca para adicionar</span></div>
      <div class="food-grid">${MF.FOODS.map((f, i) => `
        <button class="food" data-food="${i}">
          <div class="grow"><div class="title">${MF.esc(f.name)}</div><div class="sub">${f.kcal} kcal · H ${MF.num(f.c)} g · G ${MF.num(f.f)} g · ${MF.esc(f.tip)}</div></div>
          <span class="p">${MF.num(f.p)} g<br><small class="muted" style="font-weight:600;font-size:10px">proteína</small></span>
        </button>`).join('')}</div>`;

    const openMeal = async (meal, food = null) => {
      const r = await MF.modal({
        title: meal ? 'Editar refeição' : 'Adicionar refeição', wide: true,
        body: mealForm(meal || { date }, food), onMount: bindFoodCalc,
        actions: [{ label: 'Cancelar', value: null }, { label: 'Guardar', cls: 'btn-primary', type: 'submit', handler: async m => {
          const v = readMeal(m); if (!v) return false;
          await MF.store.saveMeal(meal ? { ...meal, ...v } : v);
          currentDate = v.date;
          return true;
        } }]
      });
      if (r) { MF.toast('Refeição guardada.'); MF.refresh(); }
    };

    el.addEventListener('click', async e => {
      if (e.target.closest('#add-meal') || e.target.closest('#add-meal-2')) return openMeal(null);
      const fd = e.target.closest('[data-food]'); if (fd) return openMeal(null, +fd.dataset.food);
      const d = e.target.closest('[data-day]');
      if (d) {
        const n = +d.dataset.day;
        currentDate = n === 0 ? today : MF.dateKey(MF.addDays(MF.fromKey(date), n));
        if (currentDate > today) currentDate = today;
        return MF.refresh();
      }
      const ed = e.target.closest('[data-medit]'); if (ed) return openMeal(dayMeals.find(m => m.id === +ed.dataset.medit));
      const dl = e.target.closest('[data-mdel]');
      if (dl) {
        if (!(await MF.confirm('Eliminar refeição', 'Eliminar este registo de refeição?', 'Eliminar', true))) return;
        await MF.store.deleteMeal(+dl.dataset.mdel); MF.toast('Refeição eliminada.'); MF.refresh();
        return;
      }
      if (e.target.closest('#edit-goals')) {
        const r = await MF.modal({
          title: 'Objetivos diários', body: `<form class="form" novalidate>
            <div class="form-row">
              <div class="field"><label for="g-p">Proteína (g/dia)</label><input class="input" id="g-p" type="number" inputmode="numeric" min="20" max="400" value="${goals.protein ?? ''}"></div>
              <div class="field"><label for="g-k">Calorias (kcal/dia)</label><input class="input" id="g-k" type="number" inputmode="numeric" min="800" max="7000" value="${goals.kcal ?? ''}"></div>
            </div>
            <p class="hint">${sugg.protein ? `Sugestão calculada com os teus dados: <b>${sugg.protein} g</b> de proteína (≈2 g por kg de peso)${sugg.kcal ? ` e <b>${sugg.kcal} kcal</b> (gasto estimado + ~300 kcal para ganho de massa)` : '. Indica idade, altura e sexo no perfil para obteres uma sugestão de calorias'}.` : 'Regista o teu peso para obteres uma sugestão de proteína.'}
            Estas estimativas não substituem o aconselhamento de um nutricionista.</p></form>`,
          actions: [
            ...(sugg.protein ? [{ label: 'Usar sugestão', handler: async () => { await MF.store.saveGoals({}); return true; } }] : []),
            { label: 'Guardar', cls: 'btn-primary', type: 'submit', handler: async m => {
              const gp = MF.parseNum(m.querySelector('#g-p').value), gk = MF.parseNum(m.querySelector('#g-k').value);
              if (gp !== null && (gp < 20 || gp > 400)) { MF.toast('Proteína: entre 20 e 400 g.', 'error'); return false; }
              if (gk !== null && (gk < 800 || gk > 7000)) { MF.toast('Calorias: entre 800 e 7000 kcal.', 'error'); return false; }
              await MF.store.saveGoals({ protein: gp ?? undefined, kcal: gk ?? undefined });
              return true;
            } }]
        });
        if (r) { MF.toast('Objetivos atualizados.'); MF.refresh(); }
      }
    });
  };
})();
