// Sign-in gate: only approved users can see the calculator.
(function () {
  const OFFLINE_DAYS = 7;              // approved phones keep working offline this long
  const LOG_GAP_MS = 30 * 60 * 1000;   // record at most one "open" per 30 min per phone
  const $ = id => document.getElementById(id);
  const VIEWS = ['gLoading', 'gSignin', 'gRegister', 'gPending', 'gBlocked', 'gOffline', 'gSetup'];
  const show = id => {
    VIEWS.forEach(k => { $(k).hidden = k !== id; });
    $('gate').hidden = false; $('appRoot').hidden = true;
    $('gMsg').textContent = '';
  };
  const msg = (t, ok) => { const m = $('gMsg'); m.textContent = t; m.className = ok ? 'gmsg ok' : 'gmsg'; };
  const ls = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  // Preview copy (/preview/): only administrators may use it.
  const PREVIEW = /\/preview\//.test(location.pathname);
  if (PREVIEW) {
    const pb = document.createElement('div');
    pb.className = 'pvbar';
    pb.innerHTML = '<b>PREVIEW</b> · only admins see this version · <a href="../">Open live app</a>';
    document.body.prepend(pb);
  }

  const cfg = window.FB_CONFIG;
  if (!cfg || !cfg.apiKey || String(cfg.apiKey).indexOf('PASTE') === 0 || !window.firebase) { show('gSetup'); return; }
  firebase.initializeApp(cfg);
  const auth = firebase.auth();
  const db = firebase.firestore();
  if (cfg.emulator) { auth.useEmulator('http://localhost:9099'); db.useEmulator('localhost', 8085); }

  let opened = false;
  function openApp(name, isAdmin) {
    $('gate').hidden = true; $('appRoot').hidden = false; opened = true;
    $('who').textContent = name || '';
    window.PC_USER = { name: name || '', admin: !!isAdmin };
    try { window.dispatchEvent(new CustomEvent('pc-open', { detail: window.PC_USER })); } catch (e) {}
    try { window.dispatchEvent(new Event('resize')); } catch (e) {}
  }
  function lock(view) { opened = false; ls.del('pcAccess'); show(view); }

  function validCache(uid) {
    const c = ls.get('pcAccess');
    return c && c.uid === uid && c.status === 'approved' && Date.now() - c.verifiedAt < OFFLINE_DAYS * 864e5 ? c : null;
  }

  async function verify(u) {
    const [ud, ad] = await Promise.all([db.doc('users/' + u.uid).get(), db.doc('admins/' + u.uid).get()]);
    const isAdmin = ad.exists;
    const d = ud.exists ? ud.data() : null;
    if (PREVIEW && !isAdmin) {
      lock('gBlocked');
      $('blockedWhy').textContent = 'This preview is only for app administrators.';
      return;
    }
    const status = isAdmin ? 'approved' : (d ? d.status : 'missing');
    const name = (d && d.name) || u.email;
    if (status === 'approved') {
      ls.set('pcAccess', { uid: u.uid, status, verifiedAt: Date.now(), name, admin: isAdmin });
      openApp(name, isAdmin);
      if (d && d.status === 'approved') logOpen(u.uid);
    } else if (status === 'pending') {
      lock('gPending');
    } else if (status === 'missing') {
      lock('gRegister'); $('rEmail').value = u.email || ''; $('rEmail').disabled = true;
      $('rPassRow').hidden = true; msg('Please finish your access request.');
    } else {
      lock('gBlocked');
      $('blockedWhy').textContent = status === 'rejected' ? 'Your request was not approved.' : 'Your access has been deactivated.';
    }
  }

  function logOpen(uid) {
    const k = 'pcLastLog_' + uid, last = ls.get(k) || 0;
    if (Date.now() - last < LOG_GAP_MS || !navigator.onLine) return;
    ls.set(k, Date.now());
    const b = db.batch();
    b.set(db.collection('events').doc(), { uid, ts: firebase.firestore.FieldValue.serverTimestamp(), type: 'open' });
    b.update(db.doc('users/' + uid), { lastSeen: firebase.firestore.FieldValue.serverTimestamp(), opens: firebase.firestore.FieldValue.increment(1) });
    b.commit().catch(() => {});
  }

  let registering = false;
  auth.onAuthStateChanged(async u => {
    if (registering) return;
    if (!u) { lock('gSignin'); return; }
    let c = validCache(u.uid);
    if (c && PREVIEW && !c.admin) c = null;
    if (c) openApp(c.name, c.admin); else show('gLoading');
    try { await verify(u); }
    catch (e) { if (!c && !opened) show('gOffline'); }
  });

  // re-check when the phone comes back online
  window.addEventListener('online', () => { const u = auth.currentUser; if (u) verify(u).catch(() => {}); });

  const friendly = e => {
    const c = (e && e.code) || '';
    if (/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c)) return 'Email or password is not correct.';
    if (/email-already-in-use/.test(c)) return 'This email already has an account. Sign in instead.';
    if (/weak-password/.test(c)) return 'Password must be at least 6 characters.';
    if (/invalid-email/.test(c)) return 'Please enter a valid email address.';
    if (/network/.test(c)) return 'No internet connection. Connect and try again.';
    if (/too-many-requests/.test(c)) return 'Too many attempts. Wait a few minutes and try again.';
    return 'Something went wrong (' + (c || 'error') + '). Please try again.';
  };

  $('gSignin').addEventListener('submit', async e => {
    e.preventDefault();
    const btn = e.submitter || $('sBtn'); btn.disabled = true; msg('');
    try { await auth.signInWithEmailAndPassword($('sEmail').value.trim(), $('sPass').value); }
    catch (err) { msg(friendly(err)); }
    btn.disabled = false;
  });

  $('gRegister').addEventListener('submit', async e => {
    e.preventDefault();
    const name = $('rName').value.trim(), dept = $('rDept').value.trim(), email = $('rEmail').value.trim();
    if (!name) { msg('Please enter your full name.'); return; }
    if (!dept) { msg('Please enter your department or role.'); return; }
    const btn = $('rBtn'); btn.disabled = true; msg('');
    try {
      let u = auth.currentUser;
      if (!u) {
        if ($('rPass').value.length < 6) { msg('Password must be at least 6 characters.'); btn.disabled = false; return; }
        if ($('rPass').value !== $('rPass2').value) { msg('The two passwords do not match.'); btn.disabled = false; return; }
        registering = true;
        u = (await auth.createUserWithEmailAndPassword(email, $('rPass').value)).user;
      }
      await db.doc('users/' + u.uid).set({ name: name.slice(0, 80), email: u.email, dept: dept.slice(0, 80), status: 'pending', createdAt: firebase.firestore.FieldValue.serverTimestamp() });
      registering = false;
      lock('gPending');
    } catch (err) { registering = false; msg(friendly(err)); }
    btn.disabled = false;
  });

  $('toRegister').addEventListener('click', () => { show('gRegister'); $('rEmail').disabled = false; $('rPassRow').hidden = false; $('rEmail').value = $('sEmail').value; });
  $('toSignin').addEventListener('click', () => { if (auth.currentUser) auth.signOut(); show('gSignin'); });
  $('forgot').addEventListener('click', async () => {
    const email = $('sEmail').value.trim();
    if (!email) { msg('Type your email above first, then tap "Forgot password?".'); return; }
    try { await auth.sendPasswordResetEmail(email); msg('If that email has an account, a password reset link has been sent.', true); }
    catch (err) { msg(friendly(err)); }
  });
  document.querySelectorAll('[data-signout]').forEach(b => b.addEventListener('click', () => { ls.del('pcAccess'); auth.signOut(); }));
  $('checkAgain').addEventListener('click', () => { const u = auth.currentUser; if (u) { show('gLoading'); verify(u).catch(() => show('gOffline')); } });
  $('retry').addEventListener('click', () => { const u = auth.currentUser; if (u) { show('gLoading'); verify(u).catch(() => show('gOffline')); } });
})();
