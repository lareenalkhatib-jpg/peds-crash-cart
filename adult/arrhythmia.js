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


  const J = s => `<b class="v">${s}</b>`;
  function weightBox() { return ''; }

  // ---------- Adult bradycardia (ACLS) ----------
  let bComp = null;
  function brady() {
    const s = [];
    s.push(`<div class="arStep"><h3><span class="arN">1</span>Assess and support</h3><ul>
      <li>Heart rate usually below 50 per minute when the bradycardia causes symptoms.</li>
      <li>Identify and treat the underlying cause.</li>
      <li>Maintain the airway; assist breathing if needed; oxygen if hypoxaemic (SpO₂ below 92%).</li>
      <li>Cardiac monitor, blood pressure, pulse oximetry; IV access.</li>
      <li>12-lead ECG if it does not delay treatment.</li></ul></div>`);
    s.push(`<div class="arStep"><h3><span class="arN">2</span>Is the bradycardia causing any of these?</h3>
      <ul><li>Low blood pressure</li><li>Acutely altered mental status</li><li>Signs of shock</li><li>Ischaemic chest discomfort</li><li>Acute heart failure</li></ul>
      <div class="arChoice" style="margin-top:10px"><button type="button" class="red" data-b="yes" aria-pressed="${bComp === true}">Yes</button><button type="button" data-b="no" aria-pressed="${bComp === false}">No</button></div>
      ${bComp === false ? '<ul><li>Monitor and observe.</li><li>Look for and treat the cause.</li><li>Consider expert consultation.</li></ul>' : ''}</div>`);
    if (bComp === true) {
      s.push(`<div class="arStep"><h3><span class="arN">3</span>Treat</h3><div class="arDose">
        <div class="urgent">💉 <b>Atropine</b> IV, repeat every 3–5 min, max 3 mg${J('1 mg = 10 mL of 0.1 mg/mL (minijet), or 2 mL of the 0.5 mg/mL ampoule')}Not effective after heart transplant.</div>
        <div><b>If atropine is ineffective:</b>
          <ul style="margin:6px 0 0">
            <li><b>Transcutaneous pacing</b> (see the Defib tab), and/or</li>
            <li><b>Adrenaline infusion</b> 2–10 microgram/min, titrated to response (prepare per local protocol), or</li>
            <li><b>Dopamine infusion</b> 5–20 microgram/kg/min (not on the crash cart).</li></ul></div>
        <div><b>Consider:</b> expert consultation; transvenous pacing.</div>
        <div><b>Treat the cause:</b> hypoxia, acute MI, drugs (beta blockers, calcium-channel blockers, digoxin), hyperkalaemia, hypothermia, raised intracranial pressure.</div></div></div>`);
      s.push(`<div class="arStep"><h3><span class="arN">4</span>If pulseless arrest develops</h3><ul><li>Go to <b>Code Blue</b> and start the cardiac arrest pathway.</li></ul>
        <div class="arChoice" style="grid-template-columns:1fr;margin:8px 0 0"><button type="button" class="red" data-goto="code">Open Code Blue</button></div></div>`);
    }
    return `<div class="ar">${s.join('')}<p class="arNote">Based on the ACLS adult bradycardia-with-a-pulse algorithm (AHA 2025). Follow your hospital protocol and the team leader.</p></div>`;
  }

  // ---------- Adult tachycardia (ACLS) ----------
  let tComp = null, tQRS = null, tReg = null;
  function tachy() {
    const s = [];
    s.push(`<div class="arStep"><h3><span class="arN">1</span>Assess and support</h3><ul>
      <li>Heart rate usually 150 per minute or more when the tachycardia causes symptoms.</li>
      <li>Identify and treat the underlying cause (pain, fever, bleeding, hypoxia).</li>
      <li>Maintain the airway; oxygen if hypoxaemic; cardiac monitor, blood pressure, pulse oximetry; IV access.</li>
      <li>12-lead ECG if available.</li></ul></div>`);
    s.push(`<div class="arStep"><h3><span class="arN">2</span>Is the tachycardia causing any of these?</h3>
      <ul><li>Low blood pressure</li><li>Acutely altered mental status</li><li>Signs of shock</li><li>Ischaemic chest discomfort</li><li>Acute heart failure</li></ul>
      <div class="arChoice" style="margin-top:10px"><button type="button" class="red" data-t="comp:yes" aria-pressed="${tComp === true}">Yes: unstable</button><button type="button" data-t="comp:no" aria-pressed="${tComp === false}">No: stable</button></div></div>`);
    if (tComp === true) {
      s.push(`<div class="arStep"><h3><span class="arN">3</span>Synchronised cardioversion</h3><div class="arDose">
        <div class="urgent">⚡ Sedate if possible, but do not delay. Synchronised energy (AHA 2025):
          <ul style="margin:6px 0 0"><li>Atrial fibrillation: <b>200 J</b></li><li>Atrial flutter: <b>200 J</b></li><li>Narrow-complex tachycardia (SVT): <b>100 J</b></li><li>Monomorphic VT: <b>100 J</b></li><li>Polymorphic VT: <b>defibrillate</b> (not synchronised, maximum energy)</li></ul>
          <div style="margin-top:6px">Use your defibrillator's recommended energy if it differs; if not known, use the maximum. If the first shock fails, increase the energy.</div></div>
        <div>If the rhythm is <b>regular and narrow</b>, adenosine may be tried first if IV access is already in:${J('6 mg = 2 mL rapid push + 20 mL NS flush')}</div>
        <div>Then: expert consultation; amiodarone 150 mg over 10 min if it recurs.</div></div></div>`);
    }
    if (tComp === false) {
      s.push(`<div class="arStep"><h3><span class="arN">3</span>QRS width</h3>
        <div class="arChoice"><button type="button" data-t="qrs:narrow" aria-pressed="${tQRS === 'narrow'}">Narrow<br><small>&lt; 0.12 s</small></button><button type="button" data-t="qrs:wide" aria-pressed="${tQRS === 'wide'}">Wide<br><small>≥ 0.12 s</small></button></div></div>`);
      if (tQRS) s.push(`<div class="arStep"><h3><span class="arN">4</span>Rhythm</h3>
        <div class="arChoice"><button type="button" data-t="reg:regular" aria-pressed="${tReg === 'regular'}">Regular</button><button type="button" data-t="reg:irregular" aria-pressed="${tReg === 'irregular'}">Irregular</button></div></div>`);
      if (tQRS && tReg) {
        let body = '';
        if (tQRS === 'narrow' && tReg === 'regular') body = `
          <div><b>Vagal manoeuvres</b>: modified Valsalva (blow into a 10 mL syringe for 15 s, then lie flat with legs raised).</div>
          <div class="urgent">💉 <b>Adenosine</b> rapid push into a large vein with an immediate 20 mL NS flush${J('1st: 6 mg = 2 mL')}${J('2nd: 12 mg = 4 mL')}Use 3 mg via a central line or after heart transplant.</div>
          <div>If it fails: <b>verapamil</b> 2.5–5 mg IV over 2 min${J('2.5–5 mg = 1–2 mL (2.5 mg/mL)')}(avoid in heart failure, low blood pressure or WPW), or a beta blocker (not on the cart).</div>
          <div>Get expert help.</div>`;
        if (tQRS === 'narrow' && tReg === 'irregular') body = `
          <div><b>Probable atrial fibrillation</b> (or flutter with variable block).</div>
          <div><b>Rate control</b>: beta blocker (not on the cart) or <b>verapamil</b> 2.5–5 mg IV over 2 min${J('2.5–5 mg = 1–2 mL')}Avoid if heart failure, low blood pressure or WPW.</div>
          <div>Consider anticoagulation and the duration of AF before cardioversion. Get expert help.</div>`;
        if (tQRS === 'wide' && tReg === 'regular') body = `
          <div><b>Probable VT</b> (treat as VT unless known to be SVT with aberrancy).</div>
          <div>If <b>regular and monomorphic</b>, adenosine may be considered${J('6 mg = 2 mL, then 12 mg = 4 mL')}</div>
          <div class="urgent">💉 <b>Amiodarone</b> 150 mg in 100 mL dextrose 5% over 10 min${J('150 mg = 3 mL (1 ampoule)')}Repeat if needed; then an infusion of 1 mg/min for the first 6 hours (per local protocol).</div>
          <div>Or procainamide / sotalol (not on the cart). Do not use verapamil. Get expert help.</div>`;
        if (tQRS === 'wide' && tReg === 'irregular') body = `
          <div><b>Possible AF with aberrancy, AF with WPW, or polymorphic VT / torsades.</b> Get expert help now.</div>
          <div>Torsades: <b>magnesium sulfate 10%</b> 2 g over 10–15 min${J('2 g = 20 mL')}</div>
          <div>Do not give adenosine, verapamil or other AV-node blockers if WPW is possible.</div>
          <div>If unstable at any point: defibrillate (not synchronised) for polymorphic VT.</div>`;
        s.push(`<div class="arStep"><h3><span class="arN">5</span>Treatment</h3><div class="arDose">${body}</div></div>`);
      }
    }
    s.push(`<div class="arStep"><h3>If pulseless arrest develops</h3><ul><li>Go to <b>Code Blue</b> and start the cardiac arrest pathway.</li></ul>
      <div class="arChoice" style="grid-template-columns:1fr;margin:8px 0 0"><button type="button" class="red" data-goto="code">Open Code Blue</button></div></div>`);
    return `<div class="ar">${s.join('')}<p class="arNote">Based on the ACLS adult tachycardia-with-a-pulse algorithm (AHA 2025). Follow your hospital protocol and the team leader.</p></div>`;
  }

  // ---------- render + events ----------
  function render() { $('bradyRoot').innerHTML = brady(); $('tachyRoot').innerHTML = tachy(); }
  function onClick(e) {
    const g = e.target.closest('[data-goto]'); if (g) { showSub(g.dataset.goto); window.scrollTo({ top: $('subtabs').getBoundingClientRect().top + scrollY - 120 }); return; }
    const b = e.target.closest('button[data-b]'); if (b) { bComp = b.dataset.b === 'yes'; render(); return; }
    const t = e.target.closest('button[data-t]');
    if (t) {
      const [k, v] = t.dataset.t.split(':');
      if (k === 'comp') { tComp = v === 'yes'; tQRS = null; tReg = null; }
      if (k === 'qrs') { tQRS = v; tReg = null; }
      if (k === 'reg') tReg = v;
      render();
    }
  }
  ['bradyRoot', 'tachyRoot'].forEach(id => $(id).addEventListener('click', onClick));
  render();
})();
