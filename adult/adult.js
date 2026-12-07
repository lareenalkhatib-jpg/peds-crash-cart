// Adult Emergency Guide: drugs, airway, IO and defib from the KHUH adult crash cart (RMS.KHUH.GEN.F.036).
(function () {
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fx = n => { if (n >= 100) return String(Math.round(n)); if (n >= 10) return String(+n.toFixed(1)); if (n >= 1) return String(+n.toFixed(2)); return String(+n.toFixed(3)); };
  const W = () => { const v = Number(String($('w').value).trim().replace(',', '.')); return isFinite(v) && v >= 30 && v <= 250 ? v : null; };

  // ---------- drugs on the adult cart ----------
  // give/draw: functions returning text; wt: true if the dose depends on weight
  const lidoTxt = (w) => w ? `${fx(w)}–${fx(1.5 * w)} mg = ${fx(w / 20)}–${fx(1.5 * w / 20)} mL` : '100 mg = 5 mL (about 1.5 mg/kg for 70 kg)';
  const DRUGS = [
    { g: 'Cardiac arrest', items: [
      { n: 'Adrenaline (epinephrine), IV/IO', c: '1 mg/10 mL minijet (1:10,000), 0.1 mg/mL', dose: '1 mg every 3–5 min', give: () => '1 mg', draw: () => '10 mL', note: 'Non-shockable rhythm: as soon as possible. VF/pulseless VT: after the 2nd shock. Flush with 20 mL NS.' },
      { n: 'Amiodarone (VF / pulseless VT)', c: '150 mg/3 mL ampoule, 50 mg/mL', dose: '1st 300 mg; 2nd 150 mg', give: () => '1st: 300 mg<br>2nd: 150 mg', draw: () => '6 mL (2 amps)<br>3 mL (1 amp)', note: '1st dose after the 3rd shock, 2nd dose after the 5th shock. Push in arrest, then flush.' },
      { n: 'Lidocaine 2% (alternative to amiodarone)', c: '20 mg/mL ampoule or minijet', dose: '1–1.5 mg/kg; then 0.5–0.75 mg/kg', give: () => lidoTxt(W()).split(' = ')[0], draw: () => lidoTxt(W()).split(' = ')[1], note: 'Repeat 0.5–0.75 mg/kg every 5–10 min; max total 3 mg/kg.', wt: true },
      { n: 'Magnesium sulfate 10% (torsades)', c: '100 mg/mL', dose: '1–2 g', give: () => '1–2 g', draw: () => '10–20 mL', note: 'Torsades de pointes or low magnesium. Push in arrest; with a pulse, dilute and give over 15 min.' },
      { n: 'Calcium gluconate 10% (hyperkalaemia, calcium-channel blocker)', c: '10 mL ampoule, 100 mg/mL', dose: '1.5–3 g', give: () => '1.5–3 g', draw: () => '15–30 mL', note: 'Over 2–5 min (push in arrest). The cart holds 2 × 10 mL = 20 mL: get more stock early. Do not mix with bicarbonate.' },
      { n: 'Sodium bicarbonate 8.4%', c: '50 mL vial or minijet, 1 mEq/mL', dose: '1 mEq/kg (usually 50 mEq)', give: () => W() ? `${fx(Math.min(W(), 100))} mEq` : '50 mEq', draw: () => W() ? `${fx(Math.min(W(), 100))} mL` : '50 mL', note: 'Not routine. For hyperkalaemia, tricyclic overdose or severe metabolic acidosis.', wt: true },
    ] },
    { g: 'Rhythm', items: [
      { n: 'Adenosine', c: '6 mg/2 mL vial, 3 mg/mL', dose: '6 mg, then 12 mg', give: () => '1st: 6 mg<br>2nd: 12 mg', draw: () => '2 mL<br>4 mL', note: 'Regular narrow-complex tachycardia. Rapid push into a large vein with an immediate 20 mL NS flush. Use 3 mg if via a central line, after heart transplant, or on dipyridamole/carbamazepine. Caution in severe asthma.' },
      { n: 'Atropine', c: '0.1 mg/mL minijet (10 mL) or prefilled syringe (5 mL); 0.5 mg/mL ampoule', dose: '1 mg every 3–5 min, max 3 mg', give: () => '1 mg', draw: () => '10 mL of 0.1 mg/mL<br>or 2 mL of 0.5 mg/mL', note: 'Symptomatic bradycardia. Not effective after heart transplant.' },
      { n: 'Verapamil', c: '5 mg/2 mL ampoule, 2.5 mg/mL', dose: '2.5–5 mg over 2 min', give: () => '2.5–5 mg', draw: () => '1–2 mL', note: 'Narrow-complex regular tachycardia or rate control in AF. Repeat 5–10 mg after 15–30 min; max 20 mg. Do NOT use in wide-complex tachycardia, heart failure, low blood pressure or WPW.' },
    ] },
    { g: 'Other emergencies', items: [
      { n: 'Adrenaline, IM (anaphylaxis)', c: '1 mg/1 mL ampoule (1:1,000)', dose: '0.5 mg IM', give: () => '0.5 mg', draw: () => '0.5 mL', note: 'Anterolateral thigh. Repeat every 5 min if needed.' },
      { n: 'Dextrose 50% (hypoglycaemia)', c: '50 mL vial, 0.5 g/mL', dose: '25 g', give: () => '25 g', draw: () => '50 mL', note: 'Into a large vein, then flush; it is irritant. Recheck glucose after 15 min.' },
      { n: 'Naloxone', c: '400 microgram/mL ampoule', dose: '0.4 mg, repeat every 2–3 min', give: () => '0.4 mg', draw: () => '1 mL', note: 'Opioid toxicity. Repeat up to 2 mg or more. If opioid-dependent, start with 0.04–0.1 mg and titrate to breathing.' },
      { n: 'Flumazenil', c: '500 microgram/5 mL ampoule, 0.1 mg/mL', dose: '0.2 mg, repeat every 1 min, max 1 mg', give: () => '0.2 mg', draw: () => '2 mL', note: 'Benzodiazepine reversal over 15 s. Can cause seizures: avoid in long-term benzodiazepine use, mixed or tricyclic overdose. Not for cardiac arrest.' },
      { n: 'Hydrocortisone', c: '100 mg vial (50 mg/mL after 2 mL)', dose: '100–200 mg', give: () => '100 mg', draw: () => '2 mL', note: 'Adrenal crisis 100 mg; anaphylaxis or severe asthma 100–200 mg. Check the reconstitution volume for your product.' },
      { n: 'Furosemide', c: '20 mg/2 mL ampoule, 10 mg/mL', dose: '40 mg IV (20–40 mg)', give: () => '40 mg', draw: () => '4 mL', note: 'Acute pulmonary oedema. Slowly, no faster than 4 mg/min. Higher doses if already on furosemide.' },
    ] },
    { g: 'Not on the crash cart: preparation from the KHUH IV Medication Administration Guidelines (Version 3, 2023)', items: [
      { n: 'Adrenaline (epinephrine) infusion', c: 'Not on the cart. Dilute in NS or D5W: standard 4 or 16 microgram/mL (maximum 64 microgram/mL)', dose: 'Bradycardia: 2–10 microgram/min (AHA 2025), titrate to response', give: () => '2–10 microgram/min', draw: () => 'e.g. 1 mg in 250 mL = 4 microgram/mL: 30–150 mL/h', note: 'Central line preferred for continuous infusion. Do not use if discoloured or if it contains a precipitate. Critical care areas, ED, OT.' },
      { n: 'Dopamine infusion', wt: true, c: 'Not on the cart. Dilute in NS or D5W: standard 1.6 mg/mL (maximum 3.2 mg/mL)', dose: 'Bradycardia: 5–20 microgram/kg/min (AHA 2025)', give: () => '5–20 microgram/kg/min', draw: () => W() ? `400 mg in 250 mL = 1.6 mg/mL: ${fx(5 * W() * 60 / 1600)}–${fx(20 * W() * 60 / 1600)} mL/h` : '400 mg in 250 mL = 1.6 mg/mL (enter weight for mL/h)', note: 'Do not give with sodium bicarbonate or other alkaline solutions. Do not use if darker than slightly yellow. Critical care areas, ED, OT.' },
      { n: 'Noradrenaline (norepinephrine) infusion', c: 'Not on the cart. Dilute in D5W or NS: 4–16 microgram/mL (maximum 32–64 microgram/mL)', dose: 'After ROSC: titrate to MAP ≥ 65 mmHg (AHA 2025)', give: () => '0.01–3.3 microgram/kg/min, titrate to MAP', draw: () => 'e.g. 4 mg in 250 mL = 16 microgram/mL', note: 'Not for IV push. Central line preferred. Do not give sodium bicarbonate or any alkaline solution through the same line. Critical care areas, ED, OT.' },
      { n: 'Amiodarone (VT with a pulse)', c: 'Cart ampoules 50 mg/mL; dilute in D5W (the cart holds D5W 500 mL)', dose: '150 mg over 10 min, repeat if VT recurs; then 1 mg/min for the first 6 h (AHA 2025)', give: () => '150 mg over 10 min<br>then 1 mg/min', draw: () => '150 mg (3 mL) in 100 mL D5W<br>900 mg (18 mL) in 500 mL D5W ≈ 1.8 mg/mL: about 33 mL/h', note: 'Concentrations above 2 mg/mL need a central line. Infusions longer than 2 hours must be in a non-PVC container (glass or polyolefin). Flush the line with D5W.' },
      { n: 'Esmolol (beta blocker)', c: 'Not on the cart. Standard 10 mg/mL (maximum 20 mg/mL) in NS or D5W', dose: 'Stable narrow-complex tachycardia or AF rate control (AHA 2025: IV beta blockers are reasonable). Dose as prescribed.', give: () => 'Bolus over 30 s–1 min<br>Infusion up to 200 microgram/kg/min', draw: () => '10 mg/mL', note: 'Avoid small veins and butterfly needles (thrombophlebitis). Critical care areas, ED, OT.' },
      { n: 'Diltiazem (calcium-channel blocker)', c: 'Not on the cart. 25 mg vial: dissolve with the diluent provided or 5 mL SWFI. Push ≤ 5 mg/mL; infusion ≤ 1 mg/mL in D5W or NS', dose: 'Stable narrow-complex tachycardia or AF rate control (AHA 2025). Bolus dose as prescribed.', give: () => 'Bolus over 2 min<br>Infusion 5–15 mg/h (max 15 mg/h)', draw: () => '≤ 5 mg/mL (push)<br>≤ 1 mg/mL (infusion)', note: 'Continuous ECG and blood pressure monitoring. Avoid in heart failure, low blood pressure or WPW. Critical care areas, ED, OT.' },
      { n: 'Insulin regular (Actrapid)', c: 'Not on the cart. Infusion 0.1–1 unit/mL in NS', dose: 'Hyperkalaemia: 10 units IV with dextrose 50% 50 mL', give: () => '10 units IV', draw: () => '0.1–1 unit/mL for infusions', note: 'Insulin sticks to plastic: prime new tubing with 20 mL of the insulin infusion. Check glucose often.' },
      { n: 'Potassium chloride', c: 'Not on the cart. Never give undiluted or as an IV push. Peripheral ≤ 0.1 mEq/mL; central ≤ 0.4 mEq/mL (NS or D5W)', dose: 'Low potassium: as prescribed', give: () => 'Peripheral: max 10 mEq/h<br>Central: max 40 mEq/h', draw: () => 'Peripheral ≤ 0.1 mEq/mL<br>Central ≤ 0.4 mEq/mL', note: 'Continuous cardiac monitoring for rates above 10 mEq/h. High-alert concentrated electrolyte.' },
      { n: 'Alteplase (Actilyse)', c: 'Not on the cart. 50 mg vial + 50 mL SWFI = 1 mg/mL', dose: 'Suspected pulmonary embolism in cardiac arrest: thrombolysis is reasonable (AHA 2025). Dose as prescribed (see the product leaflet).', give: () => 'PE with cardiac arrest: over 2 min', draw: () => '1 mg/mL', note: 'Check vital signs, CBC, PT/INR and glucose before, during and after. Critical care areas, ED.' },
    ] },
    { g: 'Fluids (drawer 4)', items: [
      { n: 'Sodium chloride 0.9% or Ringer\'s lactate', c: '500 mL bags (2 of each)', dose: '500 mL bolus', give: () => '500 mL', draw: () => 'over 15 min', note: 'Reassess after each bolus (lungs, BP, perfusion). Use the pressure bag in drawer 4.' },
      { n: 'Dextrose 5%', c: '500 mL bag', dose: 'For dilution', give: () => '—', draw: () => '—', note: 'Diluent for amiodarone infusions.' },
    ] },
  ];
  const ALIAS = [['noradrenaline', 'norepinephrine levophed vasopressor pressor'], ['dopamine', 'inotrope pressor infusion'], ['infusion', 'drip'], ['esmolol', 'beta blocker brevibloc'], ['diltiazem', 'calcium channel blocker'], ['insulin', 'actrapid hyperkalaemia hyperkalemia'], ['potassium', 'kcl hypokalaemia hypokalemia'], ['alteplase', 'actilyse tpa thrombolysis pulmonary embolism pe'], ['adrenaline', 'epinephrine epi adrenalin'], ['lidocaine', 'lignocaine xylocaine'], ['furosemide', 'frusemide lasix diuretic'], ['naloxone', 'narcan opioid'], ['dextrose', 'glucose sugar d50 hypoglycemia hypoglycaemia'], ['bicarbonate', 'bicarb nahco3 sodium'], ['calcium', 'ca hyperkalemia hyperkalaemia potassium'], ['magnesium', 'mg mgso4 torsades asthma'], ['hydrocortisone', 'solu-cortef steroid adrenal'], ['amiodarone', 'cordarone vf vt'], ['adenosine', 'adenocard svt'], ['atropine', 'bradycardia'], ['verapamil', 'isoptin calcium channel svt af rate'], ['flumazenil', 'anexate benzodiazepine'], ['sodium chloride', 'saline ns fluid bolus'], ["ringer", 'hartmann fluid bolus']];
  const alias = n => { n = n.toLowerCase(); return ALIAS.filter(a => n.includes(a[0])).map(a => a[1]).join(' '); };

  window.PEG = { DRUGS, fx, alias, adult: true, cur: { w: null, m: null } };

  function renderDrugs() {
    const w = W();
    $('drugsub').textContent = w ? `Weight-based doses worked out for ${fx(w)} kg.` : 'Standard adult doses. Enter a weight for lidocaine and bicarbonate per kg.';
    $('drugs').tBodies[0].innerHTML = DRUGS.map(g => `<tr class="grp"><td colspan="5">${g.g}</td></tr>` + g.items.map(x =>
      `<tr data-s="${esc((x.n + ' ' + x.c + ' ' + alias(x.n)).toLowerCase())}"><td class="d" data-l="Drug"><b>${x.n}</b><span class="c">${x.c}</span></td><td data-l="Dose"><span class="val">${x.dose}${x.wt && !w ? '<span class="c">enter weight for per-kg dose</span>' : ''}</span></td><td class="n" data-l="Give"><span class="val">${x.give()}</span></td><td class="n" data-l="Draw up"><span class="val">${x.draw()}</span></td><td class="d" data-l="Notes"><span class="t">${x.note}</span></td></tr>`).join('')).join('');
    filterDrugs();
  }
  function filterDrugs() {
    const q = $('q').value.trim().toLowerCase(); $('qx').hidden = !q;
    const rows = [...$('drugs').tBodies[0].rows]; let grp = null, gHits = 0, hits = 0;
    const close = () => { if (grp) grp.hidden = !!q && !gHits; };
    rows.forEach(r => { if (r.classList.contains('grp')) { close(); grp = r; gHits = 0; return; }
      const ok = !q || q.split(/\s+/).every(t => r.dataset.s.includes(t)); r.hidden = !ok; if (ok) { gHits++; hits++; } });
    close();
    const n = $('noq'); n.hidden = !(q && !hits); if (!n.hidden) n.textContent = 'No drug on the cart matches “' + $('q').value.trim() + '”.';
  }
  $('q').addEventListener('input', filterDrugs);
  $('qx').addEventListener('click', () => { $('q').value = ''; filterDrugs(); $('q').focus(); });

  // ---------- airway (side drawers + drawer 3) ----------
  function renderAirway() {
    const w = W();
    const lma = !w ? '3 (30–50 kg), 4 (50–70 kg), 5 (70–100 kg)' : w < 50 ? 'Size 3' : w < 70 ? 'Size 4' : 'Size 5';
    const rows = [
      ['ETT (internal diameter)', 'Women usually 7.0–7.5; men usually 7.5–8.0. Have one size smaller ready.', 'Side drawer 1: 7, 7.5, 8 (2 each)<br>Side drawer 2: 6, 8.5 (1 each)'],
      ['ETT depth at the teeth', 'About 21 cm (women), 23 cm (men). Confirm with waveform capnography, chest rise and chest X-ray.', '—'],
      ['Supraglottic airway (LMA / i-gel)', lma, '<span class="c">Not on the checklist</span>'],
      ['Nasopharyngeal airway', 'Size from the nostril to the earlobe. Avoid if a base-of-skull fracture is suspected.', 'Drawer 3: sizes 6, 7, 8 (1 each)'],
      ['Oral (Guedel) airway', 'Size from the incisors to the angle of the jaw.', '<span class="c">Not on the checklist</span>'],
      ['Suction', 'Yankauer for the mouth; catheter for the ETT.', 'Drawer 3: Yankauer 1; catheters 12, 14 Fr (3 each)'],
      ['NG tube', 'Decompress the stomach after intubation or long bag-mask ventilation.', 'Drawer 3: 14, 16 Fr (2 each)'],
      ['Oxygen', 'Cardiac arrest: 100%. After ROSC aim SpO₂ 90–98% (AHA 2025).', 'Drawer 3: nasal cannula, oxygen mask, non-rebreather mask with tubing'],
      ['Ventilation rate', 'No advanced airway: 30 compressions to 2 breaths. Advanced airway: 1 breath every 6 s (10/min) with continuous compressions.', '—'],
      ['Other', 'Catheter-tip 50 mL syringe, tongue depressors, torch, KY jelly, xylocaine 10% spray.', 'Drawer 3'],
    ];
    $('eq').tBodies[0].innerHTML = rows.map(r => `<tr><td class="d" data-l="Item"><b>${r[0]}</b></td><td data-l="Recommended"><span class="val">${r[1]}</span></td><td data-l="On the cart"><span class="val">${r[2]}</span></td></tr>`).join('');
  }

  // ---------- defib ----------
  function renderDefib() {
    const L = [
      ['VF / pulseless VT', '1st shock 200 J, 2nd 250 J, 3rd 300 J, then 360 J (maximum).'],
      ['Synchronised: atrial fibrillation', '200 J'],
      ['Synchronised: atrial flutter', '200 J'],
      ['Synchronised: narrow-complex tachycardia (SVT)', '100 J'],
      ['Synchronised: monomorphic VT', '100 J'],
      ['Polymorphic VT / torsades', 'Defibrillate (not synchronised, maximum energy)'],
      ['Cardioversion (AHA 2025)', 'Use your defibrillator\'s recommended energy if it differs; if not known, the maximum. Increase the energy if the first shock fails.'],
      ['Refractory VF (still in VF/pVT at 360 J)', 'Consider double sequential defibrillation (second defibrillator, second set of pads: anterolateral + anteroposterior, shocks in rapid sequence) or vector change (anteroposterior pads).'],
      ['Transcutaneous pacing', 'Rate 60–80/min; increase the current until capture, then check a pulse. Give analgesia/sedation.'],
      ['Pads', 'Anterolateral (right below the clavicle and left mid-axillary line) or anteroposterior. Remove patches, dry the chest.'],
    ];
    $('defib').innerHTML = L.map(r => `<li><span><b>${r[0]}</b></span><span style="text-align:right;max-width:60%">${r[1]}</span></li>`).join('');
  }

  // ---------- IO (EZ-IO kits) ----------
  const HUB = { blue: '#2f7fd1', yellow: '#f5d63d' };
  function renderIO() {
    const w = W();
    const main = w && w < 40 ? 'blue' : 'yellow';
    const NAME = { blue: 'Blue 25 mm, 15 G', yellow: 'Yellow 45 mm, 15 G' };
    const site = (n, steps, fig, rank) => `<div class="site"><div class="fig-io">${fig}</div><div><span class="rank${rank === 1 ? ' first' : ''}">${rank === 1 ? 'First choice' : 'Option ' + rank}</span><h3>${n}</h3><ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol></div></div>`;
    $('ioBox').innerHTML = `<div class="io-needle"><div>
      <div class="small">Needle${w ? ' for ' + fx(w) + ' kg' : ''}</div>
      <div class="chip"><span class="hub" style="background:${HUB[main]}"></span>${NAME[main]}</div>
      <p>${main === 'yellow' ? '<b>Yellow 45 mm</b> for the proximal humerus and for most adults. <b>Blue 25 mm</b> may suit a thin patient at the tibia.' : '<b>Blue 25 mm</b> at the tibia for a thin patient under 40 kg; <b>yellow 45 mm</b> for the humerus or thick tissue.'}</p></div>
      <div class="kits"><p class="small" style="margin:0">Your kits. Tap a photo to see it full screen.</p>
        <figure class="kit main" style="--hub:${HUB[main]}"><img src="../img/ezio-${main}.jpg" alt="EZ-IO ${NAME[main]} kit" width="720" height="${main === 'yellow' ? 600 : 564}"><figcaption><b>Use this kit</b> · ${NAME[main]}</figcaption></figure>
        <figure class="kit" style="--hub:${HUB[main === 'yellow' ? 'blue' : 'yellow']}"><img src="../img/ezio-${main === 'yellow' ? 'blue' : 'yellow'}.jpg" alt="EZ-IO kit" width="720" height="${main === 'yellow' ? 564 : 600}"><figcaption>${main === 'yellow' ? '<b>Thin patient, tibia</b> · Blue 25 mm' : '<b>Humerus or thick tissue</b> · Yellow 45 mm'}</figcaption></figure></div>
      <div class="depth"><div class="fig-io">${FIG.needle(HUB[main])}</div><p class="small">With the needle through the skin and touching bone, at least one black 5 mm line must still show above the skin. Blue 25 mm is not for sternal use.</p></div></div>
      <div class="io"><h3 class="sec">Insertion sites, in order of preference</h3><div class="sites">
      ${site('Proximal humerus', ['Hand on the belly, elbow at the side (arm rotated inward).', 'Slide up the front of the arm to the greater tubercle, the most prominent bump at the top of the humerus.', 'Insert on the most prominent part of the greater tubercle.', 'Aim downward at 45°, toward the opposite hip. Use the yellow 45 mm needle.'], FIG.shoulder(), 1)}
      ${site('Proximal tibia', ['Leg straight and supported.', 'Find the tibial tuberosity.', 'Insert about 3 cm (2 finger widths) below the patella and 2 cm medial to the tuberosity, on the flat inner surface.', 'Needle at 90° to the bone.'], FIG.knee('pt'), 2)}
      ${site('Distal tibia', ['Find the most prominent part of the medial malleolus.', 'Insert about 3 cm (2 finger widths) above it, in the middle of the flat surface of the tibia.', 'Needle at 90° to the bone.'], FIG.ankle(), 3)}
      </div><h3 class="sec">Do not use a site with</h3><ul class="after"><li>A fracture, or an IO in the same bone in the last 48 hours.</li><li>Infection or a burn over the site.</li><li>Landmarks you cannot find, or too much tissue.</li><li>A prosthetic limb or joint, or recent bone surgery near the site.</li></ul></div>
      <div class="io"><h3 class="sec">After insertion</h3><ol class="after">
      <li>Remove the stylet into the sharps block; attach the primed EZ-Connect extension set.</li>
      <li>Conscious patient (manufacturer guidance): <b>lidocaine 2% preservative-free 40 mg = 2 mL</b> slowly over 2 min, wait 1 min.</li>
      <li>Flush rapidly with 10 mL NS. No flush, no flow.</li>
      <li>Then a further 20 mg (1 mL) of lidocaine slowly if needed.</li>
      <li>Infuse under pressure (pressure bag in drawer 4). Apply the stabiliser and wristband with the time; remove within 24 hours.</li>
      <li>Check the site often for swelling.</li></ol>
      <p class="small">Drawings are simplified guides, not to scale. Follow the manufacturer's guidance.</p></div>`;
  }
  document.addEventListener('click', e => { const z = document.querySelector('.zoom'); if (z) { z.remove(); return; } const im = e.target.closest('.kit img'); if (!im) return; const d = document.createElement('div'); d.className = 'zoom'; d.innerHTML = '<img alt=""><p>Tap anywhere to close</p>'; d.querySelector('img').src = im.src; document.body.appendChild(d); });

  // ---------- tabs ----------
  const TABS = ['cb', 'drugs', 'air', 'io', 'defib'];
  function showTab(t) { document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.t === t))); TABS.forEach(k => { $('p-' + k).hidden = k !== t; }); try { localStorage.setItem('adultTab', t); } catch (e) {} }
  $('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) showTab(b.dataset.t); });
  try { const t = localStorage.getItem('adultTab'); if (TABS.includes(t)) showTab(t); } catch (e) {}

  function calc() {
    const w = W();
    const raw = $('w').value.trim();
    $('err').textContent = raw && !w ? 'Enter a weight between 30 and 250 kg, or leave it empty.' : '';
    window.PEG.cur = { w, m: null };
    renderDrugs(); renderAirway(); renderDefib(); renderIO();
    window.dispatchEvent(new Event('peg:calc'));
  }
  ['input', 'change'].forEach(ev => $('w').addEventListener(ev, calc));
  calc();
})();
