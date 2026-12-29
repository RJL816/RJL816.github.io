'use strict';

const root = document.documentElement;
const themeButton = document.getElementById('theme-toggle');
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
let manualTheme = Boolean(root.dataset.theme);
let language = 'zh';

function savePreference(key, value) {
    try { localStorage.setItem(key, value); } catch { /* Private browsing may disable storage. */ }
}

function applyTheme(dark) {
    root.dataset.theme = dark ? 'dark' : 'light';
    themeButton.setAttribute('aria-pressed', String(dark));
}
applyTheme(manualTheme ? root.dataset.theme === 'dark' : systemTheme.matches);
systemTheme.addEventListener('change', () => {
    if (!manualTheme) applyTheme(systemTheme.matches);
});
themeButton.addEventListener('click', () => {
    manualTheme = true;
    applyTheme(root.dataset.theme !== 'dark');
    savePreference('theme', root.dataset.theme);
});

// Keep the gallery captions in sync with translated image descriptions.
const galleries = document.querySelectorAll('.gallery');
function setLanguage(lang) {
    language = lang;
    const strings = i18n[lang];
    root.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = lang === 'zh' ? '任佳伦 | 个人主页' : 'Jialun Ren | Personal Homepage';
    document.querySelectorAll('[data-i18n]').forEach(el => {
        el.innerHTML = strings[el.dataset.i18n];
    });
    document.querySelectorAll('[data-label]').forEach(el => {
        el.setAttribute('aria-label', strings[el.dataset.label]);
    });
    document.querySelectorAll('[data-alt]').forEach(img => {
        img.alt = strings[img.dataset.alt];
    });
    galleries.forEach(updateCaption);
}

try { if (localStorage.getItem('lang') === 'en') language = 'en'; } catch { /* Default to Chinese. */ }
setLanguage(language);
document.getElementById('lang-toggle').addEventListener('click', () => {
    setLanguage(language === 'zh' ? 'en' : 'zh');
    savePreference('lang', language);
});

const navbar = document.getElementById('navbar');
const menuButton = document.getElementById('menu-toggle');
const links = document.getElementById('nav-links');
function setMenu(open) {
    links.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
}

menuButton.addEventListener('click', event => {
    const open = !links.classList.contains('open');
    setMenu(open);
    if (open && event.detail === 0) links.querySelector('a').focus();
});
document.addEventListener('click', event => {
    if (!navbar.contains(event.target) || event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && links.classList.contains('open')) {
        setMenu(false);
        menuButton.focus();
    }
});
document.addEventListener('focusin', event => {
    if (!navbar.contains(event.target)) setMenu(false);
});
matchMedia('(max-width: 1023px)').addEventListener('change', () => setMenu(false));

// The profile and the two research sections each share a navigation entry.
const chapters = document.querySelectorAll('main > section');
const backToTop = document.getElementById('back-to-top');
const footer = document.getElementById('footer');
const hero = document.getElementById('hero');
function highlightChapter() {
    const marker = navbar.offsetHeight + 52;
    let active = 'about';
    for (const section of chapters) {
        if (section.getBoundingClientRect().top > marker) break;
        active = section.id === 'research-work' ? 'research' : section.id;
    }
    // On tall displays the last two links may scroll to the same position.
    if (footer.getBoundingClientRect().bottom <= innerHeight + 1) {
        const target = [...chapters].find(section => '#' + section.id === location.hash);
        active = target && target.getBoundingClientRect().top >= navbar.offsetHeight - 1
            ? target.id : 'contact';
    }

    for (const link of links.querySelectorAll('a')) {
        if (link.hash === '#' + active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
    }
    backToTop.classList.toggle('visible', hero.getBoundingClientRect().bottom < marker);
}

let chapterObserver;
function observeChapters() {
    // IntersectionObserver margins use the root width for percentages, even vertically.
    chapterObserver?.disconnect();
    const top = navbar.offsetHeight + 50;
    const bottom = Math.max(0, innerHeight - top - 2);
    chapterObserver = new IntersectionObserver(highlightChapter, {
        rootMargin: '-' + top + 'px 0px -' + bottom + 'px 0px'
    });
    chapters.forEach(section => chapterObserver.observe(section));
    highlightChapter();
}

observeChapters();
window.addEventListener('resize', observeChapters);
window.addEventListener('hashchange', highlightChapter);
new IntersectionObserver(highlightChapter, { rootMargin: '0px 0px 1px', threshold: 1 }).observe(footer);
const traceObserver = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        traceObserver.disconnect();
    }
});
traceObserver.observe(document.getElementById('trace-demo'));

