// ===== PUBLIC HOMEPAGE: motion, nav, countdown, gallery =====
import { siteData } from "./site-data.js";
import { t, getLang, onLangChange } from "./ui.js";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// ---------- NAV: solid on scroll, mobile drawer, active link, progress bar ----------
const nav = $("#nav");
const burger = $("#burger");
const progress = $("#scrollProgress");
const navLinks = $$("#navLinks a");

function onScroll() {
  const y = window.scrollY;
  nav.classList.toggle("scrolled", y > 40);
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
}
addEventListener("scroll", onScroll, { passive: true });
onScroll();

burger.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  burger.setAttribute("aria-expanded", open);
  document.body.classList.toggle("no-scroll", open);
});
navLinks.forEach(a => a.addEventListener("click", () => {
  nav.classList.remove("open");
  burger.setAttribute("aria-expanded", "false");
  document.body.classList.remove("no-scroll");
}));

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
$$("main section[id]").forEach(s => sectionObserver.observe(s));

// ---------- HERO SLIDESHOW ----------
const slides = $$("#heroSlides .slide");
const bars = $("#pagerBars");
const pagerNow = $("#pagerNow");
const SLIDE_MS = 6500;
let cur = 0;
let timer = null;

$("#pagerTotal").textContent = String(slides.length).padStart(2, "0");
slides.forEach((_, i) => {
  const b = document.createElement("span");
  b.innerHTML = "<i></i>";
  bars.appendChild(b);
});
bars.style.setProperty("--dur", SLIDE_MS + "ms");

function showSlide(i) {
  slides[cur].classList.remove("active");
  cur = (i + slides.length) % slides.length;
  slides[cur].classList.add("active");
  pagerNow.textContent = String(cur + 1).padStart(2, "0");
  [...bars.children].forEach((b, k) => {
    b.classList.toggle("done", k < cur);
    b.classList.remove("run");
    if (k === cur) { void b.offsetWidth; b.classList.add("run"); }
  });
}
function startSlides() {
  clearInterval(timer);
  timer = setInterval(() => showSlide(cur + 1), SLIDE_MS);
}
showSlide(0);
if (!reduceMotion) startSlides();
document.addEventListener("visibilitychange", () => {
  if (reduceMotion) return;
  document.hidden ? clearInterval(timer) : (showSlide(cur), startSlides());
});

// ---------- SCROLL REVEAL ----------
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add("in");
      revealObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.14, rootMargin: "0px 0px -6% 0px" });

export function observeReveals(root = document) {
  $$(".rv, .rv-img", root).forEach(el => {
    if (el.classList.contains("in")) return;
    if (reduceMotion) { el.classList.add("in"); return; }
    revealObserver.observe(el);
  });
}
observeReveals();

