// Adult resuscitation sub-tabs: Code Blue | Tachycardia | Bradycardia (ACLS "with a pulse").
(function () {
  const PEG = window.PEG; if (!PEG) return;
  const fx = PEG.fx;
  const $ = id => document.getElementById(id);
  const W = () => (PEG.cur && PEG.cur.w) || null;
  const M = () => (PEG.cur && PEG.cur.m != null ? PEG.cur.m : null);
  const KEY = 'adultResusSub';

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

.arPick{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,10.5em),1fr));gap:8px}
.arPick button{font:inherit;font-weight:700;font-size:16px;min-height:56px;border-radius:12px;border:2px solid var(--line);background:var(--panel);color:var(--ink);cursor:pointer;padding:8px;text-align:left;line-height:1.2}
.arPick button small{display:block;font-weight:500;font-size:13px;color:var(--mute);margin-top:2px}
.arPick button[aria-pressed=true]{background:#111418;color:#fff;border-color:#111418}.arPick button[aria-pressed=true] small{color:#d0d5dd}
.arPick button.rec{border-color:#b42318}
.arPick button.rec::after{content:'Recommended';display:block;font-size:12px;color:#b42318;font-weight:800;margin-top:3px}
.arPick button.rec[aria-pressed=true]::after{color:#fecdca}
.arList{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.arList li{margin:0}
.arList label{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-radius:10px;background:var(--panel);font-size:16px;cursor:pointer;border:2px solid transparent}
.arList input{width:24px;height:24px;flex:none;margin-top:1px;accent-color:#1e7a3c}
.arList li.done label{background:#e7f6ec;border-color:#1e7a3c}
.arList li.hot label{background:var(--warnbg);border-color:#b42318}
.arSym input{accent-color:#b42318}
.arSym li.on label{background:var(--warnbg);border-color:#b42318;font-weight:700}
.arVerdict{border-radius:12px;padding:12px 14px;font-size:17px;font-weight:800;margin-top:10px}
.arVerdict.u{background:#b42318;color:#fff}.arVerdict.s{background:#1e7a3c;color:#fff}
.arVerdict span{display:block;font-weight:500;font-size:15px;margin-top:2px}
.arReset{font:inherit;font-weight:700;font-size:15px;min-height:44px;border-radius:12px;border:2px solid var(--line);background:var(--bg);color:var(--ink);cursor:pointer;padding:6px 14px}
.arStep.cur{border:2px solid #b42318}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]) .arList li.done label{background:#12351f}}
`;
  document.head.appendChild(css);

  // ---------- sub-tab switching ----------
  const subs = ['code', 'tachy', 'brady', 'practice'];
  function showSub(k) {
    document.querySelectorAll('#subtabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.s === k)));
    subs.forEach(x => { $('sub-' + x).hidden = x !== k; });
    try { localStorage.setItem(KEY, k); } catch (e) {}
  }
  $('subtabs').addEventListener('click', e => { const b = e.target.closest('button[data-s]'); if (b) showSub(b.dataset.s); });
  try { const k = localStorage.getItem(KEY); if (subs.includes(k)) showSub(k); } catch (e) {}


  const J = s => `<b class="v">${s}</b>`;
  function weightBox() { return ''; }

  // ---------- shared helpers ----------
  const SYM = [['bp', 'Low blood pressure (hypotension)'], ['ams', 'Acutely altered mental status'], ['shock', 'Signs of shock (cold, clammy, poor perfusion)'], ['cp', 'Ischaemic chest discomfort'], ['hf', 'Acute heart failure (breathless, crackles)']];
  const step = (n, title, inner, cur) => `<div class="arStep${cur ? ' cur' : ''}" data-step="${n}"><h3><span class="arN">${n}</span>${title}</h3>${inner}</div>`;
  const pick = (scope, opts, sel, rec) => `<div class="arPick">${opts.map(([k, t, sub]) => `<button type="button" data-p="${scope}:${k}" aria-pressed="${sel === k}" class="${rec === k ? 'rec' : ''}">${t}${sub ? `<small>${sub}</small>` : ''}</button>`).join('')}</div>`;
  const list = (scope, items, done) => `<ul class="arList">${items.map(([k, html]) => `<li class="${done[k] ? 'done' : ''}"><label><input type="checkbox" data-c="${scope}:${k}" ${done[k] ? 'checked' : ''}><span>${html}</span></label></li>`).join('')}</ul>`;
  const symBox = (scope, sym, none) => `<ul class="arList arSym">${SYM.map(([k, t]) => `<li class="${sym[k] ? 'on' : ''}"><label><input type="checkbox" data-s="${scope}:${k}" ${sym[k] ? 'checked' : ''}><span>${t}</span></label></li>`).join('')}</ul>
    <div class="arChoice" style="grid-template-columns:1fr;margin:8px 0 0"><button type="button" data-p="${scope}none:1" aria-pressed="${none}">None of these</button></div>`;
  const anySym = sym => SYM.some(([k]) => sym[k]);
  const codeBtn = `<div class="arStep"><h3>If the pulse is lost</h3><ul><li>Go to <b>Code Blue</b> and start the cardiac arrest pathway.</li></ul>
      <div class="arChoice" style="grid-template-columns:1fr;margin:8px 0 0"><button type="button" class="red" data-goto="code">Open Code Blue</button></div></div>`;
  const reset = scope => `<div style="display:flex;justify-content:flex-end"><button type="button" class="arReset" data-reset="${scope}">↺ Start again</button></div>`;

  // ---------- Adult tachycardia (ACLS, AHA 2025) ----------
  const TR = [
    ['af', 'Atrial fibrillation', 'Narrow, irregularly irregular', 200],
    ['afl', 'Atrial flutter', 'Narrow, saw-tooth flutter waves', 200],
    ['svt', 'SVT', 'Narrow, regular', 100],
    ['mvt', 'Monomorphic VT', 'Wide, regular, uniform QRS', 100],
    ['pvt', 'Polymorphic VT / torsades', 'Wide, irregular, changing QRS', 0],
  ];
  let T = { r: null, abc: {}, sym: {}, none: false, tx: null, done: {} };
  const tName = () => (TR.find(x => x[0] === T.r) || [])[1];
  const tJ = () => (TR.find(x => x[0] === T.r) || [])[3];
  function tCardiovert() {
    if (T.r === 'pvt') return list('tdone', [
      ['d1', '<b>Do not synchronise.</b> Polymorphic VT cannot be reliably synchronised.'],
      ['d2', 'Pads on (anterolateral or anteroposterior).'],
      ['d3', `<b>Defibrillate at the defibrillation energy</b> (unsynchronised): ${J('200 J, escalating as for VF (250, 300, 360 J)')}`],
      ['d4', 'If the pulse is lost: start CPR and go to Code Blue.'],
      ['d5', 'Torsades: magnesium sulfate 10% 2 g IV. Correct potassium and magnesium; stop QT-prolonging drugs. Expert consultation.'],
    ], T.done);
    return list('tdone', [
      ['c1', 'Explain to the patient if conscious. <b>Sedation / analgesia</b> if possible, but do not delay if unstable.'],
      ['c2', 'Pads on (anterolateral or anteroposterior). Monitor leads attached.'],
      ['c3', 'Press <b>SYNC</b> and check that sync markers appear on each R wave.'],
      ['c4', `Select the energy for ${tName()}: ${J(tJ() + ' J synchronised')}<span class="arNote" style="display:block;margin:2px 0 0">AHA 2025: AF and flutter 200 J; SVT and monomorphic VT 100 J. Use your device's recommended energy if it differs; if unknown, the maximum.</span>`],
      ['c5', 'Charge, <b>all clear</b>, oxygen away, deliver the shock.'],
      ['c6', 'Reassess rhythm and pulse. Many defibrillators switch SYNC off after each shock: press SYNC again before repeating.'],
      ['c7', 'If it fails: <b>increase the energy</b> step by step; get expert help; consider amiodarone 150 mg over 10 min.'],
    ].concat(T.r === 'svt' ? [['c8', 'Regular narrow SVT: adenosine 6 mg may be tried while preparing, if IV access is already in.']] : [])
     .concat((T.r === 'af' || T.r === 'afl') && !anySym(T.sym) ? [['c9', 'Stable AF/flutter (elective cardioversion): consider duration and anticoagulation first; get expert advice.']] : []), T.done);
  }
  function tMeds() {
    const items = {
      svt: [
        ['m1', '<b>Vagal manoeuvres</b>: modified Valsalva (blow into a 10 mL syringe for 15 s, then lie flat with legs raised for 15 s).'],
        ['m2', `<b>Adenosine 6 mg</b> rapid IV push into a large vein, immediately followed by a 20 mL NS flush${J('6 mg = 2 mL (3 mg/mL)')}Warn the patient (brief chest discomfort, flushing). Record the ECG.`],
        ['m3', `Not converted after 1–2 min: <b>adenosine 12 mg</b>${J('12 mg = 4 mL')}Use 3 mg via a central line or after heart transplant.`],
        ['m4', `Still not converted: <b>verapamil</b> 2.5–5 mg IV over 2 min${J('2.5–5 mg = 1–2 mL (2.5 mg/mL)')}or diltiazem, or a beta blocker such as esmolol (preparation: Emergency drugs tab). Avoid in heart failure, low blood pressure or WPW.`],
        ['m5', 'Drugs fail: synchronised cardioversion 100 J. Expert consultation.'],
      ],
      af: [
        ['m1', '<b>Rate control</b>: beta blocker (e.g. esmolol) or diltiazem / verapamil IV (preparation: Emergency drugs tab).'],
        ['m2', `Verapamil from the cart: 2.5–5 mg IV over 2 min${J('2.5–5 mg = 1–2 mL')}Avoid AV-node blockers in heart failure, low blood pressure or pre-excited AF (WPW).`],
        ['m3', 'Consider the duration of AF and stroke risk before any rhythm control (anticoagulation).'],
        ['m4', 'Look for and treat the cause (sepsis, bleeding, hypovolaemia, thyroid, pain). Expert consultation.'],
      ],
      mvt: [
        ['m1', `Regular and monomorphic: <b>adenosine</b> may be considered${J('6 mg = 2 mL, then 12 mg = 4 mL')}Do not use if irregular or polymorphic.`],
        ['m2', `<b>Amiodarone 150 mg</b> in 100 mL D5W over 10 min${J('150 mg = 3 mL (1 ampoule)')}Repeat if VT recurs.`],
        ['m3', 'Then an <b>amiodarone infusion 1 mg/min</b> for the first 6 hours (preparation: Emergency drugs tab).'],
        ['m4', 'Alternatives: procainamide or sotalol (not on the cart). Do not use verapamil.'],
        ['m5', 'Drugs fail or the patient deteriorates: synchronised cardioversion 100 J. Expert consultation.'],
      ],
      pvt: [
        ['m1', `Torsades / long QT: <b>magnesium sulfate 10% 2 g</b> IV over 10–15 min${J('2 g = 20 mL')}`],
        ['m2', 'Correct potassium and magnesium; stop QT-prolonging drugs.'],
        ['m3', 'Pads on and the defibrillator ready: polymorphic VT often deteriorates to VF.'],
        ['m4', 'Get expert help now (ischaemia is a common cause when the QT is normal).'],
      ],
    };
    items.afl = items.af.map(x => x.slice());
    items.afl[0] = ['m1', '<b>Rate control</b> (flutter is often harder to rate-control than AF): beta blocker or diltiazem / verapamil IV (preparation: Emergency drugs tab).'];
    return list('tdone', items[T.r], T.done);
  }
  function tachy() {
    const s = [];
    s.push(step(1, 'Which tachyarrhythmia?', pick('tr', TR.map(x => [x[0], x[1], x[2]]), T.r) + '<p class="arNote">Not sure? Wide and regular: treat as VT. Get a 12-lead ECG.</p>', !T.r));
    if (T.r) s.push(step(2, 'Support the ABCs', list('tabc', [
      ['a1', 'Maintain the airway; assist breathing if needed.'], ['a2', 'Oxygen if hypoxaemic.'], ['a3', 'Cardiac monitor, blood pressure, pulse oximetry.'],
      ['a4', 'IV access.'], ['a5', '12-lead ECG if it does not delay treatment.'], ['a6', 'Look for and treat the cause (hypoxia, pain, fever, bleeding, electrolytes).']], T.abc)));
    if (T.r) s.push(step(3, 'Is the tachycardia causing any of these? Tick all that apply', symBox('tsym', T.sym, T.none) +
      (anySym(T.sym) ? `<div class="arVerdict u">UNSTABLE<span>${T.r === 'pvt' ? 'Defibrillate now (not synchronised).' : 'Synchronised cardioversion now.'}</span></div>` : T.none ? `<div class="arVerdict s">STABLE<span>Medications first; get expert help.</span></div>` : ''), !anySym(T.sym) && !T.none));
    if (T.r && (anySym(T.sym) || T.none)) {
      const rec = anySym(T.sym) ? 'cv' : 'med';
      s.push(step(4, 'Choose the treatment', pick('ttx', [['cv', T.r === 'pvt' ? '⚡ Defibrillation' : '⚡ Synchronised cardioversion'], ['med', '💉 Medications']], T.tx, rec), !T.tx));
      if (T.tx) s.push(step(5, (T.tx === 'cv' ? (T.r === 'pvt' ? 'Defibrillation' : 'Synchronised cardioversion') : 'Medications') + ': step by step (tick as you go)', T.tx === 'cv' ? tCardiovert() : tMeds()));
    }
    s.push(codeBtn);
    return `<div class="ar">${T.r ? reset('t') : ''}${s.join('')}<p class="arNote">Based on the ACLS adult tachycardia-with-a-pulse algorithm (AHA 2025). Follow the team leader.</p></div>`;
  }

  // ---------- Adult bradycardia (ACLS, AHA 2025) ----------
  const BR = [
    ['sb', 'Sinus bradycardia', 'P before every QRS, slow rate'],
    ['b1', '1st-degree AV block', 'PR > 0.20 s, every P conducted'],
    ['b2a', '2nd-degree type I (Wenckebach)', 'PR lengthens, then a dropped QRS'],
    ['b2b', '2nd-degree type II (Mobitz II)', 'Fixed PR, sudden dropped QRS'],
    ['b3', '3rd-degree (complete) AV block', 'P and QRS independent'],
  ];
  let B = { r: null, abc: {}, sym: {}, none: false, atro: 0, resp: null, second: null, done: {} };
  const bName = () => (BR.find(x => x[0] === B.r) || [])[1];
  const highRisk = () => B.r === 'b2b' || B.r === 'b3';
  function bSecond() {
    if (B.second === 'pace') return list('bdone', [
      ['p1', 'Pads on (anteroposterior or anterolateral); monitor leads attached.'],
      ['p2', 'Analgesia / sedation as tolerated.'],
      ['p3', 'Select <b>pacing, demand mode</b>; rate 60–80 per minute.'],
      ['p4', 'Increase the current (mA) until <b>electrical capture</b> (a wide QRS after every pacing spike).'],
      ['p5', 'Confirm <b>mechanical capture</b>: feel a femoral pulse at the paced rate (not the carotid). Set the current a little above threshold.'],
      ['p6', 'Reassess BP and perfusion. Arrange transvenous pacing; expert / cardiology consultation.'],
    ], B.done);
    if (B.second === 'adr') return list('bdone', [
      ['e1', 'Prepare an <b>adrenaline infusion</b> (preparation: Emergency drugs tab), e.g. 1 mg in 250 mL = 4 microgram/mL.'],
      ['e2', `Start at <b>2 microgram/min</b> and titrate to response, up to 10 microgram/min${J('2–10 microgram/min = 30–150 mL/h of 4 microgram/mL')}`],
      ['e3', 'Monitor heart rate, BP and ECG continuously. Central line preferred.'],
      ['e4', 'Expert consultation; arrange transvenous pacing.'],
    ], B.done);
    if (B.second === 'dop') return list('bdone', [
      ['o1', 'Prepare a <b>dopamine infusion</b> (not on the cart; preparation: Emergency drugs tab), 400 mg in 250 mL = 1.6 mg/mL.'],
      ['o2', 'Start at <b>5 microgram/kg/min</b> and titrate to response, up to 20 microgram/kg/min.'],
      ['o3', 'Do not run with sodium bicarbonate. Monitor heart rate, BP and ECG.'],
      ['o4', 'Expert consultation; arrange transvenous pacing.'],
    ], B.done);
    return '';
  }
  function brady() {
    const s = [];
    s.push(step(1, 'Which bradyarrhythmia?', pick('br', BR, B.r) + '<p class="arNote">Bradycardia usually causes symptoms when the heart rate is below 50 per minute.</p>', !B.r));
    if (B.r) s.push(step(2, 'Support the ABCs', list('babc', [
      ['a1', 'Maintain the airway; assist breathing if needed.'], ['a2', 'Oxygen if hypoxaemic.'], ['a3', 'Cardiac monitor, blood pressure, pulse oximetry.'],
      ['a4', 'IV access.'], ['a5', '12-lead ECG if it does not delay treatment.'],
      ['a6', 'Look for and treat the cause: hypoxia, acute MI, drugs (beta blockers, calcium-channel blockers, digoxin), hyperkalaemia, hypothermia, raised intracranial pressure.']], B.abc)
      + (highRisk() ? '<div class="arVerdict u" style="font-size:15px">High-risk block<span>Mobitz II and complete heart block can suddenly worsen: put pacing pads on now and get expert help.</span></div>' : '')));
    if (B.r) s.push(step(3, 'Is the bradycardia causing any of these? Tick all that apply', symBox('bsym', B.sym, B.none) +
      (anySym(B.sym) ? '<div class="arVerdict u">SYMPTOMATIC<span>Treat now: atropine first.</span></div>' : B.none ? '<div class="arVerdict s">NOT CAUSING SYMPTOMS<span>Monitor and observe.</span></div>' : ''), !anySym(B.sym) && !B.none));
    if (B.r && B.none && !anySym(B.sym)) s.push(step(4, 'Monitor and observe', `<ul><li>Keep monitoring; reassess if symptoms start.</li><li>Treat the cause; review drugs.</li>${highRisk() ? '<li><b>Mobitz II or complete heart block:</b> pacing pads on, expert / cardiology consultation (likely pacemaker).</li>' : '<li>Consider expert consultation.</li>'}</ul>`));
    if (B.r && anySym(B.sym)) {
      const mg = B.atro;
      s.push(step(4, 'Atropine: prepare and give', `<div class="arDose"><div class="urgent">💉 <b>Atropine 1 mg IV</b>${J('1 mg = 10 mL of the 0.1 mg/mL minijet, or 2 mL of the 0.5 mg/mL ampoule')}Repeat every 3–5 min, maximum 3 mg.${highRisk() ? '<br><b>Mobitz II / complete block:</b> atropine often does not work. Do not delay pacing.' : ''} Not effective after heart transplant.</div></div>
        <div class="arChoice" style="grid-template-columns:1fr;margin:10px 0 0"><button type="button" class="red" data-p="batro:1" ${mg >= 3 ? 'disabled' : ''}>${mg >= 3 ? 'Maximum 3 mg given' : `💉 Atropine dose ${mg + 1} given (1 mg)`}</button></div>
        <p class="arNote">Atropine given: <b>${mg} mg</b> of 3 mg.</p>`, mg === 0));
      if (mg > 0) s.push(step(5, 'Reassess after 3–5 minutes', `<p class="arNote" style="margin:0 0 8px">Heart rate, blood pressure, mental status, perfusion.</p>` + pick('bresp', [['yes', 'Responding', 'Symptoms improved'], ['no', 'Not responding', 'Still symptomatic']], B.resp), !B.resp));
      if (B.resp === 'yes') s.push(step(6, 'Responding', '<ul><li>Keep monitoring; repeat atropine 1 mg every 3–5 min if needed (max 3 mg).</li><li>Treat the cause.</li><li>Expert consultation' + (highRisk() ? '; pacing pads on (high-risk block)' : '') + '.</li></ul>'));
      if (B.resp === 'no') {
        s.push(step(6, 'Second-line treatment: choose', `<p class="arNote" style="margin:0 0 8px">${mg < 3 ? 'Atropine can be repeated up to 3 mg while you prepare. ' : ''}AHA 2025: transcutaneous pacing and/or an adrenaline or dopamine infusion.</p>` +
          pick('b2', [['pace', '⚡ Transcutaneous pacing', 'Defibrillator in pacing mode'], ['adr', '💉 Adrenaline infusion', '2–10 microgram/min'], ['dop', '💉 Dopamine infusion', '5–20 microgram/kg/min']], B.second, highRisk() ? 'pace' : null), !B.second));
        if (B.second) s.push(step(7, 'Step by step (tick as you go)', bSecond()));
        if (B.second) s.push(step(8, 'Then', '<ul><li>Expert consultation (cardiology).</li><li>Transvenous pacing.</li><li>Keep treating the cause.</li></ul>'));
      }
    }
    s.push(codeBtn);
    return `<div class="ar">${B.r ? reset('b') : ''}${s.join('')}<p class="arNote">Based on the ACLS adult bradycardia-with-a-pulse algorithm (AHA 2025). Follow the team leader.</p></div>`;
  }

  // ---------- render + events ----------
  function render() { $('bradyRoot').innerHTML = brady(); $('tachyRoot').innerHTML = tachy(); }
  // Used by the ECG helper: start a flow at the chosen rhythm.
  PEG.setRhythm = (f, id) => {
    if (f === 'tachy') T = { r: id, abc: {}, sym: {}, none: false, tx: null, done: {} };
    else B = { r: id, abc: {}, sym: {}, none: false, atro: 0, resp: null, second: null, done: {} };
    render(); showSub(f); window.scrollTo({ top: $('subtabs').getBoundingClientRect().top + scrollY - 120 });
  };
  function goNext(root) {
    const c = root.querySelector('.arStep.cur'); if (!c) return;
    const r = c.getBoundingClientRect(); if (r.top > innerHeight * 0.7 || r.top < 0) window.scrollTo({ top: r.top + scrollY - 130, behavior: 'smooth' });
  }
  function onClick(e) {
    const g = e.target.closest('[data-goto]'); if (g) { showSub(g.dataset.goto); window.scrollTo({ top: $('subtabs').getBoundingClientRect().top + scrollY - 120 }); return; }
    const rs = e.target.closest('[data-reset]');
    if (rs) { if (rs.dataset.reset === 't') T = { r: null, abc: {}, sym: {}, none: false, tx: null, done: {} }; else B = { r: null, abc: {}, sym: {}, none: false, atro: 0, resp: null, second: null, done: {} }; render(); return; }
    const p = e.target.closest('button[data-p]'); if (!p) return;
    const [k, v] = p.dataset.p.split(':');
    if (k === 'tr') { if (T.r !== v) { T.r = v; T.tx = null; T.done = {}; } }
    if (k === 'tsymnone') { T.none = !T.none; if (T.none) T.sym = {}; T.tx = null; T.done = {}; }
    if (k === 'ttx') { if (T.tx !== v) { T.tx = v; T.done = {}; } }
    if (k === 'br') { if (B.r !== v) { B.r = v; B.second = null; B.done = {}; } }
    if (k === 'bsymnone') { B.none = !B.none; if (B.none) B.sym = {}; B.resp = null; B.second = null; }
    if (k === 'batro') { if (B.atro < 3) B.atro += 1; }
    if (k === 'bresp') { B.resp = v; if (v === 'yes') B.second = null; }
    if (k === 'b2') { if (B.second !== v) { B.second = v; B.done = {}; } }
    render(); goNext(e.currentTarget);
  }
  function onChange(e) {
    const c = e.target.closest('input[data-c], input[data-s]'); if (!c) return;
    const [scope, k] = (c.dataset.c || c.dataset.s).split(':');
    const map = { tabc: T.abc, tdone: T.done, babc: B.abc, bdone: B.done, tsym: T.sym, bsym: B.sym };
    map[scope][k] = c.checked;
    if (scope === 'tsym') { if (c.checked) T.none = false; T.tx = null; T.done = {}; }
    if (scope === 'bsym') { if (c.checked) B.none = false; if (!anySym(B.sym)) { B.resp = null; B.second = null; } }
    const y = scrollY; render(); window.scrollTo(0, y); if (scope === 'tsym' || scope === 'bsym') goNext(e.currentTarget);
  }
  ['bradyRoot', 'tachyRoot'].forEach(id => { $(id).addEventListener('click', onClick); $(id).addEventListener('change', onChange); });
  render();
})();
