// Adult app: AI 12-lead ECG reading (ECG tab).
// The photo is shrunk on the phone, sent over HTTPS to the hospital's Firebase server function
// (which holds the AI key), analysed by Claude, and discarded. Nothing is saved on the phone or server.
(function () {
  const root = document.getElementById('ecgRoot');
  const tab = document.querySelector('#tabs [data-t="ecg"]');
  if (!root || !tab) return;
  const $ = s => root.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const URL_ = (window.FB_CONFIG && window.FB_CONFIG.ecgUrl) || '';
  const FLAG = 'pcEcgOn';

  const css = document.createElement('style');
  css.textContent = `
.ecg{display:grid;gap:12px}
.ecgCard{background:var(--card,var(--panel));border-radius:16px;box-shadow:var(--shadow,none);border:1px solid var(--line);padding:16px}
.ecgCard h2{margin:0 0 6px;font-size:19px}
.ecgCard h3{margin:14px 0 6px;font-size:16px}
.ecgWarn{background:var(--warnbg);color:var(--ink);border-left:5px solid #b42318;border-radius:12px;padding:12px 14px;font-size:14px;line-height:1.45}
.ecgWarn b{color:#b42318}
.ecgCam{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ecgCam label{display:flex;align-items:center;justify-content:center;text-align:center;font-weight:800;font-size:16px;min-height:56px;border-radius:12px;background:#1d4ed8;color:#fff;cursor:pointer;padding:4px 8px}
.ecgCam label.alt{background:var(--panel);color:var(--ink);border:2px solid var(--line)}
.ecgCam input{position:absolute;width:1px;height:1px;opacity:0}
.ecgPic{border:1px solid var(--line);border-radius:12px;overflow:auto;max-height:50vh;background:#fff;margin-top:10px}
.ecgPic img{display:block;width:100%;height:auto}
.ecgPic.z img{width:250%;max-width:none}
.ecgCtx{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ecgCtx label{font-size:14px;font-weight:700;display:grid;gap:4px}
.ecgCtx input,.ecgCtx select,.ecgNote{font:inherit;font-size:16px;min-height:44px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink);padding:6px 10px;width:100%;box-sizing:border-box}
.ecgChips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.ecgChips button{font:inherit;font-size:14px;font-weight:700;min-height:40px;border-radius:20px;border:2px solid var(--line);background:var(--panel);color:var(--ink);padding:4px 12px;cursor:pointer}
.ecgChips button[aria-pressed=true]{background:#1d4ed8;border-color:#1d4ed8;color:#fff}
.ecgGo{font:inherit;font-weight:800;font-size:18px;min-height:58px;width:100%;border-radius:14px;border:0;background:#b42318;color:#fff;cursor:pointer}
.ecgGo[disabled]{opacity:.45;cursor:default}
.ecgSec{font:inherit;font-weight:700;font-size:15px;min-height:46px;border-radius:12px;border:2px solid var(--line);background:var(--bg);color:var(--ink);cursor:pointer;padding:6px 14px;width:100%}
.ecgSpin{display:flex;gap:12px;align-items:center;font-size:16px;font-weight:700}
.ecgSpin i{width:26px;height:26px;border-radius:50%;border:4px solid var(--line);border-top-color:#b42318;animation:ecgR 1s linear infinite;flex:none}
@keyframes ecgR{to{transform:rotate(360deg)}}
.ecgBan{border-radius:14px;padding:14px 16px;color:#fff}
.ecgBan.critical{background:#b42318}.ecgBan.urgent{background:#b54708}.ecgBan.non_urgent{background:#1e7a3c}
.ecgBan small{display:block;font-weight:800;letter-spacing:.04em;text-transform:uppercase;font-size:12px;opacity:.9}
.ecgBan b{display:block;font-size:20px;line-height:1.25;margin-top:2px}
.ecgMeas{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:6px}
.ecgMeas div{background:var(--panel);border-radius:10px;padding:8px}
.ecgMeas span{display:block;font-size:12px;color:var(--mute);font-weight:700}
.ecgMeas b{font-size:14px;overflow-wrap:anywhere}
.ecgList{margin:0;padding-left:22px}.ecgList li{margin-bottom:6px;line-height:1.4;font-size:15px}
ol.ecgList li{font-weight:600}
.ecgErr{background:var(--warnbg);color:var(--warn);border-radius:12px;padding:12px 14px;font-weight:700}
.ecgFoot{font-size:13px;color:var(--mute);line-height:1.4}
.ecgLink{font:inherit;font-weight:800;font-size:16px;min-height:52px;width:100%;border-radius:12px;border:0;background:#111418;color:#fff;cursor:pointer;margin-top:8px}
@media(min-width:601px){.tabs.hasEcg{grid-template-columns:1.2fr 1.5fr 1fr .7fr .9fr .9fr}}
`;
  document.head.appendChild(css);

  const SYMS = ['Chest pain', 'Palpitations', 'Shortness of breath', 'Syncope or dizziness', 'Hypotension or shock', 'No symptoms'];
  let S = { photo: null, blob: null, sym: {}, busy: false, result: null, err: '' };
  let user = null, enabled = false;
  try { enabled = localStorage.getItem(FLAG) === '1'; } catch (e) {}

  // ---------- who can see it ----------
  function applyVisibility() {
    const show = !!user && (enabled || user.admin);
    tab.hidden = !show; document.getElementById('tabs').classList.toggle('hasEcg', show);
    if (!show && !document.getElementById('p-ecg').hidden) { const d = document.querySelector('#tabs [data-t="drugs"]'); if (d) d.click(); }
  }
  function onUser(u) {
    user = u; applyVisibility(); render();
    try {
      firebase.firestore().doc('settings/features').onSnapshot(d => {
        enabled = !!(d.exists && d.data().ecgAI === true);
        try { localStorage.setItem(FLAG, enabled ? '1' : '0'); } catch (e) {}
        applyVisibility(); render();
      }, () => {});
    } catch (e) {}
  }
  if (window.PC_USER) onUser(window.PC_USER);
  window.addEventListener('pc-open', e => onUser(e.detail || window.PC_USER));

  // ---------- photo ----------
  function shrink(file) {
    return new Promise((ok, bad) => {
      const img = new Image(), u = URL.createObjectURL(file);
      img.onload = () => {
        const max = 2000, k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        const data = c.toDataURL('image/jpeg', 0.88); ok(data);
      };
      img.onerror = () => { URL.revokeObjectURL(u); bad(new Error('That file could not be opened as a picture.')); };
      img.src = u;
    });
  }

  // ---------- views ----------
  function intro() {
    return `<div class="ecgWarn"><b>Check the patient first.</b> No pulse: start CPR and go to Resuscitation. This AI reading is decision support only. It can be wrong. Confirm with cardiology and never delay treatment or a cath lab call while waiting for it.</div>`;
  }
  function form() {
    const offline = !navigator.onLine;
    return `<div class="ecgCard"><h2>🫀 AI ECG reading</h2>
      <p class="ecgFoot" style="margin:0 0 10px">Photograph the whole 12-lead ECG, flat and well lit, with all leads and the rhythm strip in view. <b>Cover or crop out the patient's name and ID.</b> The photo is sent securely for analysis and then discarded; it is not saved.</p>
      <div class="ecgCam"><label>📷 Take photo<input type="file" accept="image/*" capture="environment" data-f></label><label class="alt">🖼 Upload photo<input type="file" accept="image/*" data-f></label></div>
      ${S.photo ? `<div class="ecgPic" id="ecgPic"><img src="${S.photo}" alt="ECG photo" data-zoom></div><p class="ecgFoot">Tap the picture to zoom.</p>` : ''}
    </div>
    <div class="ecgCard"><h2 style="font-size:17px">Clinical context (optional, improves the reading)</h2>
      <div class="ecgCtx"><label>Age<input type="number" inputmode="numeric" min="12" max="120" data-c="age" value="${esc(S.age || '')}"></label>
      <label>Sex<select data-c="sex"><option value="">Not given</option><option${S.sex === 'Male' ? ' selected' : ''}>Male</option><option${S.sex === 'Female' ? ' selected' : ''}>Female</option></select></label>
      <label>Blood pressure<input type="text" inputmode="numeric" placeholder="e.g. 90/60" maxlength="20" data-c="bp" value="${esc(S.bp || '')}"></label>
      <label>Patient is<select data-c="stability"><option value="">Not assessed</option><option${S.stability === 'Stable' ? ' selected' : ''}>Stable</option><option${S.stability === 'Unstable' ? ' selected' : ''}>Unstable</option></select></label></div>
      <div class="ecgChips">${SYMS.map(s => `<button type="button" data-s="${esc(s)}" aria-pressed="${!!S.sym[s]}">${esc(s)}</button>`).join('')}</div>
      <textarea class="ecgNote" rows="2" maxlength="300" placeholder="Other details (no names or ID numbers), e.g. known LBBB, on digoxin, CKD" data-c="note">${esc(S.note || '')}</textarea>
    </div>
    ${S.err ? `<div class="ecgErr">${esc(S.err)}</div>` : ''}
    ${!enabled && user && user.admin ? `<p class="ecgFoot">Admin test mode: staff cannot see this tab until you switch it on in the admin page.</p>` : ''}
    <button type="button" class="ecgGo" data-go ${!S.photo || offline ? 'disabled' : ''}>${offline ? 'No internet connection' : '🔍 Read this ECG'}</button>`;
  }
  function busy() {
    return `<div class="ecgCard"><div class="ecgSpin"><i></i><span>Reading the ECG… this usually takes 20–60 seconds.</span></div>
      ${S.photo ? `<div class="ecgPic"><img src="${S.photo}" alt="ECG photo"></div>` : ''}</div>`;
  }
  const URG = { critical: 'Critical', urgent: 'Urgent', non_urgent: 'Not urgent' };
  const FLOW = { af: ['tachy', 'Atrial fibrillation'], afl: ['tachy', 'Atrial flutter'], svt: ['tachy', 'SVT'], mvt: ['tachy', 'Monomorphic VT'], pvt: ['tachy', 'Polymorphic VT'], sb: ['brady', 'Sinus bradycardia'], b1: ['brady', '1st-degree AV block'], b2a: ['brady', '2nd-degree type I'], b2b: ['brady', '2nd-degree type II'], b3: ['brady', 'Complete heart block'] };
  const list = (a, tag) => a && a.length ? `<${tag || 'ul'} class="ecgList">${a.map(x => `<li>${esc(x)}</li>`).join('')}</${tag || 'ul'}>` : '';
  function result() {
    const r = S.result;
    if (!r.readable) return `<div class="ecgCard"><h2>Could not read this ECG</h2><p>${esc(r.image_issues || 'The photo is not clear enough to interpret safely.')}</p><p class="ecgFoot">Retake the photo: flat paper, good light, no glare, the whole page in view.</p></div>
      <button type="button" class="ecgGo" data-new>📷 Try another photo</button>`;
    const f = FLOW[r.rhythm_code], arrest = r.rhythm_code === 'vf' || r.rhythm_code === 'asystole';
    return `<div class="ecgBan ${esc(r.urgency)}"><small>${URG[r.urgency] || ''} · AI confidence ${esc(r.confidence)}</small><b>${esc(r.interpretation)}</b>${r.territory ? `<div style="margin-top:4px;font-size:14px">${esc(r.territory)}</div>` : ''}</div>
      ${arrest ? `<button type="button" class="ecgLink" data-cb>⚡ Possible arrest rhythm: check pulse · open Code Blue</button>` : ''}
      <div class="ecgCard"><h2>What to do next</h2>${list(r.next_steps, 'ol')}
        ${f ? `<button type="button" class="ecgLink" data-flow="${esc(r.rhythm_code)}">Open the ${f[0] === 'tachy' ? 'Tachycardia' : 'Bradycardia'} guide: ${esc(f[1])} →</button>` : ''}
        ${r.cautions && r.cautions.length ? `<h3>⚠️ Cautions</h3>${list(r.cautions)}` : ''}
        ${r.extra_leads_or_tests && r.extra_leads_or_tests.length ? `<h3>Extra leads and tests</h3>${list(r.extra_leads_or_tests)}` : ''}</div>
      <div class="ecgCard"><h2>ECG findings</h2>
        <div class="ecgMeas"><div><span>Rate</span><b>${esc(r.rate)}</b></div><div><span>Rhythm</span><b>${esc(r.rhythm)}</b></div><div><span>Axis</span><b>${esc(r.axis)}</b></div><div><span>PR</span><b>${esc(r.pr)}</b></div><div><span>QRS</span><b>${esc(r.qrs)}</b></div><div><span>QTc</span><b>${esc(r.qtc)}</b></div></div>
        ${list(r.key_findings)}
        ${r.differentials && r.differentials.length ? `<h3>Differential diagnosis</h3>${list(r.differentials)}` : ''}
        ${r.image_issues ? `<h3>Photo quality</h3><p style="margin:0;font-size:15px">${esc(r.image_issues)}</p>` : ''}</div>
      <p class="ecgFoot">AI reading by Claude (Anthropic), based on AHA 2025 guidance and this app's settings. It is not a diagnosis and can miss or misread findings, especially from photos. Confirm with a cardiologist and treat the patient, not the ECG.</p>
      <button type="button" class="ecgSec" data-new>↺ Read another ECG</button>`;
  }
  function render() {
    if (!user) { root.innerHTML = ''; return; }
    if (!URL_) { root.innerHTML = `<div class="ecg">${intro()}<div class="ecgCard"><h2>🫀 AI ECG reading</h2><p>Not set up yet. The server address is missing from the app settings.</p></div></div>`; return; }
    root.innerHTML = `<div class="ecg">${intro()}${S.busy ? busy() : S.result ? result() : form()}</div>`;
  }

  // ---------- send ----------
  async function go() {
    if (!S.photo || S.busy) return;
    const u = firebase.auth().currentUser;
    if (!u) { S.err = 'Please sign in again (open the app while online).'; render(); return; }
    S.busy = true; S.err = ''; render();
    try {
      const token = await u.getIdToken();
      const body = { image: S.photo.split(',')[1], mediaType: 'image/jpeg', context: { age: S.age || '', sex: S.sex || '', bp: S.bp || '', stability: S.stability || '', note: S.note || '', symptoms: Object.keys(S.sym).filter(k => S.sym[k]) } };
      const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 170000);
      const res = await fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify(body), signal: ctl.signal });
      clearTimeout(t);
      let data = {}; try { data = await res.json(); } catch (e) {}
      if (!res.ok || !data.result) throw new Error(data.error || (res.status === 404 ? 'The AI ECG service is not set up yet.' : 'The ECG could not be read. Please try again.'));
      S.result = data.result;
    } catch (e) {
      S.err = e.name === 'AbortError' ? 'The reading took too long. Check the connection and try again.' : (e.message === 'Failed to fetch' ? 'Could not reach the AI ECG service. Check the internet connection, or the service may not be set up yet.' : e.message);
    }
    S.busy = false; render(); window.scrollTo({ top: document.getElementById('tabs').getBoundingClientRect().top + scrollY - 10 });
  }

  // ---------- events ----------
  root.addEventListener('change', async e => {
    const t = e.target;
    if (t.matches('[data-f]') && t.files && t.files[0]) {
      try { S.photo = await shrink(t.files[0]); S.err = ''; } catch (x) { S.err = x.message; }
      render(); return;
    }
    if (t.dataset.c) S[t.dataset.c] = t.value;
  });
  root.addEventListener('input', e => { const t = e.target; if (t.dataset.c) S[t.dataset.c] = t.value; });
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-s],[data-go],[data-new],[data-zoom],[data-flow],[data-cb]'); if (!b) return;
    if (b.dataset.s) { const k = b.dataset.s; S.sym[k] = !S.sym[k]; if (k === 'No symptoms' && S.sym[k]) SYMS.forEach(x => { if (x !== k) S.sym[x] = false; }); else if (S.sym[k]) S.sym['No symptoms'] = false; render(); return; }
    if (b.hasAttribute('data-go')) return go();
    if (b.hasAttribute('data-new')) { S = { photo: null, sym: {}, busy: false, result: null, err: '' }; render(); return; }
    if (b.hasAttribute('data-zoom')) { b.parentNode.classList.toggle('z'); return; }
    const toCb = () => document.querySelector('#tabs [data-t="cb"]').click();
    if (b.hasAttribute('data-cb')) { toCb(); const s = document.querySelector('#subtabs [data-s="code"]'); if (s) s.click(); return; }
    if (b.dataset.flow) { const f = FLOW[b.dataset.flow]; toCb(); if (window.PEG && PEG.setRhythm) PEG.setRhythm(f[0], b.dataset.flow); return; }
  });
  window.addEventListener('online', render); window.addEventListener('offline', render);
  render();
})();
