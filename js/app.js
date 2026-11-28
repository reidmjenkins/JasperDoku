/* JasperDoku - game screens, input, hints and saving. */
(function () {
  'use strict';
  const E = window.JasperEngine;
  const { OPEN, OUT, JASPER } = E;

  // ---------------------------------------------------------------- colors
  // Paul Tol's "Light" colour scheme (made for coloured cells with marks on top; colour-blind safe),
  // plus a soft lavender as the 10th colour for 10 x 10 boards
  const CLASSIC = [
    { name: 'Blue', hex: '#77AADD' },
    { name: 'Orange', hex: '#EE8866' },
    { name: 'Yellow', hex: '#EEDD88' },
    { name: 'Mint', hex: '#44BB99' },
    { name: 'Pink', hex: '#FFAABB' },
    { name: 'Sky', hex: '#99DDFF' },
    { name: 'Pear', hex: '#BBCC33' },
    { name: 'Latte', hex: '#D2B394' },
    { name: 'Rose', hex: '#DD7799' },
    { name: 'Lavender', hex: '#C9B3EA' },
  ];
  const mk = (list) => list.map(([name, hex]) => ({ name, hex }));
  // ---------------------------------------------------------------- Looks (bought with treats)
  // Classic is the calm everyday set (easy on the eyes, look-alikes kept apart). The bought sets are
  // bold on purpose and can be switched back any time; look-alikes are still kept apart where possible.
  const LOOKS = {
    bg: [
      { id: 'paws', name: 'Paw prints', price: 0 },
      { id: 'yarn', name: 'Yarn', price: 20 },
      { id: 'fish', name: 'Fishbowl', price: 25 },
      { id: 'leaves', name: 'Leaves', price: 30 },
      { id: 'blanket', name: 'Cozy blanket', price: 30 },
      { id: 'stars', name: 'Starry night', price: 35 },
    ],
    pal: [
      { id: 'classic', name: 'Classic', price: 0, colors: CLASSIC },
      { id: 'christmas', name: 'Christmas', price: 30, colors: mk([['Santa red', '#C8102E'], ['Holly', '#1E7B34'], ['Gold star', '#E8B923'], ['Pine', '#0F4D2C'], ['Candy cane', '#F25C78'], ['Cranberry', '#8B1A2B'], ['Frost', '#6FB7E0'], ['Tinsel', '#A9B4C2'], ['Gingerbread', '#B5652B'], ['Mistletoe', '#7FBF4D']]) },
      { id: 'jewel', name: 'Jewel box', price: 35, colors: mk([['Ruby', '#B0154B'], ['Sapphire', '#1F4E9C'], ['Emerald', '#0E8A5F'], ['Amethyst', '#6A2C91'], ['Topaz', '#E3A41B'], ['Garnet', '#7A1F2B'], ['Turquoise', '#1BA3A8'], ['Amber', '#C76B14'], ['Rose quartz', '#D9558C'], ['Onyx', '#3D4B5C']]) },
      { id: 'candy', name: 'Candy shop', price: 35, colors: mk([['Bubblegum', '#FF5FA8'], ['Spearmint', '#30D5A0'], ['Lemon drop', '#FFD23F'], ['Grape', '#8F5BE8'], ['Tangerine', '#FF8C42'], ['Blue raspberry', '#00B0F0'], ['Cherry', '#EE2E4A'], ['Sour apple', '#9BDD2B'], ['Cotton candy', '#C9A0FF'], ['Caramel', '#D9822B']]) },
      { id: 'ocean', name: 'Ocean', price: 35, colors: mk([['Deep sea', '#0B3C6E'], ['Cobalt', '#1F6FD1'], ['Turquoise', '#00B5C8'], ['Lagoon', '#5EE0E0'], ['Seafoam', '#2FC48F'], ['Kelp', '#3E7D2B'], ['Coral', '#FF6F59'], ['Starfish', '#FF9F1C'], ['Sand', '#E8C766'], ['Jellyfish', '#A05CD6']]) },
      { id: 'meadow', name: 'Meadow', price: 35, colors: mk([['Grass', '#3FAE3A'], ['Fern', '#1E6B3A'], ['Buttercup', '#FFD60A'], ['Poppy', '#E63946'], ['Cornflower', '#3A6FE0'], ['Lavender', '#9A6BDB'], ['Clover', '#F27EB6'], ['Sunflower', '#F5A623'], ['Sky', '#5BC0EB'], ['Honey', '#B5782B']]) },
      { id: 'sunset', name: 'Sunset', price: 40, colors: mk([['Magenta', '#D6246E'], ['Flame', '#FF5A1F'], ['Gold', '#FFB703'], ['Violet', '#5A189A'], ['Coral', '#FF7B7B'], ['Dusk blue', '#3D5A99'], ['Peach', '#FFA66B'], ['Berry', '#9D174D'], ['Orchid', '#C86BFA'], ['Ember', '#B5361C']]) },
      { id: 'galaxy', name: 'Galaxy', price: 45, colors: mk([['Cosmic purple', '#4B1D8F'], ['Nebula pink', '#E040A0'], ['Starlight', '#4FA3FF'], ['Aurora', '#2EE6A6'], ['Comet', '#8C7BFF'], ['Midnight', '#1B2A6B'], ['Supernova', '#FF6B3D'], ['Moon', '#D9D4C7'], ['Meteor', '#B83280'], ['Ion teal', '#14A3B8']]) },
      { id: 'autumn', name: 'Autumn', price: 40, colors: mk([['Rust', '#A63A21'], ['Pumpkin', '#E07B24'], ['Mustard', '#D9A21B'], ['Forest', '#2F5D3A'], ['Cranberry', '#7A1E3A'], ['Plum', '#5B3A7A'], ['Navy', '#1F3E6B'], ['Brass', '#B8862B'], ['Moss', '#6E7F2F'], ['Chestnut', '#8A4B2A']]) },
    ],
  };
  const GIFT_LOOK = 'yarn';   // the free background found in the next toy box
  const PALETTE = CLASSIC.slice();   // the colors in use (swapped in place when the color set changes)

  // ---------------------------------------------------------------- Jasper's face
  // Jasper's and Leo's pictures: small WebP files, loaded once and then kept on the phone.
  let jasperSrc = 'assets/jasper.webp';
  const PICS = ['assets/jasper.webp', 'assets/jasper-full.webp', 'assets/leo.webp', 'assets/leo-full.webp'];
  const preloaded = [];
  function findJasperPhoto() {
    // start every picture downloading/decoding right away so they're ready before they're needed
    for (const src of PICS) {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
      if (img.decode) img.decode().catch(() => {});
      preloaded.push(img);
    }
  }
  // Big profile circles show Jasper's whole head (ears too); board pieces use the close-up face.
  let jasperFullSrc = 'assets/jasper-full.webp';
  function paintJasperImages() {
    document.querySelectorAll('.jasper-img').forEach((el) => { const want = el.closest('.piece') ? jasperSrc : jasperFullSrc; if (el.getAttribute('src') !== want) el.src = want; });
  }

  // ---------------------------------------------------------------- saving
  const STORE_KEY = 'jasperdoku.v1';
  const MAX_LIVES = 3;
  const canVibrate = typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
  const defaults = () => ({
    level: 1,
    levels: {},
    daily: { streak: 0, last: null, best: 0, done: {}, forfeit: {} },
    settings: { autoX: false, timer: true, vibrate: true, sound: true, fxVol: 0.7, winVol: 0.8, theme: 'auto', holiday: 'auto', freeSize: 7, freeDiff: 'medium' },
    progress: {},
    seenHowTo: false,
    seenTutorial: false,
    stats: { wins: 0, flawless: 0, noHint: 0, free: 0, daily: 0, refillWins: 0, big10: 0 },
    achievements: {},
    lb: { name: '', room: '', rows: [], since: null, pending: [] },
    first: {},
    best: {},          // 'level:N' / 'daily:ID' -> { t: most treats kept, g: bonus goals reached (bits) }
    chests: {},        // chest number -> what came out
    chestTreats: 0,
    room: { owned: [], spent: 0 },
    looks: { owned: ['paws', 'classic'], bg: 'paws', pal: 'classic', gift: false, isNew: false },
    journal: { got: {}, levels: {}, isNew: false, newId: null, page: -1 },
  });
  let save = load();
  // carry over first-try treats recorded by the previous version (never from a skip)
  (function migrateFirst() {
    for (const [n, r] of Object.entries(save.levels)) {
      if (r.firstTreats !== undefined && !('level:' + n in save.first) && !(r.skipped && !r.done)) save.first['level:' + n] = r.firstTreats;
      delete r.firstTreats;
    }
    for (const [k, r] of Object.entries(save.daily.done)) {
      if (r.firstTreats !== undefined && !('daily:' + k in save.first)) save.first['daily:' + k] = r.firstTreats;
      delete r.firstTreats;
    }
  })();
  // older saves: first-completion treats become the starting best
  function migrateChests() {
    if (save.chestRule === 25) return;
    const old = save.chests || {}; save.chests = {};
    for (const [k, v] of Object.entries(old)) save.chests[+k * 2] = v;
    save.chestRule = 25;
  }
  function migrateBest() {
    if (!save.best) save.best = {};
    if (!save.chests) save.chests = {};
    if (!save.room) save.room = { owned: [], spent: 0 };
    if (!save.chestTreats) save.chestTreats = 0;
    for (const [k, v] of Object.entries(save.first || {})) if (!(k in save.best)) save.best[k] = { t: v, g: 0 };
    for (const [n, r] of Object.entries(save.levels)) {
      const k = 'level:' + n;
      if (r.done && !(k in save.best)) save.best[k] = { t: isGoldenLevelNumber(+n) ? (r.stars === 3 ? 1 : 0) : Math.min(3, r.stars || 0), g: 0 };
    }
  }
  function isGoldenLevelNumber(n) { try { return isGolden(n); } catch (e) { return false; } }
  const firstKey = (spec) => (spec.mode === 'level' ? 'level:' + spec.id : spec.mode === 'daily' ? 'daily:' + spec.id : null);
  // has this puzzle's first completion already happened? (older finished levels count as completed)
  function firstDone(spec) {
    const k = firstKey(spec);
    if (!k) return true;
    if (k in save.first) return true;
    if (spec.mode === 'level') return !!(save.levels[spec.id] && save.levels[spec.id].done);
    return !!save.daily.done[spec.id];
  }
  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const d = defaults(), s = JSON.parse(raw);
        return Object.assign(d, s, { settings: Object.assign(d.settings, s.settings || {}), daily: Object.assign(d.daily, s.daily || {}), stats: Object.assign(d.stats, s.stats || {}), achievements: s.achievements || {}, lb: Object.assign(d.lb, s.lb || {}), first: s.first || {} });
      }
    } catch (e) { /* storage unavailable - play without saving */ }
    return defaults();
  }
  function persist() {
    // the room page reads this to know how many treats there are to spend
    try { save.jarEarned = treatTotals().total + (save.chestTreats || 0); } catch (e) { /* not ready during start-up */ }
    try { localStorage.setItem(STORE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ }
  }

  // ---------------------------------------------------------------- puzzle specs
  // Golden treat levels: one every 7-15 levels. The gaps come from a fixed seed,
  // so every phone gets golden levels on exactly the same level numbers.
  const GOLDEN = (() => {
    const rng = E.mulberry32(E.hashSeed('jasperdoku-golden-levels'));
    const set = new Set();
    for (let n = 0; n < 5000;) { n += 7 + Math.floor(rng() * 9); set.add(n); }
    return set;
  })();
  const isGolden = (n) => GOLDEN.has(n);
  // the regular board size for a level number (golden levels don't change the size path)
  const baseSize = (n) => (n <= 4 ? 5 : n <= 20 ? 6 : n <= 70 ? 7 : n <= 180 ? 8 : n <= 400 ? 9 : 10);
  // first and last level that share a regular board size
  const sizeStretch = (n) => { const s = baseSize(n); let a = n, b = n; while (a > 1 && baseSize(a - 1) === s) a--; while (b < 1000 && baseSize(b + 1) === s) b++; return [a, b]; };
  // board size for a tricky small level, or 0 for a regular one (never two tricky levels in a row)
  const trickyMemo = new Map();
  function trickySize(n) {
    if (n <= 12 || isGolden(n)) return 0;
    if (trickyMemo.has(n)) return trickyMemo.get(n);
    const size = baseSize(n), r = E.mulberry32(E.hashSeed('level-mix-' + n))();
    let small = 0;
    if (r < 0.18) small = size - 1;
    else if (r < 0.28) small = size - 2;
    else if (r < 0.34 && size >= 8) small = r < 0.31 ? 5 : 6;
    if (small < 5 || trickySize(n - 1)) small = 0;
    trickyMemo.set(n, small);
    return small;
  }
  function levelConfig(n) {
    if (isGolden(n)) return { size: 8, maxTier: 4, minTier: 2, golden: true };
    const size = baseSize(n);
    if (n <= 12) return { size, maxTier: n <= 2 ? 1 : n <= 6 ? 2 : n <= 12 ? 3 : 4, minTier: 0 };
    // From level 13 on, puzzles get harder slowly, all the way up to level 1000 (the hardest).
    // Most levels use the current board size; some are smaller boards made tricky.
    // 0 at level 13, 1 at level 1000; the 0.75 power climbs a little faster early on, then keeps creeping up
    const g = Math.pow(Math.min(1, (n - 13) / 987), 0.75);
    const small = trickySize(n);
    if (small) return g < 0.2 ? { size: small, maxTier: 4, minTier: 3, pick: 2, tricky: true }
      : { size: small, maxTier: 4, minTier: 4, pick: 2 + Math.round(g * 10), tricky: true };
    // regular board: overall difficulty climbs with the level, with a small lift toward the end of each board size
    const [a, b] = sizeStretch(n), p = (n - a) / Math.max(1, b - a);
    return Object.assign({ size }, difficultyAt(Math.min(1, g + 0.05 * p)));
  }
  // d runs 0 (gentle) to 1 (hardest). maxTier 3 never needs the trickiest move; minTier makes it required;
  // pick makes several puzzles and keeps the one that takes the most hard work.
  function difficultyAt(d) {
    if (d < 0.05) return { maxTier: 3, minTier: 2, pick: 1 };
    if (d < 0.12) return { maxTier: 3, minTier: 2, pick: 3 };
    if (d < 0.22) return { maxTier: 4, minTier: 2, pick: 1 };
    if (d < 0.35) return { maxTier: 4, minTier: 3, pick: 2 };
    if (d < 0.5) return { maxTier: 4, minTier: 3, pick: 4 };
    if (d < 0.65) return { maxTier: 4, minTier: 4, pick: 2 };
    if (d < 0.8) return { maxTier: 4, minTier: 4, pick: 5 };
    return { maxTier: 4, minTier: 4, pick: 8 + Math.round((d - 0.8) * 40) };
  }
  function levelSpec(n) { return Object.assign({ mode: 'level', id: n, seed: 'level-' + n }, levelConfig(n)); }

  // ---------------------------------------------------------------- Jasper's Journal scraps
  // Every 4-7 levels (fixed seed, same on every phone) one square where Jasper belongs hides a scrap.
  // Only levels not beaten yet give one, so a player who is past some scrap levels simply
  // finds the first scrap on the next one: one scrap per level, never a pile at once.
  const CHEST_EVERY = 25;   // a toy box after every 25th level
  const JOURNAL = window.JASPER_JOURNAL || { PAGES: [], DRAW: {}, FIRST: null };
  const SCRAPS = [];
  JOURNAL.PAGES.forEach((p, pi) => p.scraps.forEach((sc, k) => SCRAPS.push({ id: sc[0], text: sc[1] || '', page: pi, k })));
  const SCRAP_LEVELS = (() => {
    const rng = E.mulberry32(E.hashSeed('jasperdoku-journal-scraps'));
    const set = new Set();
    for (let n = 3; n < 5000;) {
      const prev = n; n += 4 + Math.floor(rng() * 4);
      if (isGolden(n)) n += n - prev > 4 ? -1 : 1;   // golden levels belong to Leo; the gap stays 4-7
      // toy-box levels have their own surprise: the scrap moves to the level after (skipping a golden one)
      if (n % CHEST_EVERY === 0) { n++; if (isGolden(n)) n++; }
      set.add(n);
    }
    return set;
  })();
  function journalSave() {
    const d = { got: {}, levels: {}, isNew: false, newId: null, page: -1 };
    save.journal = Object.assign(d, save.journal || {});
    return save.journal;
  }
  const scrapsFound = () => SCRAPS.filter((x) => x.id in journalSave().got).length;
  // the square that hides this board's scrap, or -1
  function scrapCellFor(spec, puzzle) {
    if (spec.mode !== 'level' || !SCRAP_LEVELS.has(spec.id)) return -1;
    const J = journalSave();
    if (J.levels[spec.id] || (save.levels[spec.id] && save.levels[spec.id].done)) return -1;
    if (scrapsFound() >= SCRAPS.length) return -1;
    const N = puzzle.size, r = Math.floor(E.mulberry32(E.hashSeed('scrap-cell-' + spec.id))() * N);
    return r * N + puzzle.solution[r];
  }
  // which scrap turns up: the very first is page one; the last page always comes last; the rest in a shuffled order
  function nextScrap(n) {
    const J = journalSave(), left = SCRAPS.filter((x) => !(x.id in J.got));
    if (!left.length) return null;
    if (!Object.keys(J.got).length) { const f = left.find((x) => x.id === JOURNAL.FIRST); if (f) return f; }
    const pool = left.filter((x) => !JOURNAL.PAGES[x.page].finale);
    if (!pool.length) return left[0];
    return pool[Math.floor(E.mulberry32(E.hashSeed('scrap-pick-' + n))() * pool.length)];
  }
  let scrapAway = null;
  function grantScrap(i) {
    const sc = nextScrap(G.spec.id);
    if (!sc) return;
    const J = journalSave();
    J.got[sc.id] = G.spec.id; J.levels[G.spec.id] = sc.id; J.isNew = true; J.newId = sc.id;
    G.scrapCell = -1; G.scrapGot = sc;
    persist(); looksBadge();
    showScrapPop(i);
  }
  // the scrap pops up ABOVE the board (its own top layer), then tucks itself away after ~3 seconds or on a tap
  function showScrapPop(i) {
    if (scrapAway) scrapAway(true);
    const cell = boardEl.children[i];
    if (!cell) return;
    const r = cell.getBoundingClientRect(), W = 168;
    const el = document.createElement('div');
    el.className = 'scrap-pop';
    el.setAttribute('role', 'status');
    el.innerHTML = '<b>Jasper found a scrap!</b><small>Tap to tuck it away</small><span class="scrap-tick"></span>';
    const below = r.top < 150;
    el.classList.toggle('below', below);
    el.style.left = Math.max(W / 2 + 8, Math.min(innerWidth - W / 2 - 8, r.left + r.width / 2)) + 'px';
    el.style.top = (below ? r.bottom + 6 : r.top - 6) + 'px';
    document.body.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
    sfx('mark');
    let gone = false;
    const timer = setTimeout(() => away(), 3400);
    function away(now) {
      if (gone) return; gone = true; clearTimeout(timer); scrapAway = null;
      if (now) return el.remove();
      const b = document.querySelector('#screen-game .game-top .icon-btn');
      el.classList.add('away');
      if (b) { const br = b.getBoundingClientRect(); el.style.left = (br.left + br.width / 2) + 'px'; el.style.top = (br.top + br.height / 2) + 'px'; }
      setTimeout(() => { el.remove(); if (G && !G.done) toast('📜 Saved to Jasper\'s Journal'); }, 520);
    }
    scrapAway = away;
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); away(); });
  }
  // Leo replaces Jasper's picture on golden levels only; the rules are identical.
  const isGoldenGame = () => !!(G && G.spec && G.spec.golden);
  const pieceSrc = () => (isGoldenGame() ? 'assets/leo.webp' : jasperSrc);
  const pieceName = () => (isGoldenGame() ? 'Leo' : 'Jasper');
  function todayStr(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function yesterdayStr() { const d = new Date(); d.setDate(d.getDate() - 1); return todayStr(d); }
  // day number from a 'YYYY-MM-DD' string (used to share streaks on the leaderboard)
  const dayNum = (ds) => { const [y, m, d] = ds.split('-').map(Number); return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(2026, 0, 1)) / 864e5); };
  // weeks run Monday to Sunday; a week is named by the day number of its Monday (Jan 1 2026 was a Thursday)
  const weekOf = (ds) => { const dn = dayNum(ds || todayStr()); return dn - (((dn + 3) % 7) + 7) % 7; };
  function weekTreats() { const w = save.week || {}; return w.id === weekOf() ? w.n || 0 : 0; }
  function addWeekTreats(n) {
    if (!(n > 0)) return;
    const wk = weekOf();
    if (!save.week || save.week.id !== wk) save.week = { id: wk, n: 0 };
    save.week.n += n;
  }
  // Streak: win any puzzle (level, daily or free play) each day. The day's first win pays a small bonus,
  // and every 7th day in a row opens a streak chest.
  const FIRST_WIN_BONUS = 2, STREAK_CHEST_EVERY = 7;
  const daysToChest = (n) => STREAK_CHEST_EVERY - (n % STREAK_CHEST_EVERY);   // wins still needed for the next chest
  function firstWinToday() {
    const d = save.daily, today = todayStr();
    if (d.last === today) return null;
    d.streak = d.last === yesterdayStr() ? d.streak + 1 : 1;
    d.last = today;
    d.best = Math.max(d.best || 0, d.streak);
    save.chestTreats = (save.chestTreats || 0) + FIRST_WIN_BONUS;
    save.firstWins = (save.firstWins || 0) + 1;
    return { streak: d.streak, bonus: FIRST_WIN_BONUS, chest: d.streak % STREAK_CHEST_EVERY === 0 };
  }
  function streakNow() {
    const d = save.daily, today = todayStr();
    const alive = d.last === today || d.last === yesterdayStr();
    return { n: alive ? d.streak : 0, today: d.last === today, alive, best: d.best || 0 };
  }
  // ---- winter holiday look: Auto (Nov 15 – Jan 6), On, or Off
  function holidayOn() {
    const h = save.settings.holiday || 'auto';
    if (h !== 'auto') return h === 'on';
    const d = new Date(), m = d.getMonth(), day = d.getDate();
    return m === 11 || (m === 10 && day >= 15) || (m === 0 && day <= 6);
  }
  function applyHoliday() {
    const on = holidayOn();
    document.body.classList.toggle('holiday', on);
    const d = new Date(), xmas = d.getMonth() === 11 && (d.getDate() === 24 || d.getDate() === 25);
    const tag = document.querySelector('.tagline');
    if (tag) tag.textContent = !on ? 'A cozy logic puzzle' : xmas ? 'Meowy Christmas from Jasper' : 'A cozy winter logic puzzle';
    const snow = document.getElementById('snow');
    if (snow && on && !snow.childElementCount) {
      for (let k = 0; k < 26; k++) {
        const f = document.createElement('i');
        f.style.left = (k * 37 % 100) + '%';
        f.style.setProperty('--sz', (3 + (k * 7) % 5) + 'px');
        f.style.animationDuration = (9 + (k * 13) % 9) + 's';
        f.style.animationDelay = -((k * 17) % 14) + 's';
        f.style.setProperty('--drift', ((k % 2 ? 1 : -1) * (10 + k % 20)) + 'px');
        snow.appendChild(f);
      }
    }
  }
  // Ten puzzles a day, the same for everyone, getting bigger and trickier.
  const DAILY_LADDER = [
    { size: 5, maxTier: 3, minTier: 0 }, { size: 6, maxTier: 3, minTier: 1 }, { size: 6, maxTier: 4, minTier: 2 },
    { size: 7, maxTier: 3, minTier: 2 }, { size: 7, maxTier: 4, minTier: 3 }, { size: 8, maxTier: 4, minTier: 2 },
    { size: 8, maxTier: 4, minTier: 3 }, { size: 9, maxTier: 4, minTier: 3 }, { size: 9, maxTier: 4, minTier: 3 },
    { size: 10, maxTier: 4, minTier: 3 },
  ];
  const DAILY_COUNT = DAILY_LADDER.length;
  const HINT_PENALTY = 30; // seconds added to leaderboard time per hint
  function dailySpec(day, n) {
    day = day || todayStr(); n = n || 1;
    return Object.assign({ mode: 'daily', id: day + '#' + n, day, n, seed: 'daily-' + day + '-' + n }, DAILY_LADDER[n - 1]);
  }
  const dailyKey = (day, n) => day + '#' + n;
  function dailyDoneCount(day) { let c = 0; for (let n = 1; n <= DAILY_COUNT; n++) if (save.daily.done[dailyKey(day, n)]) c++; return c; }
  // next puzzle to play: the first fresh one (still counts), otherwise the first unsolved skipped one
  function nextDailyN(day) {
    for (let n = 1; n <= DAILY_COUNT; n++) { const k = dailyKey(day, n); if (!save.daily.done[k] && !save.daily.forfeit[k]) return n; }
    for (let n = 1; n <= DAILY_COUNT; n++) if (!save.daily.done[dailyKey(day, n)]) return n;
    return 0;
  }
  // A daily counts for the leaderboard only on its first, un-skipped attempt.
  // (forfeit only exists on puzzles skipped under the old rules)
  const dailyCounts = (spec) => spec.mode === 'daily' && !save.daily.done[spec.id] && !save.daily.forfeit[spec.id];
  const DIFFS = { easy: { maxTier: 2, minTier: 0 }, medium: { maxTier: 3, minTier: 2 }, hard: { maxTier: 4, minTier: 3 } };
  // Free Play only offers board sizes already reached on the map
  const freeMaxSize = () => baseSize(save.level);
  const firstLevelOfSize = (n) => { let l = 1; while (baseSize(l) < n && l < 1000) l++; return l; };
  function freeSpec() {
    const s = save.settings;
    if (s.freeSize > freeMaxSize()) s.freeSize = freeMaxSize();
    const seed = 'free-' + Date.now() + '-' + Math.floor(Math.random() * 1e6);
    return Object.assign({ mode: 'free', id: seed, seed, size: s.freeSize }, DIFFS[s.freeDiff] || DIFFS.medium);
  }
  const specKey = (spec) => spec.mode + ':' + spec.id;

  // ---------------------------------------------------------------- game state
  let G = null; // current game
  const $ = (sel) => document.querySelector(sel);
  const boardEl = $('#board');

  // ---------------------------------------------------------------- patch colors
  // How alike two palette colors look (CIELAB distance). Colors closer than LOOKALIKE
  // count as look-alikes, and look-alike patches are kept from touching whenever the
  // board allows it.
  const LOOKALIKE = 40;
  let PAL_LAB = [], PAL_CLASH = [];
  function palMath() {
  PAL_LAB = PALETTE.map((p) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(p.hex.substr(i, 2), 16) / 255).map((c) => (c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92));
    const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    const x = f((r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047), y = f(r * 0.2126 + g * 0.7152 + b * 0.0722), z = f((r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  });
  PAL_CLASH = PAL_LAB.map((a) => PAL_LAB.map((b) => Math.max(0, LOOKALIKE - Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]))));
  }
  palMath();
  // Pick a palette color for each patch (returns palette indexes, one per patch).
  function colorOrder(N, reg, rng) {
    const order = PALETTE.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    // how much border each pair of patches shares
    const touch = [];
    for (let i = 0; i < N * N; i++) {
      const r = i / N | 0, c = i % N;
      for (const j of [c + 1 < N ? i + 1 : -1, r + 1 < N ? i + N : -1]) {
        if (j < 0 || reg[i] === reg[j]) continue;
        const a = Math.min(reg[i], reg[j]), b = Math.max(reg[i], reg[j]);
        const t = touch.find((x) => x[0] === a && x[1] === b);
        if (t) t[2]++; else touch.push([a, b, 1]);
      }
    }
    const cost = () => touch.reduce((s, [a, b, n]) => s + PAL_CLASH[order[a]][order[b]] * (1 + n / N), 0);
    let cur = cost();
    // swap colors around (including with the unused ones) while it lowers the clash
    for (let k = 0; k < 1500 && cur > 0; k++) {
      const a = Math.floor(rng() * N), b = Math.floor(rng() * order.length);
      if (a === b) continue;
      [order[a], order[b]] = [order[b], order[a]];
      const next = cost();
      if (next <= cur) cur = next; else [order[a], order[b]] = [order[b], order[a]];
    }
    return order;
  }

  function startGame(spec) {
    showLoading(true);
    setTimeout(() => {
      const puzzle = E.generate({ size: spec.size, seed: spec.seed, maxTier: spec.maxTier, minTier: spec.minTier, pick: spec.pick });
      const N = puzzle.size;
      const rng = E.mulberry32(puzzle.seed ^ 0x9e3779b9);
      const order = colorOrder(N, puzzle.regions, rng);
      G = {
        spec, puzzle, N, reg: puzzle.regions, scrapCell: scrapCellFor(spec, puzzle), scrapGot: null,
        colors: order.slice(0, N).map((i) => PALETTE[i]),
        units: E.buildUnits(N, puzzle.regions),
        state: new Array(N * N).fill(OPEN),
        counts: dailyCounts(spec),
        // first try at a level: never finished, skipped or scored before
        firstRun: !firstDone(spec), // treats count on this puzzle's first completion
        history: [], elapsed: 0, hints: 0, wrongPlaced: 0, lives: spec.golden ? 1 : MAX_LIVES, maxLives: spec.golden ? 1 : MAX_LIVES, knownWrong: [], done: false,
      };
      // resume a half-finished board
      const cur = (save.progress || {})[specKey(spec)];
      // only if it's the same puzzle (older saves have no fingerprint: then every placed Jasper must fit this puzzle)
      const samePuzzle = cur && (cur.pz !== undefined ? cur.pz === E.hashSeed(puzzle.regions.join(',')) : !!cur.state && cur.state.every((v, i) => v !== JASPER || puzzle.solution[Math.floor(i / N)] === i % N));
      if (cur && samePuzzle && cur.state && cur.state.length === N * N) {
        G.state = cur.state.slice(); G.elapsed = cur.elapsed || 0; G.hints = cur.hints || 0; G.wrongPlaced = cur.wrongPlaced || 0; G.lives = cur.lives === undefined ? G.maxLives : Math.min(cur.lives, G.maxLives); G.knownWrong = cur.knownWrong || []; G.restarted = !!cur.restarted;
      }
      saveCurrent();
      buildBoard();
      renderHeader();
      showScreen('game');
      showLoading(false);

    }, 30);
  }

  function saveCurrent() {
    if (!G || G.done) return;
    save.progress = save.progress || {};
    const key = specKey(G.spec);
    delete save.progress[key]; // re-insert so it counts as most recent
    save.progress[key] = { state: G.state, elapsed: G.elapsed, hints: G.hints, wrongPlaced: G.wrongPlaced, lives: G.lives, knownWrong: G.knownWrong, restarted: !!G.restarted, pz: E.hashSeed(G.reg.join(',')) };
    const keys = Object.keys(save.progress);
    while (keys.length > 8) delete save.progress[keys.shift()]; // keep the 8 most recent boards
    persist();
  }
  function forgetProgress() {
    if (G && save.progress) delete save.progress[specKey(G.spec)];
  }

  function isSolution(i) { return G.puzzle.solution[(i / G.N) | 0] === i % G.N; }

  // ---------------------------------------------------------------- board drawing
  function styleCell(el, i, N, reg, colors, inner, tight) {
    const r = (i / N) | 0, c = i % N;
    el.style.background = colors[reg[i]].hex;
    el.style.border = '0 solid var(--board-bg)';
    el.style.borderWidth = inner + 'px';
    const rr = (tight + inner) + 'px';
    el.style.borderRadius = rr;
    void r; void c;
  }
  function buildBoard() {
    const { N, reg } = G;
    boardEl.style.setProperty('--n', N);
    boardEl.innerHTML = '';
    const inner = N >= 9 ? 0.75 : 1;          // half the small gap between every square
    const gap = inner;                        // same gap between patches - color tells them apart
    const tight = N >= 9 ? 4 : N >= 7 ? 5 : 6; // corner rounding on every square
    for (let i = 0; i < N * N; i++) {
      const r = (i / N) | 0, c = i % N;
      const el = document.createElement('div');
      el.className = 'cell';
      el.dataset.i = i;
      el.style.background = G.colors[reg[i]].hex;
      // a side is a "boundary" if it's the board edge or the next square is another patch
      const top = r === 0 || reg[i - N] !== reg[i];
      const bottom = r === N - 1 || reg[i + N] !== reg[i];
      const left = c === 0 || reg[i - 1] !== reg[i];
      const right = c === N - 1 || reg[i + 1] !== reg[i];
      const w = (b) => (b ? gap : inner);
      const bt = w(top), bb = w(bottom), bl = w(left), br = w(right);
      el.style.border = '0 solid var(--board-bg)';
      el.style.borderWidth = bt + 'px ' + br + 'px ' + bb + 'px ' + bl + 'px';
      // every square gets the same small rounded corners on its colored part
      // (outer radius = tight + border so the visible color keeps an even curve)
      el.style.borderTopLeftRadius = (tight + bl) + 'px ' + (tight + bt) + 'px';
      el.style.borderTopRightRadius = (tight + br) + 'px ' + (tight + bt) + 'px';
      el.style.borderBottomRightRadius = (tight + br) + 'px ' + (tight + bb) + 'px';
      el.style.borderBottomLeftRadius = (tight + bl) + 'px ' + (tight + bb) + 'px';
      el.setAttribute('role', 'gridcell');
      boardEl.appendChild(el);
    }
    renderCells(true);
  }

  function renderCells(force) {
    if (!G) return;
    const { N, reg, state } = G;
    const bad = E.conflicts(N, reg, state);
    const auto = new Set();
    if (save.settings.autoX) {
      for (let q = 0; q < N * N; q++) if (state[q] === JASPER) E.attacked(N, reg, q).forEach((i) => auto.add(i));
    }
    const cells = boardEl.children;
    for (let i = 0; i < N * N; i++) {
      const el = cells[i];
      let kind = state[i] === JASPER ? 'j' : state[i] === OUT ? 'x' : auto.has(i) ? 'a' : 'o';
      const wrong = false;
      const key = kind + (bad.has(i) ? 'c' : '') + (wrong ? 'w' : '') + jasperSrc;
      if (!force && el._key === key) continue;
      const wasJ = el._key && el._key[0] === 'j';
      el._key = key;
      el.classList.toggle('conflict', bad.has(i));
      el.classList.toggle('wrong', wrong);
      el.classList.toggle('auto', kind === 'a');
      if (kind === 'j') {
        if (!wasJ || force) el.innerHTML = '<div class="piece"><img class="piece-img" alt="' + pieceName() + '" src="' + pieceSrc() + '"></div>';
      } else if (kind === 'x' || kind === 'a') {
        el.innerHTML = '<div class="mark"></div>';
      } else {
        el.innerHTML = '';
      }
      el.setAttribute('aria-label', 'Row ' + ((i / N | 0) + 1) + ', column ' + (i % N + 1) + ', ' + G.colors[reg[i]].name + (kind === 'j' ? ', Jasper' : kind === 'o' ? '' : ', crossed out'));
    }
  }

  function renderHeader() {
    const s = G.spec;
    $('#game-title').textContent = s.mode === 'level' ? (s.golden ? '✨ Golden Level ' + s.id : 'Level ' + s.id) : s.mode === 'daily' ? 'Daily #' + s.n + (s.day === todayStr() ? '' : ' · ' + shortDate(s.day)) : 'Free Play';
    const diffWord = s.golden ? ' · One golden treat' : s.tricky ? ' · Tricky' : s.mode === 'free' ? ' · ' + cap(save.settings.freeDiff) : s.mode === 'daily' ? (G.counts ? ' · Counts for leaderboard' : ' · Practice') : '';
    $('#game-sub').textContent = G.N + ' × ' + G.N + diffWord;
    $('#timer').classList.toggle('hidden-timer', !save.settings.timer);
    renderTimer();
    renderLives();
    $('#screen-game').classList.toggle('golden', !!s.golden);
    $('.controls-tip').innerHTML = 'Tap&nbsp;=&nbsp;✕ &nbsp;·&nbsp; Double-tap&nbsp;=&nbsp;' + (s.golden ? 'Leo' : 'Jasper') + ' &nbsp;·&nbsp; Drag&nbsp;to&nbsp;✕&nbsp;many';
  }
  function renderTimer() { if (G) $('#timer').textContent = fmtTime(G.elapsed); }
  function fmtTime(sec) {
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0');
  }
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  setInterval(() => {
    if (!G || G.done || document.hidden || !$('#modal').hidden || !$('#screen-game').classList.contains('active')) return;
    G.elapsed++;
    renderTimer();
    if (G.elapsed % 5 === 0) saveCurrent();
  }, 1000);

  // ---------------------------------------------------------------- moves
  function setCells(changes) {
    // changes: [{i, to}] -> applied as one undo step
    const step = [];
    for (const ch of changes) {
      const from = G.state[ch.i];
      if (from === ch.to) continue;
      step.push({ i: ch.i, from, to: ch.to });
      G.state[ch.i] = ch.to;
      if (ch.to === JASPER && !isSolution(ch.i)) G.wrongPlaced++;
    }
    if (step.length) G.history.push(step);
    afterChange(step);
  }
  function afterChange(step) {
    clearHint();
    renderCells();
    const placed = step ? step.filter((s) => s.to === JASPER) : [];
    if (step && step.length) sfx(placed.length ? 'place' : step.some((s) => s.to === OUT) ? 'mark' : 'erase');
    if (placed.length && save.settings.vibrate && navigator.vibrate) navigator.vibrate(12);
    if (G.scrapCell >= 0 && placed.some((p) => p.i === G.scrapCell)) grantScrap(G.scrapCell);
    saveCurrent();
    checkWin();
  }
  const isLocked = (i) => G && G.state[i] === JASPER && isSolution(i);
  function lockedNudge(i) {
    const el = boardEl.children[i];
    if (el) { el.classList.remove('nudge'); void el.offsetWidth; el.classList.add('nudge'); }
    toast('🔒 ' + pieceName() + ' is locked in. Correct spots stay put.');
  }
  function undo() {
    if (!G || G.done) return;
    if (G.lives <= 0) return outOfTreats();
    const step = G.history.pop();
    if (!step) return toast('Nothing to undo');
    let kept = -1, changed = false;
    for (let k = step.length - 1; k >= 0; k--) {
      const c = step[k];
      if (c.to === JASPER && isSolution(c.i)) { kept = c.i; continue; } // never undo a correct Jasper/Leo
      G.state[c.i] = c.from; changed = true;
    }
    if (!changed && kept >= 0) return lockedNudge(kept);
    afterChange(null);
  }
  /*
   * Taps: ONE tap toggles ✕ (or removes a Jasper) - it can never place Jasper,
   * so a single tap can never cost a treat. A DOUBLE-tap places Jasper.
   * The first tap of a double-tap is undone so the square ends up as just "Jasper".
   */
  const DOUBLE_TAP_MS = 350;
  let lastTap = null;
  function tap(i) {
    const now = Date.now();
    if (lastTap && lastTap.i === i && now - lastTap.t < DOUBLE_TAP_MS) {
      // double-tap: take back the first tap, then place Jasper
      if (lastTap.changed) { G.history.pop(); G.state[i] = lastTap.from; }
      lastTap = null;
      if (G.state[i] === JASPER) return renderCells();
      if (!isSolution(i)) return wrongMove(i);
      setCells([{ i, to: JASPER }]);
      return;
    }
    const s = G.state[i];
    if (isLocked(i)) { lastTap = null; return lockedNudge(i); }
    const autoShown = s === OPEN && save.settings.autoX && boardEl.children[i].classList.contains('auto');
    const to = s === JASPER ? OPEN : s === OUT ? OPEN : autoShown ? OPEN : OUT;
    lastTap = { i, t: now, from: s, changed: to !== s };
    if (to !== s) setCells([{ i, to }]);
  }

  // ---------------------------------------------------------------- lives (treats)
  // a baked, pillow-shaped cat treat: crimped seams, soft shading and a few toasted specks
  function treatSVG(cls) {
    return '<svg class="' + cls + '" viewBox="0 0 40 36" aria-hidden="true">' +
      '<path class="tb" d="M7.5 8.6C11 5.2 29 5.2 32.5 8.6c3.6 3.9 3.6 14.9 0 18.8-3.5 3.4-21.5 3.4-25 0-3.6-3.9-3.6-14.9 0-18.8Z"/>' +
      '<path class="ts" d="M4.9 19.2c.3 3.7 1.2 6.6 2.6 8.2 3.5 3.4 21.5 3.4 25 0 1.4-1.6 2.3-4.5 2.6-8.2-1.1 4.6-3 6.9-5.4 7.7-4.8 1.6-14.6 1.6-19.4 0-2.4-.8-4.3-3.1-5.4-7.7Z"/>' +
      '<path class="tc" d="M10 11.2c5-1.6 15-1.6 20 0M10 24.8c5 1.6 15 1.6 20 0"/>' +
      '<ellipse class="th" cx="15.5" cy="13.6" rx="6.5" ry="2.4" transform="rotate(-8 15.5 13.6)"/>' +
      '<circle class="tk" cx="24.5" cy="16.5" r=".9"/><circle class="tk" cx="13" cy="20.5" r=".8"/><circle class="tk" cx="21" cy="21.8" r=".7"/><circle class="tk" cx="28" cy="21" r=".7"/>' +
      '</svg>';
  }
  function renderLives() {
    if (!G) return;
    let html = '';
    for (let k = 0; k < G.maxLives; k++) html += '<span class="life' + (G.spec.golden ? ' golden' : '') + (k < G.lives ? '' : ' gone') + '">' + treatSVG('treat') + '</span>';
    $('#lives').innerHTML = html;
  }
  function wrongMove(i) {
    if (!G.knownWrong.includes(i)) sfx('wrong');
    if (G.knownWrong.includes(i)) {
      // already paid for this square - just remind, no treat lost
      const el = boardEl.children[i];
      G.state[i] = OUT;
      renderCells();
      el.classList.remove('nudge'); void el.offsetWidth; el.classList.add('nudge');
      toast('Already ruled out - no treat lost');
      return;
    }
    if (G.lives <= 0) return outOfTreats();
    G.knownWrong.push(i);
    G.lives--;
    G.wrongPlaced++;
    clearHint();
    const el = boardEl.children[i];
    // red flash + a red treat cracking in half on the square
    el.classList.remove('flash-red'); void el.offsetWidth; el.classList.add('flash-red');
    const fx = document.createElement('div');
    fx.className = 'break-fx';
    fx.innerHTML = treatSVG('half left') + treatSVG('half right');
    el.appendChild(fx);
    setTimeout(() => { fx.remove(); el.classList.remove('flash-red'); }, 900);
    // the square is now known to be wrong, so cross it out
    G.state[i] = OUT;
    renderCells();
    el.appendChild(fx);
    // break one treat in the counter
    const lifeEls = document.querySelectorAll('#lives .life');
    const lostEl = lifeEls[G.lives];
    if (lostEl) lostEl.classList.add('breaking');
    setTimeout(renderLives, 600);
    if (save.settings.vibrate && navigator.vibrate) navigator.vibrate([50, 40, 50]);
    saveCurrent();
    if (G.lives === 0) setTimeout(outOfTreats, 950);
  }
  function outOfTreats() {
    const gold = isGoldenGame();
    const face = gold ? 'assets/leo-full.webp' : jasperFullSrc;
    const msg = gold
      ? 'Golden levels only have one treat. Start over and try again. It\'s the same puzzle.'
      : 'That was the last treat on this board. Start over with a fresh board and ' + G.maxLives + ' new treats.' + (G.spec.mode === 'daily' ? ' Your timer keeps running.' : '');
    openModal('<div class="modal-face"><img class="jasper-img" alt="" src="' + face + '"></div><h2>' + (gold ? 'Leo ate the golden treat!' : 'Jasper ate all the treats!') + '</h2><p>' + msg + '</p>' +
      actions([['Start over', 'start-over', 'primary'], [G.spec.mode === 'daily' ? 'Leave puzzle' : 'Skip this level', 'confirm-skip', 'ghost']]));
  }

  // ---------------------------------------------------------------- touch / mouse input
  let drag = null;
  function cellAt(x, y) {
    const el = document.elementFromPoint(x, y);
    const cell = el && el.closest && el.closest('.cell');
    return cell && boardEl.contains(cell) ? +cell.dataset.i : -1;
  }
  boardEl.addEventListener('pointerdown', (e) => {
    if (!G || G.done) return;
    if (G.lives <= 0) { e.preventDefault(); return outOfTreats(); }
    const i = cellAt(e.clientX, e.clientY);
    if (i < 0) return;
    e.preventDefault();
    boardEl.setPointerCapture && boardEl.setPointerCapture(e.pointerId);
    const s = G.state[i];
    drag = { start: i, last: i, moved: false, mode: s === OPEN ? 'mark' : s === OUT ? 'erase' : null, changes: [] };
  });
  boardEl.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const i = cellAt(e.clientX, e.clientY);
    if (i < 0 || i === drag.last) return;
    const from = drag.last;
    drag.last = i;
    if (!drag.mode) return;
    if (!drag.moved) { drag.moved = true; dragPaint(drag.start); }
    // fill in every square between the last one and this one (fast swipes skip squares)
    const N = G.N, r0 = (from / N) | 0, c0 = from % N, r1 = (i / N) | 0, c1 = i % N;
    const steps = Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0));
    for (let k = 1; k <= steps; k++) {
      dragPaint(Math.round(r0 + ((r1 - r0) * k) / steps) * N + Math.round(c0 + ((c1 - c0) * k) / steps));
    }
  });
  function dragPaint(i) {
    const s = G.state[i];
    if (drag.mode === 'mark' && s === OPEN) { G.state[i] = OUT; drag.changes.push({ i, from: OPEN, to: OUT }); }
    if (drag.mode === 'erase' && s === OUT) { G.state[i] = OPEN; drag.changes.push({ i, from: OUT, to: OPEN }); }
    renderCells();
  }
  function endDrag() {
    if (!drag) return;
    const d = drag; drag = null;
    if (!d.moved) { tap(d.start); return; }
    lastTap = null;
    if (d.changes.length) G.history.push(d.changes);
    afterChange(d.changes);
  }
  boardEl.addEventListener('pointerup', endDrag);
  boardEl.addEventListener('pointercancel', endDrag);
  boardEl.addEventListener('contextmenu', (e) => e.preventDefault());

  // ---------------------------------------------------------------- hints
  let currentHint = null;
  const unitName = (u) => (u.kind === 'row' ? 'row ' + (u.idx + 1) : u.kind === 'col' ? 'column ' + (u.idx + 1) : 'the ' + patchName(u.idx) + ' patch');
  const patchName = (k) => '<b>' + G.colors[k].name + '</b>';
  function joinList(a) { return a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }

  function findHint() {
    const { N, reg } = G;
    for (let i = 0; i < N * N; i++) {
      if (G.state[i] === JASPER && !isSolution(i)) {
        return { text: 'This ' + pieceName() + ' is in the wrong spot. Let\'s move them.', focus: [i], elim: [i], apply: [{ i, to: OPEN }] };
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (G.state[i] === OUT && isSolution(i)) {
        return { text: 'One of your ✕ marks is covering a spot Jasper actually needs.', focus: [i], place: i, apply: [{ i, to: OPEN }] };
      }
    }
    const trusted = G.state.slice();
    let step;
    for (let guard = 0; guard < 500; guard++) {
      step = E.nextStep(N, reg, trusted, 4, G.units);
      // with auto-cross on, tidy-up steps are already visible, so skip past them
      if (step && step.type === 'tidy' && save.settings.autoX) { E.applyStep(trusted, step); continue; }
      break;
    }
    if (step && step.tier >= 0) return describe(step);
    // fallback (should not happen): reveal one answer cell
    const r = G.puzzle.solution.findIndex((c, row) => G.state[row * N + c] !== JASPER);
    const i = r * N + G.puzzle.solution[r];
    return { text: pieceName() + ' wants to sit right here.', focus: [i], place: i, apply: [{ i, to: JASPER }] };
  }

  function describe(st) {
    const apply = [];
    if (st.place !== undefined) apply.push({ i: st.place, to: JASPER });
    (st.eliminate || []).forEach((i) => apply.push({ i, to: OUT }));
    const base = { focus: st.focus || [], elim: st.eliminate || [], place: st.place, apply };
    const N = G.N;
    let text;
    switch (st.type) {
      case 'tidy': {
        const q = st.focus[0];
        text = 'This Jasper already claims their row, column and ' + patchName(G.reg[q]) + ' patch, and nobody can sit right next to them. Cross out the marked spots.';
        break;
      }
      case 'last':
        text = 'There\'s only one spot left in ' + unitName(st.unit) + '. Jasper goes there!';
        break;
      case 'patchInLine': {
        const lineWord = st.line.kind === 'row' ? 'row ' + (st.line.idx + 1) : 'column ' + (st.line.idx + 1);
        text = 'The ' + patchName(st.unit.idx) + ' patch only has room left in ' + lineWord + '. So its Jasper will use up ' + lineWord + ', and the other spots in that line can be crossed out.';
        break;
      }
      case 'lineInPatch':
        text = 'Every open spot in ' + unitName(st.unit) + ' is inside the ' + patchName(st.line.idx) + ' patch. That patch\'s Jasper must come from ' + unitName(st.unit) + ', so the rest of the patch can be crossed out.';
        break;
      case 'wouldBlock':
        text = 'If Jasper sat in the marked spot, ' + unitName(st.unit) + ' would have nowhere left to put its Jasper. So that spot can be crossed out.';
        break;
      case 'group': {
        const lineWord = (k) => (st.targetKind === 'row' ? 'row' : 'column');
        if (st.groupWord === 'patches') {
          const names = joinList(st.groups.map((u) => patchName(u.idx)));
          const lines = st.keys.slice().sort((a, b) => a - b).map((k) => k + 1);
          const lw = lineWord() + 's ' + joinList(lines.map(String));
          text = 'The ' + names + ' patches all fit inside ' + lw + ' - ' + st.groups.length + ' patches, ' + st.groups.length + ' lines. Those lines are full up, so anything else in ' + lw + ' can be crossed out.';
        } else {
          const lw = (st.groupWord === 'rows' ? 'Rows ' : 'Columns ') + joinList(st.groups.map((u) => String(u.idx + 1)));
          const names = joinList(st.keys.map((k) => patchName(k)));
          text = lw + ' can only use spots inside the ' + names + ' patches. Those patches get their Jaspers from these lines, so the rest of those patches can be crossed out.';
        }
        break;
      }
      default:
        text = 'Try the highlighted spots.';
    }
    void N;
    return Object.assign(base, { text: text.replace(/Jasper/g, pieceName()) });
  }

  function showHint() {
    if (!G || G.done) return;
    if (G.lives <= 0) return outOfTreats();
    sfx('hint');
    G.hints++;
    saveCurrent();
    currentHint = findHint();
    boardEl.classList.add('hinting');
    const cells = boardEl.children;
    currentHint.focus.forEach((i) => cells[i].classList.add('h-focus'));
    (currentHint.elim || []).forEach((i) => cells[i].classList.add('h-elim'));
    if (currentHint.place !== undefined) cells[currentHint.place].classList.add('h-place');
    $('#hint-text').innerHTML = currentHint.text;
    $('#hint-sheet').hidden = false;
  }
  function clearHint() {
    currentHint = null;
    $('#hint-sheet').hidden = true;
    boardEl.classList.remove('hinting');
    boardEl.querySelectorAll('.h-focus, .h-elim, .h-place').forEach((el) => el.classList.remove('h-focus', 'h-elim', 'h-place'));
  }
  function applyHint() {
    if (!currentHint) return;
    const changes = currentHint.apply;
    clearHint();
    setCells(changes);
  }

  // ---------------------------------------------------------------- winning
  function checkWin() {
    const { N, reg, state } = G;
    if (G.done) return;
    let count = 0;
    for (let i = 0; i < N * N; i++) if (state[i] === JASPER) count++;
    if (count !== N || E.conflicts(N, reg, state).size) return;
    G.done = true;
    const lost = G.wrongPlaced;
    const stars = lost === 0 ? 3 : lost === 1 ? 2 : 1;
    const spec = G.spec;
    let milestone = 0;
    const firstWin = firstWinToday();
    if (firstWin) setTimeout(() => lbSync(), 600);
    if (spec.mode === 'level') {
      const prev = save.levels[spec.id] || {};
      const nextSize = baseSize(spec.id + 1);
      if (!prev.done && nextSize > baseSize(spec.id)) milestone = nextSize;
      save.levels[spec.id] = {
        done: true,
        stars: Math.max(stars, prev.stars || 0),
        best: prev.best ? Math.min(prev.best, G.elapsed) : G.elapsed,
      };
      save.level = Math.max(save.level, spec.id + 1);
      setTimeout(() => lbSync(), 600);
    } else if (spec.mode === 'daily') {
      if (!save.daily.done[spec.id]) {
        save.daily.done[spec.id] = { time: G.elapsed, stars, hints: G.hints };
      } else if (G.elapsed < save.daily.done[spec.id].time) {
        save.daily.done[spec.id].time = G.elapsed;
      }
    }
    const wkBefore = lbReady() ? lbWeek() : null;
    const treats = recordTreats(spec);
    const close = whatsClose(spec, wkBefore);
    setTimeout(() => lbSync(), 700);
    const st = save.stats;
    st.wins++;
    if (G.hints === 0 && G.wrongPlaced === 0) st.flawless++;
    if (G.hints === 0) st.noHint++;
    if (spec.mode === 'free') st.free++;
    if (spec.mode === 'daily') st.daily++;
    if (G.restarted && !spec.golden) st.refillWins++; // golden levels have one treat, so restarts there don't count
    if (spec.golden) st.golden = (st.golden || 0) + 1;
    if (G.N === 10) st.big10++;
    const unlocked = checkAchievements({ N: G.N, elapsed: G.elapsed, hints: G.hints, flawless: G.hints === 0 && G.wrongPlaced === 0, golden: !!spec.golden, fullDay: spec.mode === 'daily' && dailyDoneCount(spec.day) === DAILY_COUNT });
    forgetProgress();
    persist();
    const puzzleKey = spec.mode === 'daily' ? 'daily:' + spec.id : null;
    if (puzzleKey && G.counts) lbQueue(puzzleKey, G.elapsed, G.wrongPlaced, G.hints);
    const myScore = G.elapsed + HINT_PENALTY * G.hints, counted = !!G.counts;
    setTimeout(() => { showWin(stars, { milestone, unlocked, firstWin, treats, close }); if (puzzleKey) lbWinCompare(puzzleKey, myScore, counted); }, 450);
    // chests open right on the win screen, one after another: a streak chest, then a ready toy box
    // (this level's, or one left unopened earlier)
    winQueue = [];
    if (firstWin && firstWin.chest) winQueue.push(() => openStreakChest(firstWin.streak));
    if (spec.mode === 'level') {
      let k = 0;
      for (let c = 1; c * CHEST_EVERY < save.level; c++) if (chestReady(c)) { k = c; break; }
      if (k) winQueue.push(() => openChest(k, true));
    }
    if (winQueue.length) setTimeout(nextWinPopup, 1700);
  }

  // One "what's close" line for the win screen (or none): you moved up this week, you're within
  // 15 treats of the next place, or a toy box is within 5 levels.
  function whatsClose(spec, before) {
    const me = save.lb.name, ord = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
    if (before && me) {
      const after = lbWeek(), mine = after[me] || 0;
      if (Object.keys(after).length > 1 && mine > 0) {
        const was = placeOf(before, me), now = placeOf(after, me);
        if (now < was && (before[me] || 0) < mine) return { icon: '⬆️', up: true, html: 'You moved up to <b>' + ord(now) + '</b> this week!' };
        const ahead = Object.keys(after).filter((p) => p !== me && after[p] > mine).sort((a, b) => after[a] - after[b]);
        const left = weekOf() + 6 - dayNum(todayStr()), when = left === 0 ? 'last day' : left + ' day' + (left === 1 ? '' : 's') + ' left';
        if (ahead.length && after[ahead[0]] - mine <= 15) {
          const gap = after[ahead[0]] - mine, target = placeOf(after, ahead[0]);
          return { icon: '🏆', html: '<b>' + gap + ' treat' + (gap === 1 ? '' : 's') + ' behind ' + escapeHtml(ahead[0]) + '</b> for ' + ord(target) + ' this week', note: when };
        }
      }
    }
    if (spec.mode === 'level') {
      for (let c = Math.max(1, Math.ceil(save.level / CHEST_EVERY)); c * CHEST_EVERY < save.level + 5; c++) {
        if (save.chests[c] || c * CHEST_EVERY < save.level) continue;
        const n = c * CHEST_EVERY - save.level + 1;
        return { icon: '🎁', html: n === 1 ? 'Toy box on the <b>next level</b>' : 'Toy box in <b>' + n + ' levels</b>' };
      }
    }
    return null;
  }
  const FLAME = '<svg class="flame" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 3.5 5 5.5 5 10.5A5 5 0 0 1 7 12.5c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-6 1-9Z" fill="currentColor"/></svg>';
  const WIN_TITLES = ['Jasper approves!', 'Purrfect!', 'Treats for everyone!', 'Nap spot secured!', 'Clever human!'];
  function showWin(stars, info) {
    info = info || {};
    sfx('win');
    const flawless = G.hints === 0 && G.wrongPlaced === 0;
    const titles = holidayOn() ? WIN_TITLES.concat(['Meowy Christmas!', 'Snow problem!', 'Fa la la la purr!']) : WIN_TITLES;
    $('#win-title').textContent = info.milestone ? 'Level up!' : flawless ? 'Flawless! Purrfect!' : titles[Math.floor(Math.random() * titles.length)];
    const ms = $('#win-milestone');
    ms.hidden = !info.milestone;
    if (info.milestone) ms.innerHTML = '<span class="ms-grid" style="--n:' + info.milestone + '"></span><div><b>' + info.milestone + ' × ' + info.milestone + ' boards unlocked</b><small>Bigger boards, trickier puzzles</small></div>';
    // the day's first win: bonus treats and the streak
    const wsk = $('#win-streak'), fw = info.firstWin;
    wsk.hidden = !fw;
    if (fw) {
      const left = daysToChest(fw.streak);
      wsk.innerHTML = '<b>☀️ First win today</b><span class="fw-bonus">+' + fw.bonus + ' ' + treatSVG('treat inline-treat') + '</span><small>🔥 ' + fw.streak + '-day streak · ' +
        (fw.chest ? 'streak chest unlocked! 🎁' : 'chest in ' + left + ' day' + (left === 1 ? '' : 's')) + '</small>';
    }
    // at most one "what's close" bubble (plus the first-win card above it)
    const wc = $('#win-treats'), cl = info.close;
    wc.hidden = !cl;
    wc.className = 'win-close' + (cl && cl.up ? ' up' : '');
    if (cl) wc.innerHTML = '<i>' + cl.icon + '</i><span>' + cl.html + '</span>' + (cl.note ? '<em>' + cl.note + '</em>' : '');
    if (scrapAway) scrapAway(true);
    const ub = $('#win-badges');
    $('#win-rival').innerHTML = '';
    const jr = G.scrapGot ? '<button class="win-journal" data-action="journal-read"><span>📜</span><b>New journal scrap</b><small>Read it now</small></button>' : '';
    ub.innerHTML = jr + ((info.unlocked || []).length ? '<small class="wb-label">New achievement' + (info.unlocked.length > 1 ? 's' : '') + '</small><div class="wb-chips">' + info.unlocked.map((a) => '<span class="win-badge"><i>' + a.icon + '</i><b>' + a.name + '</b></span>').join('') + '</div>' : '');
    $('#win').classList.toggle('busy', !!(info.milestone || (info.unlocked || []).length || G.scrapGot || info.firstWin));
    // the treats won on this board (golden levels pay out more, all shown gold)
    const tw = info.treats, won = tw ? tw.won : G.lives, slots = G.spec.golden ? won : G.maxLives;
    $('#win-stars').classList.toggle('golden', !!G.spec.golden);
    $('#win-stars').innerHTML = Array.from({ length: slots }, (_, k) => '<span class="' + (k < won ? '' : 'off') + '">' + treatSVG('treat') + '</span>').join('');
    $('#win-stars').setAttribute('aria-label', won + ' treat' + (won === 1 ? '' : 's'));
    $('#win-time').textContent = fmtTime(G.elapsed);
    $('#win-hints').textContent = G.hints;
    const nd = G.spec.mode === 'daily' ? nextDailyN(G.spec.day) : 0;
    const nextLabel = G.spec.mode === 'level' ? (isGolden(G.spec.id + 1) ? '✨ Golden Level ' : 'Level ') + (G.spec.id + 1) : G.spec.mode === 'daily' ? (nd ? 'Daily #' + nd : 'All 10 done! See results') : 'Another one';
    $('#win-next').textContent = nextLabel;
    const conf = $('#confetti');
    conf.innerHTML = '';
    const bits = holidayOn() ? ['❄️', '🎄', '🎁', '⭐', '🐾'] : ['🐾', '✨', '🐟', '💛', '🧶'];
    for (let k = 0; k < 36; k++) {
      const s = document.createElement('span');
      s.textContent = bits[k % bits.length];
      s.style.left = Math.random() * 100 + '%';
      s.style.animationDuration = 2.2 + Math.random() * 2.5 + 's';
      s.style.animationDelay = Math.random() * 1.2 + 's';
      conf.appendChild(s);
    }
    paintJasperImages();
    if (G.spec.golden) { $('#win .win-face .jasper-img').src = 'assets/leo-full.webp'; $('#win-title').textContent = 'Golden level cleared!'; }
    $('#win').classList.toggle('golden', !!G.spec.golden);
    $('#win').hidden = false;
  }
  function winNext() {
    $('#win').hidden = true;
    const s = G.spec;
    if (s.mode === 'level') startGame(levelSpec(s.id + 1));
    else if (s.mode === 'daily') { const nd = nextDailyN(s.day); if (nd) startGame(dailySpec(s.day, nd)); else openDaily(s.day); }
    else startGame(freeSpec());
  }

  // ---------------------------------------------------------------- skip / restart
  function skip() {
    const s = G.spec;
    const msg = s.mode === 'level'
      ? 'Skip Level ' + s.id + '? Your board and treats are saved, so you can come back to it any time from the Map.'
      : s.mode === 'daily' ? 'Skip Daily #' + s.n + ' for now? Your board, treats and time are saved for when you come back.' : 'Get a brand new puzzle?';
    openModal('<h2>Skip?</h2><p>' + msg + '</p>' + actions([['Skip it', 'confirm-skip', 'primary'], ['Keep playing', 'close-modal', 'ghost']]));
  }
  function confirmSkip() {
    closeModal();
    const s = G.spec;
    if (s.mode === 'free') { forgetProgress(); persist(); return startGame(freeSpec()); }
    saveCurrent(); // the board and treats wait for you; skipping doesn't use up the first try
    if (s.mode === 'level') {
      if (!save.levels[s.id]) save.levels[s.id] = { skipped: true };
      save.level = Math.max(save.level, s.id + 1);
      setTimeout(() => lbSync(), 600);
      persist();
      startGame(levelSpec(s.id + 1));
    } else {
      persist(); openDaily(s.day);
    }
  }
  // Clear button: wipe ✕ marks for free, or start the whole puzzle over
  function clearMenu() {
    if (!G || G.done) return;
    if (G.lives <= 0) return outOfTreats();
    openModal('<h2>Clear or start over?</h2><p>Clearing removes your ✕ marks and keeps placed ' + pieceName() + 's. Starting over resets the whole board and your treats.</p>' +
      actions([['Clear ✕ marks', 'clear-marks', 'primary'], ['Start over', 'start-over', 'danger'], ['Cancel', 'close-modal', 'ghost']]));
  }
  function puzzleTitle() { const s = G.spec; return s.mode === 'level' ? (s.golden ? 'Golden Level ' : 'Level ') + s.id : s.mode === 'daily' ? 'Daily #' + s.n : 'this puzzle'; }
  function askStartOver() {
    if (!G || G.done) return;
    const k = firstKey(G.spec);
    openModal('<h2>Start over?</h2><p>The board clears and your treats come back. Your best result on <b>' + puzzleTitle() + '</b> is kept.</p>' +
      actions([['Start over', 'start-over-yes', 'danger'], ['Cancel', 'start-over-no', 'ghost']]));
  }
  function doStartOver(recordZero) {
    closeModal();
    const k = firstKey(G.spec);
    G.restarted = true; G.lives = G.maxLives; G.wrongPlaced = 0; G.knownWrong = []; G.history = []; G.state.fill(OPEN);
    if (G.spec.mode !== 'daily') { G.elapsed = 0; renderTimer(); } // dailies keep their clock so restarts can't help the time race
    clearHint(); renderCells(); renderLives(); renderHeader(); saveCurrent();
  }
  function restart() {
    if (!G || G.done) return;
    const changes = [];
    G.state.forEach((v, i) => { if (v !== OPEN && !isLocked(i)) changes.push({ i, to: OPEN }); });
    if (!changes.length) return toast('Nothing to clear. Placed ' + pieceName() + 's stay locked.');
    setCells(changes);
    toast('✕ marks cleared. ' + pieceName() + 's stay locked (Undo brings the marks back)');
  }

  // ---------------------------------------------------------------- screens
  function showScreen(name) {
    document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === 'screen-' + name));
    clearHint();
    window.scrollTo(0, 0);
  }
  function goHome() {
    if (scrapAway) scrapAway(true);
    $('#win').hidden = true;
    if (G && !G.done) saveCurrent();
    renderHome();
    showScreen('home');
  }
  function renderHome() {
    $('#home-level-label').textContent = (save.progress && save.progress['level:' + save.level] ? 'Continue' : 'Play') + (isGolden(save.level) ? ' ✨ Golden Level ' : ' Level ') + save.level;
    $('.play-btn').classList.toggle('golden', isGolden(save.level));
    const streakAlive = save.daily.last === todayStr() || save.daily.last === yesterdayStr();
    const todayCount = dailyDoneCount(todayStr());
    $('#home-streak').textContent = (streakAlive ? save.daily.streak : 0) + ' day' + ((streakAlive ? save.daily.streak : 0) === 1 ? '' : 's');
    {
      const sk = streakNow(), card = $('#streak-card');
      card.classList.toggle('lit', sk.today);
      card.classList.toggle('waiting', sk.alive && !sk.today);
      $('#sc-title').textContent = sk.n ? sk.n + '-day streak' : 'Start a streak';
      const left = daysToChest(sk.n);
      $('#sc-sub').textContent = sk.today ? 'Done for today'
        : sk.alive ? (left === 1 ? 'Win a puzzle today to open a chest! 🎁' : 'Win a puzzle today to keep it going')
        : 'Win a puzzle each day · a chest every ' + STREAK_CHEST_EVERY + ' days';
      // this week of the streak: filled days, with the chest on day 7
      const filled = sk.today ? ((sk.n - 1) % STREAK_CHEST_EVERY) + 1 : sk.n % STREAK_CHEST_EVERY;
      // each lit flame carries its streak day number; the present waits at the end
      const cycleStart = sk.n - filled;
      const FLAME = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .8c1.6 4 8.6 6.6 8.6 13.8a8.6 8.6 0 0 1-17.2 0c0-3 1.5-5.6 3.2-7.1 0 2.8 1.4 4.2 2.8 4.2 0-4-1-7.6 2.6-10.9Z"/></svg>';
      let dots = '';
      for (let k = 1; k <= STREAK_CHEST_EVERY; k++) {
        const on = k <= filled, next = !sk.today && k === filled + 1;
        if (k === STREAK_CHEST_EVERY) { dots += '<i class="chest' + (on ? ' on' : '') + (next ? ' today' : '') + '">🎁</i>'; continue; }
        const day = cycleStart + k;
        dots += '<i class="flame' + (on ? ' on' : '') + (next ? ' today' : '') + '">' + FLAME + (on ? '<b' + (day > 99 ? ' class="sm"' : '') + '>' + day + '</b>' : '') + '</i>';
      }
      $('#sc-week').innerHTML = dots;
    }
    $('#home-daily-sub').textContent = todayCount === DAILY_COUNT ? 'All 10 solved today!' : 'Today: ' + todayCount + ' of ' + DAILY_COUNT + ' solved';
    // level progress card
    const recs = Object.values(save.levels);
    const solved = recs.filter((r) => r.done).length;
    const stars = recs.reduce((t, r) => t + (r.done ? r.stars || 0 : 0), 0);
    const skipped = recs.filter((r) => r.skipped && !r.done).length;
    $('#home-level-num').textContent = save.level;
    $('#home-solved').textContent = solved;
    $('#home-stars').textContent = stars;
    // progress through the current board size
    const size = baseSize(save.level);
    let first = save.level, last = save.level;
    while (first > 1 && baseSize(first - 1) === size) first--;
    while (baseSize(last + 1) === size && last < 1000) last++;
    const pct = size === 10 ? 100 : Math.round(((save.level - first) / (last - first + 1)) * 100);
    $('#home-bar').style.width = Math.max(4, pct) + '%';
    $('#home-next').textContent = size === 10
      ? 'Biggest boards: 10 × 10' + (skipped ? ' · ' + skipped + ' skipped to revisit' : '')
      : (last - save.level + 1) + ' more until ' + (size + 1) + ' × ' + (size + 1) + ' boards' + (skipped ? ' · ' + skipped + ' skipped' : '');
    $('#home-size').textContent = size + ' × ' + size;
    $('#home-date').textContent = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
    $('#home-lb-sub').textContent = homeLbSub();
    { const el = $('#home-room-sub'); if (el) el.textContent = (save.lb.giftsWaiting ? (save.lb.giftsWaiting > 1 ? 'Gifts' : 'A gift') + ' for Jasper! · ' : '') + treatJar() + ' treats to spend'; }
    $('#home-ach-sub').textContent = Object.keys(save.achievements).length + ' of ' + ACHIEVEMENTS.length + ' unlocked';
  }
  // ---------------------------------------------------------------- level path & chests
  const COSMETICS = {
    crown: 'Little crown', party: 'Party hat', post: 'Scratching post', scratcher: 'Cardboard scratcher',
    yarn: 'Yarn ball', mouse: 'Toy mouse', fire: 'Cozy fire',
  };
  const WINTER_COSMETICS = { santa: 'Santa hat', antlers: 'Reindeer antlers', scarf: 'Cozy scarf', tree: 'Christmas tree', lights: 'String lights', gifts: 'Gift boxes',
    'stock-R': 'Stocking R', 'stock-K': 'Stocking K', 'stock-J': 'Stocking J', 'stock-L': 'Stocking L',
    'stock-B': 'Stocking B', 'stock-A': 'Stocking A', 'stock-J2': 'Reindeer stocking J' };
  const chestReady = (k) => save.level > k * CHEST_EVERY && !save.chests[k];
  const CHEST_SVG = '<svg viewBox="0 0 72 64" aria-hidden="true">' +
    // toys peeking out: feather wand, yarn ball, toy mouse
    '<path d="M18 26 C14 12 10 6 6 2" stroke="#8A5A2B" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M6 2c6 2 9 7 8 13-5-2-8-6-8-13Z" fill="#FF7FB0"/><path d="M4 6c5 3 6 8 4 12-3-3-5-7-4-12Z" fill="#7FC4FF"/>' +
    '<circle cx="47" cy="22" r="9" fill="#E86A5C"/><path d="M39 19c5 3 11 3 16-1M40 25c5 2 10 2 15-2M44 14c-2 5-1 11 2 16" stroke="#B8443A" stroke-width="1.3" fill="none"/>' +
    '<ellipse cx="29" cy="25" rx="8" ry="5" fill="#A9A3B5"/><circle cx="23" cy="21" r="3" fill="#C9C3D3"/><circle cx="23" cy="21" r="1.6" fill="#F2A9C0"/><circle cx="22" cy="25" r=".9" fill="#222"/>' +
    // the box: woven basket with a wooden rim and a paw print label
    '<path d="M8 28h56l-4 30a4 4 0 0 1-4 3.5H16a4 4 0 0 1-4-3.5Z" fill="#C98A4B"/>' +
    '<path d="M10 36h52M11 44h50M12 52h48" stroke="#A86C33" stroke-width="2"/><path d="M18 29v31M28 29v32M38 29v32M48 29v32M58 29v30" stroke="#B57A3E" stroke-width="1.4" opacity=".7"/>' +
    '<rect x="6" y="25" width="60" height="7" rx="3.5" fill="#E2A766"/><rect x="6" y="25" width="60" height="3" rx="1.5" fill="#F0C48B"/>' +
    '<circle cx="36" cy="46" r="8.5" fill="#FFF4E2"/><ellipse cx="36" cy="48.5" rx="3.2" ry="2.6" fill="#C98A4B"/><circle cx="32.2" cy="44.4" r="1.4" fill="#C98A4B"/><circle cx="34.8" cy="42.6" r="1.4" fill="#C98A4B"/><circle cx="37.4" cy="42.6" r="1.4" fill="#C98A4B"/><circle cx="40" cy="44.4" r="1.4" fill="#C98A4B"/>' +
    '</svg>';
  // where the five stops sit on one map picture (fractions of its width / height), bottom to top
  const MAP_STOPS = [[.494, .894], [.443, .628], [.542, .453], [.427, .29], [.494, .114]];
  const MAP_RATIO = 871 / 900;
  // cover-ups for houses on the map picture: [x, y, width, height] in the 900 x 871 picture
  // the strip over each join: starts 46px above the lower picture's top edge, 132px tall (900px-wide picture)
  const SEAM_UP = 46, SEAM_H = 132;
  const MAP_COVERS = { tl: [50, 0, 357, 316], ml: [10, 270, 440, 300], mr: [504, 192, 215, 272], br: [566, 487, 334, 384] };
  // which houses are hidden on map section t (levels 5t+1 to 5t+5):
  // the two middle houses take turns, and every third section also loses the top-left
  // and/or bottom-right house (picked from a fixed seed, so it never changes between visits)
  function mapHidden(t) {
    const out = [t % 2 === 0 ? 'ml' : 'mr'];
    if (t % 3 === 2) {
      const r = E.mulberry32(E.hashSeed('map-section-' + t))();
      if (r < 1 / 3) out.push('tl'); else if (r < 2 / 3) out.push('br'); else out.push('tl', 'br');
    }
    return out;
  }
  function renderLevels() {
    const wrap = $('#level-grid');
    wrap.className = 'level-path map';
    showScreen('levels');
    const PW = wrap.clientWidth || 360, TH = PW * MAP_RATIO, OVER = Math.round(TH * .06);
    const top = Math.max(50, Math.ceil((save.level + 12) / CHEST_EVERY) * CHEST_EVERY);
    const tiles = Math.ceil(top / 5), step = TH - OVER, H = tiles * step + OVER;
    let html = '';
    // map pictures stacked bottom to top; each one fades softly into the one below
    for (let t = 0; t < tiles; t++) {
      const tileTop = H - TH - t * step;
      html += '<img class="lp-map-tile' + (t === tiles - 1 ? ' top' : '') + '" src="assets/path-map.webp" alt="" style="top:' + tileTop + 'px;height:' + TH + 'px">';
      // trees and lawn painted over some houses so each stretch of five levels looks a little different
      for (const k of mapHidden(t)) {
        const [x, y, w, h] = MAP_COVERS[k];
        html += '<img class="lp-map-cover' + (k === 'br' && t > 0 ? ' fade' : '') + '" src="assets/map-cover-' + k + '.webp" alt="" style="left:' + (x / 9) + '%;width:' + (w / 9) + '%;top:' + (tileTop + y / 871 * TH) + 'px;height:' + (h / 871 * TH) + 'px">';
      }
      // grass and a hedge row over the join with the picture below, so the two never show through each other
      if (t > 0) {
        const below = tileTop + step;
        html += '<img class="lp-map-seam" src="assets/map-seam' + (mapHidden(t - 1).includes('tl') ? '-notl' : '') + '.webp" alt="" style="top:' + (below - SEAM_UP / 871 * TH) + 'px;height:' + (SEAM_H / 871 * TH) + 'px">';
      }
    }
    let lastSize = 0;
    for (let n = 1; n <= top; n++) {
      const t = Math.floor((n - 1) / 5), [fx, fy] = MAP_STOPS[(n - 1) % 5];
      const x = fx * 100, y = H - TH - t * step + fy * TH, style = 'left:' + x + '%;top:' + y + 'px';
      const rec = save.levels[n] || {}, locked = n > save.level, size = baseSize(n);
      if (size !== lastSize) { html += '<div class="lp-size" style="top:' + (y + 34) + 'px;' + (fx > .47 ? 'left:6%' : 'right:6%') + '">' + size + ' × ' + size + ' boards from here</div>'; lastSize = size; }
      const b = save.best['level:' + n], tr = b ? puzzleTreats('level:' + n, b) : 0, maxTr = isGolden(n) ? GOLD_FIRST : 3;
      const cls = 'lp-node' + (isGolden(n) ? ' golden' : '') + (n === save.level ? ' current' : '') + (locked ? ' locked' : '') + (rec.done ? ' done' : '') + (rec.skipped && !rec.done ? ' skipped' : '');
      const stars = rec.done ? '<span class="lp-stars">' + [1, 2, 3].map((k) => '<i class="' + (k <= (rec.stars || 1) ? 'on' : '') + '">★</i>').join('') + '</span>' : '';
      const face = n === save.level ? '<span class="lp-face"><img class="jasper-img" alt="" src="' + (isGolden(n) ? 'assets/leo-full.webp' : jasperFullSrc) + '"></span>' : '';
      const label = (isGolden(n) ? 'Golden level ' : 'Level ') + n + (rec.done ? ', ' + rec.stars + ' stars, ' + tr + ' of ' + maxTr + ' treats' : rec.skipped ? ', skipped' : locked ? ', locked' : '');
      if (n % CHEST_EVERY === 0) {
        const k = n / CHEST_EVERY, opened = save.chests[k], ready = chestReady(k);
        html += '<button class="lp-toybox' + (ready ? ' ready' : '') + (opened ? ' opened' : '') + (n === save.level ? ' current' : '') + (locked ? ' locked' : '') + '" style="' + style + '"' + (ready ? ' data-chest="' + k + '"' : ' data-level="' + n + '"') + (locked ? ' disabled' : '') + ' aria-label="' + label + (ready ? ', toy box ready to open' : opened ? ', toy box opened' : ', toy box opens when this level is finished') + '">' + CHEST_SVG + stars + '<b>' + n + '</b>' + (ready ? '<small>Open!</small>' : '') + '</button>';
        continue;
      }
      html += '<button class="' + cls + '" style="' + style + '" data-level="' + n + '"' + (locked ? ' disabled' : '') + ' aria-label="' + label + '">' + face + '<b>' + n + '</b>' + stars + (rec.done ? '<span class="lp-treats">' + tr + '/' + maxTr + '</span>' : '') + '</button>';
      if (false) { // toy box on the grass beside every 25th level
        const k = n / CHEST_EVERY, opened = save.chests[k], ready = chestReady(k), bx = x + 22;
        html += '<button class="lp-chest' + (ready ? ' ready' : '') + (opened ? ' opened' : '') + '" style="left:' + bx + '%;top:' + (y - 6) + 'px" data-chest="' + k + '" aria-label="Toy box ' + k + (opened ? ', opened' : ready ? ', ready to open' : ', unlocks after level ' + n) + '">' + CHEST_SVG + '<small>' + (opened ? 'Opened' : ready ? 'Open!' : 'Level ' + n) + '</small></button>';
      }
    }
    wrap.style.height = H + 'px';
    wrap.innerHTML = html;
    const recs = Object.values(save.levels);
    $('#levels-sub').textContent = recs.filter((r) => r.done).length + ' solved · ' + treatTotals().levels + ' treats from levels';
    const cur = wrap.querySelector('.lp-node.current, .lp-toybox.current') || wrap.querySelector('.lp-toybox.ready');
    if (cur) setTimeout(() => cur.scrollIntoView({ block: 'center' }), 30);
  }
  // one surprise from a chest: a cosmetic Jasper doesn't have yet (half the time) or 1-50 treats;
  // the first chest after Looks arrived also holds a free background
  // Map toy boxes after the first: 50-75 treats, or 1 time in 10 a board background or color set you don't have yet.
  // The first toy box and the streak chests keep the original roll below.
  function rollChest(k) {
    if (k > 1) {
      const L = looksSave(), looks = [...LOOKS.bg.map((x) => ['bg', x]), ...LOOKS.pal.map((x) => ['pal', x])].filter(([, x]) => x.price > 0 && !L.owned.includes(x.id));
      let r;
      if (looks.length && Math.random() < .1) {
        const [tab, x] = looks[Math.floor(Math.random() * looks.length)];
        r = { type: 'look', tab, id: x.id, name: x.name + (tab === 'bg' ? ' background' : ' colors') }; L.owned.push(x.id); L.isNew = true;
      } else { r = { type: 'treats', amount: 50 + Math.floor(Math.random() * 26) }; save.chestTreats = (save.chestTreats || 0) + r.amount; }
      r.at = todayStr();
      return r;
    }
    const pool = Object.assign({}, COSMETICS, holidayOn() ? WINTER_COSMETICS : {});
    const left = Object.keys(pool).filter((id) => !save.room.owned.includes(id));
    let r;
    if (left.length && Math.random() < .5) { const id = left[Math.floor(Math.random() * left.length)]; r = { type: 'cosmetic', id, name: pool[id] }; save.room.owned.push(id); }
    else { r = { type: 'treats', amount: 1 + Math.floor(Math.random() * 50) }; save.chestTreats = (save.chestTreats || 0) + r.amount; }
    const L = looksSave(), gift = !L.gift && !L.owned.includes(GIFT_LOOK);
    if (gift) { L.gift = true; L.owned.push(GIFT_LOOK); L.isNew = true; r.look = GIFT_LOOK; }
    r.at = todayStr();
    return r;
  }
  // A chest waits, bobbing and wiggling, until it's tapped; then toys fly out and the prize rises from it.
  // (The prize is already saved before the tap, so closing the app early never loses it.)
  let tryLook = GIFT_LOOK;   // what "Try it on" opens in Looks
  function showChestReward(r, kicker) {
    if (r.type === 'look') {
      tryLook = r.id;
      const sw = r.tab === 'bg' ? '<div class="gift-look bgp bgp-' + r.id + '"></div>' : '<div class="gift-look gift-strip">' + lookItem('pal', r.id).colors.map((c) => '<i style="background:' + c.hex + '"></i>').join('') + '</div>';
      const prize = '<div class="chest-prize" hidden><h2>' + r.name + '!</h2><p>A new look for your puzzle board.</p>' + sw +
        actions([['Try it on', 'looks-try', 'primary'], ['Later', 'close-modal', 'ghost']]) + '<p class="gift-hint">Change it anytime from the ☰ menu → Looks</p></div>';
      openModal((kicker ? '<p class="chest-kicker">' + kicker + '</p>' : '') +
        '<button class="chest-stage" data-action="chest-reveal" aria-label="Open the chest"><span class="chest-open">' + CHEST_SVG + '<span class="chest-toys"></span></span><span class="chest-tap">Tap to open!</span></button>' + prize);
      sfx('mark'); return;
    }
    const gift = !!r.look; if (gift) tryLook = r.look;
    const giftHtml = gift ? '<p style="margin-bottom:8px">…and a new look:</p><div class="gift-look bgp bgp-' + r.look + '"></div><p><b>' + lookItem('bg', r.look).name + ' background</b></p>' : '';
    const prize = '<div class="chest-prize" hidden><h2>' + (r.type === 'treats' ? '+' + r.amount + ' treats!' : r.name + '!') + '</h2><p>' +
      (r.type === 'treats' ? 'Added to Jasper’s treat jar for the shop. You have <b>' + treatJar() + '</b> to spend.' : 'A new cosmetic for Jasper. It is waiting in Jasper’s Room.') + '</p>' + giftHtml +
      (gift ? actions([['Try it on', 'looks-try', 'primary'], ['Later', 'close-modal', 'ghost']]) + '<p class="gift-hint">Change it anytime from the ☰ menu → Looks</p>' : actions([['Yay!', 'close-modal', 'primary']])) + '</div>';
    openModal((kicker ? '<p class="chest-kicker">' + kicker + '</p>' : '') +
      '<button class="chest-stage" data-action="chest-reveal" aria-label="Open the chest"><span class="chest-open">' + CHEST_SVG + '<span class="chest-toys"></span></span><span class="chest-tap">Tap to open!</span></button>' + prize);
    sfx('mark');
  }
  function revealChest() {
    const st = document.querySelector('#modal .chest-stage'); if (!st || st.classList.contains('open')) return;
    st.classList.add('open'); st.disabled = true;
    sfx('win');
    const toys = st.querySelector('.chest-toys'), bits = ['🧶', '🐭', '🪶', '🐟', '⭐', '🎾', '✨', '🧶', '🐾'];
    bits.forEach((b, k) => {
      const t = document.createElement('i'), a = (-150 + k * (120 / (bits.length - 1))) * Math.PI / 180, d = 90 + Math.random() * 50;
      t.textContent = b; t.style.setProperty('--dx', Math.round(Math.cos(a) * d + 60) + 'px'); t.style.setProperty('--dy', Math.round(Math.sin(a) * d) + 'px');
      t.style.setProperty('--r', Math.round(Math.random() * 360 - 180) + 'deg'); t.style.animationDelay = (k * 30) + 'ms';
      toys.appendChild(t);
    });
    setTimeout(() => { const p = document.querySelector('#modal .chest-prize'); if (p) p.hidden = false; }, 420);
  }
  // a streak chest for every 7 days in a row (kept per streak start, so it never pays twice)
  function openStreakChest(n) {
    const start = (() => { const d = new Date(); d.setDate(d.getDate() - (n - 1)); return todayStr(d); })(), key = start + ':' + n;
    save.streakChests = save.streakChests || {};
    if (save.streakChests[key]) return nextWinPopup();
    const r = rollChest(); r.streak = n; save.streakChests[key] = r; persist(); looksBadge();
    showChestReward(r, '🔥 ' + n + '-day streak chest');
  }
  // pop-ups waiting to show over the win screen, one at a time
  let winQueue = [];
  function nextWinPopup() {
    if ($('#win').hidden || !$('#screen-game').classList.contains('active')) { winQueue = []; return; }
    const f = winQueue.shift(); if (f) f();
  }
  function openChest(k, fromWin) {
    if (save.chests[k]) {
      const r = save.chests[k];
      return openModal('<div class="chest-open done">' + CHEST_SVG + '</div><h2>Chest ' + k + '</h2><p>You found <b>' + (r.type === 'treats' ? r.amount + ' treats' : r.name) + '</b> in this toy box.</p>' + actions([['Nice', 'close-modal', 'primary']]));
    }
    if (!chestReady(k)) return toast('Finish level ' + k * CHEST_EVERY + ' to open this toy box');
    const r = rollChest(k);
    save.chests[k] = r; persist(); looksBadge();
    showChestReward(r, 'Toy box ' + k);
    if (!fromWin) renderLevels();
  }

  // ---------------------------------------------------------------- modals
  function actions(list) {
    return '<div class="modal-actions">' + list.map(([label, act, kind]) => '<button class="btn ' + kind + '" data-action="' + act + '">' + label + '</button>').join('') + '</div>';
  }
  function openModal(html, wide) { const c = $('#modal-card'); c.innerHTML = html; c.classList.toggle('wide', !!wide); $('#modal').hidden = false; }
  function closeModal() { $('#modal').hidden = true; if (winQueue.length) setTimeout(nextWinPopup, 350); }

  function openHowTo() {
    openModal(
      '<h2>How to play</h2>' +
      '<div class="howto-step"><div class="num">1</div><p>Put <b>one Jasper</b> in every <b>color patch</b>.</p></div>' +
      '<div class="howto-step"><div class="num">2</div><p>Put <b>one Jasper</b> in every <b>row</b> and every <b>column</b>.</p></div>' +
      '<div class="howto-step"><div class="num">3</div><p>Jaspers <b>never touch</b> each other, not even corner to corner.</p></div>' +
      '<p><b>Tap</b> a square once to cross it out ✕ (tap again to clear it). <b>Double-tap</b> to place Jasper. Once Jasper is placed in a correct spot, they are <b>locked</b> so they cannot be removed by accident. <b>Drag</b> your finger to cross out lots of squares at once.</p>' +
      '<p>You have <b>3 treats</b>. Put Jasper on a wrong square and a treat breaks. Run out? Start the puzzle over.</p>' +
      '<p>Every 7 to 15 levels there\'s a <b>golden treat level</b> starring <b>Leo</b>: an 8 × 8 board with just <b>one</b> treat.</p>' +
      '<p>Stuck? Hints are free and unlimited. They explain <i>why</i>, and can do the move for you.</p>' +
      actions([["Got it", 'close-modal', 'primary'], ['Play the tutorial', 'tutorial', 'ghost']]), true
    );
  }

  function openSettings() {
    const s = save.settings;
    const sw = (key, title, desc) => '<div class="set-row"><div class="label">' + title + (desc ? '<small>' + desc + '</small>' : '') + '</div><button class="switch' + (s[key] ? ' on' : '') + '" data-toggle="' + key + '" role="switch" aria-checked="' + !!s[key] + '" aria-label="' + title + '"></button></div>';
    const quiet = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/></svg>';
    const loud = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="none"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
    const slider = (key, title, desc) => '<div class="set-row slider-row"><div class="label">' + title + '<small>' + desc + '</small></div><div class="vol-wrap">' + quiet +
      '<input type="range" min="0" max="100" step="1" value="' + Math.round(s[key] * 100) + '" data-volume="' + key + '" aria-label="' + title + '" style="--pct:' + Math.round(s[key] * 100) + '%"' + (s.sound ? '' : ' disabled') + '>' + loud + '</div></div>';
    $('#settings-body').innerHTML =
      '<div class="group-label">Appearance</div>' +
      '<div class="group"><div class="set-row"><div class="choice-grid">' +
      ['auto', 'light', 'dark'].map((t) => '<button class="choice' + (s.theme === t ? ' on' : '') + '" data-theme-pick="' + t + '">' + cap(t) + '</button>').join('') +
      '</div></div></div>' +
      '<div class="group-foot">Auto matches your phone\'s light or dark setting.</div>' +
      '<div class="group-label">Winter look</div>' +
      '<div class="group"><div class="set-row"><div class="choice-grid">' +
      ['auto', 'on', 'off'].map((t) => '<button class="choice' + ((s.holiday || 'auto') === t ? ' on' : '') + '" data-holiday-pick="' + t + '">' + cap(t) + '</button>').join('') +
      '</div></div></div>' +
      '<div class="group-foot">Snow, a Santa hat for Jasper and winter treats. Auto shows it from Nov 15 to Jan 6.</div>' +

      '<div class="group-label">Sound</div>' +
      '<div class="group">' + sw('sound', 'Sounds') +
      slider('fxVol', 'Game sounds', 'Taps, placing Jasper, broken treats') +
      slider('winVol', 'Celebrations', 'Hints and the winning chime') + '</div>' +
      '<div class="group-label">Gameplay</div>' +
      '<div class="group">' +
      sw('autoX', 'Auto-cross', 'Lightly cross out squares a Jasper rules out') +
      sw('timer', 'Show timer') +
      (canVibrate ? sw('vibrate', 'Vibration') : '') + '</div>' +

      '<div class="group-label">Leaderboard</div>' +
      '<div class="group">' +
      '<label class="set-row input-row"><span class="label">Your name</span><input id="lb-name" maxlength="24" placeholder="Your name" value="' + escapeHtml(save.lb.name) + '" autocomplete="off"></label>' +
      '<label class="set-row input-row"><span class="label">Family code</span><input id="lb-room" maxlength="40" placeholder="Ask for the code" value="' + escapeHtml(save.lb.room) + '" autocomplete="off" autocapitalize="off" spellcheck="false"></label>' +
      '<button class="set-row link-row" data-action="lb-join"><span class="label">' + (lbReady() ? 'Save & Sync' : 'Join Leaderboard') + '</span><span class="lb-status" id="lb-status">' + lbStatusText() + '</span></button>' +
      '</div>' +
      '<div class="group-foot">Use the same family code on both phones. Only your name and puzzle times are shared.</div>' +
      '<div class="group-label">Progress</div>' +
      '<div class="group">' +
      '<button class="set-row link-row" data-action="backup-copy"><span class="label">Copy Backup Code</span><svg class="chev" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      '<button class="set-row link-row" data-action="backup-restore"><span class="label">Restore From Code</span><svg class="chev" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      '</div>' +
      '<div class="group-foot">Progress is saved on this device. A backup code lets you move it to a new phone. Add JasperDoku to your Home Screen so it\'s never cleared.</div>' +
      '<div class="group" style="margin-top:22px"><button class="set-row danger-row" data-action="reset-ask">Reset All Progress</button></div>' +
      '<div class="group-foot" style="margin-bottom:8px">' +
      '<a href="#" data-action="tutorial" class="foot-link">Replay the tutorial</a></div>';
    showScreen('settings');
  }
  function openFreePlay() {
    const s = save.settings;
    const top = freeMaxSize(); if (s.freeSize > top) s.freeSize = top;
    const sizes = [5, 6, 7, 8, 9, 10].map((n) => n > top
      ? '<button class="choice locked" disabled aria-label="' + n + '×' + n + ' locked until level ' + firstLevelOfSize(n) + '">🔒 ' + n + '×' + n + '<small>Level ' + firstLevelOfSize(n) + '</small></button>'
      : '<button class="choice' + (s.freeSize === n ? ' on' : '') + '" data-free-size="' + n + '">' + n + '×' + n + '</button>').join('');
    const diffs = ['easy', 'medium', 'hard'].map((d) => '<button class="choice' + (s.freeDiff === d ? ' on' : '') + '" data-free-diff="' + d + '">' + cap(d) + '</button>').join('');
    openModal('<h2>Free Play</h2><p>Endless random puzzles. Pick a size and how tricky.</p><strong>Board size</strong><div class="choice-grid">' + sizes + '</div><strong>Difficulty</strong><div class="choice-grid">' + diffs + '</div>' + actions([['Start', 'free-start', 'primary'], ['Cancel', 'close-modal', 'ghost']]), true);
  }

  // ---------------------------------------------------------------- achievements
  const ACHIEVEMENTS = [
    { id: 'first', icon: '🐾', c: '#7ECFA0', name: 'First Pounce', desc: 'Solve your first puzzle', test: (x) => x.st.wins >= 1 },
    { id: 'flawless', icon: '💎', c: '#8CB8F5', name: 'Purrfect', desc: 'Solve a puzzle with no mistakes and no hints', test: (x) => x.st.flawless >= 1 },
    { id: 'flawless10', icon: '👑', c: '#FFC245', name: "The Cat's Whiskers", desc: '10 flawless solves', test: (x) => x.st.flawless >= 10 },
    { id: 'nohint10', icon: '🧠', c: '#B79BF2', name: 'Independent Kitty', desc: 'Solve 10 puzzles without a hint', test: (x) => x.st.noHint >= 10 },
    { id: 'lv10', icon: '🐱', c: '#FF9F94', name: 'Kitten', desc: 'Finish level 10', test: (x) => x.sv.level > 10 },
    { id: 'size7', icon: '🧩', c: '#7FD3CC', name: 'Growing Up', desc: 'Unlock 7 × 7 boards', test: (x) => baseSize(x.sv.level) >= 7 },
    { id: 'lv25', icon: '🐈', c: '#FFB861', name: 'Alley Cat', desc: 'Finish level 25', test: (x) => x.sv.level > 25 },
    { id: 'lv50', icon: '🦁', c: '#F2A93B', name: 'Lion Heart', desc: 'Finish level 50', test: (x) => x.sv.level > 50 },
    { id: 'lv100', icon: '🏆', c: '#FFC245', name: 'Legend of the Litter', desc: 'Finish level 100', test: (x) => x.sv.level > 100 },
    { id: 'big10', icon: '🐯', c: '#E8A06A', name: 'Big Cat', desc: 'Solve a 10 × 10 puzzle', test: (x) => x.st.big10 >= 1 },
    { id: 'speed6', icon: '⚡️', c: '#FFD45C', name: 'Quick Paws', desc: 'Solve a 6 × 6 in under 45 seconds, no hints', test: (x) => x.N === 6 && x.elapsed < 45 && x.hints === 0 },
    { id: 'speed8', icon: '💨', c: '#8ECDF7', name: 'Zoomies', desc: 'Solve an 8 × 8 in under 2 minutes, no hints', test: (x) => x.N === 8 && x.elapsed < 120 && x.hints === 0 },
    { id: 'daily1', icon: '☀️', c: '#FFB861', name: 'Morning Routine', desc: 'Solve a daily puzzle', test: (x) => x.st.daily >= 1 },
    { id: 'daily10', icon: '🔟', c: '#2A9D96', name: 'Perfect Ten', desc: 'Solve all 10 daily puzzles in one day', test: (x) => !!x.fullDay },
    { id: 'streak3', icon: '🔥', c: '#FF8E80', name: 'Creature of Habit', desc: 'Win a puzzle 3 days in a row', test: (x) => (x.sv.daily.best || 0) >= 3 },
    { id: 'streak7', icon: '📅', c: '#FF9F94', name: 'Weekly Whiskers', desc: 'Win a puzzle 7 days in a row', test: (x) => (x.sv.daily.best || 0) >= 7 },
    { id: 'streak30', icon: '🌙', c: '#B79BF2', name: 'Devoted', desc: 'Win a puzzle 30 days in a row', test: (x) => (x.sv.daily.best || 0) >= 30 },
    { id: 'stars50', icon: '⭐️', c: '#FFC245', name: 'Star Gazer', desc: 'Earn 50 stars on levels', test: (x) => x.stars >= 50 },
    { id: 'refill', icon: treatSVG('treat inline-treat'), c: '#A8DCC4', name: 'Nine Lives', desc: 'Win a puzzle after starting over', test: (x) => x.st.refillWins >= 1 },
    { id: 'golden1', icon: '🌟', c: '#FFC245', name: 'Golden Touch', desc: 'Clear a golden treat level', test: (x) => (x.st.golden || 0) >= 1 },
    { id: 'golden5', icon: '🐶', c: '#F2C14E', name: "Leo's Best Friend", desc: 'Clear 5 golden treat levels', test: (x) => (x.st.golden || 0) >= 5 },
    { id: 'night', icon: '🦉', c: '#8F93E2', name: 'Night Owl', desc: 'Solve a puzzle between midnight and 4 AM', test: (x) => x.hour !== undefined && x.hour < 4 },
    { id: 'early', icon: '🌅', c: '#FFB861', name: 'Early Bird', desc: 'Solve a puzzle between 4 and 7 AM', test: (x) => x.hour !== undefined && x.hour >= 4 && x.hour < 7 },
    { id: 'free10', icon: '🎲', c: '#9BDDB0', name: 'Free Spirit', desc: 'Win 10 Free Play puzzles', test: (x) => x.st.free >= 10 },
  ];
  ACHIEVEMENTS.push(
    // Levels
    { id: 'lv5', icon: '🐾', c: '#9BDDB0', name: 'Paw Prints', desc: 'Finish level 5', test: (x) => x.sv.level > 5 },
    { id: 'lv75', icon: '😼', c: '#F2A93B', name: 'Top Cat', desc: 'Finish level 75', test: (x) => x.sv.level > 75 },
    { id: 'size8', icon: '🔲', c: '#8ECDF7', name: 'Eight Is Great', desc: 'Unlock 8 × 8 boards', test: (x) => baseSize(x.sv.level) >= 8 },
    { id: 'size9', icon: '🧱', c: '#959AE6', name: 'Nine Squared', desc: 'Unlock 9 × 9 boards', test: (x) => baseSize(x.sv.level) >= 9 },
    { id: 'size10', icon: '🏰', c: '#B79BF2', name: 'Full House', desc: 'Unlock 10 × 10 boards', test: (x) => baseSize(x.sv.level) >= 10 },
    { id: 'stars10', icon: '✨', c: '#FFD45C', name: 'Rising Star', desc: 'Earn 10 stars on levels', test: (x) => x.stars >= 10 },
    { id: 'stars150', icon: '🌌', c: '#8F93E2', name: 'Constellation', desc: 'Earn 150 stars on levels', test: (x) => x.stars >= 150 },
    { id: 'three10', icon: '🥇', c: '#FFC245', name: 'Triple Threat', desc: 'Get 3 stars on 10 different levels', test: (x) => Object.values(x.sv.levels).filter((r) => r.done && r.stars === 3).length >= 10 },
    // Skill
    { id: 'flawless25', icon: '🛡️', c: '#7FD3CC', name: 'Untouchable', desc: '25 flawless solves', test: (x) => x.st.flawless >= 25 },
    { id: 'nohint50', icon: '🎓', c: '#B79BF2', name: 'Big Brain', desc: 'Solve 50 puzzles without a hint', test: (x) => x.st.noHint >= 50 },
    { id: 'sharp8', icon: '👀', c: '#8CB8F5', name: 'Sharp Eyes', desc: 'Flawless on an 8 × 8 or bigger', test: (x) => !!x.flawless && x.N >= 8 },
    { id: 'perfect10', icon: '💯', c: '#FF8E80', name: 'Perfect Pounce', desc: 'Flawless on a 10 × 10', test: (x) => !!x.flawless && x.N === 10 },
    // Speed
    { id: 'speed5', icon: '⚡️', c: '#FFD45C', name: 'Lightning Paws', desc: 'Solve a 5 × 5 in under 15 seconds, no hints', test: (x) => x.N === 5 && x.elapsed < 15 && x.hints === 0 },
    { id: 'speed7', icon: '🏃', c: '#FFB861', name: 'Speedy Whiskers', desc: 'Solve a 7 × 7 in under 1 minute, no hints', test: (x) => x.N === 7 && x.elapsed < 60 && x.hints === 0 },
    { id: 'speed10', icon: '🚀', c: '#8ECDF7', name: 'Rocket Cat', desc: 'Solve a 10 × 10 in under 5 minutes, no hints', test: (x) => x.N === 10 && x.elapsed < 300 && x.hints === 0 },
    // Daily
    { id: 'daily25', icon: '🗓️', c: '#7FD3CC', name: 'Regular', desc: 'Solve 25 daily puzzles', test: (x) => x.st.daily >= 25 },
    { id: 'daily100', icon: '📆', c: '#2A9D96', name: 'Daily Devotee', desc: 'Solve 100 daily puzzles', test: (x) => x.st.daily >= 100 },
    { id: 'hattrick', icon: '🎩', c: '#959AE6', name: 'Hat Trick', desc: 'Solve all 10 dailies on 3 different days', test: (x) => fullDailyDays() >= 3 },
    { id: 'streak14', icon: '🔥', c: '#FF6B5B', name: 'Fortnight Feline', desc: 'Win a puzzle 14 days in a row', test: (x) => (x.sv.daily.best || 0) >= 14 },
    // Golden
    { id: 'golden10', icon: '🏅', c: '#F2C14E', name: 'Golden Era', desc: 'Clear 10 golden treat levels', test: (x) => (x.st.golden || 0) >= 10 },
    { id: 'puregold', icon: '🪙', c: '#FFC245', name: 'Pure Gold', desc: 'Clear a golden level without a hint', test: (x) => !!x.golden && x.hints === 0 },
    // Rivals
    { id: 'rivals', icon: '🤝', c: '#F58BB4', name: 'Friendly Rivals', desc: 'Join the leaderboard with someone else', test: (x) => x.lb && x.lb.players >= 2 },
    { id: 'beatrival', icon: '😎', c: '#F58BB4', name: 'Bragging Rights', desc: 'Beat your rival on a daily puzzle', test: (x) => x.lb && x.lb.wins >= 1 },
    { id: 'champion', icon: '🏆', c: '#FFC245', name: 'Daily Champion', desc: 'Win a whole day against your rival', test: (x) => x.lb && x.lb.dayWins >= 1 },
  );
  const ACH_CATS = [
    ['Levels', ['first', 'lv5', 'lv10', 'size7', 'lv25', 'size8', 'lv50', 'size9', 'lv75', 'size10', 'lv100', 'big10', 'stars10', 'stars50', 'stars150', 'three10']],
    ['Skill', ['flawless', 'flawless10', 'flawless25', 'nohint10', 'nohint50', 'sharp8', 'perfect10']],
    ['Speed', ['speed5', 'speed6', 'speed7', 'speed8', 'speed10']],
    ['Daily', ['daily1', 'daily25', 'daily100', 'daily10', 'hattrick', 'streak3', 'streak7', 'streak14', 'streak30']],
    ['Golden', ['golden1', 'golden5', 'golden10', 'puregold']],
    ['Rivals', ['rivals', 'beatrival', 'champion']],
    ['Just for Fun', ['refill', 'night', 'early', 'free10']],
  ];
  function fullDailyDays() {
    const per = {};
    for (const k of Object.keys(save.daily.done)) { const d = k.split('#')[0]; if (k.includes('#')) per[d] = (per[d] || 0) + 1; }
    return Object.values(per).filter((n) => n >= DAILY_COUNT).length;
  }
  // leaderboard facts for the Rivals achievements
  function lbFacts() {
    if (!lbReady()) return null;
    const h = headToHead(), me = save.lb.name;
    return { players: h.players.length, wins: h.wins[me] || 0, dayWins: h.dayWins[me] || 0 };
  }
  // achievements earned outside a win (e.g. after syncing the leaderboard) show as a toast
  function checkAchievementsQuietly() {
    const fresh = checkAchievements();
    if (fresh.length) { persist(); toast('🏆 Achievement unlocked: ' + fresh.map((a) => a.name).join(', ')); if ($('#screen-home').classList.contains('active')) renderHome(); }
  }
  // Treats saved on first tries. Levels finished before this feature: estimated from stars.
  // ---------------------------------------------------------------- treats & bonus goals
  // Each puzzle pays the treats left at the end of its best run: 3 left = 3 treats, 2 = 2, 1 = 1.
  // Golden levels pay 5 when won on the very first try, 3 after any start-over or on a replay.
  // (Old saves also stored bonus-goal bits in .g; those no longer pay anything.)
  const GOAL_BITS = [1, 2, 4];
  function goalsFor(spec, N) {
    const par = Math.round(N * N * 2.4), fast = Math.round(par / 2);
    return [
      { bit: 1, label: 'Under ' + fmtTime(par), test: (g) => g.elapsed <= par },
      { bit: 2, label: 'Under ' + fmtTime(fast), test: (g) => g.elapsed <= fast },
      { bit: 4, label: 'No hints', test: (g) => g.hints === 0 },
    ];
  }
  const bitCount = (g) => GOAL_BITS.filter((b) => g & b).length;
  const bestKey = (spec) => (spec.mode === 'level' ? 'level:' + spec.id : spec.mode === 'daily' ? 'daily:' + spec.id : null);
  const GOLD_FIRST = 5, GOLD_LATER = 3;
  function puzzleTreats(key, rec) {
    const t = rec.t || 0;
    // golden wins saved before this rule stored 1; count them as a later-try win
    if (t > 0 && t < GOLD_LATER && key.startsWith('level:') && isGolden(+key.slice(6))) return GOLD_LATER;
    return t;
  }
  function treatTotals() {
    let levels = 0, dailies = 0;
    for (const [k, r] of Object.entries(save.best)) { if (k.startsWith('level:')) levels += puzzleTreats(k, r); else if (k.startsWith('daily:')) dailies += puzzleTreats(k, r); }
    return { levels, dailies, total: levels + dailies };
  }
  // treats she can spend in Jasper's Room (spending never lowers the leaderboard number)
  function treatJar() { return treatTotals().total + (save.chestTreats || 0) - (save.room.spent || 0); }
  function recordTreats(spec) {
    const k = bestKey(spec); if (!k) return null;
    const goals = goalsFor(spec, G.N), bits = goals.reduce((m, g) => m | (g.test(G) ? g.bit : 0), 0);
    const prev = save.best[k] || { t: 0, g: 0 }, won = spec.golden ? (spec.firstRun && !G.restarted ? GOLD_FIRST : GOLD_LATER) : G.lives, next = { t: Math.max(prev.t, won), g: prev.g | bits };
    const before = k in save.best ? puzzleTreats(k, prev) : 0, after = puzzleTreats(k, next);
    save.best[k] = next;
    addWeekTreats(after - before);
    return { won, gained: after - before, total: after, before, bestKept: next.t, bestGoals: bitCount(next.g), lives: G.lives, maxLives: G.maxLives, bits, prevBits: prev.g, goals, golden: !!spec.golden };
  }
  function totalStars() { return Object.values(save.levels).reduce((t, r) => t + (r.done ? r.stars || 0 : 0), 0); }
  function checkAchievements(ctx) {
    const x = Object.assign({ st: save.stats, sv: save, stars: totalStars(), hour: new Date().getHours(), lb: lbFacts() }, ctx || {});
    const fresh = [];
    for (const a of ACHIEVEMENTS) {
      if (save.achievements[a.id]) continue;
      let ok = false;
      try { ok = a.test(x); } catch (e) { ok = false; }
      if (ok) { save.achievements[a.id] = todayStr(); fresh.push(a); }
    }
    return fresh;
  }
  function openAchievements() {
    const got = ACHIEVEMENTS.filter((a) => save.achievements[a.id]).length;
    const row = (a) => {
      const when = save.achievements[a.id];
      return '<div class="ach-row' + (when ? '' : ' locked') + '"><span class="ach-icon" style="--c:' + a.c + '">' + (when ? a.icon : '🔒') + '</span>' +
        '<div class="label">' + a.name + '<small>' + a.desc + '</small></div>' + (when ? '<span class="ach-date">' + shortDate(when) + '</span>' : '') + '</div>';
    };
    const byId = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));
    const placed = new Set(ACH_CATS.flatMap(([, ids]) => ids));
    const cats = ACH_CATS.concat([['More', ACHIEVEMENTS.filter((a) => !placed.has(a.id)).map((a) => a.id)]]);
    let sections = '';
    for (const [title, ids] of cats) {
      const list = ids.map((id) => byId[id]).filter(Boolean);
      if (!list.length) continue;
      // unlocked first, keeping the natural order within each part
      const ordered = list.filter((a) => save.achievements[a.id]).concat(list.filter((a) => !save.achievements[a.id]));
      const n = list.filter((a) => save.achievements[a.id]).length;
      sections += '<div class="group-label ach-cat"><span>' + title + '</span><span>' + n + ' / ' + list.length + '</span></div><div class="group">' + ordered.map(row).join('') + '</div>';
    }
    // medal shelf: weekly medals, streak chests and first wins
    const wp = Object.values(save.weekPrizes || {}), medal = (n) => wp.filter((x) => x === n).length;
    const shelf = '<div class="group-label ach-cat"><span>Medal Shelf</span></div><div class="medal-shelf">' +
      [['🥇', medal(1), '1st place weeks'], ['🥈', medal(2), '2nd place weeks'], ['🥉', medal(3), '3rd place weeks'],
        ['🎁', Object.keys(save.streakChests || {}).length, 'streak chests'], ['☀️', save.firstWins || 0, 'first wins of the day'], ['🔥', save.daily.best || 0, 'best streak']]
        .map(([ic, n, label]) => '<div class="medal' + (n ? '' : ' none') + '"><span>' + ic + '</span><b>' + n + '</b><small>' + label + '</small></div>').join('') + '</div>';
    $('#ach-body').innerHTML =
      '<div class="ach-summary"><div class="ring" style="--p:' + Math.round((got / ACHIEVEMENTS.length) * 100) + '"><span>' + got + '</span></div><div><b>' + got + ' of ' + ACHIEVEMENTS.length + ' unlocked</b><small>Keep solving to collect them all</small></div></div>' + shelf + sections;
    showScreen('achievements');
  }
  function shortDate(str) {
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  // ---------------------------------------------------------------- daily calendar
  let calMonth = new Date(); calMonth.setDate(1);
  let dailyDay = todayStr();
  function openDaily(day) {
    dailyDay = day || todayStr();
    const [y, m] = dailyDay.split('-').map(Number);
    calMonth = new Date(y, m - 1, 1);
    renderDaily(); showScreen('daily');
    lbSync().then((ok) => { if (ok && $('#screen-daily').classList.contains('active')) renderDaily(); });
  }
  function renderDaily() {
    const today = todayStr();
    const streakAlive = save.daily.last === today || save.daily.last === yesterdayStr();
    const streak = streakAlive ? save.daily.streak : 0;
    $('#daily-stats').innerHTML =
      '<div><strong>' + streak + '</strong><small>day streak</small></div>' +
      '<div><strong>' + (save.daily.best || 0) + '</strong><small>best streak</small></div>' +
      '<div><strong>' + dailyDoneCount(today) + '/' + DAILY_COUNT + '</strong><small>today</small></div>';
    // the selected day's ten puzzles
    const done = dailyDoneCount(dailyDay), nd = nextDailyN(dailyDay);
    $('#daily-day-title').textContent = dailyDay === today ? 'Today' : new Date(dailyDay + 'T12:00').toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
    $('#daily-day-sub').textContent = done + ' of ' + DAILY_COUNT + ' solved';
    const best = lbReady() ? lbBest() : {};
    const me = save.lb.name;
    let cards = '';
    for (let n = 1; n <= DAILY_COUNT; n++) {
      const key = dailyKey(dailyDay, n), rec = save.daily.done[key], cfg = DAILY_LADDER[n - 1];
      const rivals = Object.entries(best['daily:' + key] || {}).filter(([p]) => p !== me);
      const rival = rivals.length ? '<span class="dc-rival">' + avatar(rivals[0][0], 1) + fmtTime(rivals[0][1].t) + '</span>' : '';
      const status = rec ? '<span class="dc-time">✓ ' + fmtTime(rec.time) + '</span>' : save.daily.forfeit[key] ? '<span class="dc-play muted">Skipped</span>' : '<span class="dc-play">' + (n === nd ? 'Play' : '') + '</span>';
      cards += '<button class="daily-card' + (rec ? ' done' : '') + (n === nd ? ' next' : '') + '" data-daily-n="' + n + '" aria-label="Daily ' + n + ', ' + cfg.size + ' by ' + cfg.size + (rec ? ', solved in ' + fmtTime(rec.time) : '') + '">' +
        '<span class="dc-n">#' + n + '</span><span class="dc-size">' + cfg.size + ' × ' + cfg.size + '</span>' + status + rival + '</button>';
    }
    $('#daily-cards').innerHTML = cards;
    const play = $('#daily-play');
    play.hidden = !nd;
    if (nd) play.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.4-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5Z" fill="currentColor"/></svg><span>' + (done ? 'Continue · Daily #' + nd : 'Start Daily #1') + '</span>';
    // month grid
    const y = calMonth.getFullYear(), m = calMonth.getMonth();
    $('#cal-title').textContent = calMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    const now = new Date();
    $('#cal-next').disabled = y > now.getFullYear() || (y === now.getFullYear() && m >= now.getMonth());
    const first = new Date(y, m, 1).getDay();
    const days = new Date(y, m + 1, 0).getDate();
    let html = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d) => '<span class="cal-wd">' + d + '</span>').join('');
    for (let k = 0; k < first; k++) html += '<span></span>';
    for (let d = 1; d <= days; d++) {
      const ds = todayStr(new Date(y, m, d));
      const c = dailyDoneCount(ds);
      const future = ds > today;
      const cls = 'cal-day' + (c === DAILY_COUNT ? ' solved' : c ? ' partial' : '') + (ds === today ? ' today' : '') + (ds === dailyDay ? ' selected' : '') + (future ? ' future' : '');
      html += '<button class="' + cls + '" data-day="' + ds + '"' + (future ? ' disabled' : '') + ' aria-label="' + shortDate(ds) + ', ' + c + ' of ' + DAILY_COUNT + ' solved" style="--p:' + Math.round((c / DAILY_COUNT) * 100) + '"><span>' + d + '</span></button>';
    }
    $('#cal-grid').innerHTML = html;
  }

  // ---------------------------------------------------------------- tutorial (4 × 4, guided)
  const TUT = {
    N: 4,
    reg: [2, 0, 1, 1, 2, 2, 1, 1, 2, 2, 3, 3, 2, 2, 3, 3],
    colors: [PALETTE[3], PALETTE[2], PALETTE[4], PALETTE[5]], // Mint, Yellow, Pink, Sky
    steps: [
      { target: 1, text: 'Every <b>color</b> needs exactly one Jasper. The <b>green</b> patch has only one square, so Jasper must go there. <b>Double-tap</b> it!' },
      { info: 'Nice! Jasper now owns his <b>row</b> and <b>column</b>, and no other Jasper can <b>touch</b> him, not even corner to corner. Those squares are crossed out.' },
      { target: 7, text: 'Look at the <b>yellow</b> patch: only one square is still open. <b>Double-tap</b> it.' },
      { target: 14, text: 'Now <b>blue</b> has just one open square left. Place Jasper there.' },
      { target: 8, text: 'Last one! Only one <b>pink</b> square is still open.' },
      { done: true, text: 'You solved it! In real puzzles, <b>tap once</b> to cross out squares you rule out yourself, and <b>double-tap</b> to place Jasper. A wrong spot costs one of your <b>3 treats</b>, and hints are always free.' },
    ],
  };
  let tut = null;
  function openTutorial(thenPlay) {
    tut = { step: 0, state: new Array(16).fill(OPEN), thenPlay, lastTap: null };
    const b = $('#tut-board');
    b.style.setProperty('--n', 4);
    b.innerHTML = '';
    for (let i = 0; i < 16; i++) {
      const el = document.createElement('div');
      el.className = 'cell';
      el.dataset.t = i;
      styleCell(el, i, 4, TUT.reg, TUT.colors, 1, 8);
      b.appendChild(el);
    }
    showScreen('tutorial');
    tutRender();
  }
  function tutRender() {
    const st = TUT.steps[tut.step];
    const cells = $('#tut-board').children;
    for (let i = 0; i < 16; i++) {
      const el = cells[i], v = tut.state[i];
      el.classList.toggle('h-place', st.target === i);
      const want = v === JASPER ? 'j' : v === OUT ? 'x' : 'o';
      if (el._k === want) continue;
      el._k = want;
      el.innerHTML = want === 'j' ? '<div class="piece"><img class="jasper-img" alt="Jasper" src="' + jasperSrc + '"></div>' : want === 'x' ? '<div class="mark"></div>' : '';
    }
    $('#tut-text').innerHTML = st.text || st.info;
    $('#tut-dots').innerHTML = TUT.steps.map((_, k) => '<i class="' + (k === tut.step ? 'on' : k < tut.step ? 'past' : '') + '"></i>').join('');
    $('#tut-next').hidden = !(st.info || st.done);
    $('#tut-next').textContent = st.done ? (tut.thenPlay ? 'Start Level 1' : 'Done') : 'Next';
    $('#tut-skip').hidden = !!st.done;
  }
  function tutTap(i) {
    const st = TUT.steps[tut.step];
    if (st.target === undefined) return;
    const now = Date.now();
    const dbl = tut.lastTap && tut.lastTap.i === i && now - tut.lastTap.t < DOUBLE_TAP_MS;
    tut.lastTap = { i, t: now };
    const el = $('#tut-board').children[i];
    if (i !== st.target) { el.classList.remove('nudge'); void el.offsetWidth; el.classList.add('nudge'); return; }
    if (!dbl) { $('#tut-text').innerHTML = 'Almost! <b>Double-tap</b>: two quick taps on the glowing square.'; sfx('mark'); return; }
    tut.state[i] = JASPER;
    sfx('place');
    // cross out everything this Jasper rules out, one square at a time
    const ruled = E.attacked(4, TUT.reg, i).filter((k) => tut.state[k] === OPEN);
    ruled.forEach((k, n) => setTimeout(() => { tut.state[k] = OUT; tutRender(); }, 120 + n * 45));
    tut.step++;
    setTimeout(tutRender, 0);
    if (TUT.steps[tut.step].done) setTimeout(() => sfx('win'), 300);
  }
  function tutNext() { if (TUT.steps[tut.step].done) return tutFinish(); tut.step++; tutRender(); }
  function tutFinish() {
    save.seenTutorial = true; save.seenHowTo = true; persist();
    const play = tut && tut.thenPlay;
    tut = null;
    if (play) startGame(levelSpec(save.level)); else goHome();
  }
  $('#tut-board').addEventListener('pointerup', (e) => {
    const el = e.target.closest('.cell');
    if (el && tut) tutTap(+el.dataset.t);
  });

  // ---------------------------------------------------------------- backup / restore
  function backupCode() {
    const data = { v: 1, level: save.level, levels: save.levels, daily: save.daily, stats: save.stats, achievements: save.achievements, settings: save.settings, seenTutorial: true };
    return 'JDK1-' + btoa(unescape(encodeURIComponent(JSON.stringify(data))));
  }
  function backupCopy() {
    const code = backupCode();
    const show = (copied) => openModal('<h2>' + (copied ? 'Backup code copied' : 'Your backup code') + '</h2><p>' +
      (copied ? 'Paste it somewhere safe, like a note or a text to yourself. To restore, open Settings on any phone and tap <b>Restore From Code</b>.' : 'Select and copy this code, then keep it somewhere safe.') +
      '</p><textarea class="code-box" readonly rows="4">' + code + '</textarea>' + actions([['Done', 'close-modal', 'primary']]));
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(() => show(true), () => show(false));
    else show(false);
  }
  function backupRestoreAsk() {
    openModal('<h2>Restore progress</h2><p>Paste a backup code. This <b>replaces</b> the levels, stars, streak and achievements on this phone.</p>' +
      '<textarea class="code-box" id="restore-code" rows="4" placeholder="JDK1-…"></textarea><p class="restore-err" id="restore-err" hidden></p>' +
      actions([['Restore', 'backup-do', 'primary'], ['Cancel', 'close-modal', 'ghost']]));
  }
  function backupRestoreDo() {
    const raw = ($('#restore-code').value || '').trim();
    try {
      if (!raw.startsWith('JDK1-')) throw new Error('bad');
      const data = JSON.parse(decodeURIComponent(escape(atob(raw.slice(5)))));
      if (!data || typeof data.level !== 'number' || !data.levels) throw new Error('bad');
      const d = defaults();
      save = Object.assign(d, {
        level: data.level, levels: data.levels, daily: Object.assign(d.daily, data.daily || {}),
        stats: Object.assign(d.stats, data.stats || {}), achievements: data.achievements || {},
        settings: Object.assign(d.settings, data.settings || {}), seenTutorial: true, seenHowTo: true,
      });
      persist(); applyTheme(); closeModal(); G = null; goHome(); toast('Progress restored');
    } catch (err) {
      const el = $('#restore-err'); el.hidden = false; el.textContent = 'That code doesn\'t look right. Check that the whole code was pasted.';
    }
  }

  // ---------------------------------------------------------------- leaderboard (Supabase)
  const CFG = window.JASPER_CONFIG || {};
  const lbConfigured = () => !!(CFG.supabaseUrl && CFG.supabaseKey);
  const lbReady = () => lbConfigured() && !!save.lb.name && !!save.lb.room;
  function escapeHtml(t) { return String(t || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function lbStatusText() {
    if (!lbConfigured()) return 'Not set up yet';
    if (!lbReady()) return '';
    return save.lb.lastSync ? 'Synced ' + new Date(save.lb.lastSync).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) : 'Connected';
  }
  async function rpc(fn, body) {
    const headers = { 'Content-Type': 'application/json', apikey: CFG.supabaseKey };
    if (!/^sb_/.test(CFG.supabaseKey)) headers.Authorization = 'Bearer ' + CFG.supabaseKey; // older "anon" keys
    const res = await fetch(CFG.supabaseUrl.replace(/\/$/, '') + '/rest/v1/rpc/' + fn, { method: 'POST', headers, body: JSON.stringify(body) });
    const text = await res.text();
    if (!res.ok) throw new Error(text || res.status);
    return text ? JSON.parse(text) : null;
  }
  function lbQueue(puzzle, time, mistakes, hints) {
    if (!save.lb.room || !save.lb.name) return;
    save.lb.pending.push({ puzzle, time: Math.max(1, time), mistakes, hints });
    persist();
    lbSync();
  }
  // share the room too, so each house on Jasper's Street fills in without opening the room
  // (same keys and rules as room.html: one name per device, only sent when something changed)
  async function shareRoomFromGame() {
    const r = save.room || {};
    const lay = { v: 1, on: Array.isArray(r.on) ? r.on : [], slot: Object.assign({}, r.slot || { bed: 'cushion' }), level: save.level || 1 };
    const key = save.lb.room + '|' + save.lb.name + '|' + JSON.stringify(lay) + '|' + new Date().toDateString();   // and once a day, in case the row was cleared
    let sent = '', dev = '';
    try { sent = localStorage.getItem('jasperdoku.roomSent') || ''; dev = localStorage.getItem('jasperdoku.deviceKey') || ''; } catch (e) { return; }
    if (sent === key) return;
    if (!/^[\w-]{16,64}$/.test(dev)) {
      dev = crypto.randomUUID ? crypto.randomUUID() : [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
      localStorage.setItem('jasperdoku.deviceKey', dev);
    }
    const res = await rpc('save_room', { p_room: save.lb.room, p_player: save.lb.name, p_layout: lay, p_device: dev });
    if (res === 'taken') { localStorage.setItem('jasperdoku.nameTaken', save.lb.name); return; }
    localStorage.setItem('jasperdoku.roomSent', key); localStorage.removeItem('jasperdoku.nameTaken');
  }
  // has someone left Jasper a gift? (it's opened in his room; here it only shows on the home screen)
  async function peekGifts() {
    let dev = ''; try { dev = localStorage.getItem('jasperdoku.deviceKey') || ''; } catch (e) { return; }
    if (!dev) return;
    const n = await rpc('gifts_waiting', { p_room: save.lb.room, p_player: save.lb.name, p_device: dev });
    if (typeof n === 'number' && n !== (save.lb.giftsWaiting || 0)) { save.lb.giftsWaiting = n; persist(); }
  }
  let lbBusy = null;
  function lbSync(force) {
    if (!lbReady()) return Promise.resolve(false);
    if (lbBusy && !force) return lbBusy;
    lbBusy = (async () => {
      try {
        // share level progress when it changed since last time
        const solvedN = Object.values(save.levels).filter((r) => r.done).length;
        const progKey = save.level + '/' + solvedN + '/' + totalStars();
        if (save.lb.sentProgress !== progKey) {
          save.lb.pending = save.lb.pending.filter((p) => p.puzzle !== 'progress:level');
          save.lb.pending.push({ puzzle: 'progress:level', time: save.level, mistakes: Math.min(999, solvedN), hints: Math.min(999, totalStars()), progKey });
          persist();
        }
        const tt = treatTotals(), treatKey = tt.levels + '/' + tt.dailies;
        if (save.lb.sentTreats !== treatKey) {
          save.lb.pending = save.lb.pending.filter((p) => p.puzzle !== 'progress:treats');
          save.lb.pending.push({ puzzle: 'progress:treats', time: Math.min(86400, tt.total + 1), mistakes: Math.min(999, tt.levels), hints: Math.min(999, tt.dailies), treatKey });
          persist();
        }
        const wkN = weekTreats(), wkId = weekOf(), weekKey = wkId + '/' + wkN;
        if (save.lb.sentWeek !== weekKey) {
          save.lb.pending = save.lb.pending.filter((p) => p.puzzle !== 'progress:week');
          save.lb.pending.push({ puzzle: 'progress:week', time: Math.min(86400, wkN + 1), mistakes: ((wkId % 1000) + 1000) % 1000, hints: 0, weekKey });
          persist();
        }
        const sk = streakNow(), streakKey = save.daily.streak + '/' + (save.daily.best || 0) + '/' + save.daily.last;
        if (save.daily.last && save.lb.sentStreak !== streakKey) {
          save.lb.pending = save.lb.pending.filter((p) => p.puzzle !== 'progress:streak');
          save.lb.pending.push({ puzzle: 'progress:streak', time: Math.min(86400, save.daily.streak + 1), mistakes: Math.min(999, sk.best), hints: ((dayNum(save.daily.last) % 1000) + 1000) % 1000, streakKey });
          persist();
        }
        // send anything waiting (works later if the phone was offline)
        while (save.lb.pending.length) {
          const p = save.lb.pending[0];
          await rpc('submit_score', { p_room: save.lb.room, p_player: save.lb.name, p_puzzle: p.puzzle, p_time: p.time, p_mistakes: p.mistakes, p_hints: p.hints });
          if (p.progKey) save.lb.sentProgress = p.progKey;
          if (p.treatKey) save.lb.sentTreats = p.treatKey;
          if (p.streakKey) save.lb.sentStreak = p.streakKey;
          if (p.weekKey) save.lb.sentWeek = p.weekKey;
          save.lb.pending.shift(); persist();
        }
        try { await shareRoomFromGame(); } catch (e) { /* the room goes next time */ }
        try { await peekGifts(); } catch (e) { /* checked again next time */ }
        const rows = await rpc('get_scores', { p_room: save.lb.room, p_since: save.lb.since || '1970-01-01T00:00:00Z' });
        if (rows && rows.length) {
          save.lb.rows = save.lb.rows.concat(rows.map((r) => [r.player, r.puzzle, r.time_sec, r.mistakes, r.hints, r.created_at]));
          save.lb.since = rows[rows.length - 1].created_at;
        }
        save.lb.lastSync = Date.now();
        setTimeout(checkAchievementsQuietly, 0);
        setTimeout(checkWeekPrize, 0);
        persist();
        return true;
      } catch (e) { return false; } finally { lbBusy = null; }
    })();
    return lbBusy;
  }
  async function lbJoin() {
    const name = ($('#lb-name').value || '').trim(), room = ($('#lb-room').value || '').trim().toLowerCase(); // codes ignore capitals
    const st = $('#lb-status');
    if (!lbConfigured()) { st.textContent = 'Not set up yet'; return; }
    if (!name || !room) { st.textContent = 'Enter both'; return; }
    st.textContent = 'Checking…';
    try {
      const ok = await rpc('check_room', { p_room: room });
      if (!ok) { st.textContent = 'Code not found'; return; }
      const changedRoom = room !== save.lb.room;
      save.lb.name = name; save.lb.room = room;
      if (changedRoom) { save.lb.rows = []; save.lb.since = null; }
      persist();
      await lbSync(true);
      st.textContent = 'Connected ✓';
      toast('Leaderboard connected');
    } catch (e) { st.textContent = 'No connection'; }
  }

  // Each player's counted result per daily puzzle: their FIRST attempt, scored as time + 30 s per hint.
  function lbBest() {
    const best = {}; // 'daily:YYYY-MM-DD#n' -> player -> { t: score, raw, hints, at }
    for (const [player, puzzle, time, , hints, at] of save.lb.rows) {
      if (!/^daily:\d{4}-\d{2}-\d{2}#\d+$/.test(puzzle)) continue; // only the 10-a-day puzzles
      const p = (best[puzzle] = best[puzzle] || {});
      if (!p[player] || at < p[player].at) p[player] = { t: time + HINT_PENALTY * (hints || 0), raw: time, hints: hints || 0, at };
    }
    return best;
  }
  function lbPlayers() {
    const set = new Set(save.lb.rows.filter((r) => /^(daily:|progress:(level|treats|week)$)/.test(r[1])).map((r) => r[0]));
    if (save.lb.name) set.add(save.lb.name);
    const me = save.lb.name;
    return [...set].sort((a, b) => (a === me ? -1 : b === me ? 1 : a.localeCompare(b)));
  }
  // each player's latest level progress
  function lbLevels() {
    const out = {};
    for (const [player, puzzle, level, solved, stars, at] of save.lb.rows) {
      if (puzzle !== 'progress:level') continue;
      if (!out[player] || at > out[player].at) out[player] = { level, solved, stars, at };
    }
    // show this phone's own progress immediately, even before it syncs
    if (save.lb.name) out[save.lb.name] = { level: save.level, solved: Object.values(save.levels).filter((r) => r.done).length, stars: totalStars(), at: new Date().toISOString() };
    return out;
  }
  // each player's daily streak (only counts if their last daily was today or yesterday)
  function lbStreaks() {
    const out = {}, latest = {};
    for (const [player, puzzle, t, best, last, at] of save.lb.rows) {
      if (puzzle !== 'progress:streak') continue;
      if (!latest[player] || at > latest[player].at) latest[player] = { t, best, last, at };
    }
    const tn = ((dayNum(todayStr()) % 1000) + 1000) % 1000, yn = ((dayNum(yesterdayStr()) % 1000) + 1000) % 1000;
    for (const [p, r] of Object.entries(latest)) out[p] = (r.last === tn || r.last === yn) ? r.t - 1 : 0;
    if (save.lb.name) out[save.lb.name] = streakNow().n;
    return out;
  }
  function lbTreats() {
    const out = {};
    for (const [player, puzzle, t, lv, dy, at] of save.lb.rows) {
      if (puzzle !== 'progress:treats') continue;
      if (!out[player] || at > out[player].at) out[player] = { total: t - 1, levels: lv, dailies: dy, at };
    }
    if (save.lb.name) { const m = treatTotals(); out[save.lb.name] = { total: m.total, levels: m.levels, dailies: m.dailies, at: new Date().toISOString() }; }
    return out;
  }
  // treats each player earned this week (a player whose last update was in an earlier week has 0)
  function lbWeek(weekId) {
    const cur = weekId === undefined || weekId === weekOf(), id = cur ? weekOf() : weekId;
    const latest = {}, out = {}, wk = ((id % 1000) + 1000) % 1000;
    for (const [player, puzzle, t, w, , at] of save.lb.rows) {
      if (puzzle !== 'progress:week' || w !== wk) continue;   // only that week's updates
      if (!latest[player] || at > latest[player].at) latest[player] = { t, at };
    }
    for (const [p, r] of Object.entries(latest)) out[p] = r.t - 1;
    if (cur && save.lb.name) out[save.lb.name] = weekTreats();
    return out;
  }
  // weekly prizes: 1st 15 treats, 2nd 10, 3rd 5. Ties share the place; you need treats that week,
  // and at least two people must have earned treats for the week to count.
  const WEEK_PRIZES = [15, 10, 5];
  const placeOf = (vals, p) => 1 + Object.values(vals).filter((v) => v > (vals[p] || 0)).length;
  function weekPlaces(vals) {
    const out = {}, active = Object.keys(vals).filter((p) => vals[p] > 0);
    if (active.length < 2) return out;
    for (const p of active) { const pl = placeOf(vals, p); if (pl <= 3) out[p] = pl; }
    return out;
  }
  // after a week ends, each phone checks last week's final ranking once and pays its own prize
  function checkWeekPrize() {
    if (!save.lb.name) return;
    const last = weekOf() - 7;
    save.weekPrizes = save.weekPrizes || {};
    if (last in save.weekPrizes) return;
    const vals = lbWeek(last);
    if (save.week && save.week.id === last) vals[save.lb.name] = Math.max(vals[save.lb.name] || 0, save.week.n || 0);
    const place = weekPlaces(vals)[save.lb.name] || 0, prize = place ? WEEK_PRIZES[place - 1] : 0;
    save.weekPrizes[last] = place;
    if (!prize) return persist();
    save.chestTreats = (save.chestTreats || 0) + prize;
    persist();
    const word = ['1st', '2nd', '3rd'][place - 1];
    const show = () => openModal('<div class="week-prize-icon">' + ['🥇', '🥈', '🥉'][place - 1] + '</div><h2>You came ' + word + ' last week!</h2><p>Here’s your prize: <b>' + prize + ' treats</b> to spend in Jasper’s Room.</p>' + actions([['Yay!', 'close-modal', 'primary']]));
    if ($('#screen-game').classList.contains('active')) toast('🏆 ' + word + ' place last week! +' + prize + ' treats'); else show();
    if ($('#screen-home').classList.contains('active')) renderHome();
  }
  // who won each puzzle / day
  function lbWinner(entry) {
    const ps = Object.keys(entry || {});
    if (ps.length < 2) return null;
    const min = Math.min(...ps.map((p) => entry[p].t));
    const top = ps.filter((p) => entry[p].t === min);
    return top.length === 1 ? top[0] : 'tie';
  }
  function dayResult(day, best) {
    const wins = {};
    let shared = 0;
    for (let n = 1; n <= DAILY_COUNT; n++) {
      const w = lbWinner(best['daily:' + dailyKey(day, n)]);
      if (!w) continue;
      shared++;
      if (w !== 'tie') wins[w] = (wins[w] || 0) + 1;
    }
    return { wins, shared };
  }
  function headToHead() {
    const best = lbBest(), players = lbPlayers(), wins = {}, dayWins = {};
    players.forEach((p) => { wins[p] = 0; dayWins[p] = 0; });
    let shared = 0;
    const days = new Set();
    for (const key in best) {
      const w = lbWinner(best[key]);
      if (!w) continue;
      shared++;
      days.add(key.slice(6, 16));
      if (w !== 'tie') wins[w] = (wins[w] || 0) + 1;
    }
    days.forEach((d) => {
      const r = dayResult(d, best);
      const ps = Object.keys(r.wins).sort((a, b) => r.wins[b] - r.wins[a]);
      if (ps.length && (ps.length === 1 || r.wins[ps[0]] > r.wins[ps[1]])) dayWins[ps[0]] = (dayWins[ps[0]] || 0) + 1;
    });
    return { wins, dayWins, shared, players, best };
  }
  const avatar = (name, k) => '<span class="lb-av" style="--c:' + ['#2A9D96', '#F58BB4', '#8CB8F5', '#FFB938', '#B79BF2', '#FF7F6B'][k % 6] + '">' + escapeHtml((name || '?').charAt(0).toUpperCase()) + '</span>';

  let lbDay = todayStr();
  function openLeaderboard() { lbDay = todayStr(); save.lb.tab = 'week'; renderLeaderboard(); showScreen('leaderboard'); lbSync().then((ok) => { if (ok) renderLeaderboard(); }); }
  function renderLeaderboard() {
    const body = $('#lb-body');
    if (!lbReady()) {
      body.innerHTML = '<div class="lb-empty"><div class="lb-empty-icon">🏆</div><b>Race each other</b><p>Add your name and family code in Settings on both phones. Your first try at each of the 10 daily puzzles is raced against each other.</p><button class="btn primary" data-action="settings">Open Settings</button></div>';
      return;
    }
    const { wins, dayWins, shared, players, best } = headToHead();
    const me = save.lb.name;
    const tab = ['week', 'levels', 'daily'].includes(save.lb.tab) ? save.lb.tab : 'week';
    const tr = lbTreats(), lv = lbLevels(), stk = lbStreaks();
    const colorOf = (p) => Math.max(0, players.indexOf(p));
    const who = (p) => escapeHtml(p === me ? 'You' : p);
    // a ranked list of everyone: biggest value first, ties share a place, 👑 for the leader
    const rankList = (vals, sub, right) => {
      const ranked = players.slice().sort((a, b) => (vals[b] || 0) - (vals[a] || 0) || (a === me ? -1 : b === me ? 1 : a.localeCompare(b)));
      const top = ranked.length > 1 && (vals[ranked[0]] || 0) > 0 && (vals[ranked[1]] || 0) < vals[ranked[0]] ? ranked[0] : null;
      return '<div class="group lb-rank">' + ranked.map((p) => '<div class="lb-row lb-rank-row' + (p === me ? ' me' : '') + '"><span class="lb-place">' + (p === top ? '👑' : placeOf(vals, p)) + '</span>' + avatar(p, colorOf(p)) +
        '<span class="label">' + escapeHtml(p) + (p === me ? ' <small>(you)</small>' : '') + '<small class="lb-sub">' + sub(p) + '</small></span><b class="lb-rank-n">' + right(p) + '</b></div>').join('') + '</div>';
    };
    const streakTxt = (p) => (stk[p] ? ' · 🔥' + stk[p] : '');
    let html = '<div class="choice-grid lb-tabs">' + [['week', 'This Week'], ['levels', 'Overall'], ['daily', 'Daily']].map(([id, label]) => '<button class="choice' + (tab === id ? ' on' : '') + '" data-lb-tab="' + id + '">' + label + '</button>').join('') + '</div>';
    if (tab === 'week') {
      // players who've opened the game this week (their game checks in each new week), ranked by treats earned since Monday
      const wt = lbWeek(), ranked = lbPlayers().filter((p) => p === me || p in wt).sort((a, b) => (wt[b] || 0) - (wt[a] || 0) || (a === me ? -1 : b === me ? 1 : a.localeCompare(b)));
      const mon = new Date(Date.UTC(2026, 0, 1 + weekOf()) ), sun = new Date(mon.getTime() + 6 * 864e5);
      const fmtD = (d) => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' });
      const places = weekPlaces(wt);
      html += '<div class="group-foot center">' + fmtD(mon) + ' – ' + fmtD(sun) + ' · starts fresh every Monday</div>';
      html += '<div class="week-prizes">' + WEEK_PRIZES.map((v, i) => '<span>' + ['🥇', '🥈', '🥉'][i] + ' ' + v + ' ' + treatSVG('treat inline-treat') + '</span>').join('') + '</div>';
      html += '<div class="group lb-rank">' + ranked.map((p, k) => {
        const n = wt[p] || 0, pl = places[p];
        return '<div class="lb-row lb-rank-row' + (p === me ? ' me' : '') + '"><span class="lb-place">' + (pl ? ['🥇', '🥈', '🥉'][pl - 1] : placeOf(wt, p)) + '</span>' + avatar(p, k) +
          '<span class="label">' + escapeHtml(p) + (p === me ? ' <small>(you)</small>' : '') + '</span><b class="lb-rank-n">' + n + ' ' + treatSVG('treat inline-treat') + '</b></div>';
      }).join('') + '</div>';
      // last week's medals
      const lw = lbWeek(weekOf() - 7), lp = weekPlaces(lw), lpNames = Object.keys(lp).sort((a, b) => lp[a] - lp[b]);
      if (lpNames.length) html += '<div class="group-foot center">Last week: ' + lpNames.map((p) => ['🥇', '🥈', '🥉'][lp[p] - 1] + ' ' + escapeHtml(p === me ? 'You' : p) + ' (' + lw[p] + ')').join(' · ') + '</div>';
    } else if (tab === 'daily') {
      // everyone ranked by daily puzzles won (first try only; the fastest time wins each puzzle)
      html += '<div class="group-foot center">' + shared + ' daily puzzle' + (shared === 1 ? '' : 's') + ' raced · first try only · hints add ' + HINT_PENALTY + 's</div>';
      html += rankList(wins, (p) => (dayWins[p] || 0) + ' day' + (dayWins[p] === 1 ? '' : 's') + ' won' + streakTxt(p), (p) => (wins[p] || 0) + ' <small>won</small>');
      // one day, puzzle by puzzle: who was fastest, and your own time
      const dr = dayResult(lbDay, best), dayTitle = lbDay === todayStr() ? 'Today' : shortDate(lbDay);
      const dLead = Object.keys(dr.wins).sort((a, b) => dr.wins[b] - dr.wins[a]);
      const dTie = dLead.length > 1 && dr.wins[dLead[0]] === dr.wins[dLead[1]];
      const dayLine = !dLead.length ? '' : dTie ? ' · tied' : ' · 👑 ' + who(dLead[0]) + ' ' + dr.wins[dLead[0]] + ' of ' + dr.shared;
      html += '<div class="group-label lb-day-head"><button class="icon-btn small" data-action="lb-day-prev" aria-label="Previous day"><svg viewBox="0 0 24 24"><path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button><span>' + dayTitle + dayLine + '</span><button class="icon-btn small" data-action="lb-day-next" aria-label="Next day"' + (lbDay >= todayStr() ? ' disabled' : '') + '><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>';
      html += '<div class="group">';
      for (let n = 1; n <= DAILY_COUNT; n++) {
        const entry = best['daily:' + dailyKey(lbDay, n)] || {}, w = lbWinner(entry), ps = Object.keys(entry);
        const fast = ps.length ? ps.reduce((a, b) => (entry[b].t < entry[a].t ? b : a)) : null;
        const chip = (p, cls) => '<span class="lb-chip' + cls + '">' + avatar(p, colorOf(p)) + fmtTime(entry[p].t) + (entry[p].hints ? '<i class="lb-hint">💡' + entry[p].hints + '</i>' : '') + '</span>';
        let cells = !fast ? '<span class="lb-chip none">–</span>' : chip(fast, w === fast ? ' fastest' : '');
        if (fast && fast !== me && entry[me]) cells += chip(me, '');
        if (ps.length > 1) cells += '<small class="lb-more">' + ps.length + ' played</small>';
        html += '<div class="lb-row"><span class="label">#' + n + ' <small>' + DAILY_LADDER[n - 1].size + '×' + DAILY_LADDER[n - 1].size + '</small></span><div class="lb-times">' + cells + '</div></div>';
      }
      html += '</div>';
      const days = [...new Set(Object.keys(best).map((k) => k.slice(6, 16)))].sort().reverse().slice(0, 14);
      if (days.length) {
        html += '<div class="group-label">Recent Days</div><div class="group">' + days.map((d) => {
          const r = dayResult(d, best), lead = Object.keys(r.wins).sort((a, b) => r.wins[b] - r.wins[a]);
          const tie = lead.length > 1 && r.wins[lead[0]] === r.wins[lead[1]];
          return '<button class="lb-row lb-day-row" data-lb-day="' + d + '"><span class="label">' + (d === todayStr() ? 'Today' : shortDate(d)) + ' <small>' + r.shared + ' raced</small></span><span class="lb-day-score">' +
            (!lead.length ? '–' : tie ? 'Tie' : '👑 ' + avatar(lead[0], colorOf(lead[0])) + '<b>' + who(lead[0]) + ' ' + r.wins[lead[0]] + '</b>') + (r.wins[me] && lead[0] !== me ? ' <small>you ' + r.wins[me] + '</small>' : '') + '</span></button>';
        }).join('') + '</div>';
      }
    } else {
      // everyone ranked by all the treats they've earned
      const totals = Object.fromEntries(players.map((p) => [p, tr[p] ? tr[p].total : 0]));
      html += '<div class="group-foot center">All-time treats from levels and dailies</div>';
      html += rankList(totals, (p) => (lv[p] ? 'Level ' + lv[p].level + ' · ' + baseSize(lv[p].level) + '×' + baseSize(lv[p].level) : 'not shared yet') + streakTxt(p),
        (p) => totals[p] + ' ' + treatSVG('treat inline-treat'));
    }
    if (players.length < 2) html += '<div class="group-foot center">Friends join with the same family code in Settings.</div>';
    html += '<button class="btn ghost lb-refresh" data-action="lb-refresh">Refresh</button>';
    html += '<div class="group-foot center">' + lbStatusText() + (save.lb.pending.length ? ' · ' + save.lb.pending.length + ' update(s) waiting to send' : '') + '</div>';
    body.innerHTML = html;
  }
  async function lbWinCompare(key, myScore, counted) {
    if (!lbReady()) { if (!counted && G && G.spec.mode === 'daily') $('#win-rival').innerHTML = '<div class="rival-row">Practice round</div>'; return; }
    await lbSync();
    const best = lbBest()[key] || {};
    const me = save.lb.name;
    const others = Object.keys(best).filter((p) => p !== me);
    if ($('#win').hidden) return;
    let html = counted ? '' : '<div class="rival-row">Practice round · doesn\'t count for the leaderboard</div>';
    const mine = best[me] ? best[me].t : myScore;
    html += others.slice(0, 2).map((p) => {
      const d = best[p].t - mine;
      const msg = d > 0 ? 'You beat ' + escapeHtml(p) + ' by ' + fmtTime(d) + '! 🏆' : d < 0 ? escapeHtml(p) + ' was faster by ' + fmtTime(-d) : 'Tied with ' + escapeHtml(p) + '!';
      return '<div class="rival-row">' + escapeHtml(p) + ': ' + fmtTime(best[p].t) + ' · <b>' + msg + '</b></div>';
    }).join('');
    $('#win-rival').innerHTML = html;
  }
  function homeLbSub() {
    if (!lbReady()) return 'Race each other on the dailies';
    const players = lbPlayers();
    if (players.length < 2) return 'Waiting for friends to join';
    const wt = lbWeek(), n = wt[save.lb.name] || 0, pl = placeOf(wt, save.lb.name);
    return (n ? 'You’re ' + ordinal(pl) + ' this week · ' + n + ' treats' : 'Earn treats to climb this week’s ranking') + ' · ' + players.length + ' players';
  }
  const ordinal = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');

  // ---------------------------------------------------------------- misc UI
  function showLoading(on) { $('#loading').hidden = !on; }
  let toastTimer = null;
  function toast(msg, warn) {
    let t = $('#toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'toast';
      t.style.cssText = 'position:fixed;left:50%;bottom:110px;transform:translateX(-50%);background:#3B2F45;color:#fff;padding:10px 18px;border-radius:99px;font-weight:800;z-index:60;box-shadow:0 6px 20px rgba(0,0,0,.25);transition:opacity .3s;max-width:90%;text-align:center';
      document.body.appendChild(t);
    }
    t.textContent = msg; t.style.opacity = '1';
    t.style.background = warn ? '#D9485F' : '#3B2F45';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.style.opacity = '0'; }, 2200);
  }

  // ---------------------------------------------------------------- button wiring
  document.addEventListener('click', (e) => {
    { const d = document.getElementById('drop'); if (d && !d.hidden && !e.target.closest('.menu-wrap')) d.hidden = true; }
    const cd = e.target.closest('[data-day]');
    if (cd && !cd.disabled) { dailyDay = cd.dataset.day; return renderDaily(); }
    const lt = e.target.closest('[data-lb-tab]');
    if (lt) { save.lb.tab = lt.dataset.lbTab; persist(); return renderLeaderboard(); }
    const ld = e.target.closest('[data-lb-day]');
    if (ld) { lbDay = ld.dataset.lbDay; renderLeaderboard(); return window.scrollTo(0, 0); }
    const dn = e.target.closest('[data-daily-n]');
    if (dn) return startGame(dailySpec(dailyDay, +dn.dataset.dailyN));
    const lvl = e.target.closest('[data-level]');
    if (lvl && !lvl.disabled) return startGame(levelSpec(+lvl.dataset.level));
    const tog = e.target.closest('[data-toggle]');
    if (tog) {
      const k = tog.dataset.toggle;
      save.settings[k] = !save.settings[k];
      tog.classList.toggle('on', save.settings[k]);
      persist();
      if (G) { renderCells(true); renderHeader(); }
      if (k === 'sound') { openSettings(); if (save.settings.sound) sfx('place'); }
      return;
    }
    const hp = e.target.closest('[data-holiday-pick]');
    if (hp) { save.settings.holiday = hp.dataset.holidayPick; persist(); applyHoliday(); document.querySelectorAll('[data-holiday-pick]').forEach((b) => b.classList.toggle('on', b === hp)); return; }
    const ch = e.target.closest('[data-chest]');
    if (ch) { openChest(+ch.dataset.chest); return; }
    const tp = e.target.closest('[data-theme-pick]');
    if (tp) { save.settings.theme = tp.dataset.themePick; persist(); applyTheme(); document.querySelectorAll('[data-theme-pick]').forEach((b) => b.classList.toggle('on', b === tp)); return; }
    const fs = e.target.closest('[data-free-size]');
    if (fs) { save.settings.freeSize = Math.min(+fs.dataset.freeSize, freeMaxSize()); persist(); return openFreePlay(); }
    const fd = e.target.closest('[data-free-diff]');
    if (fd) { save.settings.freeDiff = fd.dataset.freeDiff; persist(); return openFreePlay(); }
    if (e.target === $('#modal')) { if (G && !G.done && G.lives <= 0 && $('#screen-game').classList.contains('active')) return; const cs = document.querySelector('#modal .chest-stage'); if (cs && !cs.classList.contains('open')) return revealChest(); return closeModal(); }

    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    switch (btn.dataset.action) {
      case 'continue': if (!save.seenTutorial) return openTutorial(true); return startGame(levelSpec(save.level));
      case 'tutorial': e.preventDefault(); closeModal(); return openTutorial(false);
      case 'tut-next': return tutNext();
      case 'tut-skip': return tutFinish();
      case 'achievements': $('#drop').hidden = true; return openAchievements();
      case 'daily-today': { const nd = nextDailyN(dailyDay); return nd ? startGame(dailySpec(dailyDay, nd)) : undefined; }
      case 'cal-prev': calMonth.setMonth(calMonth.getMonth() - 1); return renderDaily();
      case 'cal-next': calMonth.setMonth(calMonth.getMonth() + 1); return renderDaily();
      case 'backup-copy': return backupCopy();
      case 'backup-restore': return backupRestoreAsk();
      case 'backup-do': return backupRestoreDo();
      case 'leaderboard': return openLeaderboard();
      case 'lb-join': return lbJoin();
      case 'lb-day-prev': { const d = new Date(lbDay + 'T12:00'); d.setDate(d.getDate() - 1); lbDay = todayStr(d); return renderLeaderboard(); }
      case 'lb-day-next': { const d = new Date(lbDay + 'T12:00'); d.setDate(d.getDate() + 1); lbDay = todayStr(d) > todayStr() ? todayStr() : todayStr(d); return renderLeaderboard(); }
      case 'lb-refresh': return lbSync(true).then(renderLeaderboard);
      case 'daily': return openDaily();
      case 'room': persist(); location.href = 'room.html'; return;
      case 'free': return openFreePlay();
      case 'free-start': closeModal(); return startGame(freeSpec());
      case 'levels': return renderLevels();
      case 'howto': $('#drop').hidden = true; return openHowTo();
      case 'menu': { const d = $('#drop'), open = d.hidden; d.hidden = !open; $('#menu-btn').setAttribute('aria-expanded', open); return; }
      case 'settings': $('#drop').hidden = true; return openSettings();
      case 'looks': $('#drop').hidden = true; return openLooks();
      case 'journal': $('#drop').hidden = true; return openJournal();
      case 'journal-read': $('#win').hidden = true; return openJournal(G && G.scrapGot ? G.scrapGot.page : undefined);
      case 'jr-prev': return journalTurn(-1);
      case 'jr-next': return journalTurn(1);
      case 'jr-go': return journalGo(+btn.dataset.p);
      case 'jr-contents': return journalGo(-1);
      case 'looks-try': closeModal(); return openLooks(tryLook);
      case 'looks-tab': looksTab = btn.dataset.tab; looksSel = null; return renderLooks();
      case 'looks-pick': looksSel = btn.dataset.look; return renderLooks();
      case 'looks-use': return looksUse();
      case 'looks-buy': return looksBuy();
      case 'home': return goHome();
      case 'undo': return undo();
      case 'hint': return showHint();
      case 'hint-close': return clearHint();
      case 'hint-apply': return applyHint();
      case 'restart': return clearMenu();
      case 'skip': return skip();
      case 'confirm-skip': return confirmSkip();
      case 'start-over': return askStartOver();
      case 'start-over-yes': return doStartOver(true);
      case 'start-over-no': closeModal(); if (G && G.lives <= 0) outOfTreats(); return;
      case 'clear-marks': closeModal(); return restart();
      case 'close-modal': return closeModal();
      case 'chest-reveal': return revealChest();
      case 'win-next': return winNext();
      case 'reset-ask':
        return openModal('<h2>Reset everything?</h2><p>This erases all level progress, stars, and your daily streak on this device. It can\'t be undone.</p>' + actions([['Yes, reset', 'reset-do', 'danger'], ['Cancel', 'close-modal', 'ghost']]));
      case 'reset-do':
        save = defaults(); save.seenHowTo = true; persist(); closeModal(); G = null; goHome(); return toast('Progress reset');
    }
  });

  document.addEventListener('input', (e) => {
    const r = e.target.closest && e.target.closest('[data-volume]');
    if (!r) return;
    save.settings[r.dataset.volume] = r.value / 100;
    r.style.setProperty('--pct', r.value + '%');
    persist();
  });
  document.addEventListener('change', (e) => {
    const r = e.target.closest && e.target.closest('[data-volume]');
    if (r) sfx(r.dataset.volume === 'winVol' ? 'win' : 'place'); // preview the new level
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); }
    if (e.key === 'Escape') { closeModal(); clearHint(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveCurrent(); });

  // ---------------------------------------------------------------- boot
  // ---------------------------------------------------------------- sounds (made in code, no files)
  let audio = null;
  function sfx(kind) {
    if (!save.settings.sound) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      const t = audio.currentTime;
      const level = (kind === 'win' || kind === 'hint') ? save.settings.winVol : save.settings.fxVol;
      if (!(level > 0)) return;
      const note = (freq, start, dur, vol, type, slideTo) => {
        const o = audio.createOscillator(), g = audio.createGain();
        o.type = type || 'sine';
        o.frequency.setValueAtTime(freq, t + start);
        if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + start + dur);
        g.gain.setValueAtTime(0.0001, t + start);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol * level * 1.6), t + start + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + start + dur);
        o.connect(g).connect(audio.destination);
        o.start(t + start); o.stop(t + start + dur + 0.02);
      };
      if (kind === 'mark') note(520, 0, 0.06, 0.05, 'triangle');
      else if (kind === 'erase') note(380, 0, 0.05, 0.035, 'triangle');
      else if (kind === 'place') { note(660, 0, 0.09, 0.08); note(990, 0.06, 0.14, 0.07); }
      else if (kind === 'wrong') { note(220, 0, 0.18, 0.09, 'triangle', 140); note(1800, 0.02, 0.05, 0.03, 'square'); }
      else if (kind === 'hint') { note(880, 0, 0.12, 0.05); note(1320, 0.08, 0.18, 0.04); }
      else if (kind === 'win') [523, 659, 784, 1047].forEach((fq, k) => note(fq, k * 0.11, 0.35, 0.07));
    } catch (e) { /* sound not available - ignore */ }
  }

  // ---------------------------------------------------------------- light / dark
  function applyTheme() {
    const th = save.settings.theme || 'auto';
    if (th === 'auto') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', th);
    const dark = th === 'dark' || (th === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    const meta = document.querySelector('meta[name=theme-color]');
    document.documentElement.classList.toggle('dark', dark);
    if (meta) meta.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || (dark ? '#241D18' : '#E9DDCA');
  }
  function looksSave() {
    const d = { owned: ['paws', 'classic'], bg: 'paws', pal: 'classic', gift: false, isNew: false };
    save.looks = Object.assign(d, save.looks || {});
    for (const id of ['paws', 'classic']) if (!save.looks.owned.includes(id)) save.looks.owned.push(id);
    if (!LOOKS.pal.some((p) => p.id === save.looks.pal)) save.looks.pal = 'classic';
    if (!LOOKS.bg.some((p) => p.id === save.looks.bg)) save.looks.bg = 'paws';
    return save.looks;
  }
  function applyLooks() {
    const L = looksSave(), html = document.documentElement;
    if (L.bg && L.bg !== 'paws' && LOOKS.bg.some((b) => b.id === L.bg)) html.setAttribute('data-bg', L.bg); else html.removeAttribute('data-bg');
    const pal = LOOKS.pal.find((p) => p.id === L.pal) || LOOKS.pal[0];
    PALETTE.splice(0, PALETTE.length, ...pal.colors); palMath();
    applyTheme(); looksBadge();
  }
  function looksBadge() {
    const isNew = !!(save.looks && save.looks.isNew);
    journalBadge();
    const mb = $('#menu-btn'); if (mb) mb.classList.toggle('has-new', isNew || !!(save.journal && save.journal.isNew));
    const row = $('#drop-looks'); if (!row) return;
    row.classList.toggle('is-new', isNew);
    const tag = row.querySelector('.new-tag'); if (isNew && !tag) row.insertAdjacentHTML('beforeend', '<span class="new-tag">New</span>'); if (!isNew && tag) tag.remove();
    const tip = $('#drop-tip'); if (tip) tip.remove();
  }
  // ---------------------------------------------------------------- Looks screen
  let looksTab = 'bg', looksSel = null;
  function openLooks(pickId) {
    const L = looksSave(); L.isNew = false; persist(); looksBadge();
    if (pickId) { looksTab = LOOKS.bg.some((b) => b.id === pickId) ? 'bg' : 'pal'; looksSel = pickId; }
    else looksSel = looksTab === 'bg' ? L.bg : L.pal;
    renderLooks(); showScreen('looks');
  }
  const lookItem = (tab, id) => LOOKS[tab].find((x) => x.id === id);
  function miniBoard(colors) {
    const reg = [0, 0, 1, 1, 2, 0, 3, 1, 2, 2, 3, 3, 4, 4, 2, 5, 3, 4, 6, 6, 5, 5, 4, 6, 6], xs = [1, 5, 8, 11, 13, 17, 22];
    return '<div class="mini-board">' + reg.map((r, i) => '<i style="background:' + colors[r % colors.length].hex + '"' + (xs.includes(i) ? ' class="x"' : '') + '></i>').join('') + '</div>';
  }
  function renderLooks() {
    const L = looksSave(), tab = looksTab, list = LOOKS[tab];
    if (!lookItem(tab, looksSel)) looksSel = tab === 'bg' ? L.bg : L.pal;
    const sel = lookItem(tab, looksSel), owned = L.owned.includes(sel.id), using = (tab === 'bg' ? L.bg : L.pal) === sel.id, bal = treatJar();
    $('#looks-bal').innerHTML = treatSVG('treat inline-treat') + ' ' + bal + ' treats';
    const bgId = tab === 'bg' ? sel.id : L.bg, colors = tab === 'pal' ? sel.colors : PALETTE;
    let act;
    if (using) act = '<button class="btn ghost" disabled>Using this one</button>';
    else if (owned) act = '<button class="btn primary" data-action="looks-use">Use this ' + (tab === 'bg' ? 'background' : 'color set') + '</button>';
    else act = '<button class="btn primary" data-action="looks-buy"' + (bal < sel.price ? ' disabled' : '') + '>Buy for ' + treatSVG('treat inline-treat') + ' ' + sel.price + '</button>';
    const note = !owned && bal < sel.price ? 'You need ' + (sel.price - bal) + ' more treats. Solve levels to earn them.' : '';
    $('#looks-body').innerHTML =
      '<div class="looks-seg" role="tablist"><button data-action="looks-tab" data-tab="bg" class="' + (tab === 'bg' ? 'on' : '') + '">Backgrounds</button><button data-action="looks-tab" data-tab="pal" class="' + (tab === 'pal' ? 'on' : '') + '">Colors</button></div>' +
      '<div class="looks-preview bgp bgp-' + bgId + '">' + miniBoard(colors) + '</div>' +
      '<p class="looks-name">' + sel.name + '</p><div class="looks-act">' + act + '</div><p class="looks-note">' + note + '</p>' +
      '<div class="looks-grid">' + list.map((it) => {
        const u = (tab === 'bg' ? L.bg : L.pal) === it.id, o = L.owned.includes(it.id);
        const sw = tab === 'bg' ? '<div class="sw bgp bgp-' + it.id + '"></div>' : '<div class="sw strip">' + it.colors.map((c) => '<i style="background:' + c.hex + '"></i>').join('') + '</div>';
        return '<button class="look-item' + (it.id === sel.id ? ' sel' : '') + '" data-action="looks-pick" data-look="' + it.id + '">' + sw + it.name + '<small class="' + (u ? 'using' : o ? 'owned' : '') + '">' + (u ? 'Using' : o ? 'Owned' : treatSVG('treat inline-treat') + ' ' + it.price) + '</small></button>';
      }).join('') + '</div>';
  }
  function looksUse() {
    const L = looksSave(), id = looksSel;
    if (!L.owned.includes(id)) return;
    if (looksTab === 'bg') L.bg = id; else L.pal = id;
    persist(); applyLooks(); renderLooks();
    toast(looksTab === 'bg' ? 'New background on' : 'New colors on the next board');
  }
  function looksBuy() {
    const L = looksSave(), it = lookItem(looksTab, looksSel);
    if (!it || L.owned.includes(it.id)) return;
    if (treatJar() < it.price) return toast('Not enough treats yet');
    save.room.spent = (save.room.spent || 0) + it.price; L.owned.push(it.id);
    sfx('win'); looksUse();
  }
  // ---------------------------------------------------------------- Jasper's Journal (a book, one page at a time)
  function journalBadge() {
    const J = journalSave(), row = $('#drop-journal');
    if (!row) return;
    const n = scrapsFound();
    row.querySelector('small').textContent = n ? n + ' of ' + SCRAPS.length + ' scraps found' : 'Find scraps as you play';
    row.classList.toggle('is-new', !!J.isNew);
    const tag = row.querySelector('.new-tag'); if (J.isNew && !tag) row.insertAdjacentHTML('beforeend', '<span class="new-tag">New</span>'); if (!J.isNew && tag) tag.remove();
  }
  let jrCur = 0, jrGlow = null;
  function openJournal(page) {
    const J = journalSave();
    jrGlow = J.newId; J.isNew = false; J.newId = null;
    if (page === undefined && jrGlow) { const sc = SCRAPS.find((x) => x.id === jrGlow); if (sc) page = sc.page; }
    jrCur = Math.max(-1, Math.min(JOURNAL.PAGES.length - 1, page === undefined ? (J.page === undefined ? -1 : J.page) : page));
    if (jrCur >= 0 && !pageFound(jrCur)) jrCur = -1;
    persist(); looksBadge();
    renderJournal(0); showScreen('journal');
  }
  const tilt = (id) => ((E.hashSeed('tilt-' + id) % 5) - 2) * 0.6;
  const PAW = '<svg viewBox="0 0 24 24" fill="#a68a68"><ellipse cx="12" cy="16" rx="5" ry="4.2"/><circle cx="6" cy="10" r="2.2"/><circle cx="10" cy="6.5" r="2.2"/><circle cx="14" cy="6.5" r="2.2"/><circle cx="18" cy="10" r="2.2"/></svg>';
  function journalPageHTML(pi) {
    const p = JOURNAL.PAGES[pi], got = journalSave().got;
    const have = p.scraps.map((sc) => sc[0] in got);
    const folio = '<div class="jr-folio">— ' + (pi + 1) + ' —</div>';
    if (!have.some(Boolean)) return '<div class="jr-blank">' + PAW + 'This page is still blank<small>Keep playing to find it</small></div>' + folio;
    let h = '<h4>' + escapeHtml(p.title) + '</h4>';
    const glow = (id) => (id === jrGlow ? ' glow' : '');
    if (p.kind === 'draw') {
      const svg = JOURNAL.DRAW[p.draw] || '';
      h += '<div class="jr-draw">' + (have[0] ? '<i class="tape l"></i><i class="tape r"></i>' : '') + p.scraps.map((sc, k) => '<div class="jr-half ' + (k ? 'bot' : 'top') + (have[k] ? glow(sc[0]) : ' missing') + '">' + (have[k] ? svg : '') + '</div>').join('') + '</div>';
      h += have[1] ? '<p class="jr-caption">' + escapeHtml(p.caption) + '</p>' : '<p class="jr-caption faint">the other half is still missing…</p>';
    } else {
      h += p.scraps.map((sc, k) => have[k] ? '<div class="jr-scrap' + glow(sc[0]) + '" style="--r:' + tilt(sc[0]) + 'deg"><i class="tape"></i><div class="jr-tear">' + escapeHtml(sc[1]) + '</div></div>' : '<div class="jr-gap">a scrap is missing here</div>').join('');
    }
    return h + folio;
  }
  // how much of a page is found: 0 none, 1 part, 2 all
  const pageFound = (pi) => { const got = journalSave().got, sc = JOURNAL.PAGES[pi].scraps, n = sc.filter((x) => x[0] in got).length; return n === 0 ? 0 : n === sc.length ? 2 : 1; };
  function contentsHTML() {
    const newPage = jrGlow ? (SCRAPS.find((x) => x.id === jrGlow) || {}).page : -1;
    return '<h4 class="jr-toc-h">Contents</h4><div class="jr-toc-wrap"><ol class="jr-toc">' + JOURNAL.PAGES.map((p, i) => {
      const f = pageFound(i), cls = ['none', 'part', 'full'][f];
      const name = f ? escapeHtml(p.title.replace('Night Walk No. ', 'Night Walk ')) : 'not found yet';
      return '<li><button data-action="jr-go" data-p="' + i + '" class="' + cls + (i === newPage ? ' new' : '') + '"' + (f ? '' : ' disabled') + '><i class="mk"></i><span class="t">' + name + '</span><span class="n">' + (i + 1) + '</span></button></li>';
    }).join('') + '</ol><div class="jr-legend"><span><i class="mk full"></i>found</span><span><i class="mk part"></i>part found</span><span><i class="mk none"></i>not yet</span></div></div>';
  }
  // the next page in a direction that has something on it (-1 = the contents page)
  function nextFoundPage(from, d) {
    for (let i = from + d; i >= 0 && i < JOURNAL.PAGES.length; i += d) if (pageFound(i)) return i;
    return d < 0 ? -1 : from;
  }
  let jrBusy = false;
  function renderJournal(dir) {
    const J = journalSave(), n = JOURNAL.PAGES.length;
    J.page = jrCur;
    const found = scrapsFound();
    $('#jr-count').textContent = found + ' of ' + SCRAPS.length + ' scraps found';
    $('#jr-where').classList.toggle('on', jrCur < 0);
    $('#jr-prev').disabled = jrCur < 0; $('#jr-next').disabled = nextFoundPage(jrCur, 1) === jrCur;
    void n;
    $('#jr-hint').textContent = found ? '' : 'Every few levels, one of the squares where Jasper belongs hides a scrap of his journal. Place him there to find it.';
    const pg = $('#jr-page'), html = jrCur < 0 ? contentsHTML() : journalPageHTML(jrCur);
    if (!dir || matchMedia('(prefers-reduced-motion: reduce)').matches) { pg.innerHTML = html; return; }
    // a real page turn: the page swings over the spine on the left
    jrBusy = true;
    const leaf = document.createElement('div');
    leaf.className = 'jr-page flip' + (dir < 0 ? ' back' : '');
    if (dir > 0) { leaf.innerHTML = pg.innerHTML; pg.innerHTML = html; } else leaf.innerHTML = html;
    pg.parentNode.appendChild(leaf);
    sfx('erase');
    setTimeout(() => { if (dir < 0) pg.innerHTML = html; leaf.remove(); jrBusy = false; }, 640);
  }
  // arrows and swipes skip blank pages; the contents page jumps straight to any found page
  function journalTurn(d) { journalGo(nextFoundPage(jrCur, d > 0 ? 1 : -1)); }
  function journalGo(to) {
    if (jrBusy) return;
    to = Math.max(-1, Math.min(JOURNAL.PAGES.length - 1, to));
    if (to === jrCur) return;
    const dir = to > jrCur ? 1 : -1;
    jrCur = to; persist(); renderJournal(dir);
  }
  (function journalSwipe() {
    const book = $('#jr-book');
    if (!book) return;
    let sx = null, sy = 0;
    book.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
    book.addEventListener('pointerup', (e) => {
      if (sx === null) return;
      if (e.target.closest('button')) { sx = null; return; }
      const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) return journalTurn(dx < 0 ? 1 : -1);
      // a tap near the right or left edge of the page turns it, like a real book
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
        const r = book.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width;
        if (fx > 0.72) journalTurn(1); else if (fx < 0.28) journalTurn(-1);
      }
    });
    book.addEventListener('pointercancel', () => { sx = null; });
  })();
  if (window.matchMedia) { try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme); } catch (e) { /* old browser */ } }

  migrateBest(); migrateChests(); looksSave(); journalSave(); persist();
  applyLooks();
  applyHoliday();
  lbSync().then((ok) => { if (ok) renderHome(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) lbSync().then((ok) => { if (ok && $('#screen-home').classList.contains('active')) renderHome(); }); });
  paintJasperImages();
  document.body.classList.add('has-photo');
  findJasperPhoto();
  renderHome();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  // expose for debugging/tests
  window.JasperDoku = { get game() { return G; }, startGame, levelSpec, findHint, save: () => save, scrapLevels: () => [...SCRAP_LEVELS].slice(0, 40) };
})();
