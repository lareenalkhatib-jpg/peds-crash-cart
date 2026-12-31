// Code Blue: live pediatric cardiac-arrest assistant (2-minute CPR cycles, rhythm-based prompts).
(function () {
  const root = document.getElementById('cbRoot');
  if (!root || !window.PEG) return;
  const PEG = window.PEG;
  const CYCLE = 120, PRE = 105, CD = 115;           // seconds: cycle length, pre-charge prompt, countdown start
  const KEY = 'pegCodeBlue';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const mmss = sec => { sec = Math.max(0, Math.floor(sec)); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); };
  const fx = PEG.fx;
  const now = () => Date.now();
  const clock = t => { const d = new Date(S.start + t * 1000); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };

  // ---------- styles ----------
  const css = document.createElement('style');
  css.textContent = `
.cb{display:grid;gap:14px}
.cbWarn{border:2px solid #b42318;background:var(--warnbg);border-radius:12px;padding:12px 14px;font-size:15px}
.cbWarn input{font:inherit;font-size:18px;width:7em;padding:8px 10px;border:1px solid var(--mute);border-radius:8px;margin-left:6px;background:var(--bg);color:var(--ink)}
.cbStart{display:flex;gap:12px;align-items:flex-end;flex-wrap:wrap;border:2px solid #b42318;background:var(--warnbg);border-radius:12px;padding:12px 14px}
.cbStart.ok{border-color:var(--line);background:var(--panel)}
.cbSW{display:grid;gap:4px;flex:1 1 9em;margin:0;font-size:15px;font-weight:500}
.cbSI{display:flex;align-items:center;gap:6px;font-weight:700}
.cbSI input{font:inherit;font-size:20px;width:100%;max-width:7em;padding:10px 12px;border:1px solid var(--mute);border-radius:10px;background:var(--bg);color:var(--ink)}
.cbGo{flex:1 1 10em;font-size:20px;min-height:58px;background:#1e7a3c!important;border-color:#1e7a3c!important;color:#fff!important}
.cbClock.lead #cbTimer,.cbClock.lead .cbProg,.cbClock.lead .cbTot{display:none}
.cbClock{border-radius:16px;padding:16px;background:#111418;color:#fff;display:grid;gap:10px}
.cbClock.pre{background:#f8b4b4;color:#111}.cbClock.cd,.cbClock.chk{background:#b42318}.cbClock.rosc{background:#1e7a3c}
.cbRow{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap}
.cbBig{font-size:clamp(56px,16vw,92px);font-weight:800;line-height:1;font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.cbPhase{font-size:20px;font-weight:700}
.cbSmall{font-size:15px;opacity:.9}
.cbProg{height:10px;border-radius:6px;background:rgba(255,255,255,.25);overflow:hidden}.cbProg i{display:block;height:100%;background:#fff;width:0}
.cbBtns{display:flex;gap:8px;flex-wrap:wrap}
.cbB{font:inherit;font-weight:700;font-size:16px;min-height:48px;padding:8px 14px;border-radius:12px;border:2px solid var(--line);background:var(--bg);color:var(--ink);cursor:pointer;flex:1 1 auto}
.cbB.red{background:#b42318;border-color:#b42318;color:#fff}.cbB.go{background:#1e7a3c;border-color:#1e7a3c;color:#fff}
.cbB.on{background:var(--okbg);border-color:var(--ok);color:var(--ok)}.cbB.due{background:#b42318;color:#fff;border-color:#b42318;animation:cbPulse 1s infinite}
.cbB:disabled{opacity:.45}
.cbClock .cbB{background:rgba(255,255,255,.14);color:inherit;border-color:rgba(255,255,255,.4)}
@keyframes cbPulse{50%{opacity:.6}}
.cbCard{border:1px solid var(--line);border-radius:14px;padding:14px;background:var(--bg)}
.cbCard h3{margin:0 0 8px;font-size:19px}
.cb.pick > .cbCard,.cb.pick > p{display:none}
.cbRole{order:-1;border:3px solid #1e7a3c;border-radius:16px;padding:16px;background:var(--bg)}.cbRole h3{margin:0 0 4px;font-size:22px}
.cbRole .cbRoleB{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.cbRole button{font:inherit;font-weight:800;font-size:19px;min-height:96px;border-radius:14px;border:2px solid var(--line);background:var(--bg);color:var(--ink);cursor:pointer;padding:8px}
.cbRole button span{display:block;font-size:13px;font-weight:600;color:var(--mute);margin-top:4px}
.cbRole button[data-role=lead]{border-color:#1d4ed8}.cbRole button[data-role=rec]{border-color:#b42318}
.cbRhMini{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;font-size:17px}.cbRhMini .cbB{flex:none;min-height:40px}
.cbRh{display:grid;grid-template-columns:repeat(auto-fit,minmax(6.5em,1fr));gap:8px}
.cbRh button{font:inherit;font-weight:700;font-size:16px;min-height:52px;border-radius:12px;border:2px solid var(--line);background:var(--panel);color:var(--ink);cursor:pointer}
.cbRh button.sel{border-color:#b42318;background:#b42318;color:#fff}
.cbRh button.shk{border-color:#f7871f}
.cbType{display:flex;gap:8px;margin-top:10px}.cbType input{flex:1;font:inherit;font-size:17px;padding:10px 12px;border:1px solid var(--mute);border-radius:10px;background:var(--bg);color:var(--ink)}
.cbTodo{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.cbTodo li{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-radius:10px;background:var(--panel);font-size:16px}
.cbTodo li.now{background:var(--warnbg);border-left:5px solid #b42318}
.cbTodo li.done{opacity:.55;text-decoration:line-through}
.cbTodo input{width:24px;height:24px;flex:none;margin-top:1px;accent-color:#1e7a3c}
.cbTodo b.d{white-space:nowrap}
.cbStat{display:grid;grid-template-columns:repeat(auto-fit,minmax(8em,1fr));gap:8px;margin-top:10px}
.cbStat div{background:var(--panel);border-radius:10px;padding:8px 10px;font-size:14px}.cbStat b{display:block;font-size:20px}
.cbLogG{max-height:300px;overflow:auto;font-size:15px}
.cbEv{border:2px solid #111418;border-radius:12px;margin:0 0 10px;overflow:hidden}
.cbEv>h4{margin:0;padding:8px 12px;background:#111418;color:#fff;font-size:16px}
.cbEvB{padding:8px}
.cbCy{border:1.5px solid var(--line);border-left:5px solid #b42318;border-radius:10px;margin:0 0 8px;padding:6px 10px;background:var(--bg)}
.cbCy.r{border-left-color:#1e7a3c}
.cbCy>b{display:block;font-size:14px;margin-bottom:2px}
.cbCy ol{list-style:none;margin:0;padding:0}
.cbCy li{display:flex;gap:10px;padding:4px 0;border-top:1px solid var(--line)}
.cbCy li:first-child{border-top:0}
.cbCy time{font-variant-numeric:tabular-nums;font-weight:700;min-width:3.4em}
.cbLV{position:fixed;inset:0;z-index:2000;background:var(--bg,#fff);display:flex;flex-direction:column}
.cbLV header{display:flex;gap:8px;align-items:center;padding:12px 16px;border-bottom:1px solid var(--line)}
.cbLV header h3{margin:0;flex:1;font-size:18px}
.cbLV .body{overflow:auto;padding:12px 16px 32px;flex:1;font-size:16px}
.cbLV header .cbB{flex:none;min-height:44px;padding:6px 12px}
.cbEdit{display:grid;gap:8px}
.cbEdR{display:grid;grid-template-columns:1fr auto;gap:6px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:8px;background:var(--bg)}
.cbEdR textarea{grid-column:1/-1;font:inherit;font-size:16px;line-height:1.35;border-radius:8px;border:1px solid var(--line);background:var(--panel);color:var(--ink);padding:6px 8px;resize:vertical;box-sizing:border-box;width:100%}
.cbEdR input,.cbEdR textarea{font:inherit;font-size:16px;min-height:44px;border-radius:8px;border:1px solid var(--line);background:var(--panel);color:var(--ink);padding:4px 8px;min-width:0;box-sizing:border-box}
.cbEdR input[type=time]{width:10em;max-width:100%}
.cbEdR button{font:inherit;font-size:18px;min-height:44px;min-width:44px;border-radius:8px;border:1px solid var(--line);background:var(--panel);color:var(--ink);cursor:pointer}
.cbEdR .add{font-size:15px;font-weight:800;background:#1e7a3c;color:#fff;border:0;padding:0 12px}
.cbEdAdd{border:2px dashed #1e7a3c}
.cbEdH{font-weight:800;font-size:14px;margin:10px 0 2px;color:var(--mute)}
.cbEdM{font-size:12px;font-weight:700;color:var(--mute);margin-left:4px}
.cbLog{max-height:240px;overflow:auto;font-size:15px;margin:0;padding:0;list-style:none}
.cbLog li{display:flex;gap:10px;padding:5px 0;border-bottom:1px solid var(--line)}.cbLog time{font-variant-numeric:tabular-nums;font-weight:700;min-width:3.4em}
.cbRes{display:grid;gap:10px;margin-top:10px}
.cbRes .cbCard{background:var(--panel)}
.cbChips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.cbChips button{font:inherit;font-size:14px;padding:6px 10px;min-height:36px;border-radius:18px;border:1px solid var(--line);background:var(--bg);color:var(--ink);cursor:pointer}
.cbOv{position:fixed;inset:0;z-index:70;background:#b42318;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:20px;text-align:center}
.cbOv .n{font-size:min(48vw,260px);font-weight:900;line-height:1}
.cbOv h2{margin:0;font-size:clamp(24px,7vw,40px)}
.cbOv .cbRh{width:100%;max-width:520px}.cbOv .cbRh button{background:#fff;color:#111;border-color:#fff;min-height:60px;font-size:18px}
.cbOv .cbRh button.shk{background:#ffe1c2}
.cbOv p{margin:0;font-size:17px}
.cbOv.pre{background:#ffd9d9;color:#7a0f0f}.cbOv.pre .j{font-size:clamp(44px,15vw,96px);font-weight:900;line-height:1.05}.cbOv.pre h2{font-size:clamp(30px,9vw,52px);letter-spacing:.02em}
.cbOv.pre button{font:inherit;font-weight:800;font-size:18px;min-height:52px;padding:8px 22px;border-radius:14px;border:2px solid #7a0f0f;background:#fff;color:#7a0f0f;cursor:pointer}
.cbDock{position:fixed;left:0;right:0;bottom:0;z-index:40;background:#111418;color:#fff;display:flex;align-items:center;gap:12px;padding:10px max(16px,env(safe-area-inset-left,0px));padding-bottom:max(10px,env(safe-area-inset-bottom,0px));box-shadow:0 -2px 8px rgba(0,0,0,.25)}
.cbDock.pre{background:#f8b4b4;color:#111}.cbDock.cd,.cbDock.chk{background:#b42318}.cbDock.rosc{background:#1e7a3c}
.cbDock .t{font-size:30px;font-weight:800;font-variant-numeric:tabular-nums;min-width:3.2em}
.cbDock .p{flex:1;font-weight:700;font-size:16px;line-height:1.2}
.cbDock .s{font-size:13px;opacity:.85;text-align:right;white-space:nowrap}
body.cbDocked{padding-bottom:76px}
`;
  document.head.appendChild(css);
  const dock = document.createElement('div'); dock.className = 'cbDock'; dock.hidden = true; dock.setAttribute('aria-live', 'polite');
  dock.innerHTML = '<span class="t" id="cbDT">0:00</span><span class="p" id="cbDP"></span><span class="s" id="cbDS"></span>';
  document.body.appendChild(dock);
  const paneVisible = () => { const pn = document.getElementById('p-cb'); return pn && !pn.hidden && !document.getElementById('appRoot').hidden; };

  // ---------- state ----------
  let S = load() || fresh();
  function fresh() { return { active: false, start: 0, cycleStart: 0, cycle: 0, rhythm: null, awaiting: false, rosc: false, shocks: 0, shockCycle: 0, epiCycle: 0, aaCycle: 0, preFor: 0, chkFor: 0, epi: [], amio: 0, lido: 0, access: false, airway: false, log: [], done: {}, mute: false, ev: 1, evC0: 1, roscAt: null }; }
  function load() { try { const x = JSON.parse(localStorage.getItem(KEY)); return x && x.active && now() - x.start < 4 * 3600e3 ? x : null; } catch (e) { return null; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  const el = () => (now() - S.start) / 1000;
  function log(t) { S.log.unshift({ t: el(), text: t, ev: S.ev || 1, cy: S.rosc ? 0 : S.cycle - (S.evC0 || 1) + 1 }); save(); }

  // ---------- doses for the current weight ----------
  const W = () => (PEG.cur && PEG.cur.w) || null;
  const M = () => (PEG.cur && PEG.cur.m != null ? PEG.cur.m : null);
  function epi() { const w = W(); if (!w) return null; const mg = Math.min(0.01 * w, 1); return { mg, ml: mg / 0.1 }; }
  function amio() { const w = W(); if (!w) return null; const mg = Math.min(5 * w, 300); return { mg, ml: mg / 50 }; }
  function lido() { const w = W(); if (!w) return null; const mg = Math.min(w, 100); return { mg, ml: mg / 20 }; }
  // Shock energy: 2, 4, 6, 8, then 10 J/kg (maximum) for shock 5 and after. Never above 360 J.
  const jkg = n => Math.min(2 * Math.max(n, 1), 10);
  function joules(n) { const w = W(); if (!w) return null; const k = jkg(n), j = Math.round(k * w); return j > 360 ? '360 J (defibrillator maximum; ' + k + ' J/kg)' : j + ' J (' + k + ' J/kg' + (k === 10 ? ', maximum' : '') + ')'; }
  const D = (o, k) => o ? `<b class="d">${fx(o.mg)} mg = ${fx(o.ml)} mL</b>` : `<b class="d">${k} (enter weight)</b>`;

  const RH = { VF: 'VF', pVT: 'Pulseless VT', PEA: 'PEA', ASY: 'Asystole', ROSC: 'ROSC (pulse back)' };
  const shockable = r => r === 'VF' || r === 'pVT';
  function parseRhythm(t) {
    t = t.toLowerCase().trim(); if (!t) return null;
    if (/rosc|pulse back|return|has pulse|got pulse/.test(t)) return 'ROSC';
    if (/v\s*-?\s*f|fib/.test(t)) return 'VF';
    if (/v\s*-?\s*t|tach|torsade/.test(t)) return 'pVT';
    if (/pea|electrical|pulseless elec/.test(t)) return 'PEA';
    if (/asys|flat|no rhythm|straight/.test(t)) return 'ASY';
    return null;
  }

  // ---------- sound / vibration / keep screen on ----------
  let ac = null, wake = null;
  function beep(freq, ms, times) {
    if (S.mute) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    for (let i = 0; i < (times || 1); i++) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = freq; o.connect(g); g.connect(ac.destination); const t0 = ac.currentTime + i * (ms / 1000 + .12); g.gain.setValueAtTime(.25, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + ms / 1000); o.start(t0); o.stop(t0 + ms / 1000 + .02); }
  }
  const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
  async function keepAwake() { try { if ('wakeLock' in navigator) wake = await navigator.wakeLock.request('screen'); } catch (e) {} }
  document.addEventListener('visibilitychange', () => { if (S.active && document.visibilityState === 'visible') keepAwake(); });


  // ---------- event log: grouped by event (arrest / re-arrest) and by 2-minute cycle ----------
  function logGroups() {
    const evs = [];
    S.log.slice().reverse().forEach(x => {
      const ev = x.ev || 1, key = x.cy == null ? 'x' : x.cy;
      let E = evs.find(e => e.ev === ev); if (!E) { E = { ev, groups: [] }; evs.push(E); }
      let G = E.groups[E.groups.length - 1]; if (!G || G.key !== key) { G = { key, items: [] }; E.groups.push(G); }
      G.items.push(x);
    });
    evs.forEach(E => E.groups.forEach((G, i) => { G.from = G.items[0].t; const nx = E.groups[i + 1]; G.to = nx ? nx.items[0].t : null; }));
    return evs;
  }
  const evTitle = E => `Event ${E.ev}: ${E.ev === 1 ? 'cardiac arrest' : 're-arrest'} at ${clock(E.groups[0].from)}`;
  const gTitle = G => G.key === 0 ? `After ROSC (from ${clock(G.from)})` : G.key === 'x' ? 'Log' : `Cycle ${G.key} · ${clock(G.from)}${G.to != null ? '–' + clock(G.to) : ' onwards'}`;
  function logHTML() {
    if (!S.log.length) return '<p class="small">No events yet.</p>';
    return logGroups().map(E => `<section class="cbEv"><h4>${evTitle(E)}</h4><div class="cbEvB">${E.groups.map(G => `<div class="cbCy${G.key === 0 ? ' r' : ''}"><b>${gTitle(G)}</b><ol>${G.items.map(x => `<li><time>${clock(x.t)}</time><span>${esc(x.text)}${x.ed ? `<span class="cbEdM">(${x.ed})</span>` : ''}</span></li>`).join('')}</ol></div>`).join('')}</div></section>`).join('');
  }
  function logText() {
    const out = ['Code Blue log, ' + new Date(S.start).toLocaleDateString() + ', started ' + clock(0)];
    logGroups().forEach(E => { out.push('', '=== ' + evTitle(E).toUpperCase() + ' ==='); E.groups.forEach(G => { out.push('--- ' + gTitle(G) + ' ---'); G.items.forEach(x => out.push('  ' + clock(x.t) + '  ' + x.text + (x.ed ? ' (' + x.ed + ')' : ''))); }); });
    return out.join('\n');
  }
  function copyLog(b) { (navigator.clipboard ? navigator.clipboard.writeText(logText()) : Promise.reject()).then(() => { b.textContent = 'Copied ✓'; }, () => { b.textContent = 'Copy not allowed'; }); }
  // ---------- editing the log ----------
  const hms = t => { const d = new Date(S.start + t * 1000); return [d.getHours(), d.getMinutes(), d.getSeconds()].map(n => String(n).padStart(2, '0')).join(':'); };
  function fromHms(v) {
    const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(v || ''); if (!m) return null;
    const d = new Date(S.start); d.setHours(+m[1], +m[2], +(m[3] || 0), 0);
    let t = (d - S.start) / 1000; if (t < -12 * 3600) t += 86400; if (t > 12 * 3600) t -= 86400; return t;
  }
  function placeAt(x) { // event and cycle follow the entry just before this time
    const prev = S.log.filter(y => y !== x && y.t <= x.t).sort((p, q) => q.t - p.t)[0] || S.log.filter(y => y !== x).sort((p, q) => p.t - q.t)[0];
    if (prev) { x.ev = prev.ev || 1; x.cy = prev.cy; }
  }
  const sortLog = () => S.log.sort((p, q) => q.t - p.t);
  function editHTML() {
    const nowT = S.active ? el() : (S.log.length ? S.log[0].t : 0);
    return `<div class="cbEdit"><div class="cbEdH">Add a missed entry</div>
      <div class="cbEdR cbEdAdd"><input type="time" step="1" value="${hms(nowT)}" data-en="t" aria-label="Time"><button type="button" class="add" data-lv="add">＋ Add</button><textarea rows="2" maxlength="200" placeholder="What happened, e.g. glucose 2.1, dextrose given" data-en="text" aria-label="What happened"></textarea></div>
      <div class="cbEdH">Entries (oldest first). Changes save straight away.</div>
      ${S.log.map((x, i) => [x, i]).reverse().map(([x, i]) => `<div class="cbEdR"><input type="time" step="1" value="${hms(x.t)}" data-i="${i}" data-ef="t" aria-label="Time"><button type="button" data-lv="del" data-i="${i}" aria-label="Delete entry">🗑</button><textarea rows="2" maxlength="200" data-i="${i}" data-ef="text" aria-label="Entry">${esc(x.text)}</textarea></div>`).join('') || '<p class="small">No entries yet.</p>'}</div>`;
  }
  function refreshLog() { save(); const l = root.querySelector('#cbLog'); if (l) l.innerHTML = logHTML(); }
  function viewLog(edit) {
    const v = document.createElement('div'); v.className = 'cbLV'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', 'Event log');
    let mode = !!edit;
    const draw = () => {
      const y = v.querySelector('.body') ? v.querySelector('.body').scrollTop : 0;
      v.innerHTML = `<header><h3>${mode ? 'Edit log' : 'Event log'}</h3>${mode ? '' : '<button type="button" class="cbB" data-lv="copy">Copy</button>'}<button type="button" class="cbB" data-lv="mode">${mode ? '✓ Done' : '✏️ Edit'}</button><button type="button" class="cbB" data-lv="close">✕</button></header><div class="body">${mode ? editHTML() : logHTML()}</div>`;
      v.querySelector('.body').scrollTop = y;
    };
    v.addEventListener('click', e => {
      const b = e.target.closest('[data-lv]'); if (!b) return; const k = b.dataset.lv;
      if (k === 'close') { v.remove(); return; }
      if (k === 'copy') { copyLog(b); return; }
      if (k === 'mode') { mode = !mode; draw(); return; }
      if (k === 'del') { const x = S.log[+b.dataset.i]; if (x && confirm('Delete this entry?\n\n' + clock(x.t) + '  ' + x.text)) { S.log.splice(+b.dataset.i, 1); refreshLog(); draw(); } return; }
      if (k === 'add') {
        const ti = v.querySelector('[data-en=t]'), te = v.querySelector('[data-en=text]'), text = te.value.trim(), t = fromHms(ti.value);
        if (!text) { te.focus(); return; } if (t == null) { ti.focus(); return; }
        const x = { t, text, ev: S.ev || 1, cy: 0, ed: 'added' }; placeAt(x); S.log.push(x); sortLog(); refreshLog(); draw();
      }
    });
    v.addEventListener('change', e => {
      const t = e.target; if (!t.dataset.ef) return; const x = S.log[+t.dataset.i]; if (!x) return;
      if (t.dataset.ef === 'text') { const val = t.value.trim(); if (!val || val === x.text) { t.value = x.text; return; } x.text = val; if (!x.ed) x.ed = 'edited'; refreshLog(); return; }
      const nt = fromHms(t.value); if (nt == null || nt === x.t) return;
      x.t = nt; if (!x.ed) x.ed = 'edited'; placeAt(x); sortLog(); refreshLog(); draw();
    });
    draw(); document.body.appendChild(v);
  }
  const evCyc = () => S.cycle - (S.evC0 || 1) + 1;
  const cycLabel = () => ((S.ev || 1) > 1 ? 'Event ' + S.ev + ' · ' : '') + 'Cycle ' + evCyc();

  // ---------- actions ----------
  function startCode() {
    S = fresh(); S.active = true; S.start = now(); S.cycleStart = now(); S.cycle = 1; S.mute = false;
    log('Code started. Start CPR.'); beep(880, 120, 2); keepAwake(); renderAll();
  }
  function endCode() {
    if (!confirm('End this code? The timer stops and the log stays on screen until you start a new code.')) return;
    log('Code ended.'); S.active = false; save(); try { wake && wake.release(); } catch (e) {} renderAll(); localStorage.removeItem(KEY);
  }
  function setRhythm(r, atCheck) {
    if (!S.active) return;
    const prev = S.rhythm; S.rhythm = r;
    if (atCheck || S.awaiting) {
      log(`Rhythm check, cycle ${evCyc()}: ${RH[r]}`);
      S.awaiting = false; S.done = {};
      if (r === 'ROSC') { S.rosc = true; S.roscAt = el(); log('ROSC. Start post-arrest care.'); }
      else { S.rosc = false; S.cycle += 1; S.cycleStart = now(); log(`Cycle ${evCyc()}: resume CPR${shockable(r) ? ' after the shock' : ''}.`); }
    } else if (r !== prev) {
      log(`Rhythm: ${RH[r]}`);
      if (r === 'ROSC') { S.rosc = true; S.roscAt = el(); S.done = {}; log('ROSC. Start post-arrest care.'); }
    }
    save(); renderAll();
  }
  function reArrest() { S.rosc = false; S.roscAt = null; S.rhythm = null; S.awaiting = false; S.ev = (S.ev || 1) + 1; S.cycle += 1; S.evC0 = S.cycle; S.cycleStart = now(); S.done = {}; log(`Re-arrest (event ${S.ev}). CPR restarted.`); save(); renderAll(); }
  function act(k) {
    if (!S.active) return;
    if (k === 'shock') { S.shocks += 1; S.shockCycle = S.cycle; log(`Shock ${S.shocks} given${W() ? ': ' + joules(S.shocks) : ''}. Resume CPR now.`); }
    if (k === 'epi') { S.epiCycle = S.cycle; S.epi.push(el()); const e = epi(); log(`Epinephrine dose ${S.epi.length}${e ? ': ' + fx(e.mg) + ' mg (' + fx(e.ml) + ' mL)' : ''}`); }
    if (k === 'amio') { if (S.amio >= 3) return; S.aaCycle = S.cycle; S.amio += 1; const a = amio(); log(`Amiodarone dose ${S.amio}${a ? ': ' + fx(a.mg) + ' mg (' + fx(a.ml) + ' mL)' : ''}`); }
    if (k === 'lido') { S.aaCycle = S.cycle; S.lido += 1; const l = lido(); log(`Lidocaine dose ${S.lido}${l ? ': ' + fx(l.mg) + ' mg (' + fx(l.ml) + ' mL)' : ''}`); }
    if (k === 'access') { S.access = !S.access; log(S.access ? 'IV/IO access in place.' : 'IV/IO access lost.'); }
    if (k === 'airway') { S.airway = !S.airway; log(S.airway ? 'Advanced airway placed: 1 breath every 2–3 s, continuous compressions.' : 'Advanced airway removed: back to 15:2.'); }
    save(); renderAll();
  }

  // ---------- which actions apply now ----------
  const sinceEpiS = () => S.epi.length ? el() - S.epi[S.epi.length - 1] : null;
  const arrest = () => S.active && !S.rosc && !!S.rhythm;
  const showShock = () => arrest() && shockable(S.rhythm);
  const showEpi = () => arrest() && (!shockable(S.rhythm) || S.shocks >= 2);
  const showAA = () => arrest() && shockable(S.rhythm) && S.shocks >= 3;
  const dueShock = () => showShock() && S.shockCycle !== S.cycle;
  const shockedNow = () => S.shockCycle === S.cycle;
  const dueEpi = () => showEpi() && (shockable(S.rhythm)
    ? shockedNow() && S.shocks % 2 === 0 && S.epiCycle !== S.cycle && S.aaCycle !== S.cycle
    : (S.epi.length === 0 || sinceEpiS() >= 180));
  // antiarrhythmic: first dose after the 3rd shock, then after every 2nd shock (max 3 amiodarone doses)
  const dueAA = () => showAA() && shockedNow() && S.shocks % 2 === 1 && S.aaCycle !== S.cycle && S.epiCycle !== S.cycle && S.amio < 3;

  // ---------- guidance for this cycle ----------
  function todo() {
    const items = [];
    const sinceEpi = S.epi.length ? el() - S.epi[S.epi.length - 1] : null;
    const epiDue = S.epi.length === 0 || sinceEpi >= 180;
    const e = epi(), a = amio(), l = lido();
    const nEpi = () => `<b>epinephrine</b> ${D(e, '0.01 mg/kg')}${W() ? ' (0.01 mg/kg)' : ''} IV/IO (1:10,000)`;
    const nAA = () => (S.amio < 3 ? `<b>amiodarone</b> ${D(a, '5 mg/kg')}${W() ? ' (5 mg/kg)' : ''}, <i>or</i> ` : '') + `<b>lidocaine</b> ${D(l, '1 mg/kg')}${W() ? ' (1 mg/kg)' : ''}`;
    if (S.rosc) {
      return [
        ['o2', 'Oxygen: aim SpO₂ 94–99%. Avoid too much oxygen.'],
        ['vent', 'Ventilate to normal CO₂ (check ETCO₂ / blood gas). Avoid over-ventilating.'],
        ['bp', 'Blood pressure: keep systolic and mean BP above the 10th percentile for age. Fluids 10–20 mL/kg and/or vasoactive infusion.'],
        ['glu', 'Check glucose and treat low glucose.'],
        ['temp', 'Temperature: if comatose, targeted temperature management (32–34 °C then 36–37.5 °C, or 36–37.5 °C throughout); avoid fever above 37.5 °C.'],
        ['ecg', '12-lead ECG, blood gas, electrolytes; look for the cause.'],
        ['sz', 'Watch for seizures; plan transfer to PICU.'],
      ];
    }
    if (!S.rhythm) {
      items.push(['cpr', 'Start high-quality CPR now and attach the monitor/defibrillator pads.', true]);
      items.push(['rh', 'Check the rhythm: tap it below, or type it.', true]);
      items.push(['acc', 'Get IV or IO access (see the IO tab).']);
      return items;
    }
    if (shockable(S.rhythm)) {
      const n = S.shocks + 1;
      if (S.shockCycle !== S.cycle) items.push(['shock', `⚡ Shock ${n} now: ${W() ? '<b class="d">' + joules(n) + '</b>' : '(enter weight)'}. Then resume CPR immediately; no pulse check.`, true]);
      else items.push(['shockdone', `✓ Shock ${S.shocks} given. Resume CPR immediately; no pulse check.`]);
      items.push(['cpr', 'High-quality CPR for 2 minutes. Minimise pauses.']);
      if (!S.access) items.push(['acc', 'Get IV or IO access (see the IO tab).']);
      if (dueEpi()) items.push(['epi', `💉 Epinephrine ${D(e, '0.01 mg/kg')}${W() ? ' (0.01 mg/kg)' : ''} IV/IO (1:10,000) now, after shock ${S.shocks}.`, true]);
      else if (dueAA()) items.push(['amio' + (S.amio + S.lido), `Amiodarone ${D(a, '5 mg/kg')}${W() ? ' (5 mg/kg)' : ''} (dose ${S.amio + 1} of 3), <i>or</i> lidocaine ${D(l, '1 mg/kg')}${W() ? ' (1 mg/kg)' : ''}, now after shock ${S.shocks}.`, true]);
      if (S.shocks >= 2 && S.epiCycle === S.cycle) items.push(['epiw', `✓ Epinephrine given after shock ${S.shocks}. Next drug after shock ${S.shocks + 1}: ${nAA()}.`]);
      if (S.shocks >= 3 && S.aaCycle === S.cycle) items.push(['aaw', `✓ Antiarrhythmic given after shock ${S.shocks}. Next drug after shock ${S.shocks + 1}: ${nEpi()}.`]);
      if (S.shocks >= 1 && !dueEpi() && !dueAA() && S.epiCycle !== S.cycle && S.aaCycle !== S.cycle) {
        const nx = S.shockCycle === S.cycle ? S.shocks + 1 : S.shocks + 1;
        items.push(['nextdrug', nx <= 2 || nx % 2 === 0 ? `Next drug after shock ${Math.max(nx, 2)}: ${nEpi()}.` : `Next drug after shock ${nx}: ${nAA()}.`]);
      }
      items.push(['air', S.airway ? 'Advanced airway in: 1 breath every 2–3 s, continuous compressions. Check ETCO₂.' : 'Consider an advanced airway; use capnography.']);
      items.push(['hs', 'Think of reversible causes (H’s and T’s). Use the search below.']);
    } else {
      items.push(['cpr', 'High-quality CPR for 2 minutes. Minimise pauses.', true]);
      items.push(['epi', epiDue ? `💉 Epinephrine NOW ${D(e, '0.01 mg/kg')} IV/IO (1:10,000), as early as possible.` : `Epinephrine given ${mmss(sinceEpi)} ago. Next dose due in ${mmss(180 - sinceEpi)} (every 3–5 min): ${D(e, '0.01 mg/kg')}.`, epiDue]);
      if (!S.access) items.push(['acc', 'Get IV or IO access (see the IO tab).', true]);
      items.push(['air', S.airway ? 'Advanced airway in: 1 breath every 2–3 s, continuous compressions. Check ETCO₂.' : 'Manage the airway: bag-mask 15:2; consider an advanced airway; use capnography.']);
      items.push(['hs', `Look for reversible causes (H’s and T’s)${S.rhythm === 'PEA' ? '. PEA often has a treatable cause' : ''}. Use the search below.`]);
      items.push(['pulse', 'At the rhythm check: check a pulse only if there is an organised rhythm.']);
    }
    return items;
  }

  // ---------- reversible causes + drug search ----------
  const L = (o, k) => o ? `${fx(o.mg)} mg = ${fx(o.ml)} mL` : `${k} (enter weight)`;
  const calc = (k, max, conc, unit) => { const w = W(); if (!w) return null; const v = Math.min(k * w, max); return { v, ml: v / conc, unit }; };
  const Lc = (o, k) => o ? `${fx(o.v)} ${o.unit} = ${fx(o.ml)} mL` : `${k} (enter weight)`;
  const CAUSES = [
    { k: 'hyperkalemia hyperkalaemia potassium high k k+ hyper k renal kidney', t: 'Hyperkalaemia (high potassium)', i: () => [
      `<b>Calcium gluconate 10%</b>: ${Lc(calc(60, 3000, 100, 'mg'), '60 mg/kg = 0.6 mL/kg')} IV/IO (max 3 g). Push in arrest.`,
      `<b>Sodium bicarbonate</b> 1 mEq/kg: 4.2% ${Lc(calc(1, 50, 0.5, 'mEq'), '2 mL/kg')} (infants), or 8.4% ${Lc(calc(1, 50, 1, 'mEq'), '1 mL/kg')}. Flush the line between calcium and bicarbonate.`,
      `<b>Insulin with glucose</b>: regular insulin 0.1 unit/kg (max 10 units) with dextrose 0.5 g/kg = D10 ${W() ? fx(Math.min(5 * W(), 250)) + ' mL' : '5 mL/kg'}. Insulin is not on the cart. Check glucose often.`,
      'Stop all potassium. After ROSC: salbutamol nebuliser; consider dialysis.'] },
    { k: 'hypokalemia hypokalaemia potassium low k low k+', t: 'Hypokalaemia (low potassium)', i: () => [
      'Give potassium (not on the crash cart). Check magnesium too.',
      `If torsades: <b>magnesium sulphate 10%</b> ${Lc(calc(50, 2000, 100, 'mg'), '50 mg/kg')} IV/IO.`] },
    { k: 'hypoglycemia hypoglycaemia glucose sugar low sugar dextrose', t: 'Hypoglycaemia (low glucose)', i: () => [
      `<b>Dextrose 10%</b>: ${W() ? fx(Math.min((M() != null && M() < 1 ? 2 : 5) * W(), 250)) + ' mL' : '5 mL/kg (newborn 2 mL/kg)'} IV/IO. Recheck glucose in 15 min.`,
      'No D10? Mix 1 mL D50 + 4 mL sterile water or NS = 5 mL D10.'] },
    { k: 'hypovolemia hypovolaemia bleeding haemorrhage hemorrhage dehydration shock fluid volume', t: 'Hypovolaemia (low volume / bleeding)', i: () => [
      `<b>Isotonic fluid bolus</b> 10–20 mL/kg (balanced crystalloid such as Ringer's lactate preferred, or NS): ${W() ? Math.round(Math.min(10 * W(), 1000)) + '–' + Math.round(Math.min(20 * W(), 1000)) + ' mL' : '10–20 mL/kg'}, rapidly; reassess after each bolus. Heart disease or poor heart function: 5–10 mL/kg.`,
      'Bleeding: blood products early; control the bleeding.'] },
    { k: 'hypoxia hypoxaemia oxygen airway tube dope ventilation', t: 'Hypoxia', i: () => [
      '100% oxygen; check chest rise and ETCO₂.',
      'Tube problem? DOPE: Displacement, Obstruction, Pneumothorax, Equipment failure.'] },
    { k: 'acidosis hydrogen h+ ph bicarbonate bicarb metabolic', t: 'Hydrogen ion (acidosis)', i: () => [
      'Effective ventilation and CPR first.',
      `If severe metabolic acidosis or prolonged arrest: <b>sodium bicarbonate</b> 1 mEq/kg: 4.2% ${Lc(calc(1, 50, 0.5, 'mEq'), '2 mL/kg')} or 8.4% ${Lc(calc(1, 50, 1, 'mEq'), '1 mL/kg')}.`] },
    { k: 'hypothermia cold temperature drowning', t: 'Hypothermia', i: () => ['Measure core temperature; actively rewarm.', 'Give epinephrine and shocks as in the standard algorithm while rewarming.'] },
    { k: 'tension pneumothorax pneumo chest air lung', t: 'Tension pneumothorax', i: () => ['Needle decompression now (2nd intercostal space mid-clavicular line, or 4th–5th space anterior axillary line).', 'Then chest drain.'] },
    { k: 'tamponade pericardial effusion cardiac', t: 'Cardiac tamponade', i: () => ['Pericardiocentesis (ultrasound-guided if possible).', 'Fluid bolus while preparing.'] },
    { k: 'toxins poison overdose ingestion opioid morphine fentanyl narcotic naloxone', t: 'Toxins: opioid', i: () => [`<b>Naloxone</b>: ${Lc(calc(0.1, 2, 0.4, 'mg'), '0.1 mg/kg')} IV/IO (max 2 mg). CPR continues.`] },
    { k: 'toxins tca tricyclic sodium channel amitriptyline overdose wide qrs', t: 'Toxins: tricyclic / sodium-channel blockers', i: () => [`<b>Sodium bicarbonate</b> 1–2 mEq/kg: 8.4% ${Lc(calc(1, 50, 1, 'mEq'), '1 mL/kg')} per 1 mEq/kg. Call poison centre.`] },
    { k: 'toxins calcium channel blocker amlodipine verapamil nifedipine beta blocker propranolol', t: 'Toxins: calcium-channel or beta blockers', i: () => [`<b>Calcium gluconate 10%</b> ${Lc(calc(60, 3000, 100, 'mg'), '0.6 mL/kg')} IV/IO.`, 'Glucagon or high-dose insulin per toxicology (not on the cart). Call poison centre.'] },
    { k: 'thrombosis pulmonary embolism pe clot coronary', t: 'Thrombosis (pulmonary or coronary)', i: () => ['Consider thrombolysis with specialist advice.'] },
    { k: 'torsades magnesium polymorphic long qt', t: 'Torsades de pointes', i: () => [`<b>Magnesium sulphate 10%</b> ${Lc(calc(50, 2000, 100, 'mg'), '50 mg/kg')} IV/IO (max 2 g), push in arrest.`] },
    { k: 'anaphylaxis allergy allergic', t: 'Anaphylaxis', i: () => [`Arrest dose epinephrine IV/IO: ${L(epi(), '0.01 mg/kg')} (1:10,000), every 3–5 min.`, `Fluid bolus 10–20 mL/kg: ${W() ? Math.round(Math.min(10 * W(), 1000)) + '–' + Math.round(Math.min(20 * W(), 1000)) + ' mL' : '10–20 mL/kg'}; reassess after each bolus.`] },
  ];
  function drugHits(q) {
    const w = W(); const out = [];
    PEG.DRUGS.forEach(g => g.items.forEach(x => {
      const hay = (x.n + ' ' + x.c + ' ' + PEG.alias(x.n)).toLowerCase();
      if (!q.split(/\s+/).every(t => hay.includes(t))) return;
      let line = x.dose;
      if (w) { let k = x.k; if (x.id === 'dex' && M() != null && M() < 1) k = 0.2; let v = Math.min(Math.max(k * w, x.min || 0), x.max); line = `<b>${fx(v)} ${x.u}</b> = ` + x.p.map(p => `<b>${fx(v / p[0])} mL</b>${p[1] ? ' of ' + p[1] : ''}`).join(' or ') + ` <span class="small">(${x.dose}, max ${fx(x.max)} ${x.u})</span>`; }
      out.push(`<div class="cbCard"><h3>${esc(x.n)}</h3><div class="small">${esc(x.c)}</div><p style="margin:6px 0 0">${line}</p></div>`);
    }));
    return out;
  }
  function search(q) {
    q = q.trim().toLowerCase();
    const box = root.querySelector('#cbRes'); if (!box) return;
    if (!q) { box.innerHTML = ''; return; }
    const words = q.split(/\s+/);
    const hits = CAUSES.filter(c => words.every(wd => (c.k + ' ' + c.t.toLowerCase()).includes(wd)));
    const html = hits.map(c => `<div class="cbCard"><h3>${c.t}</h3><ul style="margin:0;padding-left:20px">${c.i().map(x => `<li style="margin-bottom:6px">${x}</li>`).join('')}</ul></div>`);
    box.innerHTML = html.length ? html.join('') : `<p class="small">Nothing found for “${esc(q)}”. Try e.g. potassium, glucose, opioid, bleeding, tension.</p>`;
  }

  // ---------- rendering ----------
  let lastSec = -1;
  function rhButtons(sel) {
    return `<div class="cbRh">${['VF', 'pVT', 'PEA', 'ASY', 'ROSC'].map(r => `<button type="button" data-rh="${r}" class="${shockable(r) ? 'shk ' : ''}${sel === r ? 'sel' : ''}">${RH[r]}${shockable(r) ? ' ⚡' : ''}</button>`).join('')}</div>`;
  }
  function renderAll() {
    const w = W();
    if (!S.active && !S.log.length) {
      root.innerHTML = `<div class="cb">
        <div class="cbStart${w ? ' ok' : ''}">
          <label class="cbSW"><span>${w ? 'Weight' : '<b>Child\'s weight</b>'}</span><span class="cbSI"><input id="cbW" inputmode="decimal" placeholder="e.g. 12" value="${w ? fx(w) : ''}" aria-label="Weight in kg"> kg</span></label>
          <button type="button" class="cbB go cbGo" data-a="start">▶ Start code</button>
        </div>
        ${searchCard()}
        <p class="small">Decision support only. Based on PALS (AHA/AAP 2025). Follow the code leader.</p></div>`;
      bindStatic(); fsRender(); return;
    }
    const items = todo(); if (S.shockCycle === S.cycle) S.done.shockdone = true; { const given = !!(S.epi.length && !dueEpi()); if (!shockable(S.rhythm)) S.done.epi = given; S.done.epiw = shockable(S.rhythm) ? S.epiCycle === S.cycle : given; S.done.aaw = S.aaCycle === S.cycle; }
    const sinceEpi = S.epi.length ? el() - S.epi[S.epi.length - 1] : null;
    const pick = S.active && !S.role;
    root.innerHTML = `<div class="cb${pick ? ' pick' : ''}">
      ${w ? '' : `<div class="cbWarn"><b>No weight entered: doses can't be shown.</b> <label>kg <input id="cbW" inputmode="decimal" placeholder="e.g. 12"></label></div>`}
      <div class="cbClock" id="cbClock">
        <div class="cbRow"><span class="cbSmall">Started <b>${clock(0)}</b><span class="cbTot"> · Code time <b id="cbTotal">0:00</b></span></span><span class="cbSmall" id="cbCyc"></span></div>
        <div class="cbRow"><span class="cbBig" id="cbTimer">0:00</span><span class="cbPhase" id="cbPhase"></span></div>
        <div class="cbProg"><i id="cbBar"></i></div>
        <div class="cbBtns">${S.active ? `<button type="button" class="cbB" data-a="mute">${S.mute ? '🔇 Sound off' : '🔊 Sound on'}</button><button type="button" class="cbB" data-a="end">■ End code</button>${S.fsOff === S.cycle ? '<button type="button" class="cbB go" data-a="fson">⛶ Focus view</button>' : ''}${S.role ? `<button type="button" class="cbB" data-a="role">${S.role === 'lead' ? '👤 Team leader' : '📝 Recorder'} · change</button>` : ''}` : `<button type="button" class="cbB" data-a="start">▶ New code</button>`}${S.rosc && S.active ? '<button type="button" class="cbB" data-a="rearrest">Re-arrest: restart CPR</button>' : ''}</div>
      </div>
      ${pick ? `<div class="cbRole"><h3>Who is using this phone?</h3><div class="small">Choose your role. The timer is already running.</div><div class="cbRoleB">
        <button type="button" data-role="lead">👤 Team leader<span>No pre-charge alert or countdown</span></button>
        <button type="button" data-role="rec">📝 Recorder<span>With pre-charge alert, voice and countdown</span></button></div></div>` : ''}
      ${S.rhythm && !rhOpen ? `<div class="cbCard cbRhMini"><span>Rhythm: <b>${RH[S.rhythm]}</b></span><button type="button" class="cbB" data-a="chgrh">Change</button></div>` : `<div class="cbCard"><h3>Rhythm now${S.rhythm ? ': ' + RH[S.rhythm] : ''}</h3>${rhButtons(S.rhythm)}
        <form class="cbType" id="cbTypeF"><input id="cbTypeI" placeholder="Or type the rhythm (e.g. VF, PEA, asystole)" autocomplete="off" aria-label="Type the rhythm"><button type="submit" class="cbB" style="flex:none">Set</button></form><div class="small" id="cbTypeMsg"></div></div>`}
      <div class="cbCard" id="cbDo"><h3>${S.rosc ? 'After ROSC: do now' : 'This cycle: do now'}</h3>
        <ul class="cbTodo">${items.map(([k, t, hot]) => `<li class="${S.done[k] ? 'done' : hot ? 'now' : ''}"><input type="checkbox" data-k="${k}" ${S.done[k] ? 'checked' : ''} aria-label="Done"><span>${t}</span></li>`).join('')}</ul>
        <div class="cbBtns" style="margin-top:12px" id="cbActs">
          ${showShock() ? (dueShock() ? `<button type="button" class="cbB red due" data-a="shock">⚡ Shock ${S.shocks + 1}: tap when given</button>` : `<button type="button" class="cbB on" data-a="shock">✓ Shock ${S.shocks} given</button>`) : ''}
          ${showEpi() ? (dueEpi() ? `<button type="button" class="cbB due" data-a="epi">💉 Epi ${S.epi.length + 1}: tap when given</button>` : `<button type="button" class="cbB on" data-a="epi">✓ Epi ${S.epi.length} given</button>`) : ''}
          ${showAA() ? `<button type="button" class="cbB ${dueAA() ? 'due' : S.amio ? 'on' : ''}" data-a="amio" ${S.amio < 3 ? '' : 'disabled'}>Amiodarone (${S.amio}/3)</button><button type="button" class="cbB ${dueAA() ? 'due' : S.lido ? 'on' : ''}" data-a="lido">Lidocaine${S.lido ? ' (' + S.lido + ')' : ''}</button>` : ''}
          ${S.active ? `<button type="button" class="cbB ${S.access ? 'on' : ''}" data-a="access">${S.access ? '✓ ' : ''}IV/IO in</button><button type="button" class="cbB ${S.airway ? 'on' : ''}" data-a="airway">${S.airway ? '✓ ' : ''}Advanced airway</button>` : ''}
        </div>
        <div class="cbStat">${showEpi() || S.epi.length ? `<div>Last epinephrine<b id="cbEpi">${S.epi.length ? '' : 'Not given'}</b></div>` : ''}${showShock() ? `<div>Next shock<b>${joules(S.shocks + 1) || 'enter weight'}</b></div>` : ''}${showEpi() ? `<div>Epinephrine dose<b>${epi() ? fx(epi().mg) + ' mg = ' + fx(epi().ml) + ' mL' : '—'}</b></div>` : ''}${showAA() ? `<div>Amiodarone dose<b>${amio() ? fx(amio().mg) + ' mg = ' + fx(amio().ml) + ' mL' : '—'}</b></div>` : ''}</div>
      </div>
      ${searchCard()}
      <div class="cbCard"><h3>Event log</h3><div class="cbLogG" id="cbLog">${logHTML()}</div>
        <div class="cbBtns" style="margin-top:10px"><button type="button" class="cbB" data-a="viewlog">View log</button><button type="button" class="cbB" data-a="editlog">✏️ Edit log</button><button type="button" class="cbB" data-a="copy">Copy log</button></div></div>
      <div class="cbCard"><h3>High-quality CPR</h3><ul style="margin:0;padding-left:20px;font-size:15px">
        <li>Rate 100–120 per minute; full chest recoil; pauses under 10 seconds.</li>
        <li><b>Infants (under 1 year):</b> depth at least ⅓ of the chest, about 4 cm. Use the <b>two-thumb encircling-hands technique</b>, or the <b>heel of one hand</b> if you cannot encircle the chest. The 2-finger technique is no longer recommended. Check the pulse at the brachial artery.</li>
        <li><b>Children (1 year to puberty):</b> depth at least ⅓ of the chest, about 5 cm. Heel of one or two hands. Check the pulse at the carotid or femoral artery.</li>
        <li><b>Adolescents:</b> 5–6 cm.</li>
        <li>${S.airway ? 'Advanced airway: 1 breath every 2–3 seconds (20–30 per minute) with continuous compressions.' : 'No advanced airway: 15 compressions to 2 breaths (two rescuers); 30:2 if alone.'}</li>
        <li>Switch compressors every 2 minutes (the timer tells you when).</li>
        <li>Arterial line in place: aim for diastolic BP ≥ 25 mmHg (infants) or ≥ 30 mmHg (children). Intubated: ETCO₂ ≥ 20 mmHg is linked to better survival.</li></ul></div>
      <p class="small">Decision support only. Based on PALS (AHA/AAP 2025). Follow the code leader.</p></div>`;
    bindStatic(); tick(); fsRender();
  }
  function searchCard() {
    return `<div class="cbCard"><h3>Search reversible causes</h3>
      <div class="cbType" style="margin-top:0"><input id="cbQ" placeholder="e.g. potassium, glucose, opioid, bleeding" autocomplete="off" aria-label="Search reversible causes"></div>
      <div class="cbChips">${['High potassium', 'Low glucose', 'Hypovolaemia', 'Hypoxia', 'Acidosis', 'Tension', 'Tamponade', 'Opioid', 'Tricyclic', 'Torsades', 'Hypothermia', 'Anaphylaxis'].map(c => `<button type="button" data-q="${c}">${c}</button>`).join('')}</div>
      <div class="cbRes" id="cbRes"></div></div>`;
  }
  function bindStatic() { const lg = root.querySelector('#cbLog'); if (lg) lg.scrollTop = lg.scrollHeight;
    const wI = root.querySelector('#cbW');
    if (wI) wI.addEventListener('change', () => { const main = document.getElementById('w'); main.value = wI.value; main.dispatchEvent(new Event('input')); });
    const q = root.querySelector('#cbQ'); if (q) { q.value = lastQ; q.addEventListener('input', () => { lastQ = q.value; search(q.value); }); search(lastQ); }
    const f = root.querySelector('#cbTypeF');
    if (f) f.addEventListener('submit', e => { e.preventDefault(); const v = root.querySelector('#cbTypeI').value; const r = parseRhythm(v); const m = root.querySelector('#cbTypeMsg'); if (!r) { m.textContent = 'Not recognised. Try VF, VT, PEA, asystole or ROSC.'; return; } rhOpen = false; setRhythm(r, S.awaiting); goDo(); });
  }
  let lastQ = '', rhOpen = false;
  // Scroll so an element sits just below the sticky header and tabs.
  function goEl(d) { if (!d) return; let off = 8; ['bar', 'tabs'].forEach(id => { const el = document.getElementById(id); if (el && getComputedStyle(el).position === 'sticky') off += el.getBoundingClientRect().height; }); window.scrollTo({ top: d.getBoundingClientRect().top + scrollY - off, behavior: 'smooth' }); }
  const goDo = () => setTimeout(() => goEl(root.querySelector('#cbDo')), 60);
  // After starting: timer at the top, rhythm choice right below (a missing-weight warning stays in view).
  const goStart = () => setTimeout(() => goEl(root.querySelector('.cbRole') || root.querySelector('.cb > .cbWarn') || root.querySelector('#cbClock')), 60);
  root.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.role) { S.role = b.dataset.role; log('This phone: ' + (S.role === 'lead' ? 'team leader' : 'recorder') + '.'); save(); renderAll(); goStart(); return; }
    if (b.dataset.rh) { rhOpen = false; setRhythm(b.dataset.rh, S.awaiting); goDo(); return; }
    if (b.dataset.q) { lastQ = b.dataset.q.toLowerCase().replace('high potassium', 'potassium high').replace('low glucose', 'glucose'); const q = root.querySelector('#cbQ'); q.value = lastQ; search(lastQ); return; }
    const a = b.dataset.a; if (!a) return;
    if (a === 'role') { S.role = null; save(); renderAll(); goStart(); return; }
    if (a === 'fson') { S.fsOff = null; save(); renderAll(); return; }
    if (a === 'start') { primeSpeech(); if (S.active && !confirm('Start a new code? The current log will be cleared.')) return; startCode(); goStart(); }
    else if (a === 'end') endCode();
    else if (a === 'mute') { S.mute = !S.mute; save(); renderAll(); }
    else if (a === 'rearrest') reArrest();
    else if (a === 'chgrh') { rhOpen = true; renderAll(); }
    else if (a === 'copy') copyLog(b);
    else if (a === 'viewlog') viewLog();
    else if (a === 'editlog') viewLog(true);
    else act(a);
  });
  root.addEventListener('change', e => {
    const c = e.target.closest('input[data-k]'); if (!c) return;
    const k = c.dataset.k;
    if (c.checked && S.active) {
      // ticking an action item records it (and it goes into the log)
      if (k === 'shock' && dueShock()) { S.done.shockdone = true; act('shock'); return; }
      if (k === 'epi' && dueEpi()) { act('epi'); return; }
      if (/^amio\d/.test(k) && dueAA()) { act('amio'); return; }
      if (k === 'acc' && !S.access) { S.done.acc = true; act('access'); return; }
    }
    S.done[k] = c.checked; save(); c.closest('li').className = c.checked ? 'done' : '';
  });

  // ---------- full-screen countdown and rhythm check ----------
  const ov = document.createElement('div'); ov.className = 'cbOv'; ov.hidden = true; ov.setAttribute('role', 'alertdialog'); document.body.appendChild(ov);
  ov.addEventListener('click', e => { if (e.target.closest('[data-a=prehide]')) { S.preHide = S.cycle; ov.hidden = true; ov.dataset.k = ''; return; } const b = e.target.closest('button[data-rh]'); if (b) { ov.hidden = true; rhOpen = false; setRhythm(b.dataset.rh, true); goDo(); } });
  function preJ() { const n = S.shocks + 1, k = jkg(n), w = W(); if (!w) return { big: k + ' J/kg', small: 'Shock ' + n + ' · enter weight for joules', say: k + ' joules per kilogram' }; const j = Math.min(Math.round(k * w), 360); return { big: j + ' J', small: 'Shock ' + n + ' · ' + k + ' J/kg' + (j === 360 ? ' · defibrillator maximum' : ''), say: j + ' joules' }; }
  function speak(t) { if (S.mute) return; try { const ss = window.speechSynthesis; if (!ss) return; ss.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = 0.95; u.volume = 1; ss.speak(u); } catch (e) {} }
  function primeSpeech() { try { const ss = window.speechSynthesis; if (ss && !primeSpeech.done) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; ss.speak(u); primeSpeech.done = true; } } catch (e) {} }
  function showOverlay(kind, n, over) {
    ov.classList.toggle('pre', kind === 'pre');
    if (kind === 'pre') { if (ov.dataset.k !== 'pre' || ov.hidden) { const p = preJ(); ov.innerHTML = `<h2>⚡ PRE-CHARGE NOW</h2><div class="j">${p.big}</div><p><b>${p.small}</b></p><p>Charge the defibrillator now. Next compressor ready.<br>If the rhythm is not shockable at the check, disarm safely.</p><p>Rhythm check in <b id="cbPreN">${n}</b> s</p><button type="button" data-a="prehide">Hide</button>`; } ov.hidden = false; const e = ov.querySelector('#cbPreN'); if (e) e.textContent = n; ov.dataset.k = 'pre'; return; }
    if (kind === 'cd') { ov.hidden = false; ov.innerHTML = `<h2>Get ready to switch</h2><div class="n">${n}</div><p>Next compressor in position. Defibrillator charged.</p>`; }
    else if (kind === 'chk') {
      if (ov.dataset.k !== 'chk' || ov.hidden) ov.innerHTML = `<h2>STOP: rhythm check<br>switch compressors</h2><p>Pause under 10 seconds · <b id="cbOver">0 s</b></p>${rhButtons('')}<p style="font-size:14px">Tap the rhythm to start the next cycle.</p>`;
      ov.hidden = false; const o = ov.querySelector('#cbOver'); if (o) o.textContent = Math.floor(over) + ' s';
    } else ov.hidden = true;
    ov.dataset.k = kind || '';
  }

  const FS_WEIGHT = true;
  // ---------- focus screens: role → rhythm → (weight) → this cycle's interventions ----------
  const fsCss = document.createElement('style');
  fsCss.textContent = `
.cbFs{position:fixed;inset:0;z-index:60;background:var(--bg);color:var(--ink);display:flex;flex-direction:column;overscroll-behavior:contain}
.cbFs[hidden]{display:none}
.cbFs .fsMain{flex:1;overflow:auto;padding:max(14px,env(safe-area-inset-top)) 16px 16px;display:flex;flex-direction:column;gap:12px}
.cbFs h2{margin:0;font-size:clamp(22px,6.5vw,30px);line-height:1.2}
.cbFs .fsSub{margin:-4px 0 0;color:var(--mute);font-size:15px}
.cbFs .fsHd{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.cbFs .fsHd h2{flex:1;min-width:8em;font-size:clamp(19px,5.5vw,24px)}
.cbFs .fsSm{font:inherit;font-weight:700;font-size:14px;min-height:40px;padding:6px 12px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink);cursor:pointer}
.cbFs .fsBig{display:grid;gap:12px}
.cbFs .fsBig button{font:inherit;font-weight:800;font-size:22px;min-height:84px;border-radius:16px;border:3px solid var(--line);background:var(--bg);color:var(--ink);cursor:pointer;padding:10px}
.cbFs .fsBig button span{display:block;font-size:14px;font-weight:600;color:var(--mute);margin-top:4px}
.cbFs .fsBig.two{grid-template-columns:1fr 1fr}
.cbFs .fsBig button.lead{border-color:#1d4ed8}.cbFs .fsBig button.rec{border-color:#b42318}
.cbFs .fsBig button.shk{border-color:#b42318;background:#fde8e8;color:#111}
.cbFs .fsW{display:flex;align-items:center;gap:10px;font-size:22px;font-weight:700}
.cbFs .fsW input{font:inherit;font-size:34px;font-weight:800;width:5em;padding:10px 14px;border:2px solid var(--line);border-radius:14px;background:var(--bg);color:var(--ink);text-align:center}
.cbFs .fsGo{background:#1e7a3c!important;border-color:#1e7a3c!important;color:#fff!important}
.cbFs .fsList{display:grid;gap:10px}
.cbFs .fsI{display:block;width:100%;text-align:left;font:inherit;font-size:18px;line-height:1.35;padding:14px 16px;border-radius:14px;border:2px solid var(--line);background:var(--panel);color:var(--ink);cursor:pointer}
.cbFs .fsI.now{border-color:#b42318;border-left-width:8px;background:var(--warnbg)}
.cbFs .fsI .tap{display:block;margin-top:6px;font-size:13px;font-weight:700;color:var(--mute)}
.cbFs .fsI .two{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}
.cbFs .fsI .two button{font:inherit;font-weight:800;font-size:16px;min-height:52px;border-radius:12px;border:2px solid #b42318;background:var(--bg);color:var(--ink);cursor:pointer}
.cbFs .fsI.focus{border-color:#b42318;border-width:3px;animation:fsPulse 1.6s ease-in-out infinite}
@keyframes fsPulse{0%,100%{background:#fff1f1;box-shadow:0 0 0 0 rgba(180,35,24,.0)}50%{background:#ffc9c9;box-shadow:0 0 0 6px rgba(180,35,24,.18)}}
@media(prefers-reduced-motion:reduce){.cbFs .fsI.focus{animation:none;background:#ffd9d9}}
.cbFs .fsI.focus,.cbFs .fsI.focus *{color:#111}
.cbFs .fsI.rest{opacity:.75}
.cbFs .fsI.fade{animation:fsFade 3s linear forwards;pointer-events:none;text-decoration:line-through}
@keyframes fsFade{0%{opacity:.45}100%{opacity:0}}
.cbFs .fsPrep{border:2px dashed var(--line);border-radius:14px;padding:12px 16px;font-size:17px}
.cbFs .fsPrep.only{border-style:solid;border-color:#1d4ed8}
.cbFs .fsPrep h3{margin:0 0 6px;font-size:18px}.cbFs .fsPrep ul{margin:0;padding-left:20px}.cbFs .fsPrep li{margin:6px 0}
.cbFs .fsAll{font-size:17px;font-weight:700;color:#1e7a3c}
.cbFs b.d{white-space:nowrap}
.cbFs .fsClock{background:#111418;color:#fff;padding:12px 16px;padding-bottom:max(12px,env(safe-area-inset-bottom));display:grid;grid-template-columns:auto 1fr;gap:4px 16px;align-items:center}
.cbFs .fsClock.pre{background:#f8b4b4;color:#111}.cbFs .fsClock.cd,.cbFs .fsClock.chk{background:#b42318}.cbFs .fsClock.rosc{background:#1e7a3c}
.cbFs .fsT{font-size:clamp(48px,16vw,72px);font-weight:900;font-variant-numeric:tabular-nums;line-height:1;grid-row:span 2}
.cbFs .fsClock.lead .fsT,.cbFs .fsClock.lead .fsBar{display:none}.cbFs .fsClock:not(.lead) .fsChk{display:none}
.cbFs .fsChk{grid-column:1/-1;font:inherit;font-weight:800;font-size:19px;min-height:60px;border-radius:14px;border:0;background:#b42318;color:#fff;cursor:pointer;margin-top:6px}
.cbFs .fsP{font-weight:800;font-size:17px}.cbFs .fsS{font-size:14px;opacity:.9}
.cbFs .fsBar{grid-column:1/-1;height:8px;border-radius:4px;background:rgba(255,255,255,.25);overflow:hidden}.cbFs .fsBar i{display:block;height:100%;background:#fff;width:0}`;
  document.head.appendChild(fsCss);
  const fs = document.createElement('div'); fs.className = 'cbFs'; fs.hidden = true; fs.setAttribute('role', 'dialog'); document.body.appendChild(fs);
  const fading = {};       // key -> { t, html, i } : tapped interventions fading out over 5 s
  let fsKey = '';
  const PREP = k => k === 'nextdrug' || k === 'pulse' || k === 'epiw' || k === 'aaw';
  const DONE_NOTE = k => k === 'shockdone';
  function fsStep() {
    if (!S.active) return '';
    if (!S.role) return 'role';
    if (!S.rhythm || S.fsRh) return 'rhythm';
    if (FS_WEIGHT && !S.wAsked) return 'weight';
    if (S.fsOff === S.cycle) return '';
    return 'do';
  }
  const clockHTML = () => `<div class="fsClock" id="fsClock"><div class="fsT" id="fsT">0:00</div><div class="fsP" id="fsP"></div><div class="fsS" id="fsS"></div><div class="fsBar"><i id="fsBar"></i></div><button type="button" class="fsChk" data-fs="chk">Rhythm check: choose the next rhythm</button></div>`;
  function fsDoHTML() {
    const items = todo(), tNow = now();
    Object.keys(fading).forEach(k => { if (fading[k].cyc !== S.cycle) delete fading[k]; });
    const act = [], prep = [];
    items.forEach(([k, t, hot], i) => {
      if (fading[k]) return;
      if (DONE_NOTE(k)) return;
      if (PREP(k) || (k === 'epi' && !hot && !S.rosc && !dueEpi())) { prep.push(t); return; }
      if (S.done[k]) return;
      act.push({ k, t, hot, i });
    });
    Object.keys(fading).forEach(k => { const f = fading[k]; act.push({ k, t: f.html, i: f.i, fade: tNow - f.t }); });
    act.sort((a, b) => (b.hot ? 1 : 0) - (a.hot ? 1 : 0) || a.i - b.i);
    if (!S.rosc) {
      const lead = S.role === 'lead';
      if (shockable(S.rhythm) || S.shocks) { const p = preJ(); prep.push(lead ? `Next shock, if shockable: <b class="d">${p.big}</b> (${p.small}).` : `At 1:45: pre-charge the defibrillator to <b class="d">${p.big}</b> (${p.small}).`); }
      prep.push(lead ? 'When the recorder calls the rhythm check: pause under 10 seconds, switch compressors, then tap Rhythm check below.' : 'At 2:00: rhythm check (pause under 10 seconds) and switch compressors.');
      prep.push('Keep thinking of reversible causes (H’s and T’s).');
    }
    const live = act.filter(x => x.fade == null);
    const top = live[0];
    const cls = x => x === top ? ' focus' : ' rest';
    const rows = act.map(x => {
      if (x.fade != null) return `<div class="fsI fade" style="animation-delay:-${(x.fade / 1000).toFixed(2)}s">${x.t}</div>`;
      if (/^amio\d/.test(x.k)) return `<div class="fsI${cls(x)}">${x.t}<div class="two"><button type="button" data-fsk="${x.k}" data-fsa="amio">Amiodarone given</button><button type="button" data-fsk="${x.k}" data-fsa="lido">Lidocaine given</button></div></div>`;
      return `<button type="button" class="fsI${cls(x)}" data-fsk="${x.k}">${x === top ? '<span class="tap" style="margin:0 0 6px;color:#b42318">▶ DO THIS NOW</span>' : ''}${x.t}<span class="tap">Tap when done</span></button>`;
    }).join('');
    return `<div class="fsMain"><div class="fsHd"><h2>${S.rosc ? 'After ROSC: do now' : `Cycle ${evCyc()} · ${RH[S.rhythm]}`}</h2><button type="button" class="fsSm" data-fs="rh">Change rhythm</button><button type="button" class="fsSm" data-fs="off">Full view</button></div>
      ${live.length ? '' : `<div class="fsAll">✓ All done for this cycle.</div>`}
      <div class="fsList">${rows}</div>
      ${prep.length ? `<div class="fsPrep${live.length ? '' : ' only'}"><h3>${S.rosc ? 'Then' : 'Prepare for the next cycle'}</h3><ul>${prep.map(p => `<li>${p}</li>`).join('')}</ul></div>` : ''}
      </div>${clockHTML()}`;
  }
  function fsRender() {
    const step = fsStep();
    if (!step) { fs.hidden = true; fsKey = ''; return; }
    if (step === 'weight' && fsKey === 'weight' && !fs.hidden) return;   // keep the typed weight
    fsKey = step; fs.hidden = false;
    if (step === 'role') fs.innerHTML = `<div class="fsMain" style="justify-content:center"><h2>Who is using this phone?</h2><p class="fsSub">The code timer is already running.</p><div class="fsBig"><button type="button" class="lead" data-fsrole="lead">👤 Team leader<span>No pre-charge alert or countdown</span></button><button type="button" class="rec" data-fsrole="rec">📝 Recorder<span>With pre-charge alert, voice and countdown</span></button></div></div>${clockHTML()}`;
    else if (step === 'rhythm') fs.innerHTML = `<div class="fsMain" style="justify-content:center"><h2>${S.fsRh === 'chk' ? 'Rhythm check: what is the rhythm now?' : S.fsRh ? 'Change the rhythm' : 'What is the rhythm?'}</h2><p class="fsSub">${S.fsRh === 'chk' ? 'This starts the next cycle.' : 'Start CPR now. Attach the monitor or pads.'}</p><div class="fsBig two">${['VF', 'pVT', 'PEA', 'ASY'].map(r => `<button type="button" class="${shockable(r) ? 'shk' : ''}" data-fsrh="${r}">${RH[r]}${shockable(r) ? ' ⚡' : ''}<span>${shockable(r) ? 'Shockable' : 'Not shockable'}</span></button>`).join('')}</div><div class="fsBig"><button type="button" data-fsrh="ROSC">ROSC (pulse back)</button>${S.fsRh ? '<button type="button" data-fs="rhcancel">Cancel</button>' : ''}</div></div>${clockHTML()}`;
    else if (step === 'weight') { const w = W(); fs.innerHTML = `<div class="fsMain" style="justify-content:center"><h2>Child’s weight</h2><p class="fsSub">Doses and shock energy are worked out from this.</p><label class="fsW"><input id="fsWI" inputmode="decimal" placeholder="kg" value="${w ? fx(w) : ''}" aria-label="Weight in kg"> kg</label><div class="fsBig"><button type="button" class="fsGo" data-fs="wok">${w ? 'Confirm weight' : 'Use this weight'}</button><button type="button" data-fs="wskip">Weight unknown: continue</button></div><p class="fsSub" id="fsWMsg"></p></div>${clockHTML()}`; setTimeout(() => { const i = document.getElementById('fsWI'); if (i && !w) i.focus(); }, 50); }
    else fs.innerHTML = fsDoHTML();
    fsTick();
  }
  function fsTick() {
    if (fs.hidden) return;
    const tNow = now();
    if (fsKey === 'do' && Object.keys(fading).some(k => tNow - fading[k].t >= 3000)) { Object.keys(fading).forEach(k => { if (tNow - fading[k].t >= 3000) delete fading[k]; }); fsRender(); return; }
    const T = document.getElementById('fsT'); if (!T) return;
    const box = document.getElementById('fsClock'), P = document.getElementById('fsP'), Sx = document.getElementById('fsS'), bar = document.getElementById('fsBar');
    const real = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (S.rosc) { box.className = 'fsClock rosc'; T.textContent = 'ROSC'; P.textContent = 'Post-arrest care'; Sx.textContent = `Code ${mmss(el())} · time ${real}`; bar.style.width = '100%'; return; }
    if (S.role === 'lead') { box.className = 'fsClock lead'; P.textContent = 'Team leader · ' + cycLabel(); Sx.textContent = `Code started ${clock(0)} · time ${real}`; return; }
    const c = (tNow - S.cycleStart) / 1000; let ph = c >= CYCLE ? 'chk' : c >= CD ? 'cd' : c >= PRE ? 'pre' : 'cpr';
    box.className = 'fsClock' + (ph === 'cpr' ? '' : ' ' + ph);
    T.textContent = mmss(Math.min(c, CYCLE));
    P.textContent = ph === 'pre' ? '⚡ Pre-charge now' : ph === 'cd' ? 'Get ready to switch' : ph === 'chk' ? 'Rhythm check' : 'CPR · next check in ' + mmss(Math.max(0, CYCLE - c));
    Sx.textContent = `${cycLabel()} · Code ${mmss(el())} · time ${real}`;
    bar.style.width = Math.min(100, c / CYCLE * 100) + '%';
  }
  setInterval(fsTick, 250);
  fs.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !S.active) return;
    if (b.dataset.fsrole) { S.role = b.dataset.fsrole; log('This phone: ' + (S.role === 'lead' ? 'team leader' : 'recorder') + '.'); save(); renderAll(); return; }
    if (b.dataset.fsrh) { const r = b.dataset.fsrh; const change = S.fsRh; S.fsRh = false; setRhythm(r, change === 'chk' ? true : change ? S.awaiting : false); return; }
    const f = b.dataset.fs;
    if (f === 'rh') { S.fsRh = true; save(); fsRender(); return; }
    if (f === 'chk') { S.fsRh = 'chk'; save(); fsRender(); return; }
    if (f === 'rhcancel') { S.fsRh = false; save(); fsRender(); return; }
    if (f === 'off') { S.fsOff = S.cycle; save(); renderAll(); return; }
    if (f === 'wok') { const v = parseFloat((document.getElementById('fsWI').value || '').replace(',', '.')); if (!(v >= 0.5 && v <= 150)) { document.getElementById('fsWMsg').textContent = 'Enter a weight between 0.5 and 150 kg, or tap Weight unknown.'; return; } const main = document.getElementById('w'); if (main) { main.value = v; main.dispatchEvent(new Event('input')); } S.wAsked = true; log('Weight: ' + fx(v) + ' kg.'); save(); renderAll(); return; }
    if (f === 'wskip') { S.wAsked = true; save(); renderAll(); return; }
    const k = b.dataset.fsk; if (!k) return;
    const card = b.closest('.fsI'); const html = card.innerHTML.replace(/<span class="tap"[^>]*>.*?<\/span>/g, '').replace(/<div class="two">[\s\S]*<\/div>/, '');
    const it = todo().findIndex(x => x[0] === k);
    fading[k] = { t: now(), html, i: it < 0 ? 99 : it, cyc: S.cycle };
    S.done[k] = true;
    if (k === 'shock' && dueShock()) { S.done.shockdone = true; act('shock'); return; }
    if (k === 'epi' && dueEpi()) { act('epi'); return; }
    if (/^amio\d/.test(k) && dueAA()) { act(b.dataset.fsa === 'lido' ? 'lido' : 'amio'); return; }
    if (k === 'acc' && !S.access) { act('access'); return; }
    save(); renderAll();
  });

  // ---------- clock ----------
  function tick() {
    const clock = root.querySelector('#cbClock'); if (!clock) { dock.hidden = true; document.body.classList.remove('cbDocked'); return; }
    const total = root.querySelector('#cbTotal'), tim = root.querySelector('#cbTimer'), ph = root.querySelector('#cbPhase'), bar = root.querySelector('#cbBar'), cyc = root.querySelector('#cbCyc');
    const showDock = S.active && paneVisible() && S.role !== 'lead'; dock.hidden = !showDock; document.body.classList.toggle('cbDocked', showDock);
    if (!S.active) { clock.className = 'cbClock'; ph.textContent = 'Code ended'; total.textContent = mmss(S.log.length ? S.log[0].t : 0); showOverlay(''); return; }
    total.textContent = mmss(el());
    const eb = root.querySelector('#cbActs [data-a=epi]'); if (eb && eb.classList.contains('on') && dueEpi()) { renderAll(); return; }
    const ew = root.querySelector('.cbTodo input[data-k=epiw], .cbTodo input[data-k=epi]'); if (ew && ew.checked && dueEpi()) { renderAll(); return; }
    const epiEl = root.querySelector('#cbEpi'); if (epiEl && S.epi.length) { const last = S.epi[S.epi.length - 1]; if (S.rosc && S.roscAt != null && S.roscAt >= last) epiEl.textContent = mmss(S.roscAt - last) + ' before ROSC · stopped'; else { const s = el() - last; epiEl.textContent = mmss(s) + ' ago' + (s >= 180 ? ' · DUE' : ''); } }
    if (S.rosc) { clock.className = 'cbClock rosc'; tim.textContent = 'ROSC'; ph.textContent = 'Post-arrest care'; bar.style.width = '100%'; cyc.textContent = ''; showOverlay(''); dock.className = 'cbDock rosc'; dock.querySelector('#cbDT').textContent = 'ROSC'; dock.querySelector('#cbDP').textContent = 'Post-arrest care'; dock.querySelector('#cbDS').textContent = 'Code ' + mmss(el()); return; }
    const c = (now() - S.cycleStart) / 1000;
    cyc.textContent = cycLabel();
    tim.textContent = mmss(Math.min(c, CYCLE));
    bar.style.width = Math.min(100, c / CYCLE * 100) + '%';
    let phase = 'cpr';
    if (c >= CYCLE) phase = 'chk'; else if (c >= CD) phase = 'cd'; else if (c >= PRE) phase = 'pre';
    if (S.role === 'lead') phase = 'cpr';   // team leader: no stopwatch, pre-charge alert, switch countdown or timed rhythm check
    clock.className = 'cbClock' + (phase === 'cpr' ? '' : ' ' + phase) + (S.role === 'lead' ? ' lead' : '');
    ph.textContent = phase === 'cpr' ? (S.role === 'lead' ? 'Team leader · ' + (S.rhythm ? RH[S.rhythm] : 'check the rhythm') : S.rhythm ? 'CPR: push hard and fast' : 'CPR: check the rhythm') : phase === 'pre' ? '⚡ PRE-CHARGE ' + preJ().big + ' · next compressor ready' : phase === 'cd' ? 'Switching in ' + Math.ceil(CYCLE - c) : 'RHYTHM CHECK';
    dock.className = 'cbDock' + (phase === 'cpr' ? '' : ' ' + phase); dock.querySelector('#cbDT').textContent = mmss(Math.min(c, CYCLE)); dock.querySelector('#cbDP').textContent = ph.textContent; dock.querySelector('#cbDS').innerHTML = cycLabel() + '<br>Code ' + mmss(el());
    if (phase === 'pre' && S.preFor !== S.cycle) { S.preFor = S.cycle; beep(660, 180, 2); buzz([150, 80, 150]); setTimeout(() => speak('Pre-charge now. Charge to ' + preJ().say + '.'), 500); log(`Cycle ${evCyc()}, 1:45: pre-charge the defibrillator to ${preJ().big} (shock ${S.shocks + 1}); next compressor ready.`); renderLogOnly(); }
    if (phase === 'chk' && S.chkFor !== S.cycle) { S.chkFor = S.cycle; beep(440, 700, 1); buzz([400]); }
    S.awaiting = phase === 'chk';
    if (phase === 'cd') { const n = Math.ceil(CYCLE - c); if (n !== lastSec) { beep(990, 120, 1); buzz(80); lastSec = n; } if (paneVisible()) showOverlay('cd', n); else showOverlay(''); }
    else if (phase === 'chk') { if (paneVisible()) showOverlay('chk', 0, c - CYCLE); else showOverlay(''); }
    else if (phase === 'pre' && S.preHide !== S.cycle && paneVisible()) showOverlay('pre', Math.ceil(CYCLE - c));
    else showOverlay('');
  }
  function renderLogOnly() { const l = root.querySelector('#cbLog'); if (l) { l.innerHTML = logHTML(); l.scrollTop = l.scrollHeight; } }
  setInterval(tick, 250);
  let lastW = null;
  window.addEventListener('peg:calc', () => { const w = W(); if (w !== lastW) { lastW = w; renderAll(); } });
  renderAll();
})();