// Scroll snapping supports touch, while the buttons and arrows also work on desktop.
function slideIndex(slides) {
    const index = Math.round(slides.scrollLeft / slides.clientWidth) || 0;
    return Math.max(0, Math.min(index, slides.children.length - 1));
}

function updateCaption(gallery) {
    const slides = gallery.querySelector('.slides');
    const index = slideIndex(slides);
    const count = gallery.querySelector('.count');
    const position = (index + 1) + ' / ' + slides.children.length;
    const caption = gallery.querySelector('.caption');
    const alt = slides.children[index].querySelector('img').alt;
    if (caption.textContent !== alt) caption.textContent = alt;
    if (count.textContent !== position) count.textContent = position;
}

function connectArrows(container, move) {
    container.querySelector('.prev').addEventListener('click', () => move(-1));
    container.querySelector('.next').addEventListener('click', () => move(1));
    container.addEventListener('keydown', event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        move(event.key === 'ArrowLeft' ? -1 : 1);
    });
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
galleries.forEach(gallery => {
    const slides = gallery.querySelector('.slides');
    slides.addEventListener('scroll', () => updateCaption(gallery), { passive: true });
    connectArrows(gallery, step => {
        const length = slides.children.length;
        const index = (slideIndex(slides) + step + length) % length;
        if (slides.contains(document.activeElement)) slides.children[index].focus({ preventScroll: true });
        slides.scrollTo({
            left: slides.clientWidth * index,
            behavior: reducedMotion.matches ? 'instant' : 'smooth'
        });
    });
});

// Without dialog support the links still open the original files.
const viewer = document.getElementById('viewer');
const fullImage = viewer.querySelector('img');
const stage = viewer.querySelector('.viewer-stage');
const zoom = viewer.querySelector('.zoom');
let frames = [];
let frameIndex = 0;

function showFrame(step) {
    zoom.setAttribute('aria-pressed', 'false');
    frameIndex = (frameIndex + step + frames.length) % frames.length;
    const image = frames[frameIndex];
    fullImage.src = image.src;
    fullImage.alt = image.alt;
    viewer.querySelector('.caption').textContent = image.alt;
    viewer.querySelectorAll('.viewer-controls button').forEach(button => {
        button.hidden = frames.length === 1;
    });
}

if (viewer.showModal) {
    document.querySelectorAll('.preview').forEach(link => {
        link.setAttribute('aria-haspopup', 'dialog');
        link.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            const image = link.querySelector('img');
            const group = link.closest('.slides, .research-figures');
            frames = group ? [...group.querySelectorAll('img')] : [image];
            frameIndex = frames.indexOf(image);
            showFrame(0);
            viewer.showModal();
        });
    });
    connectArrows(viewer, showFrame);
    zoom.addEventListener('click', event => {
        if (zoom.getAttribute('aria-pressed') === 'true') {
            zoom.setAttribute('aria-pressed', 'false');
            return;
        }
        // Keep the tapped detail in view. Keyboard activation zooms into the centre.
        const rect = fullImage.getBoundingClientRect();
        const x = event.detail ? (event.clientX - rect.left) / rect.width : 0.5;
        const y = event.detail ? (event.clientY - rect.top) / rect.height : 0.5;
        zoom.style.setProperty('--zoom-width', Math.max(rect.width * 2, fullImage.naturalWidth) + 'px');
        zoom.setAttribute('aria-pressed', 'true');
        stage.scrollLeft = x * fullImage.width - stage.clientWidth / 2;
        stage.scrollTop = y * fullImage.height - stage.clientHeight / 2;
    });
    viewer.addEventListener('close', () => {
        const link = frames[frameIndex].closest('.preview');
        const slides = link.closest('.slides');
        if (slides) {
            slides.scrollLeft = frameIndex * slides.clientWidth;
            link.focus({ preventScroll: true });
        }
    });
    viewer.querySelector('.close').addEventListener('click', () => viewer.close());
    viewer.addEventListener('click', event => {
        if (event.target === viewer) viewer.close();
    });
}
