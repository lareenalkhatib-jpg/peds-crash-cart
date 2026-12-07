// 12-lead ECG helper (Resus > Tachycardia / Bradycardia).
// Take or choose a photo of the ECG; it stays on this phone (never uploaded or saved).
// A guided step-by-step reading suggests the most likely rhythm. Always confirm with a clinician.
(function () {
  const PEG = window.PEG; if (!PEG) return;
  const ADULT = !!PEG.adult;
  const css = document.createElement('style');
  css.textContent = `
.ecgBtn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;font:inherit;font-weight:800;font-size:17px;min-height:56px;border-radius:14px;border:2px solid #1d4ed8;background:var(--bg);color:#1d4ed8;cursor:pointer;margin-bottom:12px}
.ecgOv{position:fixed;inset:0;z-index:9999;background:var(--bg);color:var(--ink);overflow:auto;-webkit-overflow-scrolling:touch}
.ecgIn{max-width:720px;margin:0 auto;padding:12px 16px 40px;display:grid;gap:12px}
.ecgTop{position:sticky;top:0;z-index:2;display:flex;justify-content:space-between;align-items:center;gap:8px;background:var(--bg);padding:10px 0;border-bottom:1px solid var(--line)}
.ecgTop h2{margin:0;font-size:19px}
.ecgX{font:inherit;font-weight:800;font-size:16px;min-height:44px;border-radius:12px;border:2px solid var(--line);background:var(--panel);color:var(--ink);padding:4px 14px;cursor:pointer}
.ecgPic{border:1px solid var(--line);border-radius:12px;overflow:auto;max-height:55vh;background:#fff}
.ecgPic img{display:block;width:100%;height:auto}
.ecgPic.z img{width:250%;max-width:none}
.ecgCam{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ecgCam label,.ecgCam button{display:flex;align-items:center;justify-content:center;text-align:center;font:inherit;font-weight:800;font-size:16px;min-height:52px;border-radius:12px;border:0;background:#1d4ed8;color:#fff;cursor:pointer;padding:4px 8px}
.ecgCam .alt{background:var(--panel);color:var(--ink);border:2px solid var(--line)}
.ecgCam input{display:none}
.ecgQ{border:1px solid var(--line);border-radius:12px;padding:12px}
.ecgQ h3{margin:0 0 4px;font-size:16px}
.ecgQ p{margin:0 0 8px;font-size:14px;color:var(--mute)}
.ecgOpts{display:grid;gap:6px}
.ecgOpts button{text-align:left;font:inherit;font-size:15px;font-weight:700;min-height:48px;border-radius:10px;border:2px solid var(--line);background:var(--panel);color:var(--ink);cursor:pointer;padding:6px 12px}
.ecgOpts button[aria-pressed=true]{border-color:#1d4ed8;background:#1d4ed8;color:#fff}
.ecgRate{display:flex;gap:8px;align-items:center}
.ecgRate input{font:inherit;font-size:20px;font-weight:800;width:110px;min-height:48px;border-radius:10px;border:2px solid var(--line);background:var(--panel);color:var(--ink);padding:4px 10px}
.ecgRes{border-radius:14px;padding:14px;background:#eef3ff;border-left:6px solid #1d4ed8}
.ecgRes h3{margin:0 0 6px;font-size:19px}
.ecgRes p{margin:0 0 8px;font-size:15px;line-height:1.45}
.ecgUse{font:inherit;font-weight:800;font-size:16px;min-height:52px;width:100%;border-radius:12px;border:0;background:#b42318;color:#fff;cursor:pointer;margin-top:6px}
.ecgWarn{font-size:13px;color:var(--mute);line-height:1.4}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]) .ecgRes{background:#16213d}}
:root[data-theme=dark] .ecgRes{background:#16213d}
`;
  document.head.appendChild(css);

  // ---------- reading ----------
  // Answers: age (peds only), rate (number), reg (regular/irregular), qrs (narrow/wide), p (each/flutter/none/more), pr (normal/long), av (lengthen/constant/none)
  let A = {}; let ctx = 'tachy'; let photo = null; let ov = null;
  function suggest() {
    const r = +A.rate;
    if (!r || !A.reg || !A.qrs || !A.p) return null;
    const svtRate = ADULT ? 150 : A.age === 'infant' ? 220 : 180;
    const slow = r < 60, fast = r > 100;
    if (fast) {
      if (A.qrs === 'wide') {
        if (A.reg === 'regular') return { id: 'mvt', f: 'tachy', t: 'Wide-complex regular tachycardia: treat as monomorphic VT', d: 'A wide (≥ 0.12 s) regular tachycardia is VT until proven otherwise. SVT with aberrancy is possible, but treat as VT if in doubt.' };
        return { id: 'pvt', f: 'tachy', t: 'Wide-complex irregular tachycardia: possible polymorphic VT / torsades', d: 'If the QRS shape keeps changing, treat as polymorphic VT (defibrillate if unstable; magnesium for torsades). Other causes: AF with bundle branch block or pre-excitation (WPW). Get expert help.' };
      }
      if (A.p === 'flutter') return { id: 'afl', f: 'tachy', t: 'Atrial flutter', d: 'Saw-tooth flutter waves (often best seen in II, III, aVF and V1), commonly with 2:1 conduction at a ventricular rate of about 150.' };
      if (A.reg === 'irregular') return { id: 'af', f: 'tachy', t: 'Atrial fibrillation', d: 'Narrow, irregularly irregular, with no clear P waves. If there are distinct P waves of 3 or more shapes, consider multifocal atrial tachycardia (treat the cause).' };
      if (A.p === 'each' && r < svtRate) return { id: null, f: 'tachy', t: 'Sinus tachycardia (probable)', d: `P waves before every QRS and a rate below ${svtRate}/min suggest sinus tachycardia. Look for and treat the cause (fever, pain, hypovolaemia, hypoxia, sepsis). Cardioversion and adenosine are not used.` };
      if (A.p === 'each') return { id: 'svt', f: 'tachy', t: 'Fast narrow regular tachycardia: SVT or sinus tachycardia', d: `The rate is ≥ ${svtRate}/min, which favours SVT, but P waves before each QRS suggest a sinus or atrial tachycardia. Check whether the rate varies with activity (sinus) or is fixed (SVT).` };
      return { id: 'svt', f: 'tachy', t: 'SVT (probable)', d: `Narrow, regular, ${r >= svtRate ? 'fast' : 'fast'}, with no visible P waves (or P waves hidden in or after the QRS).${ADULT ? '' : ` Infants usually ≥ 220/min, children ≥ 180/min.`}` };
    }
    if (slow) {
      if (A.p === 'more') {
        if (!A.av) return null;
        if (A.av === 'lengthen') return { id: 'b2a', f: 'brady', t: 'Second-degree AV block, type I (Wenckebach)', d: 'The PR interval gets longer until a P wave is not conducted, then the cycle repeats. Usually at the AV node and often benign.' };
        if (A.av === 'constant') return { id: 'b2b', f: 'brady', t: 'Second-degree AV block, type II (Mobitz II)', d: 'Constant PR with P waves that are suddenly not conducted. High risk of complete heart block: prepare pacing.' };
        return { id: 'b3', f: 'brady', t: 'Third-degree (complete) AV block', d: 'P waves and QRS complexes are independent (AV dissociation); the atrial rate is faster than the ventricular rate. Prepare pacing.' };
      }
      if (A.p === 'each') {
        if (!A.pr) return null;
        if (A.pr === 'long') return { id: 'b1', f: 'brady', t: 'Sinus bradycardia with first-degree AV block', d: 'Every P wave is conducted, with a constant PR interval longer than 0.20 s (5 small squares).' };
        return { id: 'sb', f: 'brady', t: 'Sinus bradycardia', d: 'A P wave before every QRS with a normal, constant PR interval. Look for the cause (hypoxia, vagal tone, drugs, hypothermia, raised intracranial pressure).' };
      }
      if (A.p === 'flutter' || (A.p === 'none' && A.reg === 'irregular')) return { id: null, f: 'brady', t: 'AF or flutter with a slow ventricular rate', d: 'Consider AV-nodal drugs (beta blockers, calcium channel blockers, digoxin) or conduction disease. Treat as symptomatic bradycardia if it causes symptoms.' };
      return { id: null, f: 'brady', t: 'Junctional or ventricular escape rhythm (probable)', d: A.qrs === 'wide' ? 'Slow, wide QRS with no P waves suggests a ventricular escape rhythm. Prepare pacing; look for hyperkalaemia and drug toxicity.' : 'Slow, narrow QRS with no visible P waves suggests a junctional rhythm. Look for the cause.' };
    }
    return { id: null, f: null, t: 'Rate 60–100/min', d: 'The rate is not in the tachycardia or bradycardia range. Look at the rest of the ECG (ST segments, QT, axis) and the patient. For children, compare the rate with the normal range for age.' };
  }

  // ---------- view ----------
  const btn = (k, v, label) => `<button type="button" data-e="${k}:${v}" aria-pressed="${A[k] === v}">${label}</button>`;
  function q(title, help, body) { return `<div class="ecgQ"><h3>${title}</h3>${help ? `<p>${help}</p>` : ''}${body}</div>`; }
  function view() {
    const r = +A.rate, s = suggest();
    let h = `<div class="ecgTop"><h2>📷 Read a 12-lead ECG</h2><button type="button" class="ecgX" data-e="close">Close</button></div>
    <div class="ecgWarn"><b>Check the patient first.</b> No pulse means cardiac arrest: go to Code Blue. The photo stays on this phone; it is not uploaded or saved.</div>
    <div class="ecgCam"><label>📷 Take photo<input type="file" accept="image/*" capture="environment" data-e="file"></label><label class="alt">🖼 Choose photo<input type="file" accept="image/*" data-e="file"></label></div>
    ${photo ? `<div class="ecgPic" id="ecgPic"><img src="${photo}" alt="ECG photo" data-e="zoom"></div><div class="ecgWarn">Tap the picture to zoom in or out. 1 small square = 0.04 s, 1 large square = 0.2 s (at 25 mm/s).</div>` : ''}`;
    if (!ADULT) h += q('1. Age', '', `<div class="ecgOpts">${btn('age', 'infant', 'Infant (under 1 year)')}${btn('age', 'child', 'Child (1 year or older)')}</div>`);
    const n = ADULT ? 1 : 2;
    h += q(`${n}. Heart rate`, 'Count the QRS complexes on the 10-second rhythm strip and multiply by 6. Or, if regular, 300 ÷ the number of large squares between two R waves.',
      `<div class="ecgRate"><input type="number" inputmode="numeric" min="10" max="350" placeholder="e.g. 180" value="${A.rate || ''}" data-e="rate" aria-label="Heart rate per minute"><b>/min</b></div>`);
    h += q(`${n + 1}. Is the rhythm regular?`, 'Compare the distance between R waves along the rhythm strip.', `<div class="ecgOpts">${btn('reg', 'regular', 'Regular')}${btn('reg', 'irregular', 'Irregular')}</div>`);
    h += q(`${n + 2}. QRS width`, 'Narrow is less than 0.12 s (under 3 small squares). Look at the widest QRS in any lead.', `<div class="ecgOpts">${btn('qrs', 'narrow', 'Narrow (< 0.12 s)')}${btn('qrs', 'wide', 'Wide (≥ 0.12 s)')}</div>`);
    h += q(`${n + 3}. P waves`, 'Best seen in lead II and V1.', `<div class="ecgOpts">${btn('p', 'each', 'One P wave before every QRS')}${btn('p', 'more', 'More P waves than QRS complexes')}${btn('p', 'flutter', 'Saw-tooth flutter waves')}${btn('p', 'none', 'No clear P waves (or chaotic baseline)')}</div>`);
    if (r && r < 60 && A.p === 'each') h += q(`${n + 4}. PR interval`, 'From the start of the P wave to the start of the QRS.', `<div class="ecgOpts">${btn('pr', 'normal', '0.20 s or less (up to 5 small squares)')}${btn('pr', 'long', 'Longer than 0.20 s, but constant')}</div>`);
    if (r && r < 60 && A.p === 'more') h += q(`${n + 4}. How do the P waves relate to the QRS?`, 'Look at the PR interval before and after each dropped beat.', `<div class="ecgOpts">${btn('av', 'lengthen', 'PR gets longer until a beat is dropped')}${btn('av', 'constant', 'PR stays the same; some P waves are not followed by a QRS')}${btn('av', 'none', 'No relationship: P waves and QRS march independently')}</div>`);
    if (s) {
      const can = ADULT && s.id && typeof PEG.setRhythm === 'function';
      h += `<div class="ecgRes"><h3>${s.t}</h3><p>${s.d}</p><p class="ecgWarn">This is a suggestion from your answers, not an automatic diagnosis. Confirm with a senior clinician or cardiologist, and treat the patient, not the monitor.</p>
        ${can ? `<button type="button" class="ecgUse" data-e="use">Use this rhythm in the ${s.f === 'tachy' ? 'Tachycardia' : 'Bradycardia'} guide →</button>` : s.f && s.f !== ctx ? `<button type="button" class="ecgUse" data-e="goto">Open the ${s.f === 'tachy' ? 'Tachycardia' : 'Bradycardia'} guide →</button>` : `<button type="button" class="ecgUse" data-e="close">Back to the guide</button>`}</div>`;
    } else h += `<div class="ecgWarn">Answer the questions above to see the most likely rhythm.</div>`;
    h += `<button type="button" class="ecgX" data-e="clear">Start again</button>`;
    return `<div class="ecgIn">${h}</div>`;
  }
  function draw() { if (!ov) return; const y = ov.scrollTop; ov.innerHTML = view(); ov.scrollTop = y; }
  function open(c) {
    ctx = c; if (ov) return;
    ov = document.createElement('div'); ov.className = 'ecgOv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Read a 12-lead ECG');
    document.body.appendChild(ov); document.body.style.overflow = 'hidden'; draw();
    ov.addEventListener('click', onClick); ov.addEventListener('change', onChange); ov.addEventListener('input', onInput);
  }
  function close() { if (!ov) return; ov.remove(); ov = null; document.body.style.overflow = ''; }
  function clearPhoto() { if (photo) { try { URL.revokeObjectURL(photo); } catch (e) {} } photo = null; }
  function onClick(e) {
    const b = e.target.closest('[data-e]'); if (!b) return;
    const [k, v] = b.dataset.e.split(':');
    if (k === 'close') return close();
    if (k === 'clear') { A = {}; clearPhoto(); draw(); return; }
    if (k === 'zoom') { document.getElementById('ecgPic').classList.toggle('z'); return; }
    if (k === 'file' || k === 'rate') return;
    if (k === 'use') { const s = suggest(); close(); PEG.setRhythm(s.f, s.id); return; }
    if (k === 'goto') { const s = suggest(); close(); const t = document.querySelector(`#subtabs button[data-s="${s.f}"]`); if (t) t.click(); return; }
    if (v) { A[k] = A[k] === v ? undefined : v; if (k === 'p') { delete A.pr; delete A.av; } draw(); }
  }
  function onChange(e) {
    const t = e.target; if (t.dataset.e !== 'file' || !t.files || !t.files[0]) return;
    clearPhoto(); photo = URL.createObjectURL(t.files[0]); draw();
  }
  let rt;
  function onInput(e) {
    const t = e.target; if (t.dataset.e !== 'rate') return;
    A.rate = t.value; clearTimeout(rt);
    rt = setTimeout(() => { draw(); const i = ov && ov.querySelector('[data-e=rate]'); if (i) { i.focus(); const n = i.value.length; try { i.setSelectionRange(n, n); } catch (x) {} } }, 500);
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  // ---------- buttons above the Tachycardia and Bradycardia guides ----------
  ['tachy', 'brady'].forEach(c => {
    const r = document.getElementById(c + 'Root'); if (!r) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ecgBtn'; b.innerHTML = '📷 Read a 12-lead ECG';
    b.addEventListener('click', () => open(c)); r.parentNode.insertBefore(b, r);
  });
  PEG.openEcg = open;
})();
