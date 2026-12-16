// Small "Home" button at the top of both guides: goes back to the start screen (Pediatric or Adult).
(function () {
  const box = document.getElementById('modesw'); if (!box) return;
  const adult = /\/adult\//.test(location.pathname);
  const css = document.createElement('style');
  css.textContent = `
.homebtn{display:flex;margin:10px max(5vw,16px,env(safe-area-inset-left,0px)) 0}
.homebtn a{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:6px 14px;border-radius:999px;border:1px solid #cfd5dd;background:#fff;color:#3c4450;font-weight:700;font-size:15px;text-decoration:none}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]) .homebtn a{background:#1b2027;color:#c9d1db;border-color:#3a414b}}`;
  document.head.appendChild(css);
  box.className = 'homebtn';
  box.innerHTML = `<a href="${adult ? '../' : './'}?home=1" aria-label="Back to the start screen">⌂ Home</a>`;
  box.querySelector('a').addEventListener('click', e => {
    if (adult) return;               // the start screen lives on the main page
    e.preventDefault(); const h = document.getElementById('rgHome'); if (h) { h.hidden = false; window.scrollTo(0, 0); }
  });
})();
