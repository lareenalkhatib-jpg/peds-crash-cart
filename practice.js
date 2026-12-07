// Practice scenarios (Resus > Practice). Shared by the pediatric and adult pages.
// Interactive cases: answer each step, get feedback, then a summary of what went well and what to improve.
(function () {
  const PEG = window.PEG; const root = document.getElementById('practiceRoot');
  if (!PEG || !root) return;
  const ADULT = !!PEG.adult;
  const STORE = ADULT ? 'practiceAdult' : 'practicePeds';

  const css = document.createElement('style');
  css.textContent = `
.pr{display:grid;gap:12px}
.prCard{border:1px solid var(--line);border-radius:14px;padding:14px;background:var(--bg)}
.prCard h3{margin:0 0 6px;font-size:18px}
.prBig{font:inherit;font-weight:800;font-size:18px;min-height:60px;width:100%;border-radius:14px;border:0;background:#b42318;color:#fff;cursor:pointer}
.prList{display:grid;gap:8px}
.prItem{display:flex;gap:10px;align-items:center;justify-content:space-between;text-align:left;font:inherit;font-size:16px;font-weight:700;min-height:56px;border-radius:12px;border:2px solid var(--line);background:var(--panel);color:var(--ink);cursor:pointer;padding:8px 12px;width:100%}
.prItem small{display:block;font-weight:500;font-size:13px;color:var(--mute)}
.prTag{display:inline-block;font-size:12px;font-weight:800;border-radius:10px;padding:2px 8px;margin-right:6px;background:#111418;color:#fff}
.prTag.arrest{background:#b42318}.prTag.tachy{background:#b54708}.prTag.brady{background:#1d4ed8}
.prBest{font-size:13px;font-weight:700;color:#1e7a3c;white-space:nowrap}
.prHead{display:flex;justify-content:space-between;gap:8px;align-items:center;font-size:14px;color:var(--mute)}
.prBar{height:8px;border-radius:4px;background:var(--line);overflow:hidden}.prBar i{display:block;height:100%;background:#b42318}
.prStory{font-size:16px;line-height:1.45}
.prVit{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.prVit span{background:var(--panel);border-radius:8px;padding:4px 8px;font-size:14px;font-weight:700}
.prStrip{background:#fff5f5;border:1px solid #f3c4c4;border-radius:10px;margin-top:10px;overflow:hidden}
.prStrip svg{display:block;width:100%;height:auto}
.prStrip .lbl{font-size:12px;color:#7a2e2e;padding:4px 8px;font-weight:700}
.prQ{font-weight:800;font-size:17px;margin:0 0 10px}
.prOpt{display:block;width:100%;text-align:left;font:inherit;font-size:16px;line-height:1.35;min-height:52px;border-radius:12px;border:2px solid var(--line);background:var(--panel);color:var(--ink);cursor:pointer;padding:10px 12px;margin-bottom:8px}
.prOpt[disabled]{cursor:default;opacity:1}
.prOpt.ok{border-color:#1e7a3c;background:#e7f6ec}.prOpt.bad{border-color:#b42318;background:var(--warnbg)}
.prFb{border-radius:12px;padding:12px 14px;font-size:15px;line-height:1.45;margin:4px 0 10px}
.prFb.ok{background:#e7f6ec;border-left:5px solid #1e7a3c}.prFb.bad{background:var(--warnbg);border-left:5px solid #b42318}
.prFb b.h{display:block;font-size:16px;margin-bottom:4px}
.prNext{font:inherit;font-weight:800;font-size:17px;min-height:54px;width:100%;border-radius:12px;border:0;background:#111418;color:#fff;cursor:pointer}
.prScore{font-size:40px;font-weight:900;line-height:1}
.prSum li{margin-bottom:8px;font-size:15px;line-height:1.4}
.prBtns{display:grid;gap:8px}
.pr .arReset{font:inherit;font-weight:700;font-size:15px;min-height:44px;border-radius:12px;border:2px solid var(--line);background:var(--bg);color:var(--ink);cursor:pointer;padding:6px 14px}
.prSec{font-weight:800;font-size:16px;margin:12px 0 6px}
.subtabs{grid-template-columns:repeat(4,minmax(0,1fr))!important}
.subtabs .rs{display:none}
@media(max-width:430px){.subtabs .rl{display:none}.subtabs .rs{display:inline}}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]) .prOpt.ok,:root:not([data-theme=light]) .prFb.ok{background:#12351f}:root:not([data-theme=light]) .prStrip{background:#2a1717;border-color:#5b2a2a}:root:not([data-theme=light]) .prStrip .lbl{color:#f3c4c4}}
`;
  document.head.appendChild(css);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------- rhythm strips (drawn, about 6 seconds) ----------
  function rng(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
  function beat(pts, x, o) {
    const b = 60; o = o || {};
    if (o.p !== false) { pts.push([x, b], [x + 4, b - 5], [x + 8, b]); x += 8 + (o.pr || 8); }
    if (o.wide) { pts.push([x, b], [x + 6, b - 34], [x + 14, b + 16], [x + 22, b], [x + 30, b - 12], [x + 42, b]); x += 42; }
    else { pts.push([x, b], [x + 2, b + 4], [x + 5, b - 38], [x + 8, b + 10], [x + 10, b]); x += 10; if (o.t !== false) { pts.push([x + 10, b], [x + 17, b - 9], [x + 26, b]); x += 26; } }
    return x;
  }
  function strip(type) {
    const W = 600, pts = [], b = 60, r = rng(7);
    const flat = (x0, x1) => pts.push([x0, b], [x1, b]);
    if (type === 'vf') { for (let x = 0; x <= W; x += 3) pts.push([x, b + Math.sin(x / 9) * (14 + 10 * Math.sin(x / 47)) + (r() - .5) * 10]); }
    else if (type === 'asy') { for (let x = 0; x <= W; x += 20) pts.push([x, b + (r() - .5) * 2]); }
    else if (type === 'vt' || type === 'tdp') { for (let x = 0; x <= W; x += 3) { const a = type === 'tdp' ? 10 + 26 * Math.abs(Math.sin(x / 120)) : 30; pts.push([x, b + Math.sin(x / 6.2) * a]); } }
    else if (type === 'af') { let x = 0; const rr = [38, 60, 30, 52, 44, 70, 34, 48, 62, 36, 46]; let i = 0; while (x < W) { const n = rr[i++ % rr.length]; const x0 = x; for (; x < x0 + n - 10; x += 3) pts.push([x, b + (r() - .5) * 6]); x = beat(pts, x, { p: false, t: false }); } }
    else if (type === 'afl') { let x = 0, k = 0; while (x < W) { if (k % 2 === 1) { x = beat(pts, x, { p: false, t: false }); } else { for (let j = 0; j < 2; j++) { pts.push([x, b], [x + 14, b - 9], [x + 16, b + 2]); x += 16; } } k++; } }
    else if (type === 'chb') { // P waves at about 80/min, wide escape at about 35/min
      const ps = []; for (let x = 10; x < W; x += 75) ps.push(x); const qs = []; for (let x = 40; x < W; x += 170) qs.push(x);
      const ev = ps.map(x => ['p', x]).concat(qs.map(x => ['q', x])).sort((a, c) => a[1] - c[1]); let x = 0;
      ev.forEach(([k, at]) => { if (at < x) return; flat(x, at); x = k === 'p' ? (pts.push([at, b], [at + 4, b - 5], [at + 8, b]), at + 8) : beat(pts, at, { p: false, wide: true }); });
      flat(x, W);
    }
    else if (type === 'mob2') { let x = 0, n = 0; while (x < W - 60) { if (n % 3 === 2) { pts.push([x, b], [x + 4, b - 5], [x + 8, b]); x += 8; flat(x, x + 70); x += 70; } else { x = beat(pts, x, { pr: 14 }); flat(x, x + 40); x += 40; } n++; } flat(x, W); }
    else { // regular rhythms with an interval (pixels per beat; 100 px = 1 second)
      const rate = { nsr: 80, sb: 40, svt: 210, st: 130, pea: 45, isvt: 270 }[type] || 80;
      const rrpx = 6000 / rate; let x = 4;
      while (x < W - 30) { const x0 = x; x = beat(pts, x, { p: type !== 'svt' && type !== 'isvt', t: rrpx > 45, wide: type === 'pea' }); const nx = x0 + rrpx; if (nx > x) { flat(x, nx); x = nx; } }
      flat(x, W);
    }
    const d = pts.filter(p => p[0] <= W).map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    let grid = ''; for (let x = 0; x <= W; x += 20) grid += `<line x1="${x}" y1="0" x2="${x}" y2="110" stroke="#f3c4c4" stroke-width="${x % 100 ? .5 : 1.2}"/>`; for (let y = 0; y <= 110; y += 20) grid += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#f3c4c4" stroke-width=".5"/>`;
    return `<svg viewBox="0 0 ${W} 110" role="img" aria-label="Monitor rhythm strip">${grid}<path d="${d}" fill="none" stroke="#111418" stroke-width="2" stroke-linejoin="round"/></svg>`;
  }

  // ---------- scenario bank ----------
  // Each step: s (story), rh (rhythm strip), v (vital signs), q (question), o: [text, correct, feedback], k (skill).
  const O = (t, ok, f) => [t, ok, f];
  const ADULT_S = [
    { id: 'a-vf', tag: 'arrest', title: 'Witnessed VF arrest on the ward', who: '62-year-old man', steps: [
      { s: 'He collapses while walking to the bathroom. He does not respond, and is making occasional gasping breaths. You cannot feel a pulse within 10 seconds.', q: 'What do you do first?', k: 'Recognising cardiac arrest and starting CPR', o: [
        O('Call for help (Code Blue) and start chest compressions straight away; get the defibrillator.', true, 'Gasping is not normal breathing. Start high-quality CPR at once: 100–120 per minute, at least 5 cm deep, full recoil, 30:2.'),
        O('Give 2 rescue breaths, then recheck the pulse for 30 seconds.', false, 'Do not delay compressions. Pulse checks take no more than 10 seconds.'),
        O('Attach the monitor first, then decide whether he needs CPR.', false, 'Compressions start immediately; the defibrillator is attached as soon as it arrives.'),
        O('Give adrenaline 1 mg IV.', false, 'CPR and early defibrillation come first. Drugs come later.')] },
      { s: 'The pads are on. This is the rhythm on the monitor.', rh: 'vf', q: 'What is the rhythm, and what do you do?', k: 'Recognising VF and the first shock', o: [
        O('VF: shock 200 J, then restart CPR immediately.', true, 'VF is shockable. In this app the adult sequence is 200 J, then 250, 300 and 360 J.'),
        O('Asystole: give adrenaline 1 mg.', false, 'This is chaotic electrical activity with no QRS complexes: ventricular fibrillation, a shockable rhythm.'),
        O('VT with a pulse: synchronised cardioversion.', false, 'There is no pulse and no organised QRS. This is VF; defibrillate (not synchronised).'),
        O('VF: check the pulse again before shocking.', false, 'Do not delay the shock with another pulse check.')] },
      { s: 'The shock is delivered.', q: 'What next?', k: 'CPR straight after the shock', o: [
        O('Restart CPR immediately for 2 minutes, without a pulse or rhythm check.', true, 'Resume compressions straight after the shock; check the rhythm after 2 minutes.'),
        O('Check the pulse and rhythm straight away.', false, 'Pauses reduce survival. Restart CPR at once; the rhythm check comes after 2 minutes.'),
        O('Give amiodarone 300 mg now.', false, 'The antiarrhythmic comes after the 3rd shock.'),
        O('Stop CPR to intubate.', false, 'Do not interrupt compressions for airway procedures; bag-mask ventilation 30:2 is fine.')] },
      { s: 'Two minutes later, the rhythm check still shows VF.', rh: 'vf', q: 'What do you do now?', k: 'Escalating shocks and the timing of adrenaline', o: [
        O('Shock 250 J, restart CPR, then give adrenaline 1 mg IV (10 mL of 0.1 mg/mL).', true, 'Adrenaline is given after the 2nd shock, then every 3–5 minutes. The energy steps up to 250 J.'),
        O('Shock 200 J and give amiodarone 300 mg.', false, 'After the 2nd shock the drug is adrenaline; amiodarone follows the 3rd shock.'),
        O('Give adrenaline without shocking.', false, 'VF is still present: shock first, then CPR and adrenaline.'),
        O('Stop compressions while the IV is inserted.', false, 'IV or IO access is gained during compressions.')] },
      { s: 'At the next rhythm check he is still in VF.', rh: 'vf', q: 'What now?', k: 'Antiarrhythmic after the 3rd shock', o: [
        O('Shock 300 J, restart CPR, give amiodarone 300 mg (6 mL).', true, 'Amiodarone 300 mg (or lidocaine 1–1.5 mg/kg) after the 3rd shock. Adrenaline is not repeated in the same cycle; it is due again after the next shock.'),
        O('Shock 300 J and give adrenaline again now.', false, 'The last adrenaline was in the previous cycle. Give the antiarrhythmic in this cycle; adrenaline comes next.'),
        O('Amiodarone 150 mg.', false, 'The first dose in cardiac arrest is 300 mg; the second is 150 mg.'),
        O('Lidocaine 3 mg/kg.', false, 'The lidocaine dose is 1–1.5 mg/kg, then 0.5–0.75 mg/kg.')] },
      { s: 'At the next check there is an organised rhythm, and you feel a carotid pulse. The ETCO₂ jumped to 38 mmHg.', rh: 'nsr', v: ['BP 84/50', 'SpO₂ 99% on 100% O₂', 'HR 88'], q: 'What is the priority now?', k: 'Post-ROSC targets (adult)', o: [
        O('Post-ROSC care: titrate oxygen to SpO₂ 90–98%, ventilate to PaCO₂ 35–45 mmHg, treat low BP to MAP ≥ 65 mmHg, 12-lead ECG.', true, 'AHA 2025 adult post-cardiac arrest targets.'),
        O('Continue CPR for another 2 minutes.', false, 'A pulse is present: this is ROSC. Stop compressions and start post-arrest care.'),
        O('Keep 100% oxygen so the SpO₂ stays at 100%.', false, 'Avoid hyperoxia: once SpO₂ can be measured reliably, titrate to 90–98%.'),
        O('Give the second dose of amiodarone.', false, 'With ROSC, focus on oxygen, ventilation, blood pressure and the cause.')] },
      { s: 'The 12-lead ECG shows ST elevation in V1–V4. He does not follow commands.', q: 'Which plan is right?', k: 'Post-arrest care: coronary angiography and temperature control', o: [
        O('Emergency coronary angiography, and temperature control (32–37.5 °C) for at least 36 hours; prevent fever.', true, 'STEMI after ROSC: urgent angiography. Comatose patients need deliberate temperature control.'),
        O('No temperature management is needed.', false, 'Patients who do not follow commands after ROSC need temperature control and fever prevention.'),
        O('Wait 72 hours before involving cardiology.', false, 'ST elevation after cardiac arrest needs emergency coronary angiography.'),
        O('Cool to 30 °C.', false, 'The AHA range is 32–37.5 °C.')] },
    ] },
    { id: 'a-pea', tag: 'arrest', title: 'PEA arrest in a dialysis patient', who: '58-year-old woman', steps: [
      { s: 'She has missed her last two dialysis sessions and becomes unresponsive. There is no pulse. The monitor shows this rhythm.', rh: 'pea', q: 'What is the rhythm and what do you do?', k: 'Non-shockable rhythm: early adrenaline', o: [
        O('PEA: no shock; CPR and adrenaline 1 mg as soon as possible.', true, 'Organised electrical activity without a pulse is PEA. Give adrenaline as early as possible, then every 3–5 minutes.'),
        O('VF: shock 200 J.', false, 'This is an organised (slow, wide) rhythm, not VF. PEA is not shockable.'),
        O('Bradycardia: atropine 1 mg.', false, 'There is no pulse, so this is cardiac arrest (PEA), not bradycardia.'),
        O('Synchronised cardioversion.', false, 'Cardioversion is for tachycardia with a pulse.')] },
      { s: 'CPR is in progress and adrenaline has been given.', q: 'What is the most likely reversible cause?', k: 'Reversible causes (H’s and T’s)', o: [
        O('Hyperkalaemia.', true, 'Missed dialysis plus wide, slow complexes strongly suggests high potassium.'),
        O('Tension pneumothorax.', false, 'Possible in general, but nothing here points to it.'),
        O('Hypothermia.', false, 'Nothing suggests a low temperature.'),
        O('Cardiac tamponade.', false, 'Possible, but the history points to hyperkalaemia.')] },
      { s: 'You suspect hyperkalaemia.', q: 'Which treatment do you give during CPR?', k: 'Treating hyperkalaemia in cardiac arrest', o: [
        O('Calcium gluconate 10% 15–30 mL IV, plus sodium bicarbonate 50 mEq and insulin 10 units with 50 mL of 50% dextrose.', true, 'Calcium protects the heart; bicarbonate and insulin with dextrose move potassium into the cells.'),
        O('Potassium chloride.', false, 'This would make it worse.'),
        O('Amiodarone 300 mg.', false, 'Not a treatment for hyperkalaemia, and PEA is not a shockable rhythm.'),
        O('Atropine 3 mg.', false, 'Atropine is not part of the cardiac arrest algorithm.')] },
      { s: 'At the next rhythm check the monitor shows a flat line. Leads, gain and pads are checked.', rh: 'asy', q: 'What do you do?', k: 'Managing asystole', o: [
        O('Continue CPR; adrenaline every 3–5 minutes; keep treating the cause. No shock.', true, 'Asystole is not shockable. Continue high-quality CPR and adrenaline.'),
        O('Shock 360 J.', false, 'Asystole is not shockable.'),
        O('Atropine 1 mg.', false, 'Atropine is not used in cardiac arrest.'),
        O('Stop resuscitation now.', false, 'A treatable cause (hyperkalaemia) is being treated; continue.')] },
      { s: 'At the next check there is an organised rhythm with a pulse.', rh: 'nsr', v: ['BP 92/58', 'SpO₂ 96%'], q: 'What next?', k: 'Post-ROSC care and treating the cause', o: [
        O('Blood gas and potassium, 12-lead ECG, SpO₂ 90–98%, MAP ≥ 65 mmHg, and urgent dialysis.', true, 'Post-ROSC care plus definitive treatment of the cause.'),
        O('Nothing more: the rhythm is back.', false, 'The cause must still be treated, or she will re-arrest.'),
        O('Give more calcium every 5 minutes regardless of results.', false, 'Guide further treatment by potassium and ECG.'),
        O('Extubate and discharge to the ward.', false, 'She needs critical care after ROSC.')] },
    ] },
    { id: 'a-chb', tag: 'brady', title: 'Complete heart block that becomes cardiac arrest', who: '78-year-old man', steps: [
      { s: 'He is dizzy and confused, with cold, clammy skin.', rh: 'chb', v: ['HR 32', 'BP 72/40', 'SpO₂ 95%'], q: 'What is the rhythm?', k: 'Recognising complete heart block', o: [
        O('Third-degree (complete) AV block.', true, 'P waves march through at their own rate with no relationship to the slow, wide QRS complexes.'),
        O('Sinus bradycardia.', false, 'In sinus bradycardia every P wave is followed by a QRS at a normal PR interval.'),
        O('Second-degree type I (Wenckebach).', false, 'Wenckebach has a PR that lengthens before a dropped beat; here P and QRS are independent.'),
        O('First-degree AV block.', false, 'In first-degree block every P is conducted, with a long but constant PR.')] },
      { s: 'He has low blood pressure, confusion and signs of shock.', q: 'How do you classify this?', k: 'Recognising symptomatic bradycardia', o: [
        O('Symptomatic bradycardia: treat now.', true, 'Hypotension, altered mental status and shock mean the bradycardia needs immediate treatment.'),
        O('Stable: observe and repeat the ECG in an hour.', false, 'He has signs of poor perfusion; he needs treatment now.'),
        O('Cardiac arrest: start CPR.', false, 'He has a pulse; this is symptomatic bradycardia.'),
        O('Anxiety: reassure him.', false, 'HR 32 with hypotension is a medical emergency.')] },
      { s: 'IV access is in and the pacing pads are on.', q: 'What is the first drug?', k: 'First-line treatment for bradycardia', o: [
        O('Atropine 1 mg IV (10 mL of the 0.1 mg/mL minijet), while preparing pacing.', true, 'Atropine 1 mg every 3–5 minutes, maximum 3 mg. In complete heart block it often fails, so do not delay pacing.'),
        O('Adenosine 6 mg.', false, 'Adenosine is for SVT and would slow the heart further.'),
        O('Amiodarone 150 mg.', false, 'Amiodarone is for tachyarrhythmias.'),
        O('Atropine 0.5 mg; it cannot be repeated.', false, 'The adult dose is 1 mg, repeated every 3–5 minutes up to 3 mg.')] },
      { s: 'After 2 mg of atropine nothing has changed.', v: ['HR 34', 'BP 70/38'], q: 'What next?', k: 'Second-line treatment for bradycardia', o: [
        O('Transcutaneous pacing, and/or adrenaline infusion 2–10 microgram/min or dopamine 5–20 microgram/kg/min.', true, 'AHA 2025 second-line options. Get expert help and plan transvenous pacing.'),
        O('Keep giving atropine up to 6 mg.', false, 'The maximum total atropine dose is 3 mg.'),
        O('Synchronised cardioversion.', false, 'Cardioversion is for tachyarrhythmias.'),
        O('Wait and recheck in 30 minutes.', false, 'He is still shocked; escalate now.')] },
      { s: 'Pacing is started. Each pacing spike is now followed by a wide QRS on the monitor.', q: 'How do you confirm that the pacing is working?', k: 'Confirming pacing capture', o: [
        O('Feel a femoral pulse at the paced rate (mechanical capture).', true, 'Electrical capture on the monitor is not enough; confirm a pulse. The carotid can be misleading because of muscle twitching.'),
        O('Feel the carotid pulse.', false, 'Pacing makes the muscles twitch, which can feel like a carotid pulse. Use the femoral pulse.'),
        O('The pacing spikes alone confirm it.', false, 'Spikes show the device is firing, not that the heart is contracting.'),
        O('Increase the rate to 120 per minute.', false, 'A rate of 60–80 per minute is usually enough.')] },
      { s: 'He suddenly becomes unresponsive. The monitor still shows organised complexes, but there is no pulse.', rh: 'pea', q: 'What do you do?', k: 'Recognising PEA', o: [
        O('Start CPR: PEA pathway, adrenaline 1 mg as soon as possible.', true, 'Organised activity without a pulse is PEA. Start CPR and give adrenaline.'),
        O('Only increase the pacing current.', false, 'No pulse means cardiac arrest. Start CPR first.'),
        O('Shock 200 J.', false, 'PEA is not shockable.'),
        O('Give atropine 1 mg.', false, 'Atropine is not used in cardiac arrest.')] },
    ] },
    { id: 'a-svtu', tag: 'tachy', title: 'Unstable SVT', who: '45-year-old woman', steps: [
      { s: 'She has had palpitations for an hour. She is confused, pale and has chest pain.', rh: 'svt', v: ['HR 190', 'BP 78/45'], q: 'What is the rhythm?', k: 'Recognising SVT', o: [
        O('SVT: narrow, regular, fast, no visible P waves.', true, 'A narrow regular tachycardia at this rate without visible P waves is most likely SVT.'),
        O('Sinus tachycardia.', false, 'Sinus tachycardia has P waves before each QRS and rarely exceeds 150 at rest in adults.'),
        O('Atrial fibrillation.', false, 'AF is irregularly irregular; this rhythm is regular.'),
        O('Ventricular tachycardia.', false, 'VT has wide QRS complexes; these are narrow.')] },
      { s: 'She has low blood pressure, an altered mental status and ischaemic chest pain.', q: 'Is she stable or unstable?', k: 'Deciding stable or unstable', o: [
        O('Unstable: synchronised cardioversion now.', true, 'Hypotension, altered mental status, shock, ischaemic chest pain or acute heart failure caused by the tachycardia mean she is unstable.'),
        O('Stable: try vagal manoeuvres and observe.', false, 'She has signs of poor perfusion.'),
        O('Cardiac arrest: start CPR.', false, 'She has a pulse.'),
        O('It does not matter; give adenosine either way.', false, 'Stability decides the treatment.')] },
      { s: 'You prepare to cardiovert.', q: 'Which energy and mode?', k: 'Synchronised cardioversion energy', o: [
        O('Synchronised 100 J; sedate if possible without delaying.', true, 'AHA 2025: narrow-complex tachycardia (SVT) 100 J synchronised. Adenosine may be tried first only if IV access is in and it will not delay.'),
        O('Unsynchronised 360 J.', false, 'Unsynchronised shocks with a pulse can trigger VF. Use SYNC.'),
        O('Synchronised 200 J.', false, '200 J is the starting energy for AF and flutter; SVT starts at 100 J.'),
        O('Verapamil 5 mg first, then wait.', false, 'She is unstable: cardioversion is the treatment.')] },
      { s: 'The first shock did not convert the rhythm.', q: 'Before the next shock, what must you do?', k: 'Repeat cardioversion safely', o: [
        O('Press SYNC again (many devices turn it off after each shock) and increase the energy.', true, 'Check the sync markers on each R wave before every repeat shock.'),
        O('Turn SYNC off to save time.', false, 'An unsynchronised shock with a pulse can cause VF.'),
        O('Lower the energy to 50 J.', false, 'If a shock fails, increase the energy.'),
        O('Give amiodarone 300 mg push.', false, 'The arrest dose is not used here; consider amiodarone 150 mg over 10 minutes if cardioversion keeps failing.')] },
    ] },
    { id: 'a-svts', tag: 'tachy', title: 'Stable SVT in the emergency department', who: '28-year-old man', steps: [
      { s: 'He has had palpitations for 30 minutes. He is alert, with no chest pain or breathlessness.', rh: 'svt', v: ['HR 180', 'BP 124/78', 'SpO₂ 99%'], q: 'Stable or unstable, and what do you do first?', k: 'Deciding stable or unstable', o: [
        O('Stable: monitor, IV access, 12-lead ECG, then vagal manoeuvres.', true, 'No signs of poor perfusion. Vagal manoeuvres are first-line for stable SVT.'),
        O('Unstable: synchronised cardioversion.', false, 'He has no hypotension, altered mental status, shock, chest pain or heart failure.'),
        O('Amiodarone 300 mg push.', false, 'This is the cardiac arrest dose and is not first-line for SVT.'),
        O('Discharge with a beta blocker.', false, 'He is still in SVT and needs treatment now.')] },
      { s: 'You decide on a vagal manoeuvre.', q: 'Which is the best technique?', k: 'Vagal manoeuvres', o: [
        O('Modified Valsalva: blow into a 10 mL syringe for 15 seconds, then lie flat with legs raised.', true, 'The modified Valsalva manoeuvre is the most effective vagal technique.'),
        O('Press on both carotid arteries together.', false, 'Never massage both carotids. Carotid massage carries a stroke risk.'),
        O('Press on the eyeballs.', false, 'Eyeball pressure is unsafe and not recommended.'),
        O('Drink a glass of warm water.', false, 'Not effective.')] },
      { s: 'He is still in SVT after the vagal manoeuvre.', q: 'What next?', k: 'Adenosine: first dose', o: [
        O('Adenosine 6 mg rapid IV push into a large vein, immediately followed by a 20 mL saline flush.', true, 'Warn him about brief chest discomfort and flushing; record the ECG during the dose.'),
        O('Adenosine 6 mg slowly over 2 minutes.', false, 'Adenosine is broken down in seconds; it must be a rapid push with a flush.'),
        O('Adenosine 12 mg via a central line.', false, 'Via a central line the first dose is 3 mg; peripherally it is 6 mg.'),
        O('Synchronised cardioversion 100 J.', false, 'He is stable; drugs come first.')] },
      { s: 'The first dose did not convert him.', q: 'What next?', k: 'Adenosine: second dose', o: [
        O('Adenosine 12 mg rapid push with a flush.', true, 'The second dose is 12 mg.'),
        O('Repeat 6 mg.', false, 'The second dose is 12 mg.'),
        O('Adenosine 18 mg.', false, 'The doses are 6 mg then 12 mg.'),
        O('Defibrillate 360 J.', false, 'He is stable and has a pulse.')] },
      { s: 'He converts to sinus rhythm.', rh: 'nsr', q: 'What should happen now?', k: 'After conversion', o: [
        O('Repeat 12-lead ECG (look for pre-excitation / WPW), monitor, and arrange follow-up.', true, 'A post-conversion ECG can reveal WPW, which changes long-term management.'),
        O('Discharge without an ECG.', false, 'Always get a 12-lead ECG in sinus rhythm.'),
        O('Start an amiodarone infusion.', false, 'Not needed after successful conversion of SVT.'),
        O('Cardiovert to make sure.', false, 'He is already in sinus rhythm.')] },
    ] },
    { id: 'a-af', tag: 'tachy', title: 'Fast AF with pulmonary oedema', who: '70-year-old woman', steps: [
      { s: 'She is breathless with crackles to both lungs and is drowsy.', rh: 'af', v: ['HR 165, irregular', 'BP 80/50', 'SpO₂ 86%'], q: 'What is the rhythm?', k: 'Recognising AF', o: [
        O('Atrial fibrillation with a fast ventricular rate.', true, 'Narrow, irregularly irregular, with no clear P waves.'),
        O('SVT.', false, 'SVT is regular; this is irregularly irregular.'),
        O('Atrial flutter.', false, 'Flutter has saw-tooth flutter waves; here the baseline is chaotic.'),
        O('Polymorphic VT.', false, 'The QRS complexes are narrow.')] },
      { s: 'She has acute heart failure, low blood pressure and drowsiness.', q: 'What is the treatment?', k: 'Cardioversion energy for AF', o: [
        O('Synchronised cardioversion 200 J.', true, 'Unstable AF: synchronised cardioversion. AHA 2025 starting energy for AF is 200 J.'),
        O('Synchronised cardioversion 100 J.', false, '100 J is for SVT and monomorphic VT; AF starts at 200 J.'),
        O('Unsynchronised defibrillation.', false, 'She has a pulse: use SYNC.'),
        O('Verapamil 5 mg IV.', false, 'Verapamil can worsen low blood pressure and heart failure. She needs cardioversion.')] },
      { s: 'She converts to sinus rhythm and improves.', q: 'What also needs to be considered?', k: 'After cardioversion of AF', o: [
        O('Anticoagulation, the cause (ischaemia, sepsis, thyroid, electrolytes) and expert follow-up.', true, 'AF carries a stroke risk; look for and treat the trigger.'),
        O('Nothing; AF is cured.', false, 'AF often recurs and carries a stroke risk.'),
        O('Amiodarone 300 mg push.', false, 'That is the cardiac arrest dose.'),
        O('Adenosine to prevent recurrence.', false, 'Adenosine does not prevent AF.')] },
    ] },
    { id: 'a-vt', tag: 'tachy', title: 'Stable VT that becomes pulseless', who: '66-year-old man', steps: [
      { s: 'He has palpitations after a recent heart attack. He is alert and talking.', rh: 'vt', v: ['HR 170, regular', 'BP 118/76'], q: 'What is the rhythm and is he stable?', k: 'Recognising monomorphic VT', o: [
        O('Monomorphic VT, currently stable.', true, 'Wide, regular complexes of the same shape. No signs of poor perfusion.'),
        O('SVT, stable.', false, 'The QRS is wide. Treat a wide regular tachycardia as VT.'),
        O('Polymorphic VT, unstable.', false, 'The complexes are uniform, and he has no signs of instability.'),
        O('Sinus tachycardia.', false, 'Wide complexes without P waves at 170 are not sinus.')] },
      { s: 'He remains stable.', q: 'What is the first-line drug?', k: 'Drug treatment of stable VT', o: [
        O('Amiodarone 150 mg in 100 mL D5W over 10 minutes (repeat if needed), then 1 mg/min for 6 hours.', true, 'Adenosine may be considered only if the rhythm is regular and monomorphic. Get expert help.'),
        O('Verapamil 5 mg IV.', false, 'Verapamil in VT can cause collapse. Never give it for a wide-complex tachycardia.'),
        O('Defibrillate now.', false, 'He is stable with a pulse.'),
        O('Lidocaine 3 mg/kg.', false, 'Not the right dose, and amiodarone is first-line here.')] },
      { s: 'During the infusion he becomes unresponsive. No pulse. Same rhythm on the monitor.', rh: 'vt', q: 'What do you do?', k: 'Pulseless VT', o: [
        O('Pulseless VT: start CPR and give an unsynchronised shock (200 J).', true, 'Pulseless VT is treated exactly like VF.'),
        O('Synchronised cardioversion 100 J.', false, 'There is no pulse. Defibrillate (unsynchronised).'),
        O('Give the rest of the amiodarone and wait.', false, 'This is cardiac arrest: CPR and shock now.'),
        O('Adenosine 6 mg.', false, 'This is cardiac arrest.')] },
    ] },
    { id: 'a-rvf', tag: 'arrest', title: 'Refractory VF', who: '54-year-old man', steps: [
      { s: 'He is in VF. He has had shocks at 200, 250 and 300 J, adrenaline once and amiodarone 300 mg. VF continues at the next check.', rh: 'vf', q: 'What is the 4th shock?', k: 'Shock energy escalation', o: [
        O('360 J (maximum), then CPR; adrenaline is due again.', true, 'This app escalates 200, 250, 300, then 360 J. Adrenaline every 3–5 minutes (after even shocks).'),
        O('200 J again.', false, 'Escalate the energy for refractory VF.'),
        O('No shock; give amiodarone 150 mg only.', false, 'VF is still present: shock.'),
        O('Synchronised 100 J.', false, 'VF cannot be synchronised.')] },
      { s: 'After the 360 J shock he is still in VF.', rh: 'vf', q: 'What else can the team consider?', k: 'Refractory VF', o: [
        O('Double sequential defibrillation or a vector change (anteroposterior pads), continue CPR, amiodarone 150 mg, and look for causes.', true, 'At maximum energy the app prompts double sequential defibrillation. Keep treating reversible causes (for example coronary occlusion).'),
        O('Stop resuscitation.', false, 'Refractory VF can still survive; keep going and look for causes.'),
        O('Set the energy to 500 J.', false, 'Standard defibrillators cannot deliver this.'),
        O('Give atropine.', false, 'Atropine has no role in VF.')] },
    ] },
  ];

  const PEDS_S = [
    { id: 'p-vf', tag: 'arrest', title: 'Child VF arrest at school', who: '6-year-old, 20 kg', steps: [
      { s: 'He collapses during a football match. He does not respond, is not breathing normally, and has no pulse.', q: 'What do you do first?', k: 'Starting paediatric CPR', o: [
        O('Shout for help and start CPR (30:2 alone, 15:2 with two rescuers); get the defibrillator.', true, 'A sudden witnessed collapse in a child is likely cardiac: get the defibrillator early.'),
        O('Check the pulse for 30 seconds.', false, 'Pulse checks take no more than 10 seconds.'),
        O('Give adrenaline first.', false, 'CPR and defibrillation come first.'),
        O('Wait for the paediatric team before starting.', false, 'Start CPR immediately.')] },
      { s: 'The pads are on.', rh: 'vf', q: 'What is the rhythm and the first shock?', k: 'First shock dose', o: [
        O('VF: shock 2 J/kg = 40 J, then restart CPR immediately.', true, 'AHA 2025: first shock 2 J/kg.'),
        O('VF: shock 4 J/kg = 80 J.', false, 'The first shock is 2 J/kg; the second is 4 J/kg.'),
        O('VF: shock 10 J/kg = 200 J.', false, '10 J/kg is the maximum, not the first dose.'),
        O('Asystole: adrenaline.', false, 'This is VF, a shockable rhythm.')] },
      { s: 'Two minutes later, VF is still present.', rh: 'vf', q: 'What next?', k: 'Second shock and adrenaline dose', o: [
        O('Shock 4 J/kg = 80 J, restart CPR, then adrenaline 0.01 mg/kg = 0.2 mg = 2 mL of 0.1 mg/mL.', true, 'Adrenaline after the 2nd shock, then every 3–5 minutes.'),
        O('Shock 80 J, then adrenaline 2 mL of the 1 mg/mL ampoule.', false, 'That is 2 mg, ten times the dose. Use the 0.1 mg/mL (1:10,000) syringe for IV/IO.'),
        O('Shock 40 J again.', false, 'The second shock is 4 J/kg.'),
        O('Amiodarone now.', false, 'The antiarrhythmic comes after the 3rd shock.')] },
      { s: 'At the next check he is still in VF.', rh: 'vf', q: 'What now?', k: 'Antiarrhythmic dose', o: [
        O('Shock 4 J/kg = 80 J, restart CPR, amiodarone 5 mg/kg = 100 mg (2 mL), or lidocaine 1 mg/kg = 20 mg.', true, 'Later shocks are 4 J/kg or higher (maximum 10 J/kg or the adult dose).'),
        O('Amiodarone 300 mg.', false, 'That is the adult dose. Children: 5 mg/kg (max 300 mg) = 100 mg here.'),
        O('Adrenaline again in this cycle.', false, 'Adrenaline was given in the previous cycle; it is due again after the next shock (every 3–5 minutes).'),
        O('Shock 10 J/kg straight away.', false, 'Higher doses may be considered for refractory VF, but 4 J/kg is the standard next dose.')] },
      { s: 'At the next check there is an organised rhythm with a pulse.', rh: 'nsr', v: ['HR 110', 'BP 88/50', 'SpO₂ 100% on 100% O₂'], q: 'What are your post-ROSC targets?', k: 'Paediatric post-ROSC targets', o: [
        O('SpO₂ 94–99%, normal CO₂, systolic and mean BP above the 10th percentile for age, prevent fever.', true, 'AHA 2025 paediatric post-cardiac arrest care.'),
        O('Keep SpO₂ at 100% with 100% oxygen.', false, 'Avoid hyperoxia: wean to SpO₂ 94–99%.'),
        O('Hyperventilate to a low CO₂.', false, 'Aim for normal CO₂.'),
        O('Let the temperature rise; fever is protective.', false, 'Avoid fever (above 37.5 °C).')] },
    ] },
    { id: 'p-inf', tag: 'arrest', title: 'Infant with bronchiolitis: bradycardia to asystole', who: '4-month-old, 8 kg', steps: [
      { s: 'She stops breathing. You start bag-mask ventilation with 100% oxygen and good chest rise, but she remains pale and floppy.', rh: 'sb', v: ['HR 48', 'Poor perfusion'], q: 'What do you do now?', k: 'Bradycardia with poor perfusion: start CPR', o: [
        O('Start chest compressions: HR below 60 with poor perfusion despite oxygenation and ventilation.', true, 'AHA 2025: in infants and children start CPR when HR stays below 60 with poor perfusion despite good ventilation.'),
        O('Atropine first and wait for it to work.', false, 'Atropine is for vagal causes or AV block. With HR < 60 and poor perfusion, start CPR.'),
        O('Continue ventilation only and recheck in 5 minutes.', false, 'HR < 60 with poor perfusion despite ventilation needs compressions now.'),
        O('Transcutaneous pacing first.', false, 'CPR comes first.')] },
      { s: 'Two rescuers are available.', q: 'Which technique is correct?', k: 'Infant CPR technique', o: [
        O('Two-thumb encircling-hands technique (or heel of one hand), at least one third of chest depth (about 4 cm), 15:2.', true, 'AHA 2025 removed the 2-finger technique.'),
        O('Two fingers, 5–6 cm deep, 30:2.', false, 'The 2-finger technique is no longer recommended; infant depth is about 4 cm; two rescuers use 15:2.'),
        O('Heel of both hands, 5 cm, 30:2.', false, 'Too deep for an infant, and two rescuers use 15:2.'),
        O('Compressions only, no breaths.', false, 'Infant arrest is usually respiratory: ventilation is essential.')] },
      { s: 'She becomes pulseless. The monitor shows this.', rh: 'asy', q: 'What is the drug and dose?', k: 'Adrenaline dose and timing (non-shockable)', o: [
        O('Adrenaline as soon as possible: 0.01 mg/kg = 0.08 mg = 0.8 mL of 0.1 mg/mL, every 3–5 minutes.', true, 'In non-shockable rhythms give the first dose as early as possible.'),
        O('Adrenaline 0.8 mL of the 1 mg/mL ampoule.', false, 'That is 0.8 mg, ten times the IV dose.'),
        O('Shock 2 J/kg.', false, 'Asystole is not shockable.'),
        O('Atropine 0.02 mg/kg.', false, 'Atropine is not used in cardiac arrest.')] },
      { s: 'She is intubated.', q: 'How do you ventilate now?', k: 'Ventilation with an advanced airway', o: [
        O('1 breath every 2–3 seconds (20–30 per minute) with continuous compressions.', true, 'AHA 2025 paediatric rate with an advanced airway.'),
        O('1 breath every 6 seconds.', false, 'That is the adult rate.'),
        O('Keep pausing for 15:2.', false, 'With an advanced airway compressions are continuous.'),
        O('40 breaths per minute.', false, 'Too fast; risk of over-ventilation.')] },
    ] },
    { id: 'p-svt', tag: 'tachy', title: 'Infant SVT', who: '6-week-old, 5 kg', steps: [
      { s: 'She has been feeding poorly. The rate does not change with crying or settling. Capillary refill is 2 seconds and she is alert.', rh: 'isvt', v: ['HR 280', 'BP normal for age'], q: 'What is the rhythm?', k: 'SVT or sinus tachycardia (infants 220, children 180)', o: [
        O('SVT: infant HR ≥ 220, no variability, no visible P waves.', true, 'Infants: SVT usually ≥ 220/min; children ≥ 180/min.'),
        O('Sinus tachycardia from dehydration.', false, 'Sinus tachycardia in infants is usually below 220, varies with activity, and has P waves.'),
        O('Ventricular tachycardia.', false, 'The QRS is narrow.'),
        O('Atrial fibrillation.', false, 'The rhythm is regular.')] },
      { s: 'She is well perfused.', q: 'What do you try first?', k: 'Vagal manoeuvres in infants', o: [
        O('Ice (in a bag or ice-cold water) to the face for 15–30 seconds, without covering the nose and mouth.', true, 'This is the infant vagal manoeuvre. Record the ECG.'),
        O('Carotid massage.', false, 'Not used in infants.'),
        O('Press on the eyeballs.', false, 'Never press on the eyes.'),
        O('Ask her to blow through a straw.', false, 'Infants cannot do a Valsalva; older children can.')] },
      { s: 'She is still in SVT.', q: 'What is the drug and dose?', k: 'Adenosine dose (paediatric)', o: [
        O('Adenosine 0.1 mg/kg = 0.5 mg rapid push, immediately flushed with 5–10 mL NS.', true, 'First dose 0.1 mg/kg (max 6 mg); second dose 0.2 mg/kg (max 12 mg).'),
        O('Adenosine 6 mg.', false, '6 mg is the maximum first dose; for 5 kg the dose is 0.5 mg.'),
        O('Adenosine 0.05 mg/kg slowly.', false, 'Adenosine must be a rapid push with a flush; the dose is 0.1 mg/kg.'),
        O('Verapamil.', false, 'Verapamil can cause profound hypotension in infants: avoid.')] },
      { s: 'The first dose did not work.', q: 'What next?', k: 'Adenosine second dose (paediatric)', o: [
        O('Adenosine 0.2 mg/kg = 1 mg rapid push with a flush.', true, 'Second dose 0.2 mg/kg (max 12 mg).'),
        O('Repeat 0.5 mg.', false, 'Double the dose: 0.2 mg/kg.'),
        O('Adenosine 12 mg.', false, '12 mg is the maximum second dose, far above 0.2 mg/kg for 5 kg.'),
        O('Amiodarone 300 mg.', false, 'That is an adult arrest dose.')] },
      { s: 'She becomes mottled, with weak pulses and low blood pressure.', rh: 'isvt', q: 'What now?', k: 'Paediatric cardioversion energy', o: [
        O('Synchronised cardioversion 0.5–1 J/kg (2.5–5 J); if not effective, 2 J/kg (10 J).', true, 'Sedate if possible without delaying.'),
        O('Unsynchronised shock 2 J/kg.', false, 'She has a pulse: synchronise.'),
        O('Synchronised 4 J/kg.', false, 'Start at 0.5–1 J/kg, then 2 J/kg.'),
        O('More adenosine and wait.', false, 'She is now poorly perfused: cardiovert.')] },
    ] },
    { id: 'p-brady', tag: 'brady', title: 'Hypoxic bradycardia becoming PEA', who: '3-year-old, 15 kg', steps: [
      { s: 'After choking on food (now cleared), he is grey and barely breathing.', rh: 'sb', v: ['HR 45', 'SpO₂ 70%', 'Poor perfusion'], q: 'What is the first priority?', k: 'Oxygenation and ventilation first', o: [
        O('Open the airway and give bag-mask ventilation with 100% oxygen.', true, 'Bradycardia in children is usually caused by hypoxia: fix oxygenation and ventilation first.'),
        O('Atropine 0.02 mg/kg.', false, 'Treat the cause (hypoxia) first.'),
        O('Synchronised cardioversion.', false, 'Cardioversion is for tachyarrhythmias.'),
        O('Transcutaneous pacing.', false, 'Oxygen and ventilation come first.')] },
      { s: 'Despite good ventilation with 100% oxygen, he still has poor perfusion.', rh: 'sb', v: ['HR 48'], q: 'What do you do?', k: 'Bradycardia with poor perfusion: start CPR', o: [
        O('Start CPR (HR < 60 with poor perfusion despite oxygenation and ventilation).', true, 'AHA 2025 paediatric bradycardia algorithm.'),
        O('Keep ventilating and wait 10 minutes.', false, 'Persistent HR < 60 with poor perfusion needs CPR.'),
        O('Give a fluid bolus only.', false, 'CPR is needed now.'),
        O('Atropine 1 mg.', false, 'This is not the next step, and 1 mg is above the paediatric maximum single dose (0.5 mg).')] },
      { s: 'Bradycardia persists despite CPR.', q: 'Which drug?', k: 'Adrenaline in paediatric bradycardia', o: [
        O('Adrenaline 0.01 mg/kg = 0.15 mg = 1.5 mL of 0.1 mg/mL IV/IO, every 3–5 minutes.', true, 'Atropine is only for increased vagal tone or primary AV block.'),
        O('Atropine 0.02 mg/kg first in every case.', false, 'Adrenaline is first; atropine for vagal causes or AV block.'),
        O('Adenosine 0.1 mg/kg.', false, 'Adenosine is for SVT.'),
        O('Amiodarone 5 mg/kg.', false, 'Amiodarone is for VF/pVT or tachyarrhythmias.')] },
      { s: 'He loses his pulse. The monitor shows slow, organised complexes.', rh: 'pea', q: 'What is the rhythm and the plan?', k: 'Recognising PEA and reversible causes', o: [
        O('PEA: continue CPR, adrenaline every 3–5 minutes, and treat reversible causes (hypoxia here).', true, 'PEA is not shockable. Hypoxia is the most common cause in children.'),
        O('VF: shock 2 J/kg.', false, 'These are organised complexes without a pulse: PEA.'),
        O('Sinus rhythm: stop CPR.', false, 'There is no pulse.'),
        O('Synchronised cardioversion.', false, 'There is no pulse.')] },
    ] },
  ];
  const BANK = ADULT ? ADULT_S : PEDS_S;

  // ---------- state ----------
  let P = { mode: 'home', sc: null, i: 0, picked: null, ans: [], order: [] };
  let recent = [];
  const best = () => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } };
  const saveBest = (id, pct) => { try { const b = best(); if (!(id in b) || pct > b[id]) { b[id] = pct; localStorage.setItem(STORE, JSON.stringify(b)); } } catch (e) {} };
  const TAGN = { arrest: 'Cardiac arrest', tachy: 'Tachycardia', brady: 'Bradycardia' };
  const RHN = { vf: 'Monitor', asy: 'Monitor', vt: 'Monitor', tdp: 'Monitor', af: 'Monitor', afl: 'Monitor', chb: 'Monitor', mob2: 'Monitor', nsr: 'Monitor', sb: 'Monitor', svt: 'Monitor', isvt: 'Monitor', st: 'Monitor', pea: 'Monitor' };
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function start(sc) { P = { mode: 'run', sc, i: 0, picked: null, ans: [], order: shuffle(sc.steps[0].o.map((_, k) => k)) }; recent = [sc.id].concat(recent.filter(x => x !== sc.id)).slice(0, Math.max(1, BANK.length - 2)); render(); top(); }
  function randomSc() { const pool = BANK.filter(s => !recent.includes(s.id)); const list = pool.length ? pool : BANK; start(list[Math.floor(Math.random() * list.length)]); }
  function top() { const t = document.getElementById('subtabs'); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 120 }); }

  // ---------- views ----------
  function home() {
    const b = best();
    return `<div class="pr"><div class="prCard"><h3>🎓 Practice scenarios</h3><p style="margin:0 0 12px;font-size:15px">Work through a ${ADULT ? 'adult' : 'paediatric'} emergency step by step. Answer each question, get feedback, and see a summary of what went well and what to improve at the end. Based on ${ADULT ? 'ACLS' : 'PALS'} (AHA 2025) and this app's settings.</p>
      <button type="button" class="prBig" data-pr="random">🎲 Start a random scenario</button></div>
      <div class="prCard"><h3>Or choose a scenario</h3><div class="prList">${BANK.map(s => `<button type="button" class="prItem" data-pr="sc:${s.id}"><span><span class="prTag ${s.tag}">${TAGN[s.tag]}</span>${esc(s.title)}<small>${esc(s.who)} · ${s.steps.length} steps</small></span>${s.id in b ? `<span class="prBest">Best ${b[s.id]}%</span>` : ''}</button>`).join('')}</div></div>
      <p class="arNote">For learning only. Not a substitute for an accredited ${ADULT ? 'ACLS' : 'PALS'} course.</p></div>`;
  }
  function run() {
    const sc = P.sc, st = sc.steps[P.i], n = sc.steps.length, done = P.picked != null;
    const opts = P.order.map(k => [k, st.o[k]]);
    const pickedOk = done && st.o[P.picked][1];
    return `<div class="pr"><div class="prCard"><div class="prHead"><span><span class="prTag ${sc.tag}">${TAGN[sc.tag]}</span>${esc(sc.title)}</span><span>Step ${P.i + 1} of ${n}</span></div>
      <div class="prBar" style="margin:8px 0 12px"><i style="width:${(P.i + (done ? 1 : 0)) / n * 100}%"></i></div>
      <div class="prStory"><b>${esc(sc.who)}.</b> ${st.s}</div>
      ${st.v ? `<div class="prVit">${st.v.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : ''}
      ${st.rh ? `<div class="prStrip"><div class="lbl">${RHN[st.rh] || 'Monitor'}</div>${strip(st.rh)}</div>` : ''}</div>
      <div class="prCard"><p class="prQ">${st.q}</p>
      ${opts.map(([k, o]) => `<button type="button" class="prOpt${done ? (o[1] ? ' ok' : k === P.picked ? ' bad' : '') : ''}" data-pr="pick:${k}" ${done ? 'disabled' : ''}>${done && o[1] ? '✓ ' : done && k === P.picked ? '✗ ' : ''}${o[0]}</button>`).join('')}
      ${done ? `<div class="prFb ${pickedOk ? 'ok' : 'bad'}"><b class="h">${pickedOk ? 'Correct' : 'Not quite'}</b>${pickedOk ? st.o[P.picked][2] : st.o[P.picked][2] + '<br><b>Best answer:</b> ' + st.o.find(o => o[1])[0] + ' ' + st.o.find(o => o[1])[2]}</div>
        <button type="button" class="prNext" data-pr="next">${P.i + 1 < n ? 'Next step →' : 'See my summary →'}</button>` : ''}
      </div><button type="button" class="arReset" data-pr="home" style="justify-self:start">← All scenarios</button></div>`;
  }
  function summary() {
    const sc = P.sc, n = sc.steps.length, ok = P.ans.filter(a => a.ok).length, pct = Math.round(ok / n * 100);
    const good = P.ans.filter(a => a.ok), bad = P.ans.filter(a => !a.ok);
    const verdict = pct === 100 ? 'Excellent: every decision was right.' : pct >= 75 ? 'Good work. Review the points below.' : pct >= 50 ? 'Getting there. Go over the points below and try again.' : 'Keep practising. Review the points below and repeat this scenario.';
    return `<div class="pr"><div class="prCard"><div class="prHead"><span><span class="prTag ${sc.tag}">${TAGN[sc.tag]}</span>${esc(sc.title)}</span><span>Summary</span></div>
      <div style="display:flex;gap:14px;align-items:center;margin:12px 0"><div class="prScore">${pct}%</div><div><b>${ok} of ${n}</b> decisions right first time.<br>${verdict}</div></div>
      ${good.length ? `<div class="prSec">✅ What you did well</div><ul class="prSum">${good.map(a => `<li><b>${esc(a.k)}</b></li>`).join('')}</ul>` : ''}
      ${bad.length ? `<div class="prSec">📌 What to improve</div><ul class="prSum">${bad.map(a => `<li><b>${esc(a.k)}</b><br>You chose: ${a.chose}<br>Best answer: ${a.best} <span class="arNote" style="display:block;margin:2px 0 0">${a.why}</span></li>`).join('')}</ul>` : ''}
      </div><div class="prBtns"><button type="button" class="prBig" data-pr="random">🎲 Another random scenario</button><button type="button" class="prNext" data-pr="again">↺ Repeat this scenario</button><button type="button" class="arReset" data-pr="home">← All scenarios</button></div></div>`;
  }
  function render() { root.innerHTML = P.mode === 'run' ? run() : P.mode === 'sum' ? summary() : home(); }

  root.addEventListener('click', e => {
    const b = e.target.closest('[data-pr]'); if (!b) return;
    const [a, v] = b.dataset.pr.split(':');
    if (a === 'random') return randomSc();
    if (a === 'home') { P.mode = 'home'; render(); top(); return; }
    if (a === 'sc') return start(BANK.find(s => s.id === v));
    if (a === 'again') return start(P.sc);
    if (a === 'pick' && P.picked == null) {
      const st = P.sc.steps[P.i]; P.picked = +v; const o = st.o[P.picked], best = st.o.find(x => x[1]);
      P.ans.push({ k: st.k, ok: o[1], chose: o[0], best: best[0], why: best[2] }); render(); return;
    }
    if (a === 'next') {
      if (P.i + 1 < P.sc.steps.length) { P.i += 1; P.picked = null; P.order = shuffle(P.sc.steps[P.i].o.map((_, k) => k)); render(); top(); }
      else { P.mode = 'sum'; saveBest(P.sc.id, Math.round(P.ans.filter(x => x.ok).length / P.sc.steps.length * 100)); render(); top(); }
    }
  });
  render();
})();
