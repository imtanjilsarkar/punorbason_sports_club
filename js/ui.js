// ===== THEME (DARK / LIGHT) + LANGUAGE (EN / BN) — shared by every page =====
const html = document.documentElement;
const themeBtn = document.getElementById('themeBtn');

const savedTheme = localStorage.getItem('psc-theme') ||
  (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
html.setAttribute('data-theme', savedTheme);

function paintThemeBtn(theme) {
  if (!themeBtn) return;
  themeBtn.textContent = theme === 'dark' ? 'Light' : 'Dark';
  themeBtn.setAttribute('aria-pressed', theme === 'dark');
}
paintThemeBtn(savedTheme);

if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('psc-theme', next);
    paintThemeBtn(next);
  });
}

// ===== TRANSLATIONS =====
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
    makeProfileLink: 'Make Profile',

    // new homepage
    navAbout: 'About', navMatches: 'Matches', navNews: 'News', navGallery: 'Gallery', navSquad: 'Squad',
    heroEyebrow: 'Village Football Club',
    heroL1: 'Our village.', heroL2: 'Our ground.', heroL3: 'Our team.',
    heroSub: 'A club built by the people of the village, for the people of the village.',
    joinClub: 'Join the club',
    nextMatchMini: 'Next match',
    scroll: 'Scroll',
    aboutEyebrow: 'About the club',
    aboutTitle: 'Rooted in the village. Played with pride.',
    aboutP1: 'Punorbason Sports Club brings young people together on the open ground every week. It is where friendships are made, where skills grow, and where the whole village gathers on match day.',
    aboutP2: 'Anyone from the village can join. Make a profile, get approved by the club, and track your membership right here.',
    statMembers: 'Active members',
    statHome: 'Home ground',
    statOpen: 'Open to all',
    matchesEyebrow: 'Matches',
    matchesTitle: 'Match day',
    nextMatch: 'Next match',
    days: 'Days', hours: 'Hours', mins: 'Mins', secs: 'Secs',
    matchOn: 'Match day is here',
    results: 'Recent results',
    win: 'Win', draw: 'Draw', loss: 'Loss',
    newsEyebrow: 'Club news',
    newsTitle: 'Announcements',
    noNews: 'No announcements yet. Check back soon.',
    galleryEyebrow: 'Gallery',
    galleryTitle: 'Life on the ground',
    squadEyebrow: 'The squad',
    squadTitle: 'Our members',
    all: 'All',
    Forward: 'Forward', Midfielder: 'Midfielder', Defender: 'Defender', Goalkeeper: 'Goalkeeper', Substitute: 'Substitute',
    noMembers: 'No members yet. Be the first to join.',
    loadFail: 'Could not load this right now.',
    noJersey: 'No jersey',
    player: 'Player',
    joinEyebrow: 'Become a member',
    joinTitle: 'Your place on the team is waiting.',
    step1t: 'Make your profile', step1d: 'Add your name, phone number and a 4-digit PIN.',
    step2t: 'Get approved', step2d: 'The club admin reviews and approves your profile.',
    step3t: 'Track everything', step3d: 'See your monthly fees and the full squad any time.',
    footerAbout: 'Our village, our ground, our team.',
    footerLinks: 'Explore',
    footerContact: 'Contact',
    footerRights: 'All rights reserved.',
    close: 'Close', prev: 'Previous', next: 'Next', menu: 'Menu'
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
    makeProfileLink: 'প্রোফাইল তৈরি করুন',

    navAbout: 'পরিচিতি', navMatches: 'ম্যাচ', navNews: 'খবর', navGallery: 'গ্যালারি', navSquad: 'দল',
    heroEyebrow: 'গ্রামের ফুটবল ক্লাব',
    heroL1: 'আমাদের গ্রাম।', heroL2: 'আমাদের মাঠ।', heroL3: 'আমাদের দল।',
    heroSub: 'গ্রামের মানুষের গড়া, গ্রামের মানুষের জন্য একটি ক্লাব।',
    joinClub: 'ক্লাবে যোগ দিন',
    nextMatchMini: 'পরবর্তী ম্যাচ',
    scroll: 'স্ক্রল করুন',
    aboutEyebrow: 'ক্লাব পরিচিতি',
    aboutTitle: 'গ্রামের শিকড়ে গাঁথা। গর্বের সাথে খেলা।',
    aboutP1: 'পুনর্বাসন স্পোর্টস ক্লাব প্রতি সপ্তাহে খোলা মাঠে তরুণদের এক করে। এখানে বন্ধুত্ব হয়, দক্ষতা বাড়ে, আর ম্যাচের দিন পুরো গ্রাম একসাথে জড়ো হয়।',
    aboutP2: 'গ্রামের যে কেউ যোগ দিতে পারেন। প্রোফাইল তৈরি করুন, ক্লাবের অনুমোদন নিন, আর এখানেই আপনার সদস্যপদ দেখুন।',
    statMembers: 'সক্রিয় সদস্য',
    statHome: 'নিজস্ব মাঠ',
    statOpen: 'সবার জন্য উন্মুক্ত',
    matchesEyebrow: 'ম্যাচ',
    matchesTitle: 'ম্যাচের দিন',
    nextMatch: 'পরবর্তী ম্যাচ',
    days: 'দিন', hours: 'ঘণ্টা', mins: 'মিনিট', secs: 'সেকেন্ড',
    matchOn: 'আজ ম্যাচের দিন',
    results: 'সাম্প্রতিক ফলাফল',
    win: 'জয়', draw: 'ড্র', loss: 'হার',
    newsEyebrow: 'ক্লাবের খবর',
    newsTitle: 'ঘোষণা',
    noNews: 'এখনো কোনো ঘোষণা নেই। শীঘ্রই দেখুন।',
    galleryEyebrow: 'গ্যালারি',
    galleryTitle: 'মাঠের দিনগুলো',
    squadEyebrow: 'আমাদের দল',
    squadTitle: 'সদস্যবৃন্দ',
    all: 'সব',
    Forward: 'ফরোয়ার্ড', Midfielder: 'মিডফিল্ডার', Defender: 'ডিফেন্ডার', Goalkeeper: 'গোলকিপার', Substitute: 'বদলি',
    noMembers: 'এখনো কোনো সদস্য নেই। প্রথম সদস্য হোন।',
    loadFail: 'এখন লোড করা যায়নি।',
    noJersey: 'জার্সি নেই',
    player: 'খেলোয়াড়',
    joinEyebrow: 'সদস্য হোন',
    joinTitle: 'দলে আপনার জায়গা অপেক্ষা করছে।',
    step1t: 'প্রোফাইল তৈরি করুন', step1d: 'নাম, ফোন নম্বর ও ৪ ডিজিটের পিন দিন।',
    step2t: 'অনুমোদন নিন', step2d: 'ক্লাব অ্যাডমিন আপনার প্রোফাইল দেখে অনুমোদন দেবেন।',
    step3t: 'সব দেখুন', step3d: 'মাসিক ফি ও পুরো দল যেকোনো সময় দেখুন।',
    footerAbout: 'আমাদের গ্রাম, আমাদের মাঠ, আমাদের দল।',
    footerLinks: 'দেখুন',
    footerContact: 'যোগাযোগ',
    footerRights: 'সর্বস্বত্ব সংরক্ষিত।',
    close: 'বন্ধ', prev: 'আগে', next: 'পরে', menu: 'মেনু'
  }
};

const langBtn = document.getElementById('langBtn');
let currentLang = localStorage.getItem('psc-lang') || 'en';
const listeners = [];

export const getLang = () => currentLang;
export const t = (key) => (translations[currentLang] && translations[currentLang][key]) || translations.en[key] || key;
export const onLangChange = (fn) => listeners.push(fn);

function applyLanguage(lang) {
  currentLang = lang;
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (translations[lang] && translations[lang][key]) el.textContent = translations[lang][key];
  });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
  });
  if (langBtn) langBtn.textContent = lang === 'en' ? 'বাংলা' : 'EN';
  localStorage.setItem('psc-lang', lang);
  listeners.forEach(fn => fn(lang));
}

applyLanguage(currentLang);

if (langBtn) {
  langBtn.addEventListener('click', () => applyLanguage(currentLang === 'en' ? 'bn' : 'en'));
}
