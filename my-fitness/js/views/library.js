/* MY FITNESS — Biblioteca de exercícios */
window.MF = window.MF || {}; MF.views = MF.views || {};

(function () {
  /* Em que dias e com que prescrição aparece cada exercício */
  MF.prescriptions = exId => {
    const out = [];
    MF.WEEK_ORDER.forEach(i => MF.PLAN[i].items.forEach(it => { if (it.ex === exId) out.push({ day: MF.PLAN[i], it }); }));
    return out;
  };
  const restLabel = s => !s ? '—' : s >= 60 ? (s % 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s / 60} min`) : `${s} s`;
  MF.restLabel = restLabel;

  MF.exerciseCard = (id, { open = false } = {}) => {
    const ex = MF.EXERCISES[id];
    const pres = MF.prescriptions(id);
    const main = pres[0]?.it;
    return `<article class="card ex-card" data-card="${id}">
      ${MF.videoBlock(id)}
      <div class="ex-card-body">
        <div class="tags"><span class="chip chip-accent">${MF.icon('muscle', 13)} ${MF.esc(ex.muscle)}</span>
          ${pres.map(p => `<span class="chip">${p.day.short}</span>`).join('')}</div>
        <h3>${MF.esc(ex.name)}</h3>
        <div class="facts">
          <div class="fact"><b>${main ? (ex.type === 'reps' ? main.sets : '—') : '—'}</b><span>Séries</span></div>
          <div class="fact"><b>${main ? MF.esc(main.reps) : '—'}</b><span>${ex.type === 'time' ? 'Duração' : 'Repetições'}</span></div>
          <div class="fact"><b>${restLabel(ex.rest)}</b><span>Descanso</span></div>
        </div>
        ${pres.length > 1 ? `<p class="hint">${pres.map(p => `${p.day.day}: ${MF.esc(MF.setsLabel(p.it))}`).join(' · ')}</p>` : ''}
        <details ${open ? 'open' : ''}>
          <summary>${MF.icon('info', 15)} Execução e erros comuns</summary>
          <p class="block-label">Músculo principal</p>
          <p class="how">${MF.esc(ex.muscle)}${ex.secondary && ex.secondary !== '—' ? ` <span class="muted">· secundários: ${MF.esc(ex.secondary)}</span>` : ''}</p>
          <p class="block-label">Execução correta</p>
          <p class="how">${MF.esc(ex.how)}</p>
          <p class="block-label">Erros mais comuns</p>
          <ul class="mistakes">${ex.mistakes.map(m => `<li>${MF.icon('alert', 14)}<span>${MF.esc(m)}</span></li>`).join('')}</ul>
        </details>
      </div>
    </article>`;
  };

  MF.showExercise = id => {
    if (!MF.EXERCISES[id]) return MF.toast('Exercício não encontrado.', 'error');
    MF.modal({ title: MF.EXERCISES[id].name, wide: true, body: `<div class="modal-ex">${MF.exerciseCard(id, { open: true })}</div>` });
  };

  MF.views.library = async (el, params) => {
    const groups = ['Todos', ...new Set(Object.values(MF.EXERCISES).map(e => e.group))];
    let filter = 'Todos', q = '';

    el.innerHTML = `
      <div class="page-head"><div><span class="eyebrow">${Object.keys(MF.EXERCISES).length} exercícios · vídeos demonstrativos</span>
        <h1>Biblioteca de exercícios</h1><p>Consulta a execução correta de cada exercício do teu plano, a qualquer momento.</p></div></div>
      <div class="search">${MF.icon('search', 18)}<input class="input" type="search" id="lib-q" placeholder="Pesquisar exercício ou músculo…" aria-label="Pesquisar exercício"></div>
      <div class="filters" role="tablist">${groups.map(g => `<button class="filter ${g === 'Todos' ? 'active' : ''}" data-f="${g}" role="tab">${g}</button>`).join('')}</div>
      <div class="lib-grid" id="lib-grid"></div>
      <p class="hint" style="margin-top:18px">${MF.icon('info', 14)} Vídeos do YouTube, incorporados em modo de privacidade reforçada e carregados apenas quando tocas para reproduzir. Se a reprodução incorporada falhar, usa “Abrir no YouTube”.</p>`;

    const grid = el.querySelector('#lib-grid');
    const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const render = () => {
      const ids = Object.keys(MF.EXERCISES).filter(id => {
        const e = MF.EXERCISES[id];
        return (filter === 'Todos' || e.group === filter) && (!q || norm(e.name + ' ' + e.muscle + ' ' + e.secondary).includes(norm(q)));
      });
      grid.innerHTML = ids.length ? ids.map(id => MF.exerciseCard(id)).join('') : `<div class="card empty" style="grid-column:1/-1">${MF.icon('search', 28)}<p>Nenhum exercício encontrado.</p></div>`;
    };
    render();

    el.querySelector('#lib-q').addEventListener('input', e => { q = e.target.value.trim(); render(); });
    el.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => {
      filter = b.dataset.f;
      el.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('active', x === b));
      render();
    }));

    if (params[0]) setTimeout(() => MF.showExercise(params[0]), 50);
  };
})();
