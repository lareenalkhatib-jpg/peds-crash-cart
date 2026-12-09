// Resuscitation sub-tabs: Code Blue | Tachycardia | Bradycardia (PALS "with a pulse" algorithms).
(function () {
  const PEG = window.PEG; if (!PEG) return;
  const fx = PEG.fx;
  const $ = id => document.getElementById(id);
  const W = () => (PEG.cur && PEG.cur.w) || null;
  const M = () => (PEG.cur && PEG.cur.m != null ? PEG.cur.m : null);
  const KEY = 'pegResusSub';

  // ---------- styles ----------
  const css = document.createElement('style');
  css.textContent = `
.subtabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:4px;margin-bottom:12px}
.subtabs button{font:inherit;font-size:15px;font-weight:700;min-height:44px;border:0;border-radius:9px;background:none;color:var(--ink);cursor:pointer;padding:4px 2px}
.subtabs button[aria-selected=true]{background:#b42318;color:#fff}
.tabs .cbtab .rs{display:none}
@media(max-width:380px){.tabs .cbtab .rl{display:none}.tabs .cbtab .rs{display:inline}.subtabs button{font-size:13px}}
.ar{display:grid;gap:12px}
.arW{display:flex;gap:10px;align-items:center;flex-wrap:wrap;border:2px solid #b42318;background:var(--warnbg);border-radius:12px;padding:10px 14px;font-size:15px}
.arW.ok{border-color:var(--line);background:var(--panel)}
.arW input{font:inherit;font-size:19px;width:6em;padding:8px 10px;border:1px solid var(--mute);border-radius:10px;background:var(--bg);color:var(--ink)}
.arStep{border:1px solid var(--line);border-radius:14px;padding:14px;background:var(--bg)}
.arStep h3{margin:0 0 8px;font-size:18px;display:flex;gap:10px;align-items:center}
.arN{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#111418;color:#fff;font-size:15px;flex:none}
.arStep ul{margin:0;padding-left:20px}.arStep li{margin-bottom:6px;font-size:16px}
.arQ{font-weight:700;font-size:17px;margin:2px 0 8px}
.arChoice{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:10px}
.arChoice button{font:inherit;font-weight:700;font-size:16px;min-height:52px;border-radius:12px;border:2px solid var(--line);background:var(--panel);color:var(--ink);cursor:pointer;padding:6px}
.arChoice button[aria-pressed=true]{background:#111418;color:#fff;border-color:#111418}
.arChoice button.red[aria-pressed=true]{background:#b42318;border-color:#b42318}
.arDose{display:grid;gap:8px}
.arDose div{background:var(--panel);border-radius:10px;padding:10px 12px;font-size:16px}
.arDose b.v{display:block;font-size:19px;margin-top:2px;white-space:normal;overflow-wrap:anywhere}
.arDose div,.arStep{min-width:0;overflow-wrap:anywhere}
.arDose .urgent{background:var(--warnbg);border-left:5px solid #b42318}
.arNote{font-size:14px;color:var(--mute);margin:8px 0 0}
.arCmp{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,15em),1fr));gap:10px}
.arCmpC{border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--panel)}
.arCmpC.svt{border-color:#b42318}
.arCmpC h4{margin:0 0 6px;font-size:16px}
.arCmpC ul{margin:0;padding-left:18px}.arCmpC li{font-size:15px;margin-bottom:4px}
.arAge{display:grid;gap:6px;margin-top:6px}.arAge div{background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:8px 10px;font-size:15px}
.arLocal{border:2px solid #2563c9;background:var(--bg);border-radius:12px;padding:12px 14px}
.arLocal .tag{display:inline-block;background:#2563c9;color:#fff;font-size:12px;font-weight:700;padding:2px 8px;border-radius:10px;margin-bottom:6px}
.arTbl{width:100%;border-collapse:collapse;font-size:15px}
.arTbl th,.arTbl td{overflow-wrap:normal;word-break:normal;hyphens:manual}
.arTbl td:first-child{white-space:nowrap;font-weight:600;padding-left:2px}.arTbl th,.arTbl td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--line);vertical-align:top}.arTbl th{font-size:13px;color:var(--mute)}
`;
  document.head.appendChild(css);

  // ---------- sub-tab switching ----------
  const subs = ['code', 'tachy', 'brady'];
  function showSub(k) {
    document.querySelectorAll('#subtabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.s === k)));
    subs.forEach(x => { $('sub-' + x).hidden = x !== k; });
    try { localStorage.setItem(KEY, k); } catch (e) {}
  }
  $('subtabs').addEventListener('click', e => { const b = e.target.closest('button[data-s]'); if (b) showSub(b.dataset.s); });
  try { const k = localStorage.getItem(KEY); if (subs.includes(k)) showSub(k); } catch (e) {}

  // ---------- dose helpers ----------
  const mgml = (mg, conc) => `${fx(mg)} mg = ${fx(mg / conc)} mL`;
  const J = (perKg) => { const w = W(); return w ? Math.round(Math.min(perKg * w, 200)) + ' J' : perKg + ' J/kg'; };
  function epi() { const w = W(); return w ? mgml(Math.min(0.01 * w, 1), 0.1) + ' of 0.1 mg/mL (1:10,000)' : '0.01 mg/kg = 0.1 mL/kg of 0.1 mg/mL'; }
  function atro() {
    const w = W(); if (!w) return '0.02 mg/kg (min 0.1 mg, max single dose 0.5 mg)';
    const mg = Math.min(Math.max(0.02 * w, 0.1), 0.5);
    return `${fx(mg)} mg = ${fx(mg / 0.1)} mL of 0.1 mg/mL, or ${fx(mg / 0.5)} mL of the 0.5 mg/mL ampoule`;
  }
  function aden(n) { const w = W(); const k = n === 1 ? 0.1 : 0.2, max = n === 1 ? 6 : 12; return w ? mgml(Math.min(k * w, max), 3) + ' (3 mg/mL)' : `${k} mg/kg (max ${max} mg)`; }
  function amio() { const w = W(); return w ? mgml(Math.min(5 * w, 300), 50) + ' (50 mg/mL), diluted in D5W, over 20–60 min' : '5 mg/kg (max 300 mg) over 20–60 min'; }
  function proc() { const w = W(); return w ? `${fx(Math.min(15 * w, 1000))} mg over 30–60 min` : '15 mg/kg over 30–60 min'; }
  const sinusMax = () => { const m = M(); return m != null && m < 12 ? 220 : 180; };

  function weightBox() {
    const w = W();
    return `<div class="arW${w ? ' ok' : ''}"><label>${w ? 'Weight' : '<b>Enter weight for doses:</b>'} <input class="arWI" inputmode="decimal" placeholder="e.g. 12" value="${w ? fx(w) : ''}" aria-label="Weight in kg"> kg</label></div>`;
  }

  // ---------- Bradycardia (step by step) ----------
  // B.hr: HR < 60? B.sym: causing symptoms? B.bmv: time bag-mask ventilation started; B.re: reassess shown;
  // B.still: still bradycardic with symptoms after ventilation; B.epi / B.atro: times given.
  const BMV_S = 120, CPR_S = 120;
  let B = { hr: null, sym: null, bmv: null, re: false, still: null, epi: [], atro: [] };
  const now = () => Date.now();
  const mmss = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function atroMg() { const w = W(); return w ? Math.min(Math.max(0.02 * w, 0.1), 0.5) : null; }
  function epiMg() { const w = W(); return w ? Math.min(0.01 * w, 1) : null; }
  const yn = (k, v, yes, no) => `<div class="arChoice"><button type="button" class="red" data-bk="${k}:1" aria-pressed="${v === true}">${yes || 'Yes'}</button><button type="button" data-bk="${k}:0" aria-pressed="${v === false}">${no || 'No'}</button></div>`;
  const stp = (n, title, body, cur) => `<div class="arStep${cur ? ' cur' : ''}"><h3><span class="arN">${n}</span>${title}</h3>${body}</div>`;
  function brady() {
    const w = W(), s = [];
    s.push(stp(1, 'Heart rate below 60 per minute?', yn('hr', B.hr) + (B.hr === false ? `<ul><li>This pathway is for a heart rate below 60/min.</li><li>If the heart rate is low for age and the child is unwell: support airway and breathing, give oxygen, monitor, look for the cause, and get expert help.</li></ul>` : ''), B.hr == null));
    if (B.hr) s.push(stp(2, 'Is it causing symptoms (cardiopulmonary compromise)?', `<p class="arNote" style="margin:0 0 8px">Low blood pressure, acutely altered mental status, or signs of shock (poor perfusion).</p>` + yn('sym', B.sym) +
      (B.sym === false ? `<ul><li>Support airway and breathing; give oxygen.</li><li>Monitor, blood pressure, pulse oximetry; IV/IO access; 12-lead ECG.</li><li>Look for and treat the cause; observe closely; expert consultation.</li><li>If symptoms develop, tap <b>Yes</b>.</li></ul>` : ''), B.hr && B.sym == null));
    if (B.hr && B.sym) {
      const t = B.bmv ? (now() - B.bmv) / 1000 : 0, left = BMV_S - t;
      s.push(stp(3, 'Airway and breathing first', `<ul>
        <li><b>Open the airway</b> and give <b>100% oxygen</b>.</li>
        <li><b>Bag-mask ventilation</b> if breathing is inadequate: 1 breath every 2–3 seconds (20–30/min), watch for chest rise.</li>
        <li>Monitor, pulse oximetry, blood pressure. Get IV or IO access (see the IO tab).</li>
        <li><b>Hypoxia is the most common cause</b> of bradycardia in infants and children.</li></ul>
        ${B.bmv ? `<div class="arDose"><div class="${left > 0 ? 'urgent' : ''}">⏱ Ventilating for <b id="arBmvT">${mmss(t)}</b>${left > 0 ? ` · reassess in <b id="arBmvL">${mmss(left)}</b>` : ' · <b>2 minutes done: reassess</b>'}</div></div>` : ''}
        <div class="arChoice" style="grid-template-columns:1fr;margin:10px 0 0">${B.bmv ? (B.re ? '' : `<button type="button" data-bk="re:1">Reassess now</button>`) : `<button type="button" class="red" data-bk="bmv:1" aria-pressed="false">▶ Start 2-minute ventilation timer</button>`}</div>`, !B.re));
      if (B.re) s.push(stp(4, 'After 2 minutes of oxygenation and ventilation', `<p class="arQ">Still bradycardia (below 60/min) causing symptoms?</p>` + yn('still', B.still, 'Yes: start CPR', 'No: improved') +
        (B.still === false ? `<ul><li>Keep supporting airway and breathing; continue oxygen.</li><li>Monitor closely; look for and treat the cause.</li><li>Expert consultation. If the heart rate falls again, tap <b>Yes</b>.</li></ul>` : ''), B.still == null));
      if (B.re && B.still) {
        const le = B.epi.length ? (now() - B.epi[B.epi.length - 1]) / 1000 : null;
        const ct = (now() - B.cpr) / 1000, cl = CPR_S - ct;
        const sw = B.better ? `<div class="arDose" style="margin:0 0 10px"><div style="text-align:center">⏱ <b>Compressions stopped</b> after ${B.cyc} cycle${B.cyc > 1 ? 's' : ''}: heart rate improved</div></div>` :
          `<div class="arDose" style="margin:0 0 10px"><div class="${B.chk ? '' : 'urgent'}" style="text-align:center">⏱ <b>CPR cycle ${B.cyc}</b>
            <b class="v arCprT" style="font-size:34px;font-variant-numeric:tabular-nums">${mmss(ct)}</b>
            <span style="font-size:15px">${B.chk ? '<b>2 minutes: check heart rate and pulse now</b>' : `Check heart rate and pulse in <b class="arCprL">${mmss(cl)}</b>`}</span>
            ${B.chk ? '' : `<div class="arChoice" style="grid-template-columns:1fr;margin:8px 0 0"><button type="button" data-bk="chk:1">Check now</button></div>`}</div></div>`;
        s.push(stp(5, 'Start CPR', `${sw}<ul>
          <li><b>Start chest compressions</b>: 15:2 with 2 rescuers (30:2 alone). Infants: two-thumb encircling-hands technique.</li>
          <li><b>Advanced airway</b> when possible: then continuous compressions and 1 breath every 2–3 seconds.</li></ul>
          <div class="arDose">
            <div class="urgent">💉 <b>Epinephrine</b> IV/IO (0.01 mg/kg), repeat every 3–5 min
              <b class="v">${w ? `${fx(epiMg())} mg = ${fx(epiMg() / 0.1)} mL of 0.1 mg/mL (1:10,000)` : '0.01 mg/kg = 0.1 mL/kg of 0.1 mg/mL (enter weight)'}</b>
              ${B.epi.length ? `<span style="font-size:15px">Given ${B.epi.length}× · last <b id="arEpiT">${mmss(le)}</b> ago${le >= 180 ? ' · <b>due now</b>' : ''}</span>` : ''}
              <div class="arChoice" style="grid-template-columns:1fr;margin:8px 0 0"><button type="button" class="red" data-bk="epi:1">💉 Epinephrine ${B.epi.length + 1}: tap when given</button></div></div>
            <div><b>Atropine</b> only if <b>increased vagal tone</b> or <b>primary AV block</b> (0.02 mg/kg, min 0.1 mg, max single dose 0.5 mg). May repeat once.
              <b class="v">${w ? `${fx(atroMg())} mg = ${fx(atroMg() / 0.1)} mL of 0.1 mg/mL` : '0.02 mg/kg (enter weight)'}</b>
              ${B.atro.length ? `<span style="font-size:15px">Given ${B.atro.length}×</span>` : ''}
              ${B.atro.length < 2 ? `<div class="arChoice" style="grid-template-columns:1fr;margin:8px 0 0"><button type="button" data-bk="atro:1">Atropine ${B.atro.length + 1}: tap when given</button></div>` : ''}</div>
          </div>
          <div class="arChoice" style="grid-template-columns:1fr;margin:8px 0 0"><button type="button" class="red" data-goto="code">Pulse lost: open Code Blue</button></div>`, !B.chk && !B.better));
        if (!B.better && (B.chk || B.stillN)) {
          const causes = `<div><b>Treat the underlying cause</b>:<ul style="margin:6px 0 0">
              <li><b>Hypoxia</b>: check airway, tube position, oxygen, chest rise</li>
              <li><b>Hypothermia</b>: warm the child</li>
              <li><b>Raised intracranial pressure / head injury</b></li>
              <li><b>Heart block</b> or post-cardiac-surgery / heart transplant</li>
              <li><b>Toxins</b>: beta blockers, calcium-channel blockers, digoxin, clonidine, organophosphates</li>
              <li><b>Electrolytes</b>: hyperkalaemia; check glucose</li></ul></div>`;
          s.push(stp(6, `2-minute check${B.stillN ? ` (${B.stillN} done)` : ''}`, (B.chk ? `<p class="arQ">Still bradycardia (below 60/min) with poor perfusion?</p>
            <div class="arChoice"><button type="button" class="red" data-bk="again:1">Yes: still bradycardic</button><button type="button" data-bk="better:1">No: HR 60+ and better</button></div>
            <div class="arChoice" style="grid-template-columns:1fr;margin:8px 0 0"><button type="button" class="red" data-goto="code">No pulse: open Code Blue</button></div>` : '') +
            (B.stillN && !B.chk ? `<p class="arQ">Still bradycardic: CPR continues</p><div class="arDose"><div class="urgent">⏱ CPR cycle ${B.cyc}: <b class="arCprT">${mmss((now() - B.cpr) / 1000)}</b> · next check in <b class="arCprL">${mmss(CPR_S - (now() - B.cpr) / 1000)}</b></div>
              <div class="urgent"><b>Consider pacing</b>: transthoracic (pads) or transvenous. Get cardiology / expert help.</div>${causes}
              <div>Epinephrine every 3–5 min (see above). Atropine for vagal tone or primary AV block.</div></div>` : ''), B.chk));
        }
        if (B.better) s.push(stp(7, 'Heart rate improved', `<ul><li><b>Stop compressions.</b> Keep supporting airway and breathing; continue oxygen.</li>
            <li>Monitor closely: heart rate, blood pressure, SpO2, perfusion. Check every few minutes.</li>
            <li>Look for and treat the cause; 12-lead ECG; expert consultation.</li></ul>
            <div class="arChoice" style="grid-template-columns:1fr;margin:8px 0 0"><button type="button" class="red" data-bk="restart:1">Heart rate below 60 again: restart CPR</button></div>`, true));
      }
    }
    const reset = B.hr != null ? `<button type="button" class="arReset" data-bk="reset:1" style="justify-self:start;font:inherit;font-weight:700;font-size:15px;min-height:44px;border-radius:12px;border:2px solid var(--line);background:var(--bg);color:var(--ink);padding:6px 14px;cursor:pointer">↺ Start again</button>` : '';
    return `<div class="ar">${reset}${weightBox()}${s.join('')}<p class="arNote">Based on the PALS bradycardia-with-a-pulse algorithm (AHA/AAP 2025). The 2-minute ventilation period before CPR and the 2-minute CPR cycles with reassessment are this hospital's practice. Follow the team leader.</p></div>`;
  }
  function bradyTick() {
    if (!B.hr || !B.sym) return;
    if (B.bmv && !B.re) {
      const t = (now() - B.bmv) / 1000;
      if (t >= BMV_S) { B.re = true; try { navigator.vibrate && navigator.vibrate([300, 150, 300]); } catch (e) {} render(); bradyGo(); return; }
      const a = $('arBmvT'), l = $('arBmvL'); if (a) a.textContent = mmss(t); if (l) l.textContent = mmss(BMV_S - t);
    }
    if (B.cpr && !B.better) {
      const t = (now() - B.cpr) / 1000;
      if (t >= CPR_S && !B.chk) { B.chk = true; try { navigator.vibrate && navigator.vibrate([300, 150, 300, 150, 300]); } catch (e) {} render(); bradyGo(); return; }
      document.querySelectorAll('.arCprT').forEach(a => a.textContent = mmss(t)); document.querySelectorAll('.arCprL').forEach(l => l.textContent = mmss(CPR_S - t));
    }
    if (B.epi.length) { const e = $('arEpiT'); const le = (now() - B.epi[B.epi.length - 1]) / 1000; if (e) e.textContent = mmss(le); if ((le >= 180) !== !!B.due) { B.due = le >= 180; render(); } }
  }
  setInterval(bradyTick, 1000);
  function bradyGo() {
    setTimeout(() => { const c = $('bradyRoot').querySelectorAll('.arStep.cur'); const el = c[c.length - 1]; if (!el) return; const r = el.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * 0.6) window.scrollTo({ top: r.top + scrollY - 130, behavior: 'smooth' }); }, 60);
  }
  function bradyClick(k, v) {
    if (k === 'reset') { B = { hr: null, sym: null, bmv: null, re: false, still: null, epi: [], atro: [] }; render(); window.scrollTo({ top: $('subtabs').getBoundingClientRect().top + scrollY - 120 }); return; }
    if (k === 'hr') { B = { hr: v, sym: null, bmv: null, re: false, still: null, epi: [], atro: [] }; }
    else if (k === 'sym') { B.sym = v; B.bmv = null; B.re = false; B.still = null; B.epi = []; B.atro = []; }
    else if (k === 'bmv') { B.bmv = now(); }
    else if (k === 're') { B.re = true; }
    else if (k === 'still') { B.still = v; if (v) { B.cpr = now(); B.cyc = 1; B.chk = false; B.stillN = 0; B.better = false; } else B.cpr = null; }
    else if (k === 'chk') { B.chk = true; }
    else if (k === 'again') { B.stillN = (B.stillN || 0) + 1; B.cyc++; B.cpr = now(); B.chk = false; }
    else if (k === 'better') { B.better = true; B.chk = false; }
    else if (k === 'restart') { B.better = false; B.cyc++; B.cpr = now(); B.chk = false; }
    else if (k === 'epi') { B.epi.push(now()); B.due = false; }
    else if (k === 'atro') { if (B.atro.length < 2) B.atro.push(now()); }
    render(); if (k === 'again' || k === 'restart') { const st = $('bradyRoot').querySelectorAll('.arStep'); const el = k === 'again' ? st[st.length - 1] : $('bradyRoot').querySelector('.arCprT'); if (el) { const hdr = Math.max(...[...document.querySelectorAll('header,#tabs,.top,.sticky,[class*=sticky]')].filter(x => getComputedStyle(x).position.match(/sticky|fixed/)).map(x => x.getBoundingClientRect().bottom), 0); const r = el.getBoundingClientRect(); window.scrollTo({ top: r.top + scrollY - Math.max(hdr, 0) - (k === 'again' ? 10 : 120), behavior: 'smooth' }); } } else if (k !== 'epi' && k !== 'atro') bradyGo();
  }

  // ---------- Tachycardia ----------
  let tQRS = null, tNarrow = null, tComp = null;
  function tachy() {
    const out = [];
    out.push(`<div class="arStep"><h3><span class="arN">1</span>Assess and support</h3><ul>
      <li>Identify and treat the underlying cause.</li>
      <li>Maintain the airway; give oxygen; assist breathing if needed.</li>
      <li>Cardiac monitor, blood pressure, pulse oximetry.</li>
      <li>IV or IO access; 12-lead ECG if possible.</li></ul></div>`);
    out.push(`<div class="arStep"><h3><span class="arN">2</span>QRS width</h3>
      <div class="arChoice"><button type="button" data-t="qrs:narrow" aria-pressed="${tQRS === 'narrow'}">Narrow<br><small>≤ 0.09 s</small></button><button type="button" data-t="qrs:wide" aria-pressed="${tQRS === 'wide'}">Wide<br><small>&gt; 0.09 s</small></button></div></div>`);
    if (tQRS === 'narrow') {
      out.push(`<div class="arStep"><h3><span class="arN">3</span>Sinus tachycardia or SVT?</h3>
        <div class="arCmp">
          <div class="arCmpC"><h4>Probable sinus tachycardia</h4><ul>
            <li>P waves are present and normal.</li>
            <li>The heart rate varies (for example with activity, crying or breathing).</li>
            <li><b>Infants:</b> heart rate usually <b>below 220</b> per minute.</li>
            <li><b>Children:</b> heart rate usually <b>below 180</b> per minute.</li>
            <li>There is a history that explains it: fever, pain, dehydration or blood loss.</li></ul></div>
          <div class="arCmpC svt"><h4>Probable SVT</h4><ul>
            <li>P waves are absent or abnormal.</li>
            <li>The heart rate does not vary and starts or stops abruptly.</li>
            <li><b>Infants:</b> heart rate usually <b>220 or more</b> per minute.</li>
            <li><b>Children:</b> heart rate usually <b>180 or more</b> per minute.</li>
            <li>The history is vague and non-specific.</li></ul></div>
        </div>
        <div class="arChoice" style="margin-top:10px"><button type="button" data-t="nar:sinus" aria-pressed="${tNarrow === 'sinus'}">Sinus tachycardia</button><button type="button" class="red" data-t="nar:svt" aria-pressed="${tNarrow === 'svt'}">SVT</button></div>
        ${tNarrow === 'sinus' ? '<div class="arDose"><div><b>Search for and treat the cause</b> (fever, pain, hypovolaemia, hypoxia, anxiety). Do not try to slow the rate with drugs or shocks.</div></div>' : ''}</div>`);
    }
    const needComp = tQRS === 'wide' || (tQRS === 'narrow' && tNarrow === 'svt');
    if (needComp) {
      out.push(`<div class="arStep"><h3><span class="arN">${tQRS === 'wide' ? 3 : 4}</span>Cardiopulmonary compromise?</h3>
        <p class="arNote" style="margin:0 0 8px">Low blood pressure, acutely altered mental status, or signs of shock.</p>
        <div class="arChoice"><button type="button" class="red" data-t="comp:yes" aria-pressed="${tComp === true}">Yes</button><button type="button" data-t="comp:no" aria-pressed="${tComp === false}">No</button></div></div>`);
    }
    if (needComp && tComp !== null) {
      const n = tQRS === 'wide' ? 4 : 5;
      const svt = tQRS === 'narrow';
      let body = '';
      if (tComp) {
        body = `<div class="urgent">⚡ <b>Synchronised cardioversion</b>: sedate if possible, but do not delay<b class="v">First ${J(0.5)}–${J(1)} (0.5–1 J/kg)</b>If not effective: <b>${J(2)}</b> (2 J/kg)</div>
          ${svt ? `<div>If IV/IO access is <b>already in place</b>, adenosine may be tried first:<b class="v">1st: ${aden(1)}</b><b class="v">2nd: ${aden(2)}</b>Rapid push with an immediate 5–10 mL NS flush.</div>`
                : `<div>If the rhythm is <b>regular and the QRS monomorphic</b>, adenosine may be considered:<b class="v">1st: ${aden(1)}</b></div>`}
          <div>Get expert help.</div>`;
      } else {
        body = svt
          ? `<div><b>Vagal manoeuvres</b> first (do not delay drugs):<div class="arAge"><div><b>Infants:</b> ice-cold water or an ice bag over the face for 15–30 seconds, without blocking the nose or mouth. Do not press on the eyes.</div><div><b>Children:</b> blow through a narrow straw or into a syringe (Valsalva), or ice to the face.</div></div></div>
             <div class="urgent">💉 <b>Adenosine</b> IV/IO, rapid push with an immediate 5–10 mL NS flush (two-syringe technique)<b class="v">1st: ${aden(1)}</b><b class="v">2nd: ${aden(2)}</b></div>
             <div>If adenosine fails: <b>expert consultation</b>, then consider <b>amiodarone</b> <b class="v">${amio()}</b>or <b>procainamide</b> ${proc()} (not on the crash cart). Do not routinely give both.</div>
             <div>If unstable at any point: synchronised cardioversion ${J(0.5)}–${J(1)}, then ${J(2)}.</div>`
          : `<div><b>Expert consultation</b> is advised.</div>
             <div>If the rhythm is <b>regular and the QRS monomorphic</b>, consider <b>adenosine</b>:<b class="v">1st: ${aden(1)}</b><b class="v">2nd: ${aden(2)}</b></div>
             <div>Consider <b>amiodarone</b> <b class="v">${amio()}</b>or <b>procainamide</b> ${proc()} (not on the crash cart). Do not routinely give both.</div>
             <div>If unstable at any point: synchronised cardioversion ${J(0.5)}–${J(1)}, then ${J(2)}.</div>`;
      }
      out.push(`<div class="arStep"><h3><span class="arN">${n}</span>${tComp ? 'Treat now' : 'Treatment'}${svt ? ' (SVT)' : ' (wide-complex, possible VT)'}</h3><div class="arDose">${body}</div></div>`);
    }
    out.push(`<div class="arStep"><h3>If pulseless arrest develops</h3><ul><li>Go to <b>Code Blue</b> and start the cardiac arrest pathway.</li></ul>
      <div class="arChoice" style="grid-template-columns:1fr;margin:8px 0 0"><button type="button" class="red" data-goto="code">Open Code Blue</button></div></div>`);
    return `<div class="ar">${weightBox()}${out.join('')}<p class="arNote">Based on the PALS tachycardia-with-a-pulse algorithm (AHA/AAP 2025). Follow the team leader.</p></div>`;
  }

  // ---------- render + events ----------
  function render() { $('bradyRoot').innerHTML = brady(); $('tachyRoot').innerHTML = tachy(); }
  function onClick(e) {
    const g = e.target.closest('[data-goto]'); if (g) { showSub(g.dataset.goto); window.scrollTo({ top: $('subtabs').getBoundingClientRect().top + scrollY - 120 }); return; }
    const bk = e.target.closest('button[data-bk]');
    if (bk) { const [k, v] = bk.dataset.bk.split(':'); bradyClick(k, v === '1'); return; }
    const t = e.target.closest('button[data-t]');
    if (t) {
      const [k, v] = t.dataset.t.split(':');
      if (k === 'qrs') { tQRS = v; tNarrow = null; tComp = null; }
      if (k === 'nar') { tNarrow = v; tComp = null; }
      if (k === 'comp') tComp = v === 'yes';
      render();
    }
  }
  function onChange(e) {
    if (e.target.matches('.arWI')) { const main = $('w'); main.value = e.target.value; main.dispatchEvent(new Event('input')); }
  }
  ['bradyRoot', 'tachyRoot'].forEach(id => { $(id).addEventListener('click', onClick); $(id).addEventListener('change', onChange); });
  window.addEventListener('peg:calc', render);
  render();
})();
