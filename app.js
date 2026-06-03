/* ==========================================================================
   KlikPajakku - Core Interactive Logic & Accessibility System (JavaScript)
   Portal Pajak Digital Resmi - Revisi 2.0
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 1. APPLICATION GLOBAL STATE
  // ==========================================
  const state = {
    // Accessibility States
    fontSize: 'normal',
    voiceReaderActive: false,
    colorblindMode: false,   // true = grayscale mode

    // Authentication States
    isLoggedIn: false,
    currentUser: null,       // { name, npwp }

    // Tax Data States
    npwp: '',
    monthlyIncome: 0,
    monthlyIncomeLain: 0,
    pphDipotong: 0,
    iuranPensiun: 0,
    statusKawin: 'TK0',
    calculatedTax: 0,
    calculatedPkp: 0,
    calculatedNeto: 0,
    calculatedGross: 0,
    calculatedKurangBayar: 0,
    isTaxReported: false,
    historyList: [],
  };

  // PTKP Table (PMK No.101/PMK.010/2016) - nilai per tahun
  const PTKP_TABLE = {
    'TK0': 54000000,
    'TK1': 58500000,
    'TK2': 63000000,
    'TK3': 67500000,
    'K0':  58500000,
    'K1':  63000000,
    'K2':  67500000,
    'K3':  72000000,
    'KI0': 112500000,
    'KI1': 117000000,
    'KI2': 121500000,
    'KI3': 126000000,
  };

  const PTKP_LABELS = {
    'TK0': 'TK/0 (Tidak Kawin, 0 Tanggungan)',
    'TK1': 'TK/1 (Tidak Kawin, 1 Tanggungan)',
    'TK2': 'TK/2 (Tidak Kawin, 2 Tanggungan)',
    'TK3': 'TK/3 (Tidak Kawin, 3 Tanggungan)',
    'K0':  'K/0 (Kawin, 0 Tanggungan)',
    'K1':  'K/1 (Kawin, 1 Tanggungan)',
    'K2':  'K/2 (Kawin, 2 Tanggungan)',
    'K3':  'K/3 (Kawin, 3 Tanggungan)',
    'KI0': 'K/I/0 (Kawin, Istri Berpenghasilan, 0 Tanggungan)',
    'KI1': 'K/I/1 (Kawin, Istri Berpenghasilan, 1 Tanggungan)',
    'KI2': 'K/I/2 (Kawin, Istri Berpenghasilan, 2 Tanggungan)',
    'KI3': 'K/I/3 (Kawin, Istri Berpenghasilan, 3 Tanggungan)',
  };

  // Default Mock Users (prototype demo accounts)
  const defaultMockUsers = [
    { name: 'Budi Utomo', npwp: '1234567890123456', password: 'rahasia' },
    { name: 'Siti Aminah', npwp: '123456789012000', password: 'pajak123' },
  ];

  // Default Mock History Data
  const defaultMockHistory = [
    {
      year: 2024, type: 'PPh 21 Orang Pribadi', grossIncome: 120000000,
      taxDue: 3300000, tanggalLapor: '24 Feb 2025', status: 'LUNAS / BERHASIL', code: 'success'
    },
    {
      year: 2023, type: 'PPh 21 Orang Pribadi', grossIncome: 108000000,
      taxDue: 0, tanggalLapor: '—', status: 'GAGAL / KADALUARSA', code: 'failed'
    }
  ];

  // ==========================================
  // 2. DOM ELEMENT SELECTORS
  // ==========================================
  const navTabs = document.querySelectorAll('.nav-tab');
  const tabSections = document.querySelectorAll('.tab-section');
  const mobileToggle = document.getElementById('mobile-toggle');
  const mainNav = document.getElementById('main-nav');
  const accessibilityBtn = document.getElementById('accessibility-btn');
  const accessibilityDrawer = document.getElementById('accessibility-drawer');
  const drawerCloseBtn = document.getElementById('drawer-close-btn');
  const drawerOverlayBtn = document.getElementById('drawer-overlay-btn');

  const fontNormalBtn = document.getElementById('font-normal-btn');
  const fontMediumBtn = document.getElementById('font-medium-btn');
  const fontLargeBtn = document.getElementById('font-large-btn');
  const voiceReaderToggle = document.getElementById('voice-reader-toggle');
  const colorblindToggle = document.getElementById('colorblind-toggle');
  const colorblindStatusText = document.getElementById('colorblind-status-text');

  const wpGreetingName = document.getElementById('wp-greeting-name');
  const wpStatusText = document.getElementById('wp-status-text');
  const taxStatusBanner = document.getElementById('tax-status-banner');
  const taxEstimateText = document.getElementById('tax-estimate-text');
  const accountStatusText = document.getElementById('account-status-text');
  const lastReportText = document.getElementById('last-report-text');
  const ctaStartBtn = document.getElementById('cta-start-btn');
  const ctaPanduanBtn = document.getElementById('cta-panduan-btn');

  const authStatusBtn = document.getElementById('auth-status-btn');
  const authBtnLabel = document.getElementById('auth-btn-label');
  const lockBadgeHitung = document.getElementById('lock-badge-hitung');
  const lockBadgeRiwayat = document.getElementById('lock-badge-riwayat');
  const overlayHitung = document.getElementById('overlay-hitung');
  const overlayRiwayat = document.getElementById('overlay-riwayat');

  const authModal = document.getElementById('auth-modal');
  const authModalClose = document.getElementById('auth-modal-close');
  const authModalOverlay = document.getElementById('auth-modal-overlay');
  const authTabLoginBtn = document.getElementById('auth-tab-login-btn');
  const authTabRegisterBtn = document.getElementById('auth-tab-register-btn');
  const loginFormBlock = document.getElementById('auth-login-form-block');
  const registerFormBlock = document.getElementById('auth-register-form-block');
  const authSwitchToReg = document.getElementById('auth-switch-to-reg');
  const authSwitchToLogin = document.getElementById('auth-switch-to-login');

  const loginForm = document.getElementById('login-form');
  const loginNpwpInput = document.getElementById('login-npwp');
  const loginPasswordInput = document.getElementById('login-password');
  const loginPasswordToggle = document.getElementById('login-password-toggle');
  const passwordEyeIcon = document.getElementById('password-eye-icon');
  const loginErrorField = document.getElementById('login-error-field');

  const registerForm = document.getElementById('register-form');
  const regNameInput = document.getElementById('reg-name');
  const regNpwpInput = document.getElementById('reg-npwp');
  const regPasswordInput = document.getElementById('reg-password');
  const registerErrorField = document.getElementById('register-error-field');

  const taxForm = document.getElementById('tax-form');
  const inputNpwp = document.getElementById('input-npwp');
  const inputNama = document.getElementById('input-nama');
  const inputIncome = document.getElementById('input-income');
  const inputIncomeLain = document.getElementById('input-income-lain');
  const inputStatusKawin = document.getElementById('input-status-kawin');
  const inputPphDipotong = document.getElementById('input-pph-dipotong');
  const inputIuranPensiun = document.getElementById('input-iuran-pensiun');
  const formattedIncomeHint = document.getElementById('formatted-income-hint');
  const npwpStatusInd = document.getElementById('npwp-status-ind');
  const npwpErrorMsg = document.getElementById('npwp-error-msg');
  const incomeErrorMsg = document.getElementById('income-error-msg');
  const calcBtn = document.getElementById('calc-btn');
  const calcResultPanel = document.getElementById('calc-result-panel');
  const biayaJabatanDisplay = document.getElementById('biaya-jabatan-display');
  const saranPajakPanel = document.getElementById('saran-pajak-panel');
  const saranPajakList = document.getElementById('saran-pajak-list');

  // Result elements
  const resGrossIncome = document.getElementById('res-gross-income');
  const resBiayaJabatan = document.getElementById('res-biaya-jabatan');
  const resIuranPensiun = document.getElementById('res-iuran-pensiun');
  const resAnnualIncome = document.getElementById('res-annual-income');
  const resPtkp = document.getElementById('res-ptkp');
  const resPkp = document.getElementById('res-pkp');
  const resTaxDue = document.getElementById('res-tax-due');
  const resPphDipotong = document.getElementById('res-pph-dipotong');
  const resKurangBayarWrapper = document.getElementById('res-kurang-bayar-wrapper');
  const resKurangBayarLabel = document.getElementById('res-kurang-bayar-label');
  const resKurangBayar = document.getElementById('res-kurang-bayar');
  const resTarifBreakdown = document.getElementById('res-tarif-breakdown');

  // Wizard
  const wizardPrevBtn = document.getElementById('wizard-prev-btn');
  const wizardNextBtn = document.getElementById('wizard-next-btn');
  const submitReportBtn = document.getElementById('submit-report-btn');

  // Review
  const revNpwp = document.getElementById('rev-npwp');
  const revNama = document.getElementById('rev-nama');
  const revStatusPtkp = document.getElementById('rev-status-ptkp');
  const revIncome = document.getElementById('rev-income');
  const revPkp = document.getElementById('rev-pkp');
  const revTax = document.getElementById('rev-tax');

  // History
  const historyTableBody = document.getElementById('history-table-body');
  const statTotalLaporan = document.getElementById('stat-total-laporan');
  const statLunas = document.getElementById('stat-lunas');
  const statBelum = document.getElementById('stat-belum');

  // Modals
  const confirmationModal = document.getElementById('confirmation-modal');
  const modalCloseX = document.getElementById('modal-close-x');
  const modalCancelBtn = document.getElementById('modal-cancel-btn');
  const modalConfirmBtn = document.getElementById('modal-confirm-btn');
  const modalNpwpVal = document.getElementById('modal-npwp-val');
  const modalTaxVal = document.getElementById('modal-tax-val');
  const modalSelisihVal = document.getElementById('modal-selisih-val');
  const toastNotification = document.getElementById('toast-notification');
  const toastMsgText = document.getElementById('toast-msg-text');

  // ==========================================
  // 3. VOICE READER UTILITY (UNIVERSAL EVENT DELEGATION)
  // ==========================================
  let activeSpeech = null;
  let lastSpokenText = '';
  let speakTimeout = null;
  let hoverTimeout = null;

  function speak(text) {
    if (!state.voiceReaderActive) return;
    if (!text || text.trim() === '') return;
    
    // Clean up text and check for duplicate reads
    const cleanText = text.replace(/[\n\r]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (cleanText === lastSpokenText) return;

    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'id-ID';
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    utterance.onend = () => {
      clearTimeout(speakTimeout);
      speakTimeout = setTimeout(() => {
        lastSpokenText = '';
      }, 2500); // Reset last spoken cache after 2.5 seconds
    };
    
    lastSpokenText = cleanText;
    window.speechSynthesis.speak(utterance);
  }

  function getClosestSpeakable(target) {
    if (!target) return null;
    if (!target.isConnected) return null;

    // Check custom read targets first
    const customRead = target.closest('[data-read]');
    if (customRead) return customRead;

    // Interactive elements
    const interactive = target.closest('button, a, input, select, textarea, .nav-tab, .pay-method-card');
    if (interactive) return interactive;

    // Semantic text containers
    const textContainer = target.closest('h1, h2, h3, h4, h5, h6, p, li, label, th, td, figcaption, .alert');
    if (textContainer) return textContainer;

    // Inline elements with text
    const inlineText = target.closest('span, strong, em, small, b, i');
    if (inlineText && inlineText.innerText.trim().length > 0) return inlineText;

    return null;
  }

  function getElementSpeechText(el) {
    if (!el) return '';
    if (el.dataset.read) return el.dataset.read;

    // Form control labels & current values
    if (el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA') {
      const label = document.querySelector(`label[for="${el.id}"]`);
      const labelText = label ? label.dataset.read || label.innerText : '';
      const placeholder = el.placeholder ? 'Contoh pengisian: ' + el.placeholder : '';
      let valueText = 'belum diisi';
      if (el.value) {
        if (el.tagName === 'SELECT') {
          const selectedOption = el.options[el.selectedIndex];
          valueText = 'pilihan saat ini: ' + (selectedOption ? selectedOption.innerText : el.value);
        } else {
          valueText = 'nilai saat ini: ' + el.value;
        }
      }
      return `${labelText}. ${placeholder}. ${valueText}`;
    }

    // Button & Link helper
    if (el.tagName === 'BUTTON' || el.tagName === 'A' || el.classList.contains('nav-tab')) {
      const text = el.ariaLabel || el.innerText || '';
      return `${text}.`;
    }

    return el.innerText || el.textContent || '';
  }

  function initVoiceTriggerListeners() {
    // Kept as no-op for backward compatibility
  }

  // Universal listeners on document body
  document.body.addEventListener('mouseover', (e) => {
    if (!state.voiceReaderActive) return;
    const speakable = getClosestSpeakable(e.target);
    if (speakable) {
      clearTimeout(hoverTimeout);
      hoverTimeout = setTimeout(() => {
        const text = getElementSpeechText(speakable);
        speak(text);
      }, 150); // Debounce to make hovering smooth
    }
  });

  document.body.addEventListener('mouseout', () => {
    clearTimeout(hoverTimeout);
  });

  document.body.addEventListener('click', (e) => {
    if (!state.voiceReaderActive) return;
    const speakable = getClosestSpeakable(e.target);
    if (speakable) {
      const text = getElementSpeechText(speakable);
      speak(text);
    }
  });

  document.body.addEventListener('focusin', (e) => {
    if (!state.voiceReaderActive) return;
    const speakable = getClosestSpeakable(e.target);
    if (speakable) {
      const text = getElementSpeechText(speakable);
      speak(text);
    }
  });

  // ==========================================
  // 4. ACCESSIBILITY SETTINGS
  // ==========================================
  function openDrawer() {
    accessibilityDrawer.classList.add('open');
    accessibilityBtn.setAttribute('aria-expanded', 'true');
  }

  function closeDrawer() {
    accessibilityDrawer.classList.remove('open');
    accessibilityBtn.setAttribute('aria-expanded', 'false');
  }

  accessibilityBtn.addEventListener('click', openDrawer);
  drawerCloseBtn.addEventListener('click', closeDrawer);
  drawerOverlayBtn.addEventListener('click', closeDrawer);

  // Font Resizer
  function applyFontSize(size) {
    state.fontSize = size;
    localStorage.setItem('kp-font-size', size);
    document.documentElement.classList.remove('font-normal', 'font-medium', 'font-large');
    document.documentElement.classList.add(`font-${size}`);
    fontNormalBtn.classList.toggle('active', size === 'normal');
    fontMediumBtn.classList.toggle('active', size === 'medium');
    fontLargeBtn.classList.toggle('active', size === 'large');
    fontNormalBtn.setAttribute('aria-pressed', size === 'normal');
    fontMediumBtn.setAttribute('aria-pressed', size === 'medium');
    fontLargeBtn.setAttribute('aria-pressed', size === 'large');
  }

  fontNormalBtn.addEventListener('click', () => { applyFontSize('normal'); speak('Ukuran tulisan: Normal.'); });
  fontMediumBtn.addEventListener('click', () => { applyFontSize('medium'); speak('Ukuran tulisan: Sedang.'); });
  fontLargeBtn.addEventListener('click', () => { applyFontSize('large'); speak('Ukuran tulisan: Besar.'); });

  // Voice Reader Toggle
  voiceReaderToggle.addEventListener('change', (e) => {
    state.voiceReaderActive = e.target.checked;
    localStorage.setItem('kp-voice-active', state.voiceReaderActive);
    if (state.voiceReaderActive) {
      speak('Bantuan suara diaktifkan. Arahkan mouse ke tulisan untuk membacakannya.');
    } else {
      window.speechSynthesis.cancel();
    }
  });

  // COLORBLIND TOGGLE (Grayscale Mode)
  function applyColorblindMode(active) {
    state.colorblindMode = active;
    localStorage.setItem('kp-colorblind', active);

    if (active) {
      document.body.classList.add('theme-colorblind-bw');
      document.body.classList.remove('theme-default');
      colorblindStatusText.textContent = 'Aktif (Grayscale)';
      colorblindStatusText.className = 'text-emerald-600 font-bold';
      colorblindToggle.checked = true;
      speak('Mode buta warna diaktifkan. Tampilan berubah menjadi hitam putih abu-abu.');
    } else {
      document.body.classList.remove('theme-colorblind-bw');
      document.body.classList.add('theme-default');
      colorblindStatusText.textContent = 'Nonaktif';
      colorblindStatusText.className = 'text-slate-400';
      colorblindToggle.checked = false;
      speak('Mode buta warna dinonaktifkan. Tampilan warna kembali normal.');
    }
  }

  colorblindToggle.addEventListener('change', (e) => {
    applyColorblindMode(e.target.checked);
  });

  // ==========================================
  // 5. NAVIGATION & TAB SYSTEM
  // ==========================================
  function switchTab(targetTabId) {
    navTabs.forEach(tab => tab.classList.remove('active'));
    tabSections.forEach(section => section.classList.remove('active'));

    const targetButton = document.querySelector(`[data-tab="${targetTabId}"]`);
    const targetSection = document.getElementById(targetTabId);

    if (targetButton && targetSection) {
      targetButton.classList.add('active');
      targetSection.classList.add('active');
      mainNav.classList.remove('open');
      mobileToggle.classList.remove('open');
      localStorage.setItem('kp-active-tab', targetTabId);

      if ((targetTabId === 'tab-hitung' || targetTabId === 'tab-riwayat') && !state.isLoggedIn) {
        setTimeout(openAuthModal, 800);
      }
    }
  }

  navTabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      switchTab(e.currentTarget.dataset.tab);
    });
  });

  ctaStartBtn.addEventListener('click', () => switchTab('tab-hitung'));
  if (ctaPanduanBtn) ctaPanduanBtn.addEventListener('click', () => switchTab('tab-panduan'));

  mobileToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    mobileToggle.classList.toggle('open');
  });

  // ==========================================
  // 6. AUTHENTICATION SYSTEM (SIMPLIFIED)
  // ==========================================
  function getUsersDatabase() {
    const db = localStorage.getItem('kp-users-db');
    if (!db) {
      localStorage.setItem('kp-users-db', JSON.stringify(defaultMockUsers));
      return defaultMockUsers;
    }
    return JSON.parse(db);
  }

  function registerNewUser(name, npwp, password) {
    const db = getUsersDatabase();
    const exists = db.some(user => user.npwp === npwp);
    if (exists) {
      return { success: false, message: 'NIK/NPWP ini sudah terdaftar di sistem!' };
    }
    db.push({ name, npwp, password });
    localStorage.setItem('kp-users-db', JSON.stringify(db));
    return { success: true };
  }

  function verifyUserLogin(npwp, password) {
    const db = getUsersDatabase();
    // Flexible match: allow partial 15-digit NPWP or full 16-digit NIK
    const user = db.find(u => (u.npwp === npwp || u.npwp.startsWith(npwp) || npwp.startsWith(u.npwp)) && u.password === password);
    if (user) {
      return { success: true, user: { name: user.name, npwp: user.npwp } };
    }
    return { success: false, message: 'NIK/NPWP atau Kata Sandi tidak sesuai. Periksa kembali.' };
  }

  // Password toggle
  loginPasswordToggle.addEventListener('click', () => {
    if (loginPasswordInput.type === 'password') {
      loginPasswordInput.type = 'text';
      passwordEyeIcon.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"></path>`;
    } else {
      loginPasswordInput.type = 'password';
      passwordEyeIcon.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>`;
    }
  });

  // Open / Close Auth Modal
  function openAuthModal() {
    if (loginForm) loginForm.reset();
    if (registerForm) registerForm.reset();
    if (loginErrorField) loginErrorField.innerText = '';
    if (registerErrorField) registerErrorField.innerText = '';

    // Auto-fill demo credentials in the login form immediately
    if (loginNpwpInput) loginNpwpInput.value = '1234567890123456';
    if (loginPasswordInput) loginPasswordInput.value = 'rahasia';

    loginPasswordInput.type = 'password';
    passwordEyeIcon.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>`;
    authModal.classList.add('open');
    speak('Panel masuk dibuka. Data akun demo telah diisi otomatis. Klik tombol Masuk untuk melanjutkan.');
  }

  function closeAuthModal() {
    authModal.classList.remove('open');
  }

  authStatusBtn.addEventListener('click', () => {
    if (state.isLoggedIn) {
      performLogout();
    } else {
      openAuthModal();
    }
  });

  authModalClose.addEventListener('click', closeAuthModal);
  authModalOverlay.addEventListener('click', closeAuthModal);

  document.querySelectorAll('.trigger-auth-modal-btn').forEach(btn => {
    btn.addEventListener('click', openAuthModal);
  });

  // Auth tab switcher
  function activateLoginTab() {
    authTabLoginBtn.classList.add('active', 'bg-white', 'text-slate-900');
    authTabLoginBtn.classList.remove('text-slate-300');
    authTabRegisterBtn.classList.remove('active', 'bg-white', 'text-slate-900');
    authTabRegisterBtn.classList.add('text-slate-300');
    loginFormBlock.classList.add('active');
    registerFormBlock.classList.remove('active');
  }

  function activateRegisterTab() {
    authTabRegisterBtn.classList.add('active', 'bg-white', 'text-slate-900');
    authTabRegisterBtn.classList.remove('text-slate-300');
    authTabLoginBtn.classList.remove('active', 'bg-white', 'text-slate-900');
    authTabLoginBtn.classList.add('text-slate-300');
    registerFormBlock.classList.add('active');
    loginFormBlock.classList.remove('active');
  }

  authTabLoginBtn.addEventListener('click', activateLoginTab);
  authTabRegisterBtn.addEventListener('click', activateRegisterTab);
  authSwitchToReg.addEventListener('click', activateRegisterTab);
  authSwitchToLogin.addEventListener('click', activateLoginTab);

  // LOGIN FORM SUBMISSION - Otomatis login langsung
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    loginErrorField.innerText = '';

    let npwpVal = loginNpwpInput.value.trim().replace(/\D/g, '');
    let passwordVal = loginPasswordInput.value;

    // Auto-fill demo credentials if fields are empty (instant login prototype)
    if (!npwpVal && !passwordVal) {
      loginNpwpInput.value = '1234567890123456';
      loginPasswordInput.value = 'rahasia';
      npwpVal = '1234567890123456';
      passwordVal = 'rahasia';
    }

    if (npwpVal.length < 15) {
      loginErrorField.innerText = 'NIK/NPWP minimal 15 digit!';
      return;
    }

    const res = verifyUserLogin(npwpVal, passwordVal);
    if (res.success) {
      performLogin(res.user);
      closeAuthModal();
      showToast(`✓ Selamat datang, ${res.user.name}! Login berhasil.`);
    } else {
      loginErrorField.innerText = res.message;
      speak('Kesalahan: ' + res.message);
    }
  });

  // REGISTER FORM SUBMISSION - Langsung login setelah daftar
  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    registerErrorField.innerText = '';

    const nameVal = regNameInput.value.trim();
    const npwpVal = regNpwpInput.value.replace(/\D/g, '');
    const passwordVal = regPasswordInput.value;

    if (nameVal.length < 3) {
      registerErrorField.innerText = 'Nama terlalu pendek (minimal 3 karakter)!';
      return;
    }
    if (npwpVal.length < 15) {
      registerErrorField.innerText = 'NIK/NPWP minimal 15 digit!';
      return;
    }
    if (passwordVal.length < 6) {
      registerErrorField.innerText = 'Kata sandi minimal 6 karakter!';
      return;
    }

    const regRes = registerNewUser(nameVal, npwpVal, passwordVal);
    if (regRes.success) {
      performLogin({ name: nameVal, npwp: npwpVal });
      closeAuthModal();
      showToast(`✓ Akun ${nameVal} berhasil dibuat! Anda sudah login.`);
    } else {
      registerErrorField.innerText = regRes.message;
    }
  });

  // Perform Login
  function performLogin(user) {
    state.isLoggedIn = true;
    state.currentUser = user;

    localStorage.setItem('kp-logged-in', 'true');
    localStorage.setItem('kp-current-user', JSON.stringify(user));

    // Pre-fill NPWP in form
    if (inputNpwp) {
      inputNpwp.value = user.npwp;
      state.npwp = user.npwp;
      npwpStatusInd.innerText = '✓';
      npwpStatusInd.className = 'absolute right-4 text-xl font-extrabold pointer-events-none input-status-indicator success';
    }
    if (inputNama) {
      inputNama.value = user.name;
    }

    updateAuthVisuals();
    updateDashboardUI();
  }

  // Perform Logout
  function performLogout() {
    state.isLoggedIn = false;
    state.currentUser = null;
    state.isTaxReported = false;
    state.calculatedTax = 0;

    localStorage.setItem('kp-logged-in', 'false');
    localStorage.removeItem('kp-current-user');
    localStorage.removeItem('kp-is-reported');
    localStorage.removeItem('kp-calc-tax');
    localStorage.removeItem('kp-monthly-income');
    localStorage.removeItem('kp-npwp');
    localStorage.removeItem('kp-history-list');

    resetTaxWizard();
    state.historyList = [];

    updateAuthVisuals();
    renderHistoryTable();
    updateDashboardUI();

    showToast('Anda berhasil keluar dari KlikPajakku.');

    const activeTab = localStorage.getItem('kp-active-tab');
    if (activeTab === 'tab-hitung' || activeTab === 'tab-riwayat') {
      switchTab('tab-beranda');
    }
  }

  // Update DOM visuals based on auth state
  function updateAuthVisuals() {
    if (state.isLoggedIn) {
      if (lockBadgeHitung) lockBadgeHitung.style.display = 'none';
      if (lockBadgeRiwayat) lockBadgeRiwayat.style.display = 'none';
      if (overlayHitung) overlayHitung.style.display = 'none';
      if (overlayRiwayat) overlayRiwayat.style.display = 'none';

      authBtnLabel.innerText = `Keluar (${state.currentUser.name.split(' ')[0]})`;
      authStatusBtn.style.backgroundColor = '#16a34a';
      authStatusBtn.style.borderColor = '#15803d';
      wpGreetingName.innerText = state.currentUser.name;
      if (accountStatusText) accountStatusText.innerText = `Login: ${state.currentUser.name.split(' ')[0]}`;
    } else {
      if (lockBadgeHitung) lockBadgeHitung.style.display = 'inline-block';
      if (lockBadgeRiwayat) lockBadgeRiwayat.style.display = 'inline-block';
      if (overlayHitung) overlayHitung.style.display = 'flex';
      if (overlayRiwayat) overlayRiwayat.style.display = 'flex';

      authBtnLabel.innerText = 'Masuk / Daftar';
      authStatusBtn.style.backgroundColor = '';
      authStatusBtn.style.borderColor = '';
      wpGreetingName.innerText = 'Wajib Pajak';
      if (accountStatusText) accountStatusText.innerText = 'Belum Login';
    }
  }

  // Input cleanup - numbers only
  regNpwpInput.addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, ''); });
  loginNpwpInput.addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, ''); });

  // ==========================================
  // 7. FORM WIZARD (5 STEPS + PAYMENT)
  // ==========================================
  let currentStep = 1;
  const totalSteps = 5;

  // ---- AUTO-FILL DEMO DATA ----
  const DEMO_DATA = {
    npwp: '1234567890123456',
    nama: 'Budi Utomo',
    income: '8000000',
    incomeLain: '500000',
    statusKawin: 'K1',
    iuranPensiun: '160000',
    pphDipotong: '600000',
    tahunPajak: '2025',
    statusWp: 'OP',
  };

  const autofillDemoBtn = document.getElementById('autofill-demo-btn');
  const demoScenarioBanner = document.getElementById('demo-scenario-banner');

  if (autofillDemoBtn) {
    autofillDemoBtn.addEventListener('click', () => {
      // Reset to step 1 first
      currentStep = 1;
      updateWizardTracker();
      setStepVisibility(1);

      // Fill step 1: Identitas
      if (inputNpwp) { inputNpwp.value = DEMO_DATA.npwp; state.npwp = DEMO_DATA.npwp; npwpStatusInd.innerText = '\u2713'; npwpStatusInd.className = 'absolute right-4 text-xl font-extrabold pointer-events-none input-status-indicator success'; }
      if (inputNama) inputNama.value = DEMO_DATA.nama;
      const tahunPajakSelect = document.getElementById('input-tahun-pajak');
      if (tahunPajakSelect) tahunPajakSelect.value = DEMO_DATA.tahunPajak;
      const statusWpSelect = document.getElementById('input-status-wp');
      if (statusWpSelect) statusWpSelect.value = DEMO_DATA.statusWp;

      // Fill step 2: Penghasilan
      if (inputIncome) { inputIncome.value = DEMO_DATA.income; state.monthlyIncome = parseInt(DEMO_DATA.income); formattedIncomeHint.innerText = `= ${formatRupiah(state.monthlyIncome)} per bulan`; }
      if (inputIncomeLain) { inputIncomeLain.value = DEMO_DATA.incomeLain; state.monthlyIncomeLain = parseInt(DEMO_DATA.incomeLain); }
      if (inputStatusKawin) inputStatusKawin.value = DEMO_DATA.statusKawin;
      if (inputPphDipotong) inputPphDipotong.value = DEMO_DATA.pphDipotong;

      // Fill step 3: Potongan
      if (inputIuranPensiun) inputIuranPensiun.value = DEMO_DATA.iuranPensiun;

      // Update biaya jabatan preview
      const brutoMonth = state.monthlyIncome + state.monthlyIncomeLain;
      const bjMonth = Math.min(brutoMonth * 0.05, 500000);
      if (biayaJabatanDisplay) biayaJabatanDisplay.innerText = `${formatRupiah(bjMonth)} / bulan (dihitung otomatis)`;

      // Show demo banner
      if (demoScenarioBanner) demoScenarioBanner.classList.remove('hidden');

      // Auto-calculate
      performTaxCalculation();

      showToast('✨ Data contoh telah diisi & pajak dihitung otomatis! Lanjut ke langkah berikutnya.');
      speak('Data contoh telah diisi otomatis. Lanjutkan ke langkah berikutnya.');
    });
  }

  // Income input formatter
  inputIncome.addEventListener('input', (e) => {
    let rawVal = e.target.value.replace(/\D/g, '');
    state.monthlyIncome = parseInt(rawVal) || 0;
    if (state.monthlyIncome > 0) {
      formattedIncomeHint.innerText = `= ${formatRupiah(state.monthlyIncome)} per bulan`;
    } else {
      formattedIncomeHint.innerText = '';
    }
    // Update biaya jabatan preview
    const brutoMonth = state.monthlyIncome + state.monthlyIncomeLain;
    const biayaJabatanMonth = Math.min(brutoMonth * 0.05, 500000);
    if (biayaJabatanDisplay) biayaJabatanDisplay.innerText = `${formatRupiah(biayaJabatanMonth)} / bulan (dihitung otomatis)`;
  });

  if (inputIncomeLain) {
    inputIncomeLain.addEventListener('input', (e) => {
      let rawVal = e.target.value.replace(/\D/g, '');
      state.monthlyIncomeLain = parseInt(rawVal) || 0;
    });
  }

  if (inputPphDipotong) {
    inputPphDipotong.addEventListener('input', (e) => {
      e.target.value = e.target.value.replace(/\D/g, '');
    });
  }

  if (inputIuranPensiun) {
    inputIuranPensiun.addEventListener('input', (e) => {
      e.target.value = e.target.value.replace(/\D/g, '');
    });
  }

  // NPWP validation
  inputNpwp.addEventListener('input', (e) => {
    let cleanVal = e.target.value.replace(/\D/g, '');
    e.target.value = cleanVal;
    state.npwp = cleanVal;

    if (cleanVal.length >= 15) {
      npwpStatusInd.innerText = '✓';
      npwpStatusInd.className = 'absolute right-4 text-xl font-extrabold pointer-events-none input-status-indicator success';
      npwpErrorMsg.innerText = '';
    } else if (cleanVal.length > 0) {
      npwpStatusInd.innerText = '!';
      npwpStatusInd.className = 'absolute right-4 text-xl font-extrabold pointer-events-none input-status-indicator failed';
    } else {
      npwpStatusInd.innerText = '';
      npwpStatusInd.className = 'absolute right-4 text-xl font-extrabold pointer-events-none input-status-indicator';
      npwpErrorMsg.innerText = '';
    }
  });

  // Update Wizard Tracker (5 steps)
  function updateWizardTracker() {
    for (let i = 1; i <= totalSteps; i++) {
      const stepEl = document.getElementById(`track-step-${i}`);
      if (!stepEl) continue;
      stepEl.classList.toggle('active', i === currentStep);
      stepEl.classList.toggle('completed', i < currentStep);
      const lineEl = stepEl.nextElementSibling;
      if (lineEl && lineEl.classList.contains('tracker-line')) {
        lineEl.classList.toggle('active', i < currentStep);
      }
    }
  }

  // Step Visibility (5 steps)
  function setStepVisibility(stepNum) {
    document.querySelectorAll('.wizard-step-content').forEach(content => content.classList.remove('active'));
    const activeContent = document.getElementById(`step-content-${stepNum}`);
    if (activeContent) activeContent.classList.add('active');

    wizardPrevBtn.style.visibility = stepNum === 1 ? 'hidden' : 'visible';

    // Step 4 has its own "Lanjut ke Pembayaran" button, hide wizard next
    // Step 5 has its own "Kirim SPT" button, hide wizard next
    if (stepNum === 4 || stepNum === totalSteps) {
      wizardNextBtn.style.display = 'none';
    } else {
      wizardNextBtn.style.display = 'inline-flex';
    }

    // Update payment screen when entering step 5
    if (stepNum === 5) {
      updatePaymentScreen();
    }
  }

  // Step Validator
  function validateCurrentStep() {
    if (currentStep === 1) {
      if (state.npwp.length < 15) {
        npwpErrorMsg.innerText = 'NPWP/NIK minimal 15 digit!';
        speak('Peringatan. NPWP atau NIK minimal lima belas digit.');
        return false;
      }
      npwpErrorMsg.innerText = '';
      return true;
    }
    if (currentStep === 2) {
      if (state.monthlyIncome <= 0) {
        if (incomeErrorMsg) incomeErrorMsg.innerText = 'Penghasilan wajib diisi!';
        speak('Peringatan. Penghasilan bulanan wajib diisi.');
        return false;
      }
      if (incomeErrorMsg) incomeErrorMsg.innerText = '';
      return true;
    }
    if (currentStep === 3) {
      // Auto-calculate if not done yet
      if (state.calculatedTax === 0 && state.monthlyIncome > 0) {
        performTaxCalculation();
      }
      return true;
    }
    return true;
  }

  wizardNextBtn.addEventListener('click', () => {
    if (validateCurrentStep()) {
      currentStep++;
      updateWizardTracker();
      setStepVisibility(currentStep);
      if (currentStep === 4) prepareReviewData();
    }
  });

  // Go to Payment button (from step 4)
  const goToPaymentBtn = document.getElementById('go-to-payment-btn');
  if (goToPaymentBtn) {
    goToPaymentBtn.addEventListener('click', () => {
      prepareReviewData();
      currentStep = 5;
      updateWizardTracker();
      setStepVisibility(5);
    });
  }

  wizardPrevBtn.addEventListener('click', () => {
    if (currentStep > 1) {
      currentStep--;
      updateWizardTracker();
      setStepVisibility(currentStep);
    }
  });

  function prepareReviewData() {
    const formatNpwp = (n) => {
      if (n.length === 15) return n.replace(/(\d{2})(\d{3})(\d{3})(\d{1})(\d{3})(\d{3})/, "$1.$2.$3.$4-$5.$6");
      if (n.length === 16) return n.replace(/(\d{4})(\d{4})(\d{4})(\d{4})/, "$1-$2-$3-$4");
      return n;
    };

    if (revNpwp) revNpwp.innerText = formatNpwp(state.npwp);
    if (revNama) revNama.innerText = inputNama ? (inputNama.value || state.currentUser?.name || '-') : '-';
    if (revStatusPtkp) revStatusPtkp.innerText = PTKP_LABELS[state.statusKawin] || state.statusKawin;
    if (revIncome) revIncome.innerText = formatRupiah(state.monthlyIncome) + ' / bulan';
    if (revPkp) revPkp.innerText = formatRupiah(state.calculatedPkp);
    if (revTax) revTax.innerText = formatRupiah(state.calculatedTax) + ' / tahun';
  }

  // ==========================================
  // 8. TAX CALCULATOR (REAL PERPAJAKAN LOGIC)
  // ==========================================

  // PPh Tarif Progresif UU HPP No. 7/2021
  function hitungPPh21Progresif(pkp) {
    if (pkp <= 0) return { total: 0, breakdown: [] };

    const lapisan = [
      { batas: 60000000, tarif: 0.05, label: 's/d Rp 60 jt' },
      { batas: 250000000, tarif: 0.15, label: 'Rp 60 jt – Rp 250 jt' },
      { batas: 500000000, tarif: 0.25, label: 'Rp 250 jt – Rp 500 jt' },
      { batas: 5000000000, tarif: 0.30, label: 'Rp 500 jt – Rp 5 M' },
      { batas: Infinity, tarif: 0.35, label: 'Di atas Rp 5 M' },
    ];

    let remaining = pkp;
    let totalPajak = 0;
    let prev = 0;
    const breakdown = [];

    for (const lap of lapisan) {
      if (remaining <= 0) break;
      const kenaLapisan = Math.min(remaining, lap.batas - prev);
      if (kenaLapisan <= 0) { prev = lap.batas; continue; }
      const pajakLapisan = kenaLapisan * lap.tarif;
      totalPajak += pajakLapisan;
      breakdown.push({
        label: lap.label,
        tarif: (lap.tarif * 100) + '%',
        base: kenaLapisan,
        pajak: pajakLapisan
      });
      remaining -= kenaLapisan;
      prev = lap.batas;
    }

    return { total: Math.floor(totalPajak), breakdown };
  }

  function generateSaranPajak(params) {
    const saran = [];
    const { pkp, grossAnnual, ptkp, biayaJabatanAnnual, iuranPensiunAnnual, pphDipotong, pphTerutang } = params;

    if (pkp <= 0) {
      saran.push('✅ Penghasilan Anda di bawah PTKP — Anda tidak terutang pajak PPh 21 tahun ini!');
    }
    if (biayaJabatanAnnual >= 6000000) {
      saran.push('ℹ️ Biaya jabatan Anda sudah mencapai batas maksimum Rp 6.000.000/tahun.');
    }
    if (iuranPensiunAnnual > 0) {
      saran.push(`💼 Iuran pensiun/BPJS sebesar ${formatRupiah(iuranPensiunAnnual)} telah dikurangkan dari penghasilan neto.`);
    }
    if (pphDipotong > pphTerutang && pphTerutang > 0) {
      saran.push(`💰 PPh Anda LEBIH BAYAR sebesar ${formatRupiah(pphDipotong - pphTerutang)}. Anda berhak mengajukan restitusi ke KPP setempat.`);
    }
    if (pphDipotong < pphTerutang) {
      saran.push(`⚠️ PPh Anda KURANG BAYAR ${formatRupiah(pphTerutang - pphDipotong)}. Harap setor ke bank persepsi/ATM/internet banking sebelum 31 Maret menggunakan kode billing.`);
    }
    if (pkp > 0 && pkp <= 60000000) {
      saran.push('📋 PKP Anda masuk lapisan 5% — tarif terendah. Pertahankan pengelolaan penghasilan Anda.');
    }
    if (pkp > 500000000) {
      saran.push('📊 PKP Anda masuk lapisan 30% atau lebih. Pertimbangkan konsultasi dengan Konsultan Pajak untuk optimasi pajak yang legal.');
    }

    return saran;
  }

  function performTaxCalculation() {
    const statusKawin = inputStatusKawin ? inputStatusKawin.value : 'TK0';
    state.statusKawin = statusKawin;

    const monthlyGross = state.monthlyIncome + state.monthlyIncomeLain;
    const annualGross = monthlyGross * 12;
    state.calculatedGross = annualGross;

    // Biaya Jabatan: 5% dari bruto, maks Rp 500.000/bulan = Rp 6.000.000/tahun
    const biayaJabatanAnnual = Math.min(annualGross * 0.05, 6000000);

    // Iuran Pensiun/BPJS
    const iuranPensiunMonthly = parseInt(inputIuranPensiun ? inputIuranPensiun.value.replace(/\D/g, '') : '0') || 0;
    const iuranPensiunAnnual = iuranPensiunMonthly * 12;
    state.iuranPensiun = iuranPensiunMonthly;

    // Penghasilan Neto = Bruto - Biaya Jabatan - Iuran Pensiun
    const annualNeto = annualGross - biayaJabatanAnnual - iuranPensiunAnnual;
    state.calculatedNeto = annualNeto;

    // PTKP
    const ptkp = PTKP_TABLE[statusKawin] || 54000000;

    // PKP = Neto - PTKP (dibulatkan ke ribuan ke bawah)
    let pkp = annualNeto - ptkp;
    pkp = pkp > 0 ? Math.floor(pkp / 1000) * 1000 : 0;
    state.calculatedPkp = pkp;

    // Hitung PPh
    const pphResult = hitungPPh21Progresif(pkp);
    state.calculatedTax = pphResult.total;

    // PPh sudah dipotong
    const pphDipotong = parseInt(inputPphDipotong ? inputPphDipotong.value.replace(/\D/g, '') : '0') || 0;
    state.pphDipotong = pphDipotong;

    // Kurang/lebih bayar
    const selisih = pphResult.total - pphDipotong;
    state.calculatedKurangBayar = selisih;

    // === RENDER HASIL ===
    if (resGrossIncome) resGrossIncome.innerText = formatRupiah(annualGross);
    if (resBiayaJabatan) resBiayaJabatan.innerText = '-' + formatRupiah(biayaJabatanAnnual);
    if (resIuranPensiun) resIuranPensiun.innerText = '-' + formatRupiah(iuranPensiunAnnual);
    if (resAnnualIncome) resAnnualIncome.innerText = formatRupiah(annualNeto);
    if (resPtkp) resPtkp.innerText = formatRupiah(ptkp) + ` (${PTKP_LABELS[statusKawin]})`;
    if (resPkp) resPkp.innerText = pkp > 0 ? formatRupiah(pkp) : 'Rp 0 (Di bawah batas PTKP)';
    if (resTaxDue) resTaxDue.innerText = formatRupiah(pphResult.total);
    if (resPphDipotong) resPphDipotong.innerText = '-' + formatRupiah(pphDipotong);

    // Kurang/Lebih Bayar
    if (resKurangBayar && resKurangBayarLabel && resKurangBayarWrapper) {
      if (selisih > 0) {
        resKurangBayarLabel.innerText = 'PPh Kurang Bayar (harus setor):';
        resKurangBayar.innerText = formatRupiah(selisih);
        resKurangBayarWrapper.className = 'flex justify-between items-center gap-2 mt-2 p-4 border border-red-200 bg-red-50 rounded-lg text-sm';
        resKurangBayar.className = 'text-lg font-extrabold text-red-600';
      } else if (selisih < 0) {
        resKurangBayarLabel.innerText = 'PPh Lebih Bayar (dapat restitusi):';
        resKurangBayar.innerText = formatRupiah(Math.abs(selisih));
        resKurangBayarWrapper.className = 'flex justify-between items-center gap-2 mt-2 p-4 border border-emerald-200 bg-emerald-50 rounded-lg text-sm';
        resKurangBayar.className = 'text-lg font-extrabold text-emerald-600';
      } else {
        resKurangBayarLabel.innerText = 'PPh Nihil (sudah sesuai):';
        resKurangBayar.innerText = 'Rp 0 (Nihil)';
        resKurangBayarWrapper.className = 'flex justify-between items-center gap-2 mt-2 p-4 border border-slate-200 bg-slate-100 rounded-lg text-sm';
        resKurangBayar.className = 'text-lg font-extrabold text-slate-600';
      }
    }

    // Rincian Lapisan Tarif
    if (resTarifBreakdown) {
      if (pphResult.breakdown.length > 0) {
        resTarifBreakdown.innerHTML = pphResult.breakdown.map(b =>
          `<div class="flex justify-between py-1 border-b border-slate-50 last:border-0">
            <span>${b.label} × ${b.tarif} (atas Rp ${(b.base / 1000000).toFixed(2)} jt)</span>
            <strong class="text-slate-800">${formatRupiah(b.pajak)}</strong>
          </div>`
        ).join('');
      } else {
        resTarifBreakdown.innerHTML = '<p class="text-slate-400 italic">PKP di bawah PTKP — tidak ada pajak yang terutang.</p>';
      }
    }

    calcResultPanel.style.display = 'block';

    // Saran Otomatis
    const saranList = generateSaranPajak({
      pkp, grossAnnual: annualGross, ptkp, biayaJabatanAnnual,
      iuranPensiunAnnual, pphDipotong, pphTerutang: pphResult.total
    });

    if (saranPajakPanel && saranPajakList && saranList.length > 0) {
      saranPajakList.innerHTML = saranList.map(s => `<li>${s}</li>`).join('');
      saranPajakPanel.classList.remove('hidden');
    }

    // Save to localStorage
    localStorage.setItem('kp-monthly-income', state.monthlyIncome);
    localStorage.setItem('kp-npwp', state.npwp);
    localStorage.setItem('kp-calc-tax', state.calculatedTax);

    speak(`Perhitungan selesai. PKP Anda ${pkp > 0 ? formatRupiah(pkp) : 'di bawah PTKP'}. Pajak terutang ${formatRupiah(pphResult.total)}.`);
  }

  calcBtn.addEventListener('click', performTaxCalculation);

  // ==========================================
  // 9. PAYMENT SCREEN LOGIC
  // ==========================================

  // Payment category tab switcher
  document.querySelectorAll('.pay-cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.cat;

      // Update active button
      document.querySelectorAll('.pay-cat-btn').forEach(b => {
        b.classList.remove('active', 'border-blue-600', 'bg-blue-50', 'text-blue-700');
        b.classList.add('border-slate-200', 'text-slate-600');
      });
      btn.classList.add('active', 'border-blue-600', 'bg-blue-50', 'text-blue-700');
      btn.classList.remove('border-slate-200', 'text-slate-600');

      // Show active content
      document.querySelectorAll('.pay-cat-content').forEach(c => c.classList.add('hidden'));
      const activePanel = document.getElementById(`pay-cat-${cat}`);
      if (activePanel) activePanel.classList.remove('hidden');
    });
  });

  // Payment radio selection feedback
  document.querySelectorAll('input[name="payment-method"]').forEach(radio => {
    radio.addEventListener('change', () => {
      const selectedPaymentDisplay = document.getElementById('selected-payment-display');
      const selectedPaymentName = document.getElementById('selected-payment-name');
      if (selectedPaymentDisplay && selectedPaymentName) {
        selectedPaymentDisplay.classList.remove('hidden');
        selectedPaymentName.innerText = radio.value.toUpperCase().replace(/-/g, ' ');
      }
      // Show QRIS preview if qris selected
      const qrisBox = document.getElementById('qris-preview-box');
      if (qrisBox) qrisBox.classList.toggle('hidden', radio.value !== 'qris');
    });
  });

  // Update payment screen with current tax data
  function updatePaymentScreen() {
    const payAmountDisplay = document.getElementById('pay-amount-display');
    const payNihilNotice = document.getElementById('pay-nihil-notice');
    const qrisBillingCode = document.getElementById('qris-billing-code');

    const kurangBayar = state.calculatedKurangBayar;

    if (payAmountDisplay) {
      if (kurangBayar > 0) {
        payAmountDisplay.innerText = formatRupiah(kurangBayar);
        if (payNihilNotice) payNihilNotice.classList.add('hidden');
      } else {
        payAmountDisplay.innerText = 'Rp 0 (Nihil / Lebih Bayar)';
        if (payNihilNotice) payNihilNotice.classList.remove('hidden');
      }
    }

    // Generate mock billing code
    if (qrisBillingCode) {
      const mockBilling = '820' + Date.now().toString().slice(-9).padStart(9, '0').substring(0, 9) + Math.floor(Math.random() * 1000).toString().padStart(3, '0');
      qrisBillingCode.innerText = mockBilling.substring(0, 15);
    }
  }

  // SUBMIT REPORT (Step 5 — final)
  submitReportBtn.addEventListener('click', () => {
    const selectedMethod = document.querySelector('input[name="payment-method"]:checked');
    const methodName = selectedMethod ? selectedMethod.value.toUpperCase().replace(/-/g, ' ') : 'Tidak Dipilih';

    state.isTaxReported = true;
    localStorage.setItem('kp-is-reported', 'true');

    const tanggalSekarang = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });

    const newReport = {
      year: new Date().getFullYear(),
      type: 'PPh 21 Orang Pribadi (Simulasi)',
      grossIncome: state.calculatedGross,
      taxDue: state.calculatedTax,
      tanggalLapor: tanggalSekarang,
      status: 'LUNAS / BERHASIL',
      code: 'success',
      metodePembayaran: methodName
    };

    state.historyList.unshift(newReport);
    localStorage.setItem('kp-history-list', JSON.stringify(state.historyList));

    renderHistoryTable();
    updateDashboardUI();

    showToast(`\u2713 SPT Tahunan berhasil dikirim via ${methodName}! Laporan tersimpan.`);
    speak(`Selamat! SPT Tahunan berhasil dikirim dan dibayar via ${methodName}.`);

    // Reset wizard
    setTimeout(() => {
      resetTaxWizard();
      if (demoScenarioBanner) demoScenarioBanner.classList.add('hidden');
      switchTab('tab-riwayat');
    }, 1200);
  });

  function closeModal() {
    confirmationModal.classList.remove('open');
  }

  if (modalCloseX) modalCloseX.addEventListener('click', closeModal);
  if (modalCancelBtn) modalCancelBtn.addEventListener('click', closeModal);

  // Modal confirm now just closes the old modal (kept for compatibility)
  modalConfirmBtn.addEventListener('click', () => {
    closeModal();
  });

  function resetTaxWizard() {
    currentStep = 1;
    updateWizardTracker();
    setStepVisibility(1);
    taxForm.reset();
    state.monthlyIncome = 0;
    state.monthlyIncomeLain = 0;
    state.npwp = state.isLoggedIn ? state.currentUser.npwp : '';
    state.calculatedTax = 0;
    state.calculatedPkp = 0;
    state.calculatedKurangBayar = 0;

    if (state.npwp && inputNpwp) {
      inputNpwp.value = state.npwp;
      npwpStatusInd.innerText = '✓';
      npwpStatusInd.className = 'absolute right-4 text-xl font-extrabold pointer-events-none input-status-indicator success';
    } else {
      if (npwpStatusInd) {
        npwpStatusInd.innerText = '';
        npwpStatusInd.className = 'absolute right-4 text-xl font-extrabold pointer-events-none input-status-indicator';
      }
    }

    if (inputNama && state.currentUser) inputNama.value = state.currentUser.name;
    if (formattedIncomeHint) formattedIncomeHint.innerText = '';
    if (calcResultPanel) calcResultPanel.style.display = 'none';
    if (saranPajakPanel) saranPajakPanel.classList.add('hidden');

    // Reset payment selections
    document.querySelectorAll('input[name="payment-method"]').forEach(r => r.checked = false);
    const selectedPaymentDisplay = document.getElementById('selected-payment-display');
    if (selectedPaymentDisplay) selectedPaymentDisplay.classList.add('hidden');
    const qrisBox = document.getElementById('qris-preview-box');
    if (qrisBox) qrisBox.classList.add('hidden');
  }

  function showToast(message) {
    toastMsgText.innerText = message;
    toastNotification.classList.add('show');
    speak(message);
    setTimeout(() => {
      toastNotification.classList.remove('show');
    }, 4500);
  }

  // ==========================================
  // 10. DASHBOARD & TABLE RENDER
  // ==========================================
  function updateDashboardUI() {
    // Riwayat stats
    const combined = [...state.historyList, ...defaultMockHistory];
    const lunas = combined.filter(r => r.code === 'success').length;
    const belum = combined.filter(r => r.code !== 'success').length;
    if (statTotalLaporan) statTotalLaporan.innerText = combined.length;
    if (statLunas) statLunas.innerText = lunas;
    if (statBelum) statBelum.innerText = belum;

    // Last report
    if (lastReportText) {
      if (state.historyList.length > 0) {
        lastReportText.innerText = `Tahun ${state.historyList[0].year}`;
      } else if (combined.length > 0) {
        lastReportText.innerText = `Tahun ${combined[0].year}`;
      } else {
        lastReportText.innerText = 'Belum ada';
      }
    }

    if (state.isTaxReported) {
      taxStatusBanner.className = 'flex items-start md:items-center gap-4 p-6 rounded-2xl mb-8 shadow-sm border-l-[8px] border-emerald-500 bg-emerald-50 text-emerald-950 transition';
      wpStatusText.innerHTML = `<span class="status-icon-inline font-mono">[✓]</span> SUDAH DILAPORKAN`;
      taxStatusBanner.querySelector('.announcement-icon-wrapper').innerHTML = `<svg viewBox="0 0 24 24" fill="none" style="width: 2.5rem; height: 2.5rem;" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM10 17L5 12L6.41 10.59L10 14.17L17.59 6.58L19 8L10 17Z" fill="currentColor"/></svg>`;
      if (taxEstimateText) taxEstimateText.innerHTML = `${formatRupiah(state.calculatedTax)} <span class="text-xs font-normal text-slate-500">(Sudah Dilaporkan)</span>`;
    } else {
      taxStatusBanner.className = 'flex items-start md:items-center gap-4 p-6 rounded-2xl mb-8 shadow-sm border-l-[8px] border-red-500 bg-rose-50 text-rose-950 transition';
      wpStatusText.innerHTML = `<span class="status-icon-inline font-mono">[ ! ]</span> BELUM DILAPORKAN`;
      taxStatusBanner.querySelector('.announcement-icon-wrapper').innerHTML = `<svg class="w-10 h-10" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L1 21H23L12 2ZM12 6L19.8 19.5H4.2L12 6ZM11 10V14H13V10H11ZM11 16V18H13V16H11Z" fill="currentColor"/></svg>`;
      if (taxEstimateText) taxEstimateText.innerHTML = `Rp 0 <span class="text-xs font-normal text-slate-500">(Belum Dihitung)</span>`;
    }
  }

  function renderHistoryTable() {
    historyTableBody.innerHTML = '';
    const combinedHistory = [...state.historyList, ...defaultMockHistory];

    if (combinedHistory.length === 0) {
      historyTableBody.innerHTML = `<tr><td colspan="6" class="px-6 py-10 text-center text-slate-400 text-sm">Belum ada riwayat pelaporan.</td></tr>`;
      return;
    }

    combinedHistory.forEach((row) => {
      const tr = document.createElement('tr');
      tr.className = 'hover:bg-slate-50 transition-colors duration-150';
      const isLunas = row.code === 'success';

      tr.innerHTML = `
        <td data-label="Tahun Pajak" class="px-6 py-5 border-b border-slate-100 text-sm font-semibold"><strong class="font-heading text-base">${row.year}</strong></td>
        <td data-label="Jenis Laporan" class="px-6 py-5 border-b border-slate-100 text-sm text-slate-600">${row.type}</td>
        <td data-label="Penghasilan Neto" class="px-6 py-5 border-b border-slate-100 text-sm font-semibold text-slate-700">${row.grossIncome ? formatRupiah(row.grossIncome) : '-'}</td>
        <td data-label="PPh Terutang" class="px-6 py-5 border-b border-slate-100 text-sm font-bold text-slate-900">${formatRupiah(row.taxDue)}</td>
        <td data-label="Tgl. Lapor" class="px-6 py-5 border-b border-slate-100 text-sm text-slate-500">${row.tanggalLapor || '—'}</td>
        <td data-label="Status" class="px-6 py-5 border-b border-slate-100 text-sm">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 ${isLunas ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-red-700 border border-red-200'} rounded-full font-extrabold text-xs">
            <span class="font-black">${isLunas ? '✓' : '✗'}</span>
            <span>${row.status}</span>
          </span>
        </td>
      `;

      historyTableBody.appendChild(tr);
    });

    // Update stats
    const lunas = combinedHistory.filter(r => r.code === 'success').length;
    const belum = combinedHistory.filter(r => r.code !== 'success').length;
    if (statTotalLaporan) statTotalLaporan.innerText = combinedHistory.length;
    if (statLunas) statLunas.innerText = lunas;
    if (statBelum) statBelum.innerText = belum;

    initVoiceTriggerListeners();
  }

  // ==========================================
  // 11. UTILITY
  // ==========================================
  function formatRupiah(number) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(number || 0);
  }

  // ==========================================
  // 12. SYSTEM INITIALIZATION
  // ==========================================
  function initAppRetention() {
    getUsersDatabase();

    // Load accessibility settings
    const savedFontSize = localStorage.getItem('kp-font-size') || 'normal';
    const savedVoiceActive = localStorage.getItem('kp-voice-active') === 'true';
    const savedColorblind = localStorage.getItem('kp-colorblind') === 'true';

    applyFontSize(savedFontSize);
    state.voiceReaderActive = savedVoiceActive;
    voiceReaderToggle.checked = savedVoiceActive;

    if (savedColorblind) {
      applyColorblindMode(true);
    }

    // Load auth state
    const savedLoggedIn = localStorage.getItem('kp-logged-in') === 'true';
    const savedCurrentUser = localStorage.getItem('kp-current-user');

    if (!savedLoggedIn) {
      state.isLoggedIn = false;
      state.currentUser = null;
      state.isTaxReported = false;
      state.calculatedTax = 0;
      localStorage.removeItem('kp-is-reported');
      localStorage.removeItem('kp-calc-tax');
      localStorage.removeItem('kp-monthly-income');
      localStorage.removeItem('kp-npwp');
      localStorage.removeItem('kp-history-list');
    } else {
      state.isLoggedIn = true;
      state.currentUser = JSON.parse(savedCurrentUser);

      const savedIsReported = localStorage.getItem('kp-is-reported') === 'true';
      const savedMonthlyIncome = parseInt(localStorage.getItem('kp-monthly-income')) || 0;
      const savedNpwp = localStorage.getItem('kp-npwp') || '';
      const savedCalcTax = parseInt(localStorage.getItem('kp-calc-tax')) || 0;
      const savedHistoryList = localStorage.getItem('kp-history-list');

      state.isTaxReported = savedIsReported;
      state.monthlyIncome = savedMonthlyIncome;
      state.npwp = savedNpwp || state.currentUser.npwp;
      state.calculatedTax = savedCalcTax;

      if (savedHistoryList) {
        state.historyList = JSON.parse(savedHistoryList);
      }
    }

    updateAuthVisuals();

    // Pre-fill form
    if (state.isLoggedIn) {
      if (inputNpwp && state.npwp) {
        inputNpwp.value = state.npwp;
        npwpStatusInd.innerText = '✓';
        npwpStatusInd.className = 'absolute right-4 text-xl font-extrabold pointer-events-none input-status-indicator success';
      }
      if (inputNama && state.currentUser) {
        inputNama.value = state.currentUser.name;
      }
      if (state.monthlyIncome && inputIncome) {
        inputIncome.value = state.monthlyIncome;
        formattedIncomeHint.innerText = `= ${formatRupiah(state.monthlyIncome)} per bulan`;
      }
    }

    updateDashboardUI();
    renderHistoryTable();

    const savedActiveTab = localStorage.getItem('kp-active-tab') || 'tab-beranda';
    switchTab(savedActiveTab);

    initVoiceTriggerListeners();
  }

  // Kickstart!
  initAppRetention();

});
