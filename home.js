// Start screen: two big choices, Pediatric or Adult. Shown first, before sign-in checks, each time the app is opened.
(function () {
  const root = document.body; if (!root || /register/i.test(location.hash)) return;
  let seen = false; try { seen = sessionStorage.getItem('rgHome') === '1'; } catch (e) {}
  if (/[?&]home=1/.test(location.search)) { seen = false; try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {} }
  const css = document.createElement('style');
  css.textContent = `
.rgHome{position:fixed;inset:0;z-index:90;overflow:auto;background:#0b1b2b;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:max(24px,env(safe-area-inset-top)) 16px max(24px,env(safe-area-inset-bottom))}
.rgHome[hidden]{display:none}
.rgHome h1{margin:0;font-size:clamp(22px,6vw,32px);text-align:center;line-height:1.2}
.rgHome .sub{margin:-12px 0 0;color:#b8c4d3;font-size:15px;text-align:center}
.rgHome .tiles{display:grid;gap:16px;width:100%;max-width:520px}
.rgHome a{display:flex;align-items:center;gap:18px;min-height:150px;padding:20px;border-radius:22px;text-decoration:none;color:#fff;font-weight:800;font-size:clamp(22px,6.5vw,28px);line-height:1.2;box-shadow:0 6px 18px rgba(0,0,0,.35);-webkit-tap-highlight-color:transparent}
.rgHome a:active{transform:scale(.98)}
.rgHome a img{width:92px;height:92px;border-radius:20px;background:#fff;flex:none;object-fit:contain;padding:6px}
.rgHome a small{display:block;font-size:15px;font-weight:600;opacity:.9;margin-top:6px}
.rgHome .peds{background:#d6336c}.rgHome .adult{background:#1d4ed8}`;
  document.head.appendChild(css);
  const el = document.createElement('div'); el.className = 'rgHome'; el.id = 'rgHome'; el.hidden = seen;
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Choose Pediatric or Adult');
  el.innerHTML = `<h1>Resuscitation Emergency Guide</h1><p class="sub">Choose the patient</p>
    <div class="tiles">
      <a href="./" class="peds" data-h="peds"><img src="img/peds-logo.png" alt=""><span>Pediatric Emergency Guide<small>Infants and children</small></span></a>
      <a href="adult/" class="adult" data-h="adult"><img src="adult/icon-192.png" alt=""><span>Adult Emergency Guide<small>Adults</small></span></a>
    </div>`;
  root.appendChild(el);
  el.addEventListener('click', e => {
    const a = e.target.closest('a[data-h]'); if (!a) return;
    e.preventDefault(); try { sessionStorage.setItem('rgHome', '1'); } catch (x) {}
    if (a.dataset.h === 'peds') { el.hidden = true; window.scrollTo(0, 0); } else location.href = 'adult/';
  });
})();