// ---------- GENTLE PARALLAX on the about photo ----------
const parallaxEls = $$("[data-parallax]");
if (parallaxEls.length && !reduceMotion) {
  let ticking = false;
  const update = () => {
    parallaxEls.forEach(img => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      img.style.transform = `translate3d(0, ${(-p * 34).toFixed(1)}px, 0) scale(1.12)`;
    });
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

// ---------- NUMBER COUNT-UP (used by home.js) ----------
export function countUp(el, to) {
  if (reduceMotion || to === 0) { el.textContent = to; return; }
  const dur = 1100, t0 = performance.now();
  const step = (now) => {
    const k = Math.min((now - t0) / dur, 1);
    el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- MATCHES: countdown + results ----------
const pad = (n) => String(n).padStart(2, "0");
const locale = () => (getLang() === "bn" ? "bn-BD" : "en-GB");

function fmtDate(d, opts) { return new Intl.DateTimeFormat(locale(), opts).format(d); }

function setupMatches() {
  const { nextMatch, results } = siteData;
  const section = $("#matches");
  let hasAny = false;

  // next match
  const target = nextMatch && new Date(nextMatch.date);
  const upcoming = target && !isNaN(target) && target.getTime() > Date.now() - 3 * 3600 * 1000;
  if (upcoming) {
    hasAny = true;
    $("#nextMatchCard").hidden = false;
    $("#nmOpponent").textContent = nextMatch.opponent || "";
    $("#nmNote").textContent = [nextMatch.note, nextMatch.venue].filter(Boolean).join(" · ");

    const paint = () => {
      $("#nmWhen").textContent = fmtDate(target, { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit", hour12: true });
      const heroText = $("#heroNextText");
      heroText.textContent = `${nextMatch.opponent} · ${fmtDate(target, { day: "numeric", month: "short" })}`;
    };
    paint();
    onLangChange(paint);
    $("#heroNext").hidden = false;

    const tick = () => {
      const diff = target.getTime() - Date.now();
      if (diff <= 0) {
        $("#countdown").innerHTML = `<p class="matchon">${t("matchOn")}</p>`;
        clearInterval(iv);
        return;
      }
      const s = Math.floor(diff / 1000);
      $("#cdD").textContent = pad(Math.floor(s / 86400));
      $("#cdH").textContent = pad(Math.floor(s % 86400 / 3600));
      $("#cdM").textContent = pad(Math.floor(s % 3600 / 60));
      $("#cdS").textContent = pad(s % 60);
    };
    const iv = setInterval(tick, 1000);
    tick();
  }

  // results
  if (results && results.length) {
    hasAny = true;
    $("#resultsBox").hidden = false;
    const list = $("#resultsList");
    const render = () => {
      list.innerHTML = results.map(r => {
        const d = new Date(r.date);
        const label = { W: t("win"), D: t("draw"), L: t("loss") }[r.outcome] || "";
        return `<li>
          <span class="r-date">${fmtDate(d, { day: "numeric", month: "short" })}</span>
          <span class="r-name">${esc(r.opponent)}</span>
          <span class="r-score">${r.us}<i>–</i>${r.them}</span>
          <span class="r-pill r-${esc(r.outcome)}">${label}</span>
        </li>`;
      }).join("");
    };
    render();
    onLangChange(render);
  }

  section.hidden = !hasAny;
  if (hasAny) observeReveals(section);
}

function esc(s = "") {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
setupMatches();

// ---------- GALLERY + LIGHTBOX ----------
const gal = siteData.gallery || [];
const grid = $("#galleryGrid");
if (gal.length) {
  grid.innerHTML = gal.map((g, i) => `
    <button class="g-item g-${i % 4} rv" style="--d:${(i * 0.09).toFixed(2)}s" data-i="${i}" aria-label="${esc(g.caption)}">
      <img src="${esc(g.thumb || g.src)}" alt="${esc(g.caption)}" loading="lazy" />
      <span class="g-cap">${esc(g.caption)}</span>
    </button>`).join("");
  observeReveals(grid);
} else {
  $("#gallery").hidden = true;
}

const lb = $("#lightbox"), lbImg = $("#lbImg"), lbCap = $("#lbCap");
let lbIndex = 0, lastFocus = null;

function openLb(i) {
  lastFocus = document.activeElement;
  lbIndex = (i + gal.length) % gal.length;
  lbImg.src = gal[lbIndex].src;
  lbImg.alt = gal[lbIndex].caption;
  lbCap.textContent = gal[lbIndex].caption;
  lb.classList.add("open");
  lb.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
  $("#lbClose").focus();
}
function closeLb() {
  lb.classList.remove("open");
  lb.setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
  if (lastFocus) lastFocus.focus();
}
grid.addEventListener("click", (e) => {
  const b = e.target.closest(".g-item");
  if (b) openLb(Number(b.dataset.i));
});
$("#lbClose").addEventListener("click", closeLb);
$("#lbPrev").addEventListener("click", () => openLb(lbIndex - 1));
$("#lbNext").addEventListener("click", () => openLb(lbIndex + 1));
lb.addEventListener("click", (e) => { if (e.target === lb) closeLb(); });
document.addEventListener("keydown", (e) => {
  if (!lb.classList.contains("open")) return;
  if (e.key === "Escape") closeLb();
  if (e.key === "ArrowLeft") openLb(lbIndex - 1);
  if (e.key === "ArrowRight") openLb(lbIndex + 1);
});
let touchX = null;
lb.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
lb.addEventListener("touchend", (e) => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 50) openLb(lbIndex + (dx < 0 ? 1 : -1));
  touchX = null;
});

// ---------- FOOTER CONTACT ----------
const c = siteData.contact || {};
const items = [];
if (c.location) items.push(`<li>${esc(c.location)}</li>`);
if (c.phone) items.push(`<li><a href="tel:${esc(c.phone)}">${esc(c.phone)}</a></li>`);
if (c.facebook) items.push(`<li><a href="${esc(c.facebook)}" target="_blank" rel="noopener">Facebook</a></li>`);
if (items.length) $("#footerContactList").innerHTML = items.join("");
else $("#footerContact").hidden = true;
