/* MY FITNESS — camada de dados.
   Base de dados IndexedDB (no navegador), com recurso a localStorage caso o IndexedDB
   não esteja disponível (ex.: alguns modos privados). */
window.MF = window.MF || {};

(function () {
  const DB_NAME = 'myfitness';
  const DB_VERSION = 1;
  const STORES = {
    kv: { keyPath: 'key' },                       // perfil, definições, treino em curso
    weights: { keyPath: 'id', autoIncrement: true }, // registos de peso corporal
    sessions: { keyPath: 'id', autoIncrement: true },// treinos concluídos
    meals: { keyPath: 'id', autoIncrement: true }    // refeições
  };

  let idb = null;
  let backend = 'indexeddb';

  function openIDB() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) return reject(new Error('IndexedDB indisponível'));
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        Object.entries(STORES).forEach(([name, opts]) => {
          if (!db.objectStoreNames.contains(name)) {
            const s = db.createObjectStore(name, opts);
            if (name === 'meals' || name === 'weights' || name === 'sessions') s.createIndex('date', 'date');
          }
        });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(new Error('Base de dados bloqueada por outro separador'));
    });
  }

  function tx(store, mode, fn) {
    return new Promise((resolve, reject) => {
      const t = idb.transaction(store, mode);
      const s = t.objectStore(store);
      let result;
      const r = fn(s);
      if (r) r.onsuccess = () => { result = r.result; };
      t.oncomplete = () => resolve(result);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error || new Error('Transação cancelada'));
    });
  }

  /* --- Recurso localStorage --- */
  const LS = {
    read(store) { try { return JSON.parse(localStorage.getItem('mf_' + store) || '[]'); } catch { return []; } },
    write(store, rows) { localStorage.setItem('mf_' + store, JSON.stringify(rows)); },
    key(store) { return STORES[store].keyPath; }
  };

  const api = {
    get backend() { return backend; },

    async init() {
      try {
        idb = await openIDB();
      } catch (e) {
        console.warn('IndexedDB falhou, a usar localStorage:', e);
        backend = 'localstorage';
        try { localStorage.setItem('mf_test', '1'); localStorage.removeItem('mf_test'); }
        catch { throw new Error('O navegador não permite guardar dados neste modo. Desativa a navegação privada.'); }
      }
    },

    async get(store, key) {
      if (backend === 'indexeddb') return tx(store, 'readonly', s => s.get(key));
      return LS.read(store).find(r => r[LS.key(store)] === key);
    },

    async getAll(store) {
      if (backend === 'indexeddb') return (await tx(store, 'readonly', s => s.getAll())) || [];
      return LS.read(store);
    },

    /* Insere ou atualiza; devolve a chave. */
    async put(store, value) {
      const v = JSON.parse(JSON.stringify(value));
      if (backend === 'indexeddb') {
        if (STORES[store].autoIncrement && (v.id === undefined || v.id === null)) delete v.id;
        return tx(store, 'readwrite', s => s.put(v));
      }
      const rows = LS.read(store);
      const k = LS.key(store);
      if (STORES[store].autoIncrement && (v[k] === undefined || v[k] === null)) {
        v[k] = rows.reduce((m, r) => Math.max(m, r[k]), 0) + 1;
      }
      const i = rows.findIndex(r => r[k] === v[k]);
      if (i >= 0) rows[i] = v; else rows.push(v);
      LS.write(store, rows);
      return v[k];
    },

    async del(store, key) {
      if (backend === 'indexeddb') return tx(store, 'readwrite', s => s.delete(key));
      const k = LS.key(store);
      LS.write(store, LS.read(store).filter(r => r[k] !== key));
    },

    async clear(store) {
      if (backend === 'indexeddb') return tx(store, 'readwrite', s => s.clear());
      LS.write(store, []);
    },

    /* Atalhos para a tabela chave-valor */
    async kvGet(key, fallback = null) { const r = await api.get('kv', key); return r ? r.value : fallback; },
    async kvSet(key, value) { return api.put('kv', { key, value }); },
    async kvDel(key) { return api.del('kv', key); },

    /* Cópia de segurança */
    async exportAll() {
      const out = { app: 'MY FITNESS', version: DB_VERSION, exportedAt: new Date().toISOString() };
      for (const s of Object.keys(STORES)) out[s] = await api.getAll(s);
      return out;
    },
    async importAll(data) {
      if (!data || data.app !== 'MY FITNESS') throw new Error('Ficheiro inválido: não é uma cópia de segurança da MY FITNESS.');
      for (const s of Object.keys(STORES)) {
        if (!Array.isArray(data[s])) continue;
        await api.clear(s);
        for (const row of data[s]) await api.put(s, row);
      }
    },
    async wipe() { for (const s of Object.keys(STORES)) await api.clear(s); }
  };

  MF.db = api;
})();
