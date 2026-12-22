/* MY FITNESS — arranque, navegação e router. */
window.MF = window.MF || {};

(function () {
  const NAV = [
    { route: 'inicio', label: 'Início', icon: 'home' },
    { route: 'treinos', label: 'Os meus treinos', short: 'Treinos', icon: 'dumbbell' },
    { route: 'biblioteca', label: 'Biblioteca de exercícios', short: 'Exercícios', icon: 'library' },
    { route: 'progresso', label: 'Progresso', icon: 'chart' },
    { route: 'alimentacao', label: 'Alimentação', icon: 'apple' },
    { route: 'perfil', label: 'Perfil', icon: 'user' }
  ];

  let cleanup = null;
  let renderToken = 0;

  function renderNav() {
    document.getElementById('side-nav').innerHTML = NAV.map(n =>
      `<a href="#/${n.route}" data-route="${n.route}">${MF.icon(n.icon, 20)}<span>${n.label}</span></a>`).join('');
    document.getElementById('bottom-nav').innerHTML = NAV.map(n =>
      `<a href="#/${n.route}" data-route="${n.route}" aria-label="${n.label}">${MF.icon(n.icon, 22)}<span>${n.short || n.label}</span></a>`).join('');
  }

  function setActiveNav(route) {
    document.querySelectorAll('[data-route]').forEach(a => {
      const on = a.dataset.route === route;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  async function updateSideFoot() {
    const p = MF.store.profile;
    document.getElementById('side-foot').innerHTML = p
      ? `<div class="chip chip-accent">${MF.icon('target', 14)} ${MF.esc(p.goal || 'Ganhar massa muscular')}</div>`
      : '';
  }

  /* Re-renderiza a vista atual mantendo a posição de scroll (após guardar/eliminar registos). */
  let keepScroll = false;
  MF.refresh = () => { keepScroll = true; return route(); };

  MF.go = path => { if (location.hash === '#/' + path) route(); else location.hash = '#/' + path; };

  async function route() {
    const token = ++renderToken;
    const hash = location.hash.replace(/^#\/?/, '') || 'inicio';
    const [name, ...params] = hash.split('/');
    const view = document.getElementById('view');

    if (typeof cleanup === 'function') { try { cleanup(); } catch (e) { console.error(e); } }
    cleanup = null;

    // Sem perfil → configuração inicial
    if (!MF.store.profile && name !== 'perfil') {
      setActiveNav('perfil');
      document.body.classList.remove('in-workout');
      view.innerHTML = '';
      cleanup = await MF.views.onboarding(view);
      return;
    }

    const views = {
      inicio: MF.views.dashboard, treinos: MF.views.plan, biblioteca: MF.views.library,
      treino: MF.views.workout, resumo: MF.views.summary, progresso: MF.views.progress,
      alimentacao: MF.views.nutrition, perfil: MF.views.profile
    };
    const fn = views[name];
    if (!fn) { location.hash = '#/inicio'; return; }

    const navRoute = name === 'treino' || name === 'resumo' ? 'treinos' : name;
    setActiveNav(navRoute);
    document.body.classList.toggle('in-workout', name === 'treino');

    view.classList.remove('view'); void view.offsetWidth; view.classList.add('view');
    try {
      const html = document.createElement('div');
      const c = await fn(html, params.map(decodeURIComponent));
      if (token !== renderToken) { if (typeof c === 'function') c(); return; } // navegação entretanto mudou
      view.replaceChildren(html); // o contentor (com os seus listeners) passa a ser a vista
      cleanup = c;
    } catch (err) {
      console.error(err);
      view.innerHTML = `<div class="card empty">${MF.icon('alert', 32)}<p><b>Ocorreu um erro ao abrir esta página.</b></p>
        <p class="muted" style="margin-top:6px">${MF.esc(err.message || err)}</p>
        <button class="btn btn-ghost" onclick="location.reload()">Recarregar</button></div>`;
    }
    updateSideFoot();
    if (!keepScroll) window.scrollTo({ top: 0 });
    keepScroll = false;
  }

  MF.route = route;
  MF.views = MF.views || {};

  /* ---------- Configuração inicial (sem dados fictícios: o utilizador introduz os seus) ---------- */
  MF.views.onboarding = async (el) => {
    el.innerHTML = `<div class="onboard view">
      <div class="brand"><span class="brand-mark lg">MF</span></div>
      <h1>Bem-vindo à MY FITNESS</h1>
      <p>Vamos criar o teu perfil para personalizar os treinos, a alimentação e o acompanhamento da tua evolução.</p>
      <div class="card">${MF.views.profileForm({ goal: 'Ganhar massa muscular', level: 'Iniciante', start: MF.dateKey() })}
        <button class="btn btn-primary btn-lg btn-block" id="ob-save" style="margin-top:18px">Começar ${MF.icon('chevronR', 18)}</button>
      </div>
      <p class="hint" style="text-align:center;margin-top:14px">Os teus dados ficam guardados apenas neste dispositivo.</p>
    </div>`;
    el.querySelector('#ob-save').addEventListener('click', async () => {
      const p = MF.views.readProfileForm(el);
      if (!p) return;
      try {
        await MF.store.saveProfile(p);
        MF.toast(`Perfil criado. Bons treinos, ${p.name}!`);
        location.hash = '#/inicio';
        route();
      } catch (e) { MF.toast('Não foi possível guardar o perfil: ' + e.message, 'error'); }
    });
  };

  /* ---------- Arranque ---------- */
  async function boot() {
    renderNav();
    try {
      await MF.db.init();
      await MF.store.loadProfile();
    } catch (e) {
      document.getElementById('view').innerHTML = `<div class="card empty">${MF.icon('alert', 32)}<p><b>Não foi possível abrir a base de dados.</b></p><p class="muted">${MF.esc(e.message)}</p></div>`;
      return;
    }
    if (MF.db.backend !== 'indexeddb') MF.toast('A guardar dados em modo de compatibilidade (localStorage).', 'info');
    window.addEventListener('hashchange', route);
    window.addEventListener('offline', () => MF.toast('Estás sem internet. Os teus registos continuam a ser guardados; os vídeos precisam de ligação.', 'info'));
    route();

    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('sw.js').catch(err => console.warn('Service worker não registado:', err));
    }
  }

  window.addEventListener('error', e => console.error('Erro:', e.error || e.message));
  window.addEventListener('unhandledrejection', e => { console.error(e.reason); MF.toast('Ocorreu um erro inesperado: ' + (e.reason?.message || e.reason), 'error'); });

  document.addEventListener('DOMContentLoaded', boot);
})();
