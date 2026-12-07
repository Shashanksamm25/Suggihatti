"use strict";
/* SUGGI HUTTI – main script */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);
const byId = (id) => document.getElementById(id);
/* ---------- Loader ---------- */
window.addEventListener('load', () => setTimeout(() => byId('loader').classList.add('hide'), 800));
/* ---------- Header, back-to-top, mobile menu ---------- */
const header = byId('header');
const backTop = byId('backTop');
const nav = byId('nav');
byId('menuToggle').addEventListener('click', () => nav.classList.toggle('open'));
$$('nav a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));
backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
/* ---------- Scroll reveal ---------- */
const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (e.isIntersecting) {
            e.target.classList.add('active');
            io.unobserve(e.target);
        }
    });
}, { threshold: 0.08, rootMargin: '0px 0px 15% 0px' });
$$('.reveal').forEach(el => io.observe(el));
/* ---------- Gallery filter ---------- */
const filterBtns = $$('.filter-btn');
const galleryItems = $$('.gallery-item');
filterBtns.forEach(btn => btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.getAttribute('data-filter');
    galleryItems.forEach(it => {
        it.style.display = (f === 'all' || it.getAttribute('data-cat') === f) ? 'block' : 'none';
    });
}));
/* ---------- Lightbox ---------- */
const lightbox = byId('lightbox');
const lightboxContent = byId('lightboxContent');
function closeLightbox() {
    lightbox.classList.remove('active');
    lightboxContent.innerHTML = '';
}
byId('lightboxClose').addEventListener('click', closeLightbox);
lightbox.addEventListener('click', e => {
    if (e.target === lightbox)
        closeLightbox();
});
galleryItems.forEach(item => item.addEventListener('click', () => {
    const src = item.getAttribute('data-src');
    lightboxContent.innerHTML = item.getAttribute('data-type') === 'video'
        ? `<video src="${src}" controls autoplay></video>`
        : `<img src="${src}" alt="">`;
    lightbox.classList.add('active');
}));
/* ---------- Testimonials slider ---------- */
const slides = $$('.testi-slide');
const dots = $$('.dot');
let currentSlide = 0;
function showSlide(i) {
    slides.forEach(s => s.classList.remove('active'));
    dots.forEach(d => d.classList.remove('active'));
    slides[i].classList.add('active');
    dots[i].classList.add('active');
    currentSlide = i;
}
dots.forEach(d => d.addEventListener('click', () => showSlide(Number(d.getAttribute('data-i')))));
if (slides.length)
    setInterval(() => showSlide((currentSlide + 1) % slides.length), 5000);
