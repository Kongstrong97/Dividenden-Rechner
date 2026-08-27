/* =========================================================
   Mallorca Lieblingsorte – App-Logik
   Lokal-first: alles wird sofort auf dem Gerät gespeichert.
   Optional: automatische Cloud-Sync über Supabase (geräteübergreifend).
   ========================================================= */
(function () {
  'use strict';

  // ---------- Kategorien ----------
  const CATS = [
    { id: 'restaurant', label: 'Restaurants',  icon: '🍽️' },
    { id: 'strand',     label: 'Strände',      icon: '🏖️' },
    { id: 'ausflug',    label: 'Ausflüge',     icon: '⛰️' },
    { id: 'shopping',   label: 'Shopping',     icon: '🛍️' },
    { id: 'bar',        label: 'Bars',         icon: '🍹' },
    { id: 'tipp',       label: 'Tipps',        icon: '📌' },
  ];
  const CAT_MAP = Object.fromEntries(CATS.map(c => [c.id, c]));
  const CAT_ORDER = CATS.map(c => c.id);

  const LS_DATA = 'mallorca.places.v1';
  const LS_CFG  = 'mallorca.sync.v1';
  const TABLE   = 'mallorca_places';

  // ---------- State ----------
  let items = [];            // alle Einträge (inkl. soft-deleted)
  let view = 'home';         // 'home' | 'favorites' | 'all' | <kategorie-id>
  let query = '';
  let editingId = null;
  let pendingPhoto = undefined; // undefined = unverändert, null = entfernt, string = neues dataURL
  let supa = null;           // Supabase-Client
  let supaReady = false;

  // ---------- kleine Helfer ----------
  const $ = sel => document.querySelector(sel);
  const uid = () => 'p-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  const nowISO = () => new Date().toISOString();
  const esc = s => (s == null ? '' : String(s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), 2200);
  }

  // ---------- Persistenz (lokal) ----------
  function loadLocal() {
    try {
      const raw = localStorage.getItem(LS_DATA);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore */ }
    return null;
  }
  function saveLocal() {
    try { localStorage.setItem(LS_DATA, JSON.stringify(items)); }
    catch (e) { toast('Speicher voll – evtl. Foto verkleinern'); }
  }

  function seed() {
    const t = nowISO();
    return (window.MALLORCA_SEED || []).map(s => ({
      id: s.id || uid(),
      name: s.name,
      category: CAT_MAP[s.category] ? s.category : 'tipp',
      area: s.area || '',
      notes: s.notes || '',
      favorite: !!s.favorite,
      photo: s.photo || null,
      createdAt: t,
      updatedAt: t,
      deleted: false,
    }));
  }

  // ---------- Rendering ----------
  const activeItems = () => items.filter(i => !i.deleted);
  const catCount = cid => activeItems().filter(i => i.category === cid).length;
  const favCount = () => activeItems().filter(i => i.favorite).length;

  function visibleItems() {
    let list = activeItems();
    if (query) {
      const q = query.toLowerCase();
      return list.filter(i =>
        (i.name || '').toLowerCase().includes(q) ||
        (i.area || '').toLowerCase().includes(q) ||
        (i.notes || '').toLowerCase().includes(q));
    }
    if (view === 'favorites') return list.filter(i => i.favorite);
    if (view === 'all') return list;
    if (view === 'home') return list;              // Home rendert Kacheln, nicht diese Liste
    return list.filter(i => i.category === view);  // einzelne Kategorie
  }

  function sortItems(list) {
    return list.slice().sort((a, b) => {
      if (!!b.favorite !== !!a.favorite) return b.favorite ? 1 : -1;
      return (a.name || '').localeCompare(b.name || '', 'de');
    });
  }

  function mapsUrl(i) {
    const q = encodeURIComponent([i.name, i.area, 'Mallorca'].filter(Boolean).join(' '));
    return 'https://www.google.com/maps/search/?api=1&query=' + q;
  }

  function cardHTML(i) {
    const cat = CAT_MAP[i.category] || CAT_MAP.tipp;
    const photo = i.photo
      ? `<img class="card__photo" src="${esc(i.photo)}" alt="${esc(i.name)}" loading="lazy">` : '';
    const area = i.area
      ? `<div class="card__area">📍 ${esc(i.area)}</div>` : '';
    const notes = i.notes
      ? `<div class="card__notes">${esc(i.notes)}</div>` : '';
    return `<article class="card" data-id="${esc(i.id)}">
      ${photo}
      <div class="card__body">
        <div class="card__top">
          <h3 class="card__name">${esc(i.name)}</h3>
          ${i.favorite ? '<span class="card__star" title="Favorit">⭐</span>' : ''}
        </div>
        <span class="badge" data-cat="${cat.id}">${cat.icon} ${cat.label}</span>
        ${area}
        ${notes}
        <div class="card__actions">
          <a class="linkbtn linkbtn--map" href="${mapsUrl(i)}" target="_blank" rel="noopener">🗺️ Auf Karte</a>
          <button class="linkbtn" data-edit="${esc(i.id)}">✏️ Bearbeiten</button>
        </div>
      </div>
    </article>`;
  }

  // Startseite mit großen Kategorie-Kacheln
  function renderHome() {
    const home = $('#home');
    const total = activeItems().length;
    const fav = favCount();
    let html = '';

    if (fav) {
      html += `<button class="tile tile--fav tile--wide" data-view="favorites">
        <span class="tile__icon">⭐</span>
        <span class="tile__label">Favoriten</span>
        <span class="tile__count">${fav}</span>
      </button>`;
    }

    html += '<div class="tiles">';
    for (const c of CATS) {
      const n = catCount(c.id);
      html += `<button class="tile" data-cat="${c.id}" data-view="${c.id}">
        <span class="tile__icon">${c.icon}</span>
        <span class="tile__label">${c.label}</span>
        <span class="tile__count">${n}</span>
      </button>`;
    }
    html += '</div>';

    html += `<button class="tile tile--all tile--wide" data-view="all">
      <span class="tile__icon">✨</span>
      <span class="tile__label">Alle Orte anzeigen</span>
      <span class="tile__count">${total}</span>
    </button>`;

    home.innerHTML = html;
  }

  // Listen-/Suchansicht
  function renderList() {
    const container = $('#list');
    const empty = $('#empty');
    const list = sortItems(visibleItems());
    const grouped = (view === 'all' || query); // gruppierte Überschriften anzeigen

    if (!list.length) {
      container.innerHTML = '';
      empty.hidden = false;
      empty.innerHTML = query
        ? 'Keine Treffer für „' + esc(query) + '“.'
        : 'Hier ist noch nichts. Tippe unten auf <strong>+</strong>, um etwas hinzuzufügen.';
      return;
    }
    empty.hidden = true;

    if (grouped) {
      let html = '';
      for (const cid of CAT_ORDER) {
        const group = list.filter(i => i.category === cid);
        if (!group.length) continue;
        const cat = CAT_MAP[cid];
        html += `<h2 class="group-title">${cat.icon} ${cat.label}
          <span class="count">${group.length}</span></h2>`;
        html += group.map(cardHTML).join('');
      }
      container.innerHTML = html;
    } else {
      container.innerHTML = list.map(cardHTML).join('');
    }
  }

  // Hauptrouter: entscheidet zwischen Home-Kacheln und Liste
  function render() {
    const onHome = (view === 'home' && !query);
    $('#home').hidden = !onHome;
    $('#list').hidden = onHome;
    $('#empty').hidden = true;

    const back = $('#backbar');
    if (onHome) {
      back.hidden = true;
      renderHome();
    } else {
      back.hidden = false;
      let title = 'Alle Orte';
      if (query) title = 'Suche';
      else if (view === 'favorites') title = '⭐ Favoriten';
      else if (CAT_MAP[view]) title = CAT_MAP[view].icon + ' ' + CAT_MAP[view].label;
      $('#backTitle').textContent = title;
      renderList();
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    $('#countInfo').textContent = activeItems().length + ' Orte gespeichert';
  }

  // Navigation
  function goTo(v) {
    view = v;
    if (v !== 'home') { const s = $('#search'); if (s) s.value = ''; query = ''; }
    try { history.pushState({ view: v }, ''); } catch (e) {}
    render();
  }
  function goHome() {
    view = 'home'; query = '';
    const s = $('#search'); if (s) s.value = '';
    render();
  }

  function buildCategorySelect() {
    $('#categorySelect').innerHTML = CATS.map(c =>
      `<option value="${c.id}">${c.icon} ${c.label}</option>`).join('');
  }

  // ---------- Foto: verkleinern ----------
  function resizePhoto(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const MAX = 1200;
          let { width: w, height: h } = img;
          if (w > MAX || h > MAX) {
            const r = Math.min(MAX / w, MAX / h);
            w = Math.round(w * r); h = Math.round(h * r);
          }
          const cv = document.createElement('canvas');
          cv.width = w; cv.height = h;
          cv.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(cv.toDataURL('image/jpeg', 0.72));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // ---------- Formular ----------
  const formDialog = $('#formDialog');

  function openForm(id) {
    editingId = id || null;
    pendingPhoto = undefined;
    const form = $('#placeForm');
    form.reset();
    const preview = $('#photoPreview');
    const removeBtn = $('#photoRemove');

    if (id) {
      const it = items.find(x => x.id === id);
      $('#formTitle').textContent = 'Ort bearbeiten';
      form.name.value = it.name || '';
      form.category.value = it.category || 'tipp';
      form.area.value = it.area || '';
      form.notes.value = it.notes || '';
      form.favorite.checked = !!it.favorite;
      $('#deleteBtn').hidden = false;
      if (it.photo) {
        preview.src = it.photo; preview.hidden = false; removeBtn.hidden = false;
      } else { preview.hidden = true; removeBtn.hidden = true; }
    } else {
      $('#formTitle').textContent = 'Neuer Ort';
      form.category.value = filterCat !== 'all' ? filterCat : 'restaurant';
      $('#deleteBtn').hidden = true;
      preview.hidden = true; removeBtn.hidden = true;
    }
    if (typeof formDialog.showModal === 'function') formDialog.showModal();
    else formDialog.setAttribute('open', '');
  }

  function closeForm() {
    if (formDialog.open) formDialog.close();
    else formDialog.removeAttribute('open');
  }

  async function onPhotoChange(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const dataUrl = await resizePhoto(file);
      pendingPhoto = dataUrl;
      const preview = $('#photoPreview');
      preview.src = dataUrl; preview.hidden = false;
      $('#photoRemove').hidden = false;
    } catch (err) {
      toast('Foto konnte nicht geladen werden');
    }
  }

  function removePhoto() {
    pendingPhoto = null;
    $('#photoPreview').hidden = true;
    $('#photoPreview').removeAttribute('src');
    $('#photoRemove').hidden = true;
    $('#photoInput').value = '';
  }

  function submitForm(e) {
    e.preventDefault();
    const form = $('#placeForm');
    const name = form.name.value.trim();
    if (!name) { toast('Bitte einen Namen eingeben'); return; }

    const t = nowISO();
    if (editingId) {
      const it = items.find(x => x.id === editingId);
      it.name = name;
      it.category = form.category.value;
      it.area = form.area.value.trim();
      it.notes = form.notes.value.trim();
      it.favorite = form.favorite.checked;
      if (pendingPhoto !== undefined) it.photo = pendingPhoto; // null oder neues Bild
      it.updatedAt = t;
      persistAndSync(it);
      toast('Gespeichert ✓');
    } else {
      const it = {
        id: uid(), name,
        category: form.category.value,
        area: form.area.value.trim(),
        notes: form.notes.value.trim(),
        favorite: form.favorite.checked,
        photo: pendingPhoto || null,
        createdAt: t, updatedAt: t, deleted: false,
      };
      items.push(it);
      persistAndSync(it);
      toast('Hinzugefügt ✓');
    }
    closeForm();
    render();
  }

  function deleteCurrent() {
    if (!editingId) return;
    if (!confirm('Diesen Ort wirklich löschen?')) return;
    const it = items.find(x => x.id === editingId);
    if (it) {
      it.deleted = true;
      it.updatedAt = nowISO();
      persistAndSync(it);
    }
    closeForm();
    render();
    toast('Gelöscht');
  }

  // ---------- Speichern + (optional) Cloud ----------
  function persistAndSync(item) {
    saveLocal();
    if (supaReady && item) pushItem(item);
  }

  // =========================================================
  //  SUPABASE-SYNC
  // =========================================================
  function getConfig() {
    let cfg = {};
    try { cfg = JSON.parse(localStorage.getItem(LS_CFG) || '{}'); } catch (e) {}
    const url = (cfg.url || (window.MALLORCA_CONFIG && window.MALLORCA_CONFIG.SUPABASE_URL) || '').trim();
    const key = (cfg.key || (window.MALLORCA_CONFIG && window.MALLORCA_CONFIG.SUPABASE_ANON_KEY) || '').trim();
    return { url, key };
  }

  function setStatus(text, cls) {
    const el = $('#syncStatus');
    el.textContent = text;
    el.classList.remove('is-synced', 'is-error');
    if (cls) el.classList.add(cls);
  }

  async function initSync(showMsg) {
    const { url, key } = getConfig();
    if (!url || !key) { setStatus('Lokal gespeichert'); return; }

    setStatus('Verbinde …');
    try {
      const mod = await import('https://esm.sh/@supabase/supabase-js@2');
      supa = mod.createClient(url, key, { auth: { persistSession: false } });
      await pullAndMerge();
      supaReady = true;
      subscribeRealtime();
      setStatus('Synchronisiert ✓', 'is-synced');
      if (showMsg) settingsMsg('Verbunden! Deine Orte sind jetzt geräteübergreifend synchron.', 'ok');
    } catch (err) {
      supaReady = false;
      setStatus('Sync-Fehler – lokal aktiv', 'is-error');
      if (showMsg) settingsMsg('Verbindung fehlgeschlagen: ' + (err && err.message ? err.message : err) +
        '. Läuft weiter lokal. Bitte URL/Key und die Tabelle prüfen (siehe README).', 'err');
      console.error('[sync]', err);
    }
  }

  function rowFromItem(i) {
    return {
      id: i.id, name: i.name, category: i.category, area: i.area,
      notes: i.notes, favorite: !!i.favorite, photo: i.photo || null,
      created_at: i.createdAt, updated_at: i.updatedAt, deleted: !!i.deleted,
    };
  }
  function itemFromRow(r) {
    return {
      id: r.id, name: r.name, category: r.category, area: r.area || '',
      notes: r.notes || '', favorite: !!r.favorite, photo: r.photo || null,
      createdAt: r.created_at || nowISO(), updatedAt: r.updated_at || nowISO(),
      deleted: !!r.deleted,
    };
  }

  async function pushItem(item) {
    if (!supa) return;
    try {
      const { error } = await supa.from(TABLE).upsert(rowFromItem(item), { onConflict: 'id' });
      if (error) throw error;
    } catch (err) {
      console.error('[push]', err);
      setStatus('Offline – wird später gesynct', 'is-error');
    }
  }

  async function pushAllLocal() {
    if (!supa || !items.length) return;
    const rows = items.map(rowFromItem);
    const { error } = await supa.from(TABLE).upsert(rows, { onConflict: 'id' });
    if (error) throw error;
  }

  // Remote holen und mit lokal zusammenführen (jüngeres updated_at gewinnt)
  async function pullAndMerge() {
    const { data, error } = await supa.from(TABLE).select('*');
    if (error) throw error;
    const remote = data || [];
    const byId = new Map(items.map(i => [i.id, i]));
    let changedLocal = false;

    for (const r of remote) {
      const local = byId.get(r.id);
      const remoteItem = itemFromRow(r);
      if (!local) { byId.set(r.id, remoteItem); items.push(remoteItem); changedLocal = true; }
      else if (new Date(remoteItem.updatedAt) > new Date(local.updatedAt)) {
        Object.assign(local, remoteItem); changedLocal = true;
      }
    }
    if (changedLocal) { saveLocal(); render(); }

    // Lokale Einträge, die es remote noch nicht/älter gibt, hochschieben
    const remoteById = new Map(remote.map(r => [r.id, r]));
    const toPush = items.filter(i => {
      const r = remoteById.get(i.id);
      return !r || new Date(i.updatedAt) > new Date(r.updated_at || 0);
    });
    if (toPush.length) {
      const { error: e2 } = await supa.from(TABLE).upsert(toPush.map(rowFromItem), { onConflict: 'id' });
      if (e2) throw e2;
    }
  }

  let channel = null;
  function subscribeRealtime() {
    try {
      if (channel) supa.removeChannel(channel);
      channel = supa.channel('mallorca-changes')
        .on('postgres_changes', { event: '*', schema: 'public', table: TABLE }, payload => {
          const r = payload.new || payload.old;
          if (!r || !r.id) return;
          const incoming = itemFromRow(r);
          const local = items.find(x => x.id === incoming.id);
          if (!local) { items.push(incoming); saveLocal(); render(); }
          else if (new Date(incoming.updatedAt) >= new Date(local.updatedAt)) {
            Object.assign(local, incoming); saveLocal(); render();
          }
        })
        .subscribe();
    } catch (e) { console.warn('[realtime]', e); }
  }

  // ---------- Einstellungen-Dialog ----------
  const settingsDialog = $('#settingsDialog');
  function settingsMsg(text, kind) {
    const el = $('#settingsMsg');
    el.textContent = text;
    el.className = 'settings-msg ' + (kind || '');
    el.hidden = false;
  }
  function openSettings() {
    const { url, key } = getConfig();
    $('#supaUrl').value = url;
    $('#supaKey').value = key;
    $('#settingsMsg').hidden = true;
    $('#syncDisconnect').hidden = !(url && key);
    if (typeof settingsDialog.showModal === 'function') settingsDialog.showModal();
  }
  async function saveSettings() {
    const url = $('#supaUrl').value.trim().replace(/\/+$/, '');
    const key = $('#supaKey').value.trim();
    if (!url || !key) { settingsMsg('Bitte URL und Key eintragen.', 'err'); return; }
    localStorage.setItem(LS_CFG, JSON.stringify({ url, key }));
    $('#syncDisconnect').hidden = false;
    settingsMsg('Verbinde …', '');
    await initSync(true);
  }
  function disconnectSync() {
    localStorage.removeItem(LS_CFG);
    supaReady = false; supa = null;
    if (channel) { try { /* best effort */ } catch (e) {} channel = null; }
    setStatus('Lokal gespeichert');
    settingsMsg('Sync getrennt. Daten bleiben lokal erhalten.', 'ok');
    $('#syncDisconnect').hidden = true;
  }

  // ---------- Export / Import ----------
  function exportData() {
    const blob = new Blob([JSON.stringify(items.filter(i => !i.deleted), null, 2)],
      { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'mallorca-lieblingsorte.json';
    a.click();
    URL.revokeObjectURL(a.href);
  }
  function importData(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const arr = JSON.parse(reader.result);
        if (!Array.isArray(arr)) throw new Error('Falsches Format');
        const t = nowISO();
        const byId = new Map(items.map(i => [i.id, i]));
        let added = 0;
        for (const raw of arr) {
          if (!raw || !raw.name) continue;
          const id = raw.id && !byId.has(raw.id) ? raw.id : uid();
          const it = {
            id, name: raw.name, category: CAT_MAP[raw.category] ? raw.category : 'tipp',
            area: raw.area || '', notes: raw.notes || '', favorite: !!raw.favorite,
            photo: raw.photo || null, createdAt: raw.createdAt || t, updatedAt: t, deleted: false,
          };
          items.push(it); byId.set(id, it); added++;
          if (supaReady) pushItem(it);
        }
        saveLocal(); render();
        toast(added + ' Orte importiert');
      } catch (e) { toast('Import fehlgeschlagen'); }
    };
    reader.readAsText(file);
  }

  // ---------- Events ----------
  function wire() {
    document.addEventListener('click', e => {
      const tile = e.target.closest('[data-view]');
      if (tile) { goTo(tile.dataset.view); return; }
      const editBtn = e.target.closest('[data-edit]');
      if (editBtn) { openForm(editBtn.dataset.edit); return; }
      if (e.target.closest('[data-close]')) {
        if (formDialog.open) closeForm();
        if (settingsDialog.open) settingsDialog.close();
      }
    });
    $('#backBtn').addEventListener('click', goHome);
    window.addEventListener('popstate', () => { goHome(); });
    $('#addBtn').addEventListener('click', () => openForm());
    $('#placeForm').addEventListener('submit', submitForm);
    $('#deleteBtn').addEventListener('click', deleteCurrent);
    $('#photoInput').addEventListener('change', onPhotoChange);
    $('#photoRemove').addEventListener('click', removePhoto);

    $('#settingsBtn').addEventListener('click', openSettings);
    $('#syncSave').addEventListener('click', saveSettings);
    $('#syncDisconnect').addEventListener('click', disconnectSync);
    $('#exportBtn').addEventListener('click', exportData);
    $('#importBtn').addEventListener('click', () => $('#importInput').click());
    $('#importInput').addEventListener('change', e => {
      if (e.target.files[0]) importData(e.target.files[0]);
      e.target.value = '';
    });

    let searchTimer;
    $('#search').addEventListener('input', e => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => { query = e.target.value.trim(); render(); }, 120);
    });

    // Klick auf Backdrop schließt Sheets
    [formDialog, settingsDialog].forEach(d => {
      d.addEventListener('click', e => { if (e.target === d) d.close(); });
    });
  }

  // ---------- Start ----------
  function init() {
    const local = loadLocal();
    if (local && Array.isArray(local)) items = local;
    else { items = seed(); saveLocal(); }

    buildCategorySelect();
    wire();
    render();
    initSync(false);   // verbindet, falls konfiguriert
    registerSW();
  }

  function registerSW() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () =>
        navigator.serviceWorker.register('sw.js').catch(() => {}));
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
