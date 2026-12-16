// Pediatric | Adult switch shown at the top of both pages. Tap either side, or swipe the switch.
(function () {
  const box = document.getElementById('modesw'); if (!box) return;
  const adult = /\/adult\//.test(location.pathname);
  const toPeds = adult ? '../' : './', toAdult = adult ? './' : 'adult/';
  const css = document.createElement('style');
  css.textContent = `
.modesw{position:relative;display:grid;grid-template-columns:1fr 1fr;background:#e7eaef;border-radius:999px;padding:5px;margin:12px max(5vw,16px,env(safe-area-inset-left,0px)) 0;max-width:560px;user-select:none;-webkit-user-select:none;touch-action:pan-y;box-shadow:inset 0 1px 2px rgba(16,24,40,.12)}
@media(min-width:620px){.modesw{margin-left:auto;margin-right:auto}}
.modesw a{-webkit-user-drag:none;position:relative;z-index:1;display:flex;align-items:center;justify-content:center;gap:8px;min-height:50px;border-radius:999px;font-weight:800;font-size:18px;text-decoration:none;color:#3c4450;transition:color .25s}
.modesw a.on{color:#fff}
.modesw .knob{position:absolute;z-index:0;top:5px;bottom:5px;left:5px;width:calc(50% - 5px);border-radius:999px;background:#d6336c;box-shadow:0 2px 6px rgba(16,24,40,.25);transition:transform .25s ease,background .25s}
.modesw.adult .knob{transform:translateX(100%);background:#1d4ed8}
.modesw .hint{grid-column:1/-1;text-align:center;font-size:12px;color:#5b636c;margin-top:3px}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]) .modesw{background:#232830}:root:not([data-theme=light]) .modesw a{color:#c9d1db}}
@media(prefers-reduced-motion:reduce){.modesw .knob,.modesw a{transition:none}}`;
  document.head.appendChild(css);
  box.className = 'modesw' + (adult ? ' adult' : '');
  box.setAttribute('role', 'tablist'); box.setAttribute('aria-label', 'Choose patients');
  box.innerHTML = `<span class="knob" aria-hidden="true"></span>
    <a href="${toPeds}" role="tab" aria-selected="${!adult}" class="${adult ? '' : 'on'}" data-m="peds" draggable="false">👶 Pediatric</a>
    <a href="${toAdult}" role="tab" aria-selected="${adult}" class="${adult ? 'on' : ''}" data-m="adult" draggable="false">🧑 Adult</a>`;
  const go = m => {
    try { sessionStorage.setItem('rgHome', '1'); } catch (e) {}
    if ((m === 'adult') === adult) return;
    box.classList.toggle('adult', m === 'adult');
    box.querySelectorAll('a').forEach(a => a.classList.toggle('on', a.dataset.m === m));
    setTimeout(() => { location.href = m === 'adult' ? toAdult : toPeds; }, 180);
  };
  box.addEventListener('click', e => { const a = e.target.closest('a'); e.preventDefault(); if (a) go(a.dataset.m); else go(adult ? 'peds' : 'adult'); });
  // swipe the switch left/right
  let x0 = null;
  box.addEventListener('pointerdown', e => { x0 = e.clientX; });
  box.addEventListener('dragstart', e => e.preventDefault());
  box.addEventListener('pointerup', e => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 30) { e.preventDefault(); go(dx > 0 ? 'adult' : 'peds'); } });
  box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 30) go(dx > 0 ? 'adult' : 'peds'); });
})();