/* ---------- Smooth anchors ---------- */
$$('a[href^="#"]').forEach(a => a.addEventListener('click', function (e) {
    const id = this.getAttribute('href') ?? '';
    if (id.length > 1) {
        e.preventDefault();
        document.querySelector(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}));
/* ---------- Inquiry form -> admin's WhatsApp Business ---------- */
/* Country code + number, digits only (no +, spaces or dashes) */
const ADMIN_WHATSAPP = '919448654164';
const form = byId('enquiry');
const statusEl = byId('formStatus');
const dateInput = byId('eventDate');
/* Event date: today onwards (local time) */
function setMinDate() {
    const t = new Date();
    dateInput.min = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
}
setMinDate();
dateInput.addEventListener('focus', setMinDate);
form.addEventListener('submit', (e) => {
    e.preventDefault();
    setMinDate();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const data = new FormData(form);
    const get = (key) => String(data.get(key) ?? '').trim();
    if (get('_gotcha'))
        return; // spam bot
    if (!get('name') || !get('message')) {
        statusEl.className = 'err';
        statusEl.textContent = 'Please enter your name and event details.';
        return;
    }
    const lines = [
        '*New Hall Booking Inquiry - Suggi Hutti*',
        '',
        `*Name:* ${get('name')}`,
        `*Phone:* ${get('phone')}`,
        get('email') ? `*Email:* ${get('email')}` : null,
        `*Event Date:* ${get('event_date').split('-').reverse().join('-')}`,
        `*Details:* ${get('message')}`
    ].filter(line => line !== null);
    const url = `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
    statusEl.className = 'ok';
    statusEl.textContent = 'Opening WhatsApp... please tap Send to complete your inquiry.';
    const win = window.open(url, '_blank');
    if (win)
        win.opener = null;
    else
        window.location.href = url; // popup blocked
});
/* =========================================================
   Enhancements: stagger, tilt, counters, progress, rooms
   ========================================================= */
/* Stagger delays inside every group of cards */
['.services-grid', '.rooms-grid', '.env-grid', '.env-stats'].forEach(sel => {
    $$(sel).forEach(grid => {
        Array.from(grid.children).forEach((c, i) => c.style.setProperty('--d', `${(i % 3) * 120}ms`));
    });
});
galleryItems.forEach((c, i) => c.style.setProperty('--d', `${i * 90}ms`));
/* Animated counters */
const countIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (!e.isIntersecting)
            return;
        const el = e.target;
        const end = Number(el.dataset.count);
        const suffix = el.dataset.suffix ?? '';
        const t0 = performance.now();
        const dur = 1800;
        const tick = (now) => {
            const p = Math.min((now - t0) / dur, 1);
            el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suffix;
            if (p < 1)
                requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        countIO.unobserve(el);
    });
}, { threshold: 0.6 });
$$('[data-count]').forEach(el => countIO.observe(el));
/* Scroll progress bar */
const prog = byId('scrollProgress');
let scrollTicking = false;
function onScrollFrame() {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 60);
    backTop.classList.toggle('show', y > 500);
    const h = document.documentElement.scrollHeight - window.innerHeight;
    prog.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    scrollTicking = false;
}
window.addEventListener('scroll', () => {
    if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(onScrollFrame);
    }
}, { passive: true });
onScrollFrame();
/* Pause hero video when it is off-screen (frees the GPU while scrolling) */
const heroVideo = byId('heroVideo');
new IntersectionObserver(([en]) => {
    if (en.isIntersecting)
        heroVideo.play().catch(() => { });
    else
        heroVideo.pause();
}).observe(byId('hero'));
/* Rooms filter with re-played card animation */
const roomTabs = $$('.space-tab');
const roomCards = $$('.room-card');
roomTabs.forEach(tab => tab.addEventListener('click', () => {
    roomTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const f = tab.dataset.room;
    let n = 0;
    roomCards.forEach(c => {
        const show = f === 'all' || c.dataset.type === f;
        c.classList.toggle('hide', !show);
        c.classList.remove('pop');
        if (show) {
            c.style.setProperty('--d', `${n++ * 110}ms`);
            c.classList.add('active');
            void c.offsetWidth; // restart animation
            c.classList.add('pop');
        }
    });
}));
/* Gallery filter: replay pop animation */
filterBtns.forEach(btn => btn.addEventListener('click', () => {
    let n = 0;
    galleryItems.forEach(it => {
        if (it.style.display !== 'none') {
            it.classList.remove('pop');
            it.style.setProperty('--d', `${n++ * 70}ms`);
            void it.offsetWidth;
            it.classList.add('pop');
        }
    });
}));
const galleryGrid = byId('galleryGrid');
filterBtns.forEach(btn => btn.addEventListener('click', () =>
    galleryGrid.classList.toggle('filtered', btn.getAttribute('data-filter') !== 'all')));
/* ---------- Environment carousel (auto-slides only while visible) ---------- */
(function () {
    const viewport = document.getElementById('envViewport');
    const track = document.getElementById('envTrack');
    const dotsBox = document.getElementById('envDots');
    const prev = document.getElementById('envPrev');
    const next = document.getElementById('envNext');
    if (!viewport || !track || !dotsBox || !prev || !next)
        return;
    const cards = Array.from(track.children);
    const GAP = 20;
    let idx = 0, timer = 0, startX = 0, visible = false, hovering = false, rafId = 0;
    const perView = () => (innerWidth < 700 ? 1 : innerWidth < 1000 ? 2 : 3);
    const maxIdx = () => Math.max(0, cards.length - perView());
    function layout() {
        const pv = perView();
        const w = (viewport.clientWidth - 8 - GAP * (pv - 1)) / pv;
        const max = maxIdx();
        cards.forEach(c => (c.style.flex = `0 0 ${w}px`));
        idx = Math.min(idx, max);
        track.style.transform = `translateX(${-idx * (w + GAP)}px)`;
        if (dotsBox.children.length !== max + 1) {
            dotsBox.innerHTML = '';
            for (let i = 0; i <= max; i++) {
                const d = document.createElement('span');
                d.className = 'sdot';
                d.onclick = () => { idx = i; layout(); restart(); };
                dotsBox.appendChild(d);
            }
        }
        Array.from(dotsBox.children).forEach((d, i) => d.classList.toggle('active', i === idx));
    }
    function move(dir) {
        const max = maxIdx();
        idx += dir;
        if (idx > max)
            idx = 0;
        if (idx < 0)
            idx = max;
        layout();
    }
    function restart() {
        clearInterval(timer);
        if (visible && !hovering)
            timer = window.setInterval(() => move(1), 3800);
    }
    prev.onclick = () => { move(-1); restart(); };
    next.onclick = () => { move(1); restart(); };
    const slider = viewport.parentElement;
    slider.addEventListener('mouseenter', () => { hovering = true; clearInterval(timer); });
    slider.addEventListener('mouseleave', () => { hovering = false; restart(); });
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; restart(); }).observe(slider);
    viewport.addEventListener('pointerdown', (e) => { startX = e.clientX; });
    viewport.addEventListener('pointerup', (e) => {
        const dx = e.clientX - startX;
        if (Math.abs(dx) > 50) {
            move(dx < 0 ? 1 : -1);
            restart();
        }
    });
    const onResize = () => { cancelAnimationFrame(rafId); rafId = requestAnimationFrame(layout); };
    addEventListener('resize', onResize);
    addEventListener('load', layout);
    layout();
})();
/* ---------- Warm up images in the background after page load ----------
   Lazy images normally start loading only when they are near the screen, which
   shows blank boxes on fast scrolling. After load we fetch + decode them one by
   one while the browser is idle, so they are ready before you scroll to them. */
window.addEventListener('load', () => {
    const imgs = Array.from(document.querySelectorAll('img[loading="lazy"]'));
    const idle = (cb) => ('requestIdleCallback' in window)
        ? window.requestIdleCallback(cb, { timeout: 1500 })
        : void setTimeout(cb, 200);
    let i = 0;
    const step = () => {
        if (i >= imgs.length)
            return;
        const img = imgs[i++];
        img.loading = 'eager';
        img.decode().catch(() => { }).finally(() => idle(step));
    };
    setTimeout(() => idle(step), 1200);
});
/* Rooms videos: play only when visible */
document.querySelectorAll('.room-media video').forEach(v => {
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.preload = 'metadata';
    v.load();
});
const roomVidIO = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting)
            target.play().catch(() => { });
        else
            target.pause();
    });
}, { threshold: 0.35 });
document.querySelectorAll('.room-media video').forEach(v => roomVidIO.observe(v));
/* Environment videos: play only when visible */
const envVideos = document.querySelectorAll('.env-img video');
const envVidIO = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting)
            target.play().catch(() => { });
        else
            target.pause();
    });
}, { threshold: 0.5 });
envVideos.forEach(v => { v.muted = true; envVidIO.observe(v); });