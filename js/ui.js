// ===== THEME (DARK / LIGHT) =====
const themeBtn = document.getElementById('themeBtn');
const html = document.documentElement;

const savedTheme = localStorage.getItem('psc-theme') || 'light';
html.setAttribute('data-theme', savedTheme);

if (themeBtn) {
  themeBtn.textContent = savedTheme === 'dark' ? 'Light' : 'Dark';
  themeBtn.addEventListener('click', () => {
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('psc-theme', next);
    themeBtn.textContent = next === 'dark' ? 'Light' : 'Dark';
  });
}

// ===== HERO SLIDESHOW =====
const slides = document.querySelectorAll('.hero-slide');
let currentSlide = 0;

if (slides.length > 1) {
  setInterval(() => {
    slides[currentSlide].classList.remove('active');
    currentSlide = (currentSlide + 1) % slides.length;
    slides[currentSlide].classList.add('active');
  }, 5500);
}

// ===== LANGUAGE (EN / BN) =====
const translations = {
  en: {
    clubName: 'Punorbason Sports Club',
    tagline: 'Our Village, Our Ground, Our Team',
    login: 'Login',
    makeProfile: 'Make Profile',
    announcements: 'Announcements',
    members: 'Members',
    comingSoon: 'Coming soon...',
    createProfileTitle: 'Create Your Profile',
    fullName: 'Full Name',
    phone: 'Mobile Number',
    username: 'Username',
    usernameHint: 'Letters and numbers only, 3-20 characters.',
    pin: '4-Digit PIN',
    pinHint: 'Choose a 4-digit number you will remember.',
    jerseyNo: 'Jersey Number',
    position: 'Position',
    createProfileBtn: 'Create Profile',
    loginTitle: 'Member Login',
    loginSub: 'Log in with your username and 4-digit PIN.',
    adminHint: 'Admin: use admin username + password (6+ characters).',
    loginSubmit: 'Login',
    noAccount: 'New member?',
    makeProfileLink: 'Make Profile'
  },
  bn: {
    clubName: 'পুনর্বাসন স্পোর্টস ক্লাব',
    tagline: 'আমাদের গ্রাম, আমাদের মাঠ, আমাদের দল',
    login: 'লগইন',
    makeProfile: 'প্রোফাইল তৈরি করুন',
    announcements: 'ঘোষণা',
    members: 'সদস্যবৃন্দ',
    comingSoon: 'শীঘ্রই আসছে...',
    createProfileTitle: 'আপনার প্রোফাইল তৈরি করুন',
    fullName: 'পুরো নাম',
    phone: 'মোবাইল নম্বর',
    username: 'ইউজারনেম',
    usernameHint: 'শুধু ইংরেজি অক্ষর ও সংখ্যা, ৩-২০ অক্ষর।',
    pin: '৪ ডিজিটের পিন',
    pinHint: 'এমন ৪ ডিজিটের নম্বর দিন যা মনে রাখবেন।',
    jerseyNo: 'জার্সি নম্বর',
    position: 'পজিশন',
    createProfileBtn: 'প্রোফাইল তৈরি করুন',
    loginTitle: 'সদস্য লগইন',
    loginSub: 'আপনার ইউজারনেম ও ৪ ডিজিটের পিন দিয়ে লগইন করুন।',
    adminHint: 'অ্যাডমিন: অ্যাডমিন ইউজারনেম ও ৬+ অক্ষরের পাসওয়ার্ড ব্যবহার করুন।',
    loginSubmit: 'লগইন',
    noAccount: 'নতুন সদস্য?',
    makeProfileLink: 'প্রোফাইল তৈরি করুন'
  }
};

const langBtn = document.getElementById('langBtn');
let currentLang = localStorage.getItem('psc-lang') || 'en';

function applyLanguage(lang) {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (translations[lang] && translations[lang][key]) {
      el.textContent = translations[lang][key];
    }
  });
  if (langBtn) langBtn.textContent = lang === 'en' ? 'বাংলা' : 'EN';
  localStorage.setItem('psc-lang', lang);
}

applyLanguage(currentLang);

if (langBtn) {
  langBtn.addEventListener('click', () => {
    currentLang = currentLang === 'en' ? 'bn' : 'en';
    applyLanguage(currentLang);
  });
}