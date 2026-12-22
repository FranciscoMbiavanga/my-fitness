/* MY FITNESS — Perfil do utilizador */
window.MF = window.MF || {}; MF.views = MF.views || {};

(function () {
  const opt = (list, val) => list.map(o => `<option ${o === val ? 'selected' : ''}>${MF.esc(o)}</option>`).join('');

  MF.views.profileForm = (p = {}) => `<form class="form" id="profile-form" novalidate>
    <div class="field"><label for="pf-name">Nome</label>
      <input class="input" id="pf-name" name="name" autocomplete="given-name" maxlength="40" value="${MF.esc(p.name || '')}" placeholder="O teu nome" required></div>
    <div class="form-row">
      <div class="field"><label for="pf-age">Idade</label>
        <input class="input" id="pf-age" name="age" type="number" inputmode="numeric" min="12" max="100" value="${p.age ?? ''}" placeholder="anos"></div>
      <div class="field"><label for="pf-sex">Sexo <span class="faint">(opcional)</span></label>
        <select class="input" id="pf-sex" name="sex">
          <option value="" ${!p.sex ? 'selected' : ''}>Prefiro não dizer</option>
          <option value="M" ${p.sex === 'M' ? 'selected' : ''}>Masculino</option>
          <option value="F" ${p.sex === 'F' ? 'selected' : ''}>Feminino</option>
        </select></div>
    </div>
    <div class="form-row">
      <div class="field"><label for="pf-height">Altura (cm)</label>
        <input class="input" id="pf-height" name="height" type="number" inputmode="decimal" min="100" max="250" step="0.5" value="${p.height ?? ''}" placeholder="ex.: cm"></div>
      <div class="field"><label for="pf-weight">Peso atual (kg)</label>
        <input class="input" id="pf-weight" name="weight" type="number" inputmode="decimal" min="30" max="300" step="0.1" value="${p.weight ?? ''}" placeholder="ex.: kg"></div>
    </div>
    <div class="form-row">
      <div class="field"><label for="pf-goal">Objetivo físico</label>
        <select class="input" id="pf-goal" name="goal">${opt(MF.GOALS, p.goal || MF.GOALS[0])}</select></div>
      <div class="field"><label for="pf-level">Nível de experiência</label>
        <select class="input" id="pf-level" name="level">${opt(MF.LEVELS, p.level || MF.LEVELS[0])}</select></div>
    </div>
    <div class="field"><label for="pf-start">Data de início dos treinos</label>
      <input class="input" id="pf-start" name="start" type="date" value="${p.start || ''}" max="${MF.dateKey()}"></div>
    <p class="err-text" id="pf-err" hidden></p>
  </form>`;

  /* Lê e valida o formulário. Devolve null se houver erros. */
  MF.views.readProfileForm = root => {
    const f = root.querySelector('#profile-form');
    const v = n => f.elements[n].value.trim();
    const errs = [];
    f.querySelectorAll('.invalid').forEach(i => i.classList.remove('invalid'));
    const bad = (n, msg) => { f.elements[n].classList.add('invalid'); errs.push(msg); };

    const name = v('name');
    if (!name) bad('name', 'Indica o teu nome.');
    const age = MF.parseNum(v('age'));
    if (age !== null && (age < 12 || age > 100 || !Number.isInteger(age))) bad('age', 'Idade inválida (12–100).');
    const height = MF.parseNum(v('height'));
    if (height !== null && (height < 100 || height > 250)) bad('height', 'Altura inválida (100–250 cm).');
    const weight = MF.parseNum(v('weight'));
    if (weight !== null && (weight < 30 || weight > 300)) bad('weight', 'Peso inválido (30–300 kg).');
    const start = v('start');
    if (start && start > MF.dateKey()) bad('start', 'A data de início não pode ser no futuro.');

    const err = root.querySelector('#pf-err');
    if (errs.length) { err.textContent = errs.join(' '); err.hidden = false; MF.toast(errs[0], 'error'); return null; }
    err.hidden = true;
    return { name, age, height, weight: weight !== null ? Math.round(weight * 10) / 10 : null, sex: v('sex'), goal: v('goal'), level: v('level'), start: start || null };
  };

  MF.views.profile = async (el) => {
    const p = MF.store.profile;
    if (!p) { return MF.views.onboarding(el); }
    const w = await MF.store.currentWeight();
    const sessions = await MF.store.sessions();
    const bmi = w && p.height ? w / Math.pow(p.height / 100, 2) : null;
    const daysTraining = p.start ? Math.max(0, Math.round((new Date() - MF.fromKey(p.start)) / 86400000)) : null;

    el.innerHTML = `
      <div class="page-head"><div><span class="eyebrow">Perfil</span><h1>O meu perfil</h1></div>
        <button class="btn btn-primary" id="edit-profile">${MF.icon('edit', 18)} Editar dados</button></div>

      <div class="two-col">
        <div>
          <div class="card">
            <div class="profile-head">
              <div class="profile-avatar">${MF.esc((p.name || '?').charAt(0).toUpperCase())}</div>
              <div><h2 style="font-size:20px">${MF.esc(p.name)}</h2>
                <p class="muted">${MF.esc(p.level || '')}${p.start ? ' · a treinar desde ' + MF.fmtDate(p.start, { day: 'numeric', month: 'long', year: 'numeric' }) : ''}</p></div>
            </div>
          </div>
          <div class="card">
            <div class="kv">
              <div class="k">Idade</div><div class="v">${p.age ? p.age + ' anos' : '—'}</div>
              <div class="k">Altura</div><div class="v">${p.height ? MF.num(p.height) + ' cm' : '—'}</div>
              <div class="k">Peso atual</div><div class="v">${w ? MF.num(w) + ' kg' : '—'}</div>
              <div class="k">IMC</div><div class="v">${bmi ? MF.num(bmi) : '—'}</div>
              <div class="k">Sexo</div><div class="v">${p.sex === 'M' ? 'Masculino' : p.sex === 'F' ? 'Feminino' : '—'}</div>
              <div class="k">Objetivo físico</div><div class="v accent">${MF.esc(p.goal || '—')}</div>
              <div class="k">Nível de experiência</div><div class="v">${MF.esc(p.level || '—')}</div>
              <div class="k">Data de início</div><div class="v">${p.start ? MF.fmtDate(p.start, { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—'}</div>
            </div>
          </div>
        </div>
        <div>
          <div class="card">
            <div class="grid grid-2">
              <div class="stat"><span class="stat-label">${MF.icon('dumbbell', 14)} Treinos realizados</span><span class="stat-value">${sessions.length}</span></div>
              <div class="stat"><span class="stat-label">${MF.icon('calendar', 14)} Dias desde o início</span><span class="stat-value">${daysTraining ?? '—'}</span></div>
            </div>
          </div>
          <div class="card">
            <h3 style="font-size:16px;margin-bottom:6px">Os teus dados</h3>
            <p class="muted" style="font-size:13px">Guardados localmente neste dispositivo (${MF.db.backend === 'indexeddb' ? 'IndexedDB' : 'localStorage'}). Faz cópias de segurança para não os perderes ao trocar de dispositivo ou limpar o navegador.</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">
              <button class="btn btn-ghost" id="export">${MF.icon('download', 18)} Exportar cópia</button>
              <label class="btn btn-ghost" for="import-file">${MF.icon('upload', 18)} Importar cópia</label>
              <input type="file" id="import-file" accept="application/json,.json" hidden>
            </div>
            <button class="btn btn-danger btn-block" id="wipe" style="margin-top:14px">${MF.icon('trash', 18)} Apagar todos os dados</button>
          </div>
        </div>
      </div>`;

    el.querySelector('#edit-profile').addEventListener('click', () => {
      MF.modal({
        title: 'Editar perfil', wide: true, body: MF.views.profileForm({ ...p, weight: w ?? p.weight }),
        actions: [{ label: 'Cancelar', value: null }, {
          label: 'Guardar', cls: 'btn-primary', type: 'submit', handler: async m => {
            const np = MF.views.readProfileForm(m);
            if (!np) return false;
            await MF.store.saveProfile(np);
            MF.toast('Perfil atualizado.');
            return true;
          }
        }]
      }).then(r => { if (r) MF.refresh(); });
    });

    el.querySelector('#export').addEventListener('click', async () => {
      try {
        const data = await MF.db.exportAll();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `myfitness-copia-${MF.dateKey()}.json`;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        MF.toast('Cópia de segurança exportada.');
      } catch (e) { MF.toast('Erro ao exportar: ' + e.message, 'error'); }
    });

    el.querySelector('#import-file').addEventListener('change', async e => {
      const file = e.target.files[0];
      e.target.value = '';
      if (!file) return;
      try {
        const data = JSON.parse(await file.text());
        if (!(await MF.confirm('Importar cópia', 'Os dados atuais serão substituídos pelos da cópia. Continuar?', 'Importar', true))) return;
        await MF.db.importAll(data);
        await MF.store.loadProfile();
        MF.toast('Dados importados com sucesso.');
        MF.go('inicio');
      } catch (err) { MF.toast(err instanceof SyntaxError ? 'Ficheiro JSON inválido.' : err.message, 'error'); }
    });

    el.querySelector('#wipe').addEventListener('click', async () => {
      if (!(await MF.confirm('Apagar todos os dados', 'Perfil, treinos, pesos e refeições serão eliminados permanentemente deste dispositivo. Esta ação não pode ser anulada.', 'Apagar tudo', true))) return;
      await MF.db.wipe();
      MF.store.profile = null;
      MF.toast('Todos os dados foram apagados.');
      MF.go('inicio');
    });
  };
})();
