/* MY FITNESS — lógica de domínio sobre a base de dados. */
window.MF = window.MF || {};

(function () {
  const db = () => MF.db;
  const byDate = (a, b) => (a.date === b.date ? (a.id || 0) - (b.id || 0) : a.date < b.date ? -1 : 1);

  const store = {
    profile: null,

    async loadProfile() { store.profile = await db().kvGet('profile'); return store.profile; },

    /* Guarda o perfil. Se o peso mudar, regista-o no histórico de peso (hoje). */
    async saveProfile(p) {
      const prev = store.profile;
      await db().kvSet('profile', p);
      store.profile = p;
      if (p.weight && (!prev || prev.weight !== p.weight)) await store.upsertWeightForDate(MF.dateKey(), p.weight, true);
    },

    /* ---------- Peso corporal ---------- */
    async weights() { return (await db().getAll('weights')).sort(byDate); },
    async upsertWeightForDate(date, kg, fromProfile = false) {
      const all = await store.weights();
      const existing = all.find(w => w.date === date);
      await db().put('weights', { ...(existing || {}), date, kg });
      if (!fromProfile) await store.syncProfileWeight();
    },
    async saveWeight(entry) { await db().put('weights', entry); await store.syncProfileWeight(); },
    async deleteWeight(id) { await db().del('weights', id); await store.syncProfileWeight(); },
    /* O peso do perfil acompanha o registo mais recente. */
    async syncProfileWeight() {
      const all = await store.weights();
      if (!store.profile) return;
      const last = all[all.length - 1];
      if (last && store.profile.weight !== last.kg) {
        store.profile = { ...store.profile, weight: last.kg };
        await db().kvSet('profile', store.profile);
      }
    },
    async currentWeight() {
      const all = await store.weights();
      if (all.length) return all[all.length - 1].kg;
      return store.profile?.weight ?? null;
    },

    /* ---------- Treinos ---------- */
    async sessions() { return (await db().getAll('sessions')).sort((a, b) => (a.startedAt || 0) - (b.startedAt || 0)); },
    async saveSession(s) { return db().put('sessions', s); },
    async deleteSession(id) { return db().del('sessions', id); },
    async getSession(id) { return db().get('sessions', id); },

    sessionStats(s) {
      let sets = 0, volume = 0, exDone = 0, maxKg = 0;
      s.exercises.forEach(e => {
        const d = e.sets.filter(x => x.done);
        if (d.length) exDone++;
        sets += d.length;
        d.forEach(x => { if (x.kg) { volume += x.kg * (x.reps || 0); maxKg = Math.max(maxKg, x.kg); } });
      });
      return { sets, volume, exDone, maxKg };
    },

    /* Últimas cargas usadas num exercício (para pré-preencher). */
    async lastSetsFor(exId) {
      const all = await store.sessions();
      for (let i = all.length - 1; i >= 0; i--) {
        const e = all[i].exercises.find(x => x.ex === exId && x.sets.some(s => s.done));
        if (e) return e.sets;
      }
      return null;
    },

    /* Evolução da carga máxima por exercício. */
    async loadHistory(exId) {
      const all = await store.sessions();
      const out = [];
      all.forEach(s => {
        const e = s.exercises.find(x => x.ex === exId);
        if (!e) return;
        const kgs = e.sets.filter(x => x.done && x.kg).map(x => x.kg);
        if (kgs.length) out.push({ date: s.date, value: Math.max(...kgs) });
      });
      return out;
    },

    async trainedExercises() {
      const all = await store.sessions();
      const set = new Set();
      all.forEach(s => s.exercises.forEach(e => { if (e.sets.some(x => x.done && x.kg)) set.add(e.ex); }));
      return [...set];
    },

    weekRange(offset = 0) {
      const start = MF.addDays(MF.weekStart(), offset * 7);
      return { start: MF.dateKey(start), end: MF.dateKey(MF.addDays(start, 6)), startDate: start };
    },
    async sessionsInWeek(offset = 0) {
      const { start, end } = store.weekRange(offset);
      return (await store.sessions()).filter(s => s.date >= start && s.date <= end);
    },

    /* ---------- Treino em curso ---------- */
    async getActive() { return db().kvGet('active'); },
    async setActive(a) { return db().kvSet('active', a); },
    async clearActive() { return db().kvDel('active'); },

    /* ---------- Alimentação ---------- */
    async meals() { return (await db().getAll('meals')).sort(byDate); },
    async mealsOn(date) { return (await store.meals()).filter(m => m.date === date); },
    async saveMeal(m) { return db().put('meals', m); },
    async deleteMeal(id) { return db().del('meals', id); },
    totals(meals) {
      return meals.reduce((t, m) => ({ kcal: t.kcal + (m.kcal || 0), p: t.p + (m.p || 0), c: t.c + (m.c || 0), f: t.f + (m.f || 0) }), { kcal: 0, p: 0, c: 0, f: 0 });
    },
    async goals() { return (await db().kvGet('goals')) || {}; },
    async saveGoals(g) { return db().kvSet('goals', g); },

    /* Recomendações calculadas a partir dos dados do utilizador (não são valores fictícios). */
    suggestedGoals(p, weight) {
      if (!weight) return {};
      const protein = Math.round(weight * 2); // ~1,6–2,2 g/kg para hipertrofia
      let kcal = null;
      if (p && p.height && p.age && p.sex) {
        const bmr = 10 * weight + 6.25 * p.height - 5 * p.age + (p.sex === 'M' ? 5 : -161); // Mifflin-St Jeor
        kcal = Math.round((bmr * 1.55 + 300) / 10) * 10; // atividade moderada + ligeiro excedente
      }
      return { protein, kcal };
    }
  };

  MF.store = store;
})();
