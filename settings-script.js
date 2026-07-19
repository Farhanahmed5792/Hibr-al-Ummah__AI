// ==========================================================================
// SETTINGS-SCRIPT.JS
// Ye file naye Login/Signup (sliding) system, Theme system, aur naye
// Settings tabs (General / Notifications / Data Controls) ko control karti
// hai. Purani script.js file ko bilkul chheda nahi gaya hai — us file me
// jo passkey wale elements dhoondhe jaate the (passkeyInput, loginBtn) woh
// ab HTML me hi nahi hain, isliye woh purana block khud hi silently skip
// ho jaata hai aur koi error nahi aata.
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {

  // ------------------------------------------------------------------------
  // 0. COMMON ELEMENT REFERENCES
  // ------------------------------------------------------------------------
  const authContainer = document.getElementById('authContainer');
  const mainInterface = document.getElementById('mainInterface');
  const authBox = document.getElementById('authBox');

  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');

  const loginError = document.getElementById('loginError');
  const signupError = document.getElementById('signupError');

  // ------------------------------------------------------------------------
  // 1. USER "DATABASE" (Client-side demo store — real backend nahi hai isliye
  //    localStorage me users ko rakha ja raha hai. Production me isko apne
  //    Flask backend / Firebase Auth se connect karna hoga)
  // ------------------------------------------------------------------------
  function getUsers() {
    return JSON.parse(localStorage.getItem('hibr_users') || '[]');
  }
  function saveUsers(users) {
    localStorage.setItem('hibr_users', JSON.stringify(users));
  }
  function setCurrentUser(user) {
    localStorage.setItem('hibr_current_user', JSON.stringify(user));
  }
  function getCurrentUser() {
    const raw = localStorage.getItem('hibr_current_user');
    return raw ? JSON.parse(raw) : null;
  }

  // ------------------------------------------------------------------------
  // 2. SLIDING LOGIN <-> SIGNUP TOGGLE (Desktop overlay slide + Mobile switch)
  // ------------------------------------------------------------------------
  function goToSignup() { if (authBox) authBox.classList.add('right-panel-active'); clearAuthErrors(); }
  function goToLogin() { if (authBox) authBox.classList.remove('right-panel-active'); clearAuthErrors(); }
  function clearAuthErrors() {
    if (loginError) loginError.textContent = '';
    if (signupError) signupError.textContent = '';
  }

  ['showSignupBtn', 'showSignupBtnOverlay'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', goToSignup);
  });
  ['showLoginBtn', 'showLoginBtnOverlay'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', goToLogin);
  });

  // ------------------------------------------------------------------------
  // 3. SESSION UNLOCK (Login/Signup/Social success hone ke baad ye chalega)
  // ------------------------------------------------------------------------
  function unlockApp(user) {
    setCurrentUser(user);
    sessionStorage.setItem('engine_authenticated', 'true');

    if (authContainer) authContainer.classList.add('hidden');
    if (mainInterface) mainInterface.classList.remove('hidden');

    syncProfileUI(user);
  }

  // ------------------------------------------------------------------------
  // 4. LOGIN FORM SUBMIT (Email + Password)
  // ------------------------------------------------------------------------
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value.trim().toLowerCase();
      const password = document.getElementById('loginPassword').value;

      const users = getUsers();
      const found = users.find(u => u.email === email && u.password === password);

      if (!found) {
        loginError.textContent = 'Incorrect email or password. No account yet? Sign Up instead.';
        return;
      }
      loginError.textContent = '';
      unlockApp(found);
    });
  }

  // ------------------------------------------------------------------------
  // 5. SIGNUP FORM SUBMIT (Username + Email + Password)
  // ------------------------------------------------------------------------
  if (signupForm) {
    signupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const username = document.getElementById('signupUsername').value.trim();
      const email = document.getElementById('signupEmail').value.trim().toLowerCase();
      const password = document.getElementById('signupPassword').value;

      if (!username || !email || password.length < 6) {
        signupError.textContent = 'Please enter a valid username/email, and a password of at least 6 characters.';
        return;
      }

      const users = getUsers();
      if (users.some(u => u.email === email)) {
        signupError.textContent = 'An account with this email already exists. Please login instead.';
        return;
      }

      const newUser = { username, email, password, method: 'Email' };
      users.push(newUser);
      saveUsers(users);
      signupError.textContent = '';
      unlockApp(newUser);
    });
  }

  // ------------------------------------------------------------------------
  // 6. SOCIAL LOGIN (Google / Facebook) — DEMO MOCK
  //    Asli Google/Facebook OAuth ke liye backend par Client ID/Secret
  //    (.env me) chahiye hoga jo abhi setup nahi hai, isliye yahan ek demo
  //    account turant bana/login kar diya jaata hai taaki UI/UX poora
  //    dikh sake. Baad me isko real OAuth SDK se replace kiya ja sakta hai.
  // ------------------------------------------------------------------------
  function mockSocialLogin(provider) {
    const demoEmail = `${provider.toLowerCase()}.demo@hibr-ai.com`;
    const users = getUsers();
    let user = users.find(u => u.email === demoEmail);

    if (!user) {
      user = { username: `${provider} User`, email: demoEmail, password: null, method: provider };
      users.push(user);
      saveUsers(users);
    }
    unlockApp(user);
  }

  ['googleLoginBtn', 'googleSignupBtn'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', () => mockSocialLogin('Google'));
  });
  ['facebookLoginBtn', 'facebookSignupBtn'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', () => mockSocialLogin('Facebook'));
  });

  // ------------------------------------------------------------------------
  // 7. PROFILE UI SYNC (Sidebar avatar + Settings > Profile tab)
  // ------------------------------------------------------------------------
  function syncProfileUI(user) {
    if (!user) return;

    const initials = (user.username || user.email || '?').trim().charAt(0).toUpperCase();

    const sidebarAvatar = document.getElementById('sidebarAvatar');
    const sidebarProfileName = document.getElementById('sidebarProfileName');
    if (sidebarAvatar) sidebarAvatar.innerHTML = initials;
    if (sidebarProfileName) sidebarProfileName.textContent = user.username || user.email;

    const modalName = document.getElementById('modalProfileName');
    const modalEmail = document.getElementById('modalProfileEmail');
    const modalAvatar = document.getElementById('modalProfileAvatar');
    const modalMethod = document.getElementById('modalProfileMethod');

    if (modalName) modalName.textContent = user.username || 'User';
    if (modalEmail) modalEmail.textContent = user.email || '';
    if (modalAvatar) modalAvatar.innerHTML = initials;
    if (modalMethod) modalMethod.textContent = `Signed in with ${user.method || 'Email'}`;
  }

  // Page load par agar pehle se session active hai to profile turant sync kardo
  const existingUser = getCurrentUser();
  if (sessionStorage.getItem('engine_authenticated') === 'true' && existingUser) {
    syncProfileUI(existingUser);
  }

  // ------------------------------------------------------------------------
  // 8. PROFILE ICON (Sidebar) — Settings modal ko seedha Profile tab par khole
  // ------------------------------------------------------------------------
  const profileIconBtn = document.getElementById('profileIconBtn');
  const settingsModal = document.getElementById('settingsModal');
  if (profileIconBtn && settingsModal) {
    profileIconBtn.addEventListener('click', () => {
      settingsModal.classList.add('show');
      const profileTabBtn = document.querySelector(".tab-btn[onclick*='profileTab']");
      if (profileTabBtn) profileTabBtn.click();
    });
  }

  // ------------------------------------------------------------------------
  // 9. TAB SWITCHER (Settings modal ke andar) — index.html inline onclick
  //    isi function ko call karta hai, isliye ye globally accessible hona
  //    zaroori hai (window.openTab)
  // ------------------------------------------------------------------------
  window.openTab = function (evt, tabId) {
    document.querySelectorAll('.tab-panel').forEach(panel => panel.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));

    const targetPanel = document.getElementById(tabId);
    if (targetPanel) targetPanel.classList.add('active');
    if (evt && evt.currentTarget) evt.currentTarget.classList.add('active');
  };

  // ------------------------------------------------------------------------
  // 10. THEME SYSTEM — 3 Themes (Dark / Light / Glossy)
  // ------------------------------------------------------------------------
  const themeRadios = document.querySelectorAll('input[name="theme"]');

  function applyTheme(themeName) {
    document.body.classList.remove('theme-dark', 'theme-light', 'theme-glossy');
    document.body.classList.add(`theme-${themeName}`);
    localStorage.setItem('hibr_theme', themeName);
  }

  themeRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      if (e.target.checked) applyTheme(e.target.value);
    });
  });

  // Saved theme ko load karke radio button bhi sync karo
  const savedTheme = localStorage.getItem('hibr_theme') || 'dark';
  applyTheme(savedTheme);
  const savedRadio = document.querySelector(`input[name="theme"][value="${savedTheme}"]`);
  if (savedRadio) savedRadio.checked = true;

  // ------------------------------------------------------------------------
  // 11. GENERAL TAB — Language / Response Style / Font Size / Sound
  // ------------------------------------------------------------------------
  const languageSelect = document.getElementById('languageSelect');
  const responseStyleSelect = document.getElementById('responseStyleSelect');
  const fontSizeSelect = document.getElementById('fontSizeSelect');
  const soundToggle = document.getElementById('soundToggle');

  function loadGeneralPrefs() {
    const prefs = JSON.parse(localStorage.getItem('hibr_general_prefs') || '{}');
    if (languageSelect && prefs.language) languageSelect.value = prefs.language;
    if (responseStyleSelect && prefs.responseStyle) responseStyleSelect.value = prefs.responseStyle;
    if (fontSizeSelect && prefs.fontSize) fontSizeSelect.value = prefs.fontSize;
    if (soundToggle && typeof prefs.sound === 'boolean') soundToggle.checked = prefs.sound;

    applyFontSize(prefs.fontSize || 'medium');
  }

  function saveGeneralPrefs() {
    const prefs = {
      language: languageSelect ? languageSelect.value : 'en',
      responseStyle: responseStyleSelect ? responseStyleSelect.value : 'default',
      fontSize: fontSizeSelect ? fontSizeSelect.value : 'medium',
      sound: soundToggle ? soundToggle.checked : true
    };
    localStorage.setItem('hibr_general_prefs', JSON.stringify(prefs));
  }

  function applyFontSize(size) {
    document.body.classList.remove('chat-font-small', 'chat-font-medium', 'chat-font-large');
    document.body.classList.add(`chat-font-${size}`);
  }

  [languageSelect, responseStyleSelect].forEach(el => {
    if (el) el.addEventListener('change', saveGeneralPrefs);
  });
  if (fontSizeSelect) {
    fontSizeSelect.addEventListener('change', () => {
      applyFontSize(fontSizeSelect.value);
      saveGeneralPrefs();
    });
  }
  if (soundToggle) soundToggle.addEventListener('change', saveGeneralPrefs);

  loadGeneralPrefs();

  // Chhota "message sent" beep (Web Audio API — koi external file nahi chahiye)
  function playSendBeep() {
    const prefs = JSON.parse(localStorage.getItem('hibr_general_prefs') || '{}');
    if (prefs.sound === false) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 720;
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch (err) { /* Audio unsupported — silently ignore */ }
  }
  const submitBtnRef = document.getElementById('submitBtn');
  const searchInputRef = document.getElementById('searchInput');
  if (submitBtnRef) submitBtnRef.addEventListener('click', playSendBeep);
  if (searchInputRef) searchInputRef.addEventListener('keydown', (e) => { if (e.key === 'Enter') playSendBeep(); });

  // ------------------------------------------------------------------------
  // 11B. SUBMIT ARROW ICON — Typing karte hi highlight + pop animation
  //      (CSS me .submit-btn.active pehle se tha, bas isko trigger karne
  //      wala JS missing tha)
  // ------------------------------------------------------------------------
  if (searchInputRef && submitBtnRef) {
    let wasActive = false;

    const syncSubmitState = () => {
      const hasText = searchInputRef.value.trim().length > 0;

      if (hasText) {
        submitBtnRef.classList.add('active');
        if (!wasActive) {
          // Pehli baar active hone par ek chhota pop/bounce animation dikhao
          submitBtnRef.classList.remove('submit-pop');
          void submitBtnRef.offsetWidth; // reflow force karke animation restart karo
          submitBtnRef.classList.add('submit-pop');
        }
      } else {
        submitBtnRef.classList.remove('active');
        submitBtnRef.classList.remove('submit-pop');
      }
      wasActive = hasText;
    };

    searchInputRef.addEventListener('input', syncSubmitState);

    // Message send hone ke baad input khaali ho jaata hai — button ko bhi reset karo
    submitBtnRef.addEventListener('click', () => setTimeout(syncSubmitState, 0));
    searchInputRef.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') setTimeout(syncSubmitState, 0);
    });
  }

  // ------------------------------------------------------------------------
  // 12. NOTIFICATIONS TAB
  // ------------------------------------------------------------------------
  const desktopNotifToggle = document.getElementById('desktopNotifToggle');
  const emailNotifToggle = document.getElementById('emailNotifToggle');
  const suggestionToggle = document.getElementById('suggestionToggle');

  function loadNotifPrefs() {
    const prefs = JSON.parse(localStorage.getItem('hibr_notif_prefs') || '{}');
    if (desktopNotifToggle && typeof prefs.desktop === 'boolean') desktopNotifToggle.checked = prefs.desktop;
    if (emailNotifToggle && typeof prefs.email === 'boolean') emailNotifToggle.checked = prefs.email;
    if (suggestionToggle && typeof prefs.suggestions === 'boolean') suggestionToggle.checked = prefs.suggestions;
  }
  function saveNotifPrefs() {
    localStorage.setItem('hibr_notif_prefs', JSON.stringify({
      desktop: desktopNotifToggle ? desktopNotifToggle.checked : false,
      email: emailNotifToggle ? emailNotifToggle.checked : false,
      suggestions: suggestionToggle ? suggestionToggle.checked : true
    }));
  }

  if (desktopNotifToggle) {
    desktopNotifToggle.addEventListener('change', () => {
      if (desktopNotifToggle.checked && 'Notification' in window && Notification.permission !== 'granted') {
        Notification.requestPermission().then(perm => {
          if (perm !== 'granted') desktopNotifToggle.checked = false;
          saveNotifPrefs();
        });
      } else {
        saveNotifPrefs();
      }
    });
  }
  [emailNotifToggle, suggestionToggle].forEach(el => {
    if (el) el.addEventListener('change', saveNotifPrefs);
  });

  loadNotifPrefs();

  // ------------------------------------------------------------------------
  // 13. DATA CONTROLS TAB — Export / Clear Chats
  // ------------------------------------------------------------------------
  const exportDataBtn = document.getElementById('exportDataBtn');
  if (exportDataBtn) {
    exportDataBtn.addEventListener('click', () => {
      const user = getCurrentUser() || {};
      const exportPayload = {
        profile: { username: user.username, email: user.email, method: user.method },
        preferences: JSON.parse(localStorage.getItem('hibr_general_prefs') || '{}'),
        theme: localStorage.getItem('hibr_theme') || 'dark'
      };
      const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'hibr-al-ummah-profile-data.json';
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  const clearChatsBtn = document.getElementById('clearChatsBtn');
  const chatContainerRef = document.getElementById('chatContainer');
  const welcomeScreenRef = document.getElementById('welcomeScreen');
  if (clearChatsBtn && chatContainerRef) {
    clearChatsBtn.addEventListener('click', () => {
      if (!confirm('Are you sure you want to clear all chats? This cannot be undone.')) return;
      chatContainerRef.querySelectorAll('.message').forEach(msg => msg.remove());
      if (welcomeScreenRef) welcomeScreenRef.style.display = 'flex';

      // Saved conversation history (Recent Chats / Search History) bhi clear karo
      if (typeof saveSessions === 'function') saveSessions([]);
      if (typeof currentSessionMessages !== 'undefined') currentSessionMessages.length = 0;
      if (typeof renderHistoryList === 'function') renderHistoryList('');
    });
  }

});
