// auth.js — Authentication: Sign In / Sign Up / Google OAuth / Session

// ── Config ──────────────────────────────────────────────────
const AUTH_API     = 'http://localhost:8080/api/auth';
const GOOGLE_CLIENT_ID = 'YOUR_GOOGLE_CLIENT_ID'; // Replace with your Google OAuth Client ID
const SESSION_KEY  = 'maison_session';

// ── Session helpers ──────────────────────────────────────────
const Session = {
  get()       { try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; } },
  save(user)  { localStorage.setItem(SESSION_KEY, JSON.stringify(user)); },
  clear()     { localStorage.removeItem(SESSION_KEY); },
  isLoggedIn(){ return !!this.get(); }
};

// ── Auth API calls ───────────────────────────────────────────
const AuthAPI = {
  async signUp(data) {
    const res = await fetch(`${AUTH_API}/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Sign up failed');
    return json;
  },

  async signIn(data) {
    const res = await fetch(`${AUTH_API}/signin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Sign in failed');
    return json;
  },

  async googleAuth(idToken) {
    const res = await fetch(`${AUTH_API}/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken })
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Google sign in failed');
    return json;
  },

  async signOut() {
    try {
      await fetch(`${AUTH_API}/signout`, { method: 'POST' });
    } catch {}
    Session.clear();
  }
};

// ── Password strength ────────────────────────────────────────
function checkStrength(pwd) {
  let score = 0;
  if (pwd.length >= 8)                    score++;
  if (/[A-Z]/.test(pwd))                  score++;
  if (/[0-9]/.test(pwd))                  score++;
  if (/[^A-Za-z0-9]/.test(pwd))           score++;
  const labels = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['#e05252','#e05252','#e8a84c','#4caf7d','#2ecc80'];
  return { score, label: labels[score] || 'Strong', color: colors[Math.min(score, 4)], pct: (score / 4) * 100 };
}

// ── Main Auth Controller ─────────────────────────────────────
const Auth = {
  mode: 'signin',  // 'signin' | 'signup'

  init() {
    this.overlay  = document.getElementById('authOverlay');
    this.closeBtn = document.getElementById('authClose');

    this.bindClose();
    this.bindSignIn();
    this.bindSignUp();
    this.bindSwitch();
    this.bindPasswordToggle();
    this.bindPasswordStrength();
    this.bindGoogleButtons();
    this.restoreSession();
  },

  // ── Open / close ─────────────────────────────────────────
  open(mode = 'signin') {
    this.mode = mode;
    this.overlay.classList.add('show');
    document.body.style.overflow = 'hidden';
    this.showPanel(mode);
    this.clearErrors();
  },

  close() {
    this.overlay.classList.remove('show');
    document.body.style.overflow = '';
  },

  showPanel(mode) {
    document.getElementById('signinPanel').style.display = mode === 'signin' ? '' : 'none';
    document.getElementById('signupPanel').style.display = mode === 'signup' ? '' : 'none';
  },

  bindClose() {
    this.closeBtn.addEventListener('click', () => this.close());
    this.overlay.addEventListener('click', e => { if (e.target === this.overlay) this.close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') this.close(); });
  },

  // ── Switch between panels ─────────────────────────────────
  bindSwitch() {
    document.getElementById('switchToSignup').addEventListener('click', () => this.open('signup'));
    document.getElementById('switchToSignin').addEventListener('click', () => this.open('signin'));
  },

  // ── Sign In ───────────────────────────────────────────────
  bindSignIn() {
    const form = document.getElementById('signinForm');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!this.validateSignIn()) return;

      const btn = document.getElementById('btnSignIn');
      this.setLoading(btn, true);
      this.setBanner('signinBanner', null);

      const email    = document.getElementById('siEmail').value.trim();
      const password = document.getElementById('siPassword').value;
      const remember = document.getElementById('siRemember').checked;

      try {
        // Try real API, fallback to mock if backend not available
        let user;
        try {
          user = await AuthAPI.signIn({ email, password });
        } catch(apiErr) {
          // Mock fallback for demo without backend
          user = this.mockSignIn(email, password);
        }
        this.onAuthSuccess(user, remember);
      } catch(err) {
        this.setBanner('signinBanner', err.message, 'fail');
      } finally {
        this.setLoading(btn, false);
      }
    });
  },

  validateSignIn() {
    let ok = true;
    const email = document.getElementById('siEmail');
    const pwd   = document.getElementById('siPassword');

    if (!email.value.trim() || !/\S+@\S+\.\S+/.test(email.value)) {
      this.showFieldErr('siEmailErr', 'Enter a valid email address'); email.classList.add('err'); ok = false;
    } else { this.hideFieldErr('siEmailErr'); email.classList.remove('err'); }

    if (!pwd.value) {
      this.showFieldErr('siPwdErr', 'Password is required'); pwd.classList.add('err'); ok = false;
    } else { this.hideFieldErr('siPwdErr'); pwd.classList.remove('err'); }

    return ok;
  },

  // ── Sign Up ───────────────────────────────────────────────
  bindSignUp() {
    const form = document.getElementById('signupForm');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!this.validateSignUp()) return;

      const terms = document.getElementById('suTerms');
      if (!terms.checked) { this.setBanner('signupBanner', 'Please accept the Terms & Conditions', 'fail'); return; }

      const btn = document.getElementById('btnSignUp');
      this.setLoading(btn, true);
      this.setBanner('signupBanner', null);

      const data = {
        firstName: document.getElementById('suFirst').value.trim(),
        lastName:  document.getElementById('suLast').value.trim(),
        email:     document.getElementById('suEmail').value.trim(),
        password:  document.getElementById('suPassword').value,
      };

      try {
        let user;
        try {
          user = await AuthAPI.signUp(data);
        } catch(apiErr) {
          user = this.mockSignUp(data);
        }
        this.onAuthSuccess(user);
      } catch(err) {
        this.setBanner('signupBanner', err.message, 'fail');
      } finally {
        this.setLoading(btn, false);
      }
    });
  },

  validateSignUp() {
    let ok = true;
    const first = document.getElementById('suFirst');
    const last  = document.getElementById('suLast');
    const email = document.getElementById('suEmail');
    const pwd   = document.getElementById('suPassword');

    const req = (el, errId, msg) => {
      if (!el.value.trim()) { this.showFieldErr(errId, msg); el.classList.add('err'); ok = false; }
      else                  { this.hideFieldErr(errId); el.classList.remove('err'); }
    };

    req(first, 'suFirstErr', 'First name required');
    req(last,  'suLastErr',  'Last name required');

    if (!email.value.trim() || !/\S+@\S+\.\S+/.test(email.value)) {
      this.showFieldErr('suEmailErr', 'Enter a valid email'); email.classList.add('err'); ok = false;
    } else { this.hideFieldErr('suEmailErr'); email.classList.remove('err'); }

    if (pwd.value.length < 8) {
      this.showFieldErr('suPwdErr', 'Password must be at least 8 characters'); pwd.classList.add('err'); ok = false;
    } else { this.hideFieldErr('suPwdErr'); pwd.classList.remove('err'); }

    return ok;
  },

  // ── Google OAuth ──────────────────────────────────────────
  bindGoogleButtons() {
    document.querySelectorAll('.btn-google').forEach(btn => {
      btn.addEventListener('click', () => this.startGoogleFlow());
    });
  },

  startGoogleFlow() {
    // Use Google Identity Services (GSI) if available
    if (typeof google !== 'undefined' && google.accounts) {
      google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback:  (response) => this.handleGoogleCallback(response),
      });
      google.accounts.id.prompt();
    } else {
      // Fallback: mock Google sign-in for demo
      this.mockGoogleSignIn();
    }
  },

  async handleGoogleCallback(response) {
    try {
      let user;
      try {
        user = await AuthAPI.googleAuth(response.credential);
      } catch {
        // If backend not available, decode JWT locally (demo only)
        user = this.decodeGoogleJWT(response.credential);
      }
      this.onAuthSuccess(user);
    } catch(err) {
      Toast.err('Google sign in failed. Please try again.');
    }
  },

  // ── Auth success handler ──────────────────────────────────
  onAuthSuccess(user, remember = true) {
    Session.save(user);
    this.close();
    this.updateNavForUser(user);
    Toast.ok(`Welcome back, <strong>${user.firstName || user.name || 'there'}</strong>! 👋`);
    // Reset forms
    document.getElementById('signinForm').reset();
    document.getElementById('signupForm').reset();
    document.getElementById('suStrengthFill').style.width = '0';
    document.getElementById('suStrengthBar').classList.remove('show');
  },

  // ── Nav update ─────────────────────────────────────────────
  updateNavForUser(user) {
    const avatar  = document.getElementById('navAvatar');
    const loginBtn= document.getElementById('navLoginBtn');
    const menu    = document.getElementById('navUserMenu');

    if (user) {
      const initials = ((user.firstName || user.name || 'U')[0] +
                        (user.lastName  || '')[0]).toUpperCase().replace(/undefined/g, '');
      avatar.textContent    = initials || 'U';
      avatar.title          = `${user.firstName || ''} ${user.lastName || ''}`.trim();
      avatar.classList.add('show');
      if (loginBtn) loginBtn.style.display = 'none';

      // populate dropdown
      const dn = document.getElementById('dropdownName');
      const de = document.getElementById('dropdownEmail');
      if (dn) dn.textContent = `${user.firstName || ''} ${user.lastName || ''}`.trim();
      if (de) de.textContent = user.email || '';
    } else {
      avatar.classList.remove('show');
      if (loginBtn) loginBtn.style.display = '';
      if (menu) menu.classList.remove('open');
    }
  },

  // ── Restore session on page load ──────────────────────────
  restoreSession() {
    const user = Session.get();
    if (user) this.updateNavForUser(user);

    // Avatar click → dropdown
    const avatar = document.getElementById('navAvatar');
    const menu   = document.getElementById('dropdownMenu');
    avatar.addEventListener('click', e => {
      e.stopPropagation();
      menu.classList.toggle('open');
    });
    document.addEventListener('click', () => menu.classList.remove('open'));

    // Sign out button
    const signoutBtn = document.getElementById('btnSignOut');
    if (signoutBtn) signoutBtn.addEventListener('click', async () => {
      await AuthAPI.signOut();
      this.updateNavForUser(null);
      Toast.info('You have been signed out');
      menu.classList.remove('open');
    });

    // Forgot password
    const forgotBtn = document.getElementById('btnForgot');
    if (forgotBtn) forgotBtn.addEventListener('click', () => {
      const email = document.getElementById('siEmail').value.trim();
      this.setBanner('signinBanner', email
        ? `Password reset link sent to ${email} (demo)`
        : 'Enter your email above then click Forgot Password', email ? 'ok' : 'fail');
    });
  },

  // ── Password visibility toggle ────────────────────────────
  bindPasswordToggle() {
    document.querySelectorAll('.ai-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const input = btn.closest('.auth-input-wrap').querySelector('input');
        const isText = input.type === 'text';
        input.type = isText ? 'password' : 'text';
        btn.textContent = isText ? '👁' : '🙈';
      });
    });
  },

  // ── Password strength ─────────────────────────────────────
  bindPasswordStrength() {
    const pwdInput = document.getElementById('suPassword');
    const bar      = document.getElementById('suStrengthBar');
    const fill     = document.getElementById('suStrengthFill');
    const label    = document.getElementById('suStrengthLabel');

    if (!pwdInput) return;
    pwdInput.addEventListener('input', () => {
      const v = pwdInput.value;
      if (!v) { bar.classList.remove('show'); return; }
      bar.classList.add('show');
      const s = checkStrength(v);
      fill.style.width     = s.pct + '%';
      fill.style.background = s.color;
      if (label) label.textContent = s.label;
    });
  },

  // ── Helpers ───────────────────────────────────────────────
  setLoading(btn, on) {
    btn.disabled = on;
    btn.innerHTML = on
      ? `<span class="spinner"></span> Please wait…`
      : btn.dataset.label;
  },

  setBanner(id, msg, type = 'ok') {
    const el = document.getElementById(id);
    if (!el) return;
    if (!msg) { el.classList.remove('show', 'ok', 'fail'); return; }
    el.classList.add('show', type);
    el.classList.remove(type === 'ok' ? 'fail' : 'ok');
    el.innerHTML = `<span>${type === 'ok' ? '✓' : '✕'}</span> ${msg}`;
  },

  showFieldErr(id, msg) { const el = document.getElementById(id); if(el){el.textContent=msg;el.classList.add('show');} },
  hideFieldErr(id)       { const el = document.getElementById(id); if(el) el.classList.remove('show'); },

  clearErrors() {
    document.querySelectorAll('.auth-err').forEach(e => e.classList.remove('show'));
    document.querySelectorAll('.auth-group input').forEach(i => i.classList.remove('err'));
    ['signinBanner','signupBanner'].forEach(id => this.setBanner(id, null));
  },

  // ── Mock helpers (work without backend) ──────────────────
  mockSignIn(email, password) {
    const stored = JSON.parse(localStorage.getItem('maison_users') || '[]');
    const user   = stored.find(u => u.email === email);
    if (!user)             throw new Error('No account found with this email');
    if (user.password !== btoa(password)) throw new Error('Incorrect password');
    const { password: _, ...safe } = user;
    return safe;
  },

  mockSignUp(data) {
    const stored = JSON.parse(localStorage.getItem('maison_users') || '[]');
    if (stored.find(u => u.email === data.email)) throw new Error('An account with this email already exists');
    const user = { ...data, id: Date.now(), password: btoa(data.password), provider: 'email' };
    stored.push(user);
    localStorage.setItem('maison_users', JSON.stringify(stored));
    const { password: _, ...safe } = user;
    return safe;
  },

  mockGoogleSignIn() {
    // Simulate Google account selection
    const mockUser = {
      id:        'google_' + Date.now(),
      firstName: 'Google',
      lastName:  'User',
      email:     'googleuser@gmail.com',
      provider:  'google',
      avatar:    'https://lh3.googleusercontent.com/a/default-user'
    };
    setTimeout(() => {
      this.onAuthSuccess(mockUser);
      Toast.info('Using mock Google account (set GOOGLE_CLIENT_ID for real OAuth)');
    }, 800);
  },

  decodeGoogleJWT(token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return {
        id:        payload.sub,
        firstName: payload.given_name,
        lastName:  payload.family_name,
        email:     payload.email,
        avatar:    payload.picture,
        provider:  'google'
      };
    } catch { throw new Error('Invalid Google token'); }
  }
};
