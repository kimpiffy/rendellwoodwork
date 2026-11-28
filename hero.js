if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}

function resetScrollToTop() {
  const rootStyle = document.documentElement.style;
  rootStyle.scrollBehavior = 'auto';
  window.scrollTo(0, 0);
  requestAnimationFrame(() => rootStyle.removeProperty('scroll-behavior'));
}

resetScrollToTop();

const $ = id => document.getElementById(id);
const em = $('emblem');
const whole = $('whole');
const pieces = $('pieces');
const segments = [...document.querySelectorAll('.piece')];
const layers = ['char', 'haloLayer', 'hot', 'gold'].map($);
const total = 8;
const introStorageKey = 'rendellwoodcraft-intro-seen';
const light = $('light');
const wordmarkTitle = $('wordmark').querySelector('h1');
const wordmarkSubtitle = $('wordmark').querySelector('p');
const bannerWordmarks = [...document.querySelectorAll('.wordmark-small .wordmark-text')];
const wordmarkTitleText = document.createRange();
wordmarkTitleText.selectNodeContents(wordmarkTitle);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const preview = new URLSearchParams(location.search).has('render');
let introSeen = localStorage.getItem(introStorageKey) === 'true';
let time = introSeen || reducedMotion ? total : 0;
let last = 0;
let playing = time < total;

function fitWordmarkSubtitle() {
  wordmarkSubtitle.style.left = '0px';
  const scale = Number.parseFloat(getComputedStyle(wordmarkSubtitle).scale);
  const unscaledWidth = wordmarkSubtitle.getBoundingClientRect().width / scale;
  const subtitleFontSize = Number.parseFloat(getComputedStyle(wordmarkSubtitle).fontSize);
  const targetWidth = wordmarkTitle.getBoundingClientRect().width - subtitleFontSize;
  wordmarkSubtitle.style.scale = `${targetWidth / unscaledWidth}`;

  const titleTextBounds = wordmarkTitleText.getBoundingClientRect();
  const subtitleBounds = wordmarkSubtitle.getBoundingClientRect();
  const titleTextCenter = titleTextBounds.left + titleTextBounds.width / 2;
  const subtitleCenter = subtitleBounds.left + subtitleBounds.width / 2;
  wordmarkSubtitle.style.left = `${titleTextCenter - subtitleCenter}px`;
}

function fitBannerWordmarks() {
  bannerWordmarks.forEach(wordmark => {
    const title = wordmark.querySelector('.wordmark-title');
    const subtitle = wordmark.querySelector('.wordmark-subtitle');
    subtitle.style.scale = '1';

    const subtitleWidth = subtitle.getBoundingClientRect().width;
    const subtitleFontSize = Number.parseFloat(getComputedStyle(subtitle).fontSize);
    const targetWidth = title.getBoundingClientRect().width;
    subtitle.style.scale = `${targetWidth / subtitleWidth}`;
  });
}

fitWordmarkSubtitle();
fitBannerWordmarks();
window.addEventListener('resize', () => {
  fitWordmarkSubtitle();
  fitBannerWordmarks();
});

let lastScrollY = window.scrollY;
let scrollingDown = false;
let heroInView = true;
const cueElement = $('cue');
const heroElement = $('top');
const headerElement = document.querySelector('.site-header');
let heroDismissed = false;
let preventScrollAboveHero = false;
let isScrolling = false;
let scrollLocked = false;

function updateCueVisibility() {
  cueElement.classList.toggle('is-scroll-hidden', scrollingDown || !heroInView);
}

function dismissHeroWhenHeaderReachesTop() {
  if (heroDismissed || headerElement.getBoundingClientRect().top > 0) {
    return;
  }

  heroDismissed = true;
  scrollLocked = true;
  const startScroll = window.scrollY;
  const targetScroll = 0;
  const startTime = performance.now();
  const duration = 600;
  const pageContent = document.querySelector('.page-content');
  
  // Instantly make content invisible (no transition)
  pageContent.style.transition = 'none';
  pageContent.style.opacity = '0';
  
  // Force reflow to apply the instant opacity change
  void pageContent.offsetHeight;
  
  // Now enable transition and fade in
  pageContent.style.transition = 'opacity 0.6s ease';
  pageContent.style.opacity = '1';
  
  heroElement.classList.add('is-dismissed');
  heroElement.setAttribute('aria-hidden', 'true');
  scrollingDown = false;
  heroInView = false;
  updateCueVisibility();
  
  // Scroll up smoothly during the transition
  function animateScroll(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const currentScroll = startScroll + (targetScroll - startScroll) * progress;
    window.scrollTo(0, currentScroll);
    
    if (progress < 1) {
      requestAnimationFrame(animateScroll);
    } else {
      // After animation, wait and then position to show Bryce properly
      setTimeout(() => {
        const introSection = document.querySelector('.intro-section');
        const introTop = introSection.getBoundingClientRect().top + window.scrollY - 76;
        window.scrollTo(0, introTop);
        
        // Lock scroll for 1 more second after positioning
        setTimeout(() => {
          scrollLocked = false;
        }, 1000);
      }, 300);
    }
  }
  
  requestAnimationFrame(animateScroll);
}

function keepHeaderAtTopAfterHeroDismissal() {
  if (!heroDismissed) {
    return;
  }

  // The hero is collapsing with transition, let it happen naturally
  // Don't interfere with scroll
}

window.addEventListener('scroll', () => {
  // Prevent scrolling while locked
  if (scrollLocked) {
    window.scrollTo(0, 0);
    return;
  }
  
  const scrollY = window.scrollY;
  if (scrollY !== lastScrollY) {
    scrollingDown = scrollY > lastScrollY;
    lastScrollY = scrollY;
    updateCueVisibility();
  }
  
  dismissHeroWhenHeaderReachesTop();
}, { passive: true });

window.addEventListener('pageshow', event => {
  if (!event.persisted) {
    return;
  }

  heroDismissed = false;
  heroElement.classList.remove('is-dismissed');
  heroElement.removeAttribute('aria-hidden');
  scrollingDown = false;
  heroInView = true;
  lastScrollY = 0;
  resetScrollToTop();
  updateCueVisibility();
});

window.addEventListener('resize', () => {
  fitWordmarkSubtitle();
  fitBannerWordmarks();
});

if ('IntersectionObserver' in window) {
  const heroObserver = new IntersectionObserver(([entry]) => {
    heroInView = entry.isIntersecting;
    updateCueVisibility();
  }, { threshold: 0 });
  heroObserver.observe($('top'));
}

const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => {
  x = clamp(x);
  return x * x * (3 - 2 * x);
};
const phase = (t, a, b) => ease((t - a) / (b - a));

function render(t) {
  const split = phase(t, 0.55, 2.9);
  const out = phase(t, 3, 4.5);
  em.setAttribute('opacity', 1 - out);
  em.setAttribute('transform', 'rotate(0 400 400)');
  const breakApart = phase(t, 0.55, 0.85);
  whole.setAttribute('opacity', 1 - breakApart);
  pieces.setAttribute('opacity', breakApart);
  segments.forEach(segment => {
    const angle = Number(segment.dataset.angle);
    const distance = split * 14;
    segment.setAttribute(
      'transform',
      `translate(${Math.cos(angle) * distance} ${Math.sin(angle) * distance})`,
    );
  });

  const glow = phase(t, 0.55, 2.9);
  layers[0].setAttribute('opacity', 1 - glow);
  layers[1].setAttribute('opacity', glow * 0.8);
  layers[2].setAttribute('opacity', glow);
  layers[3].setAttribute('opacity', glow);

  const spread = phase(t, 1.9, 2.8);
  light.style.opacity = phase(t, 2.3, 3);
  light.style.setProperty('--inner', `${spread * 145}%`);
  light.style.setProperty('--outer', `${spread * 145 + 18}%`);

  const wordmark = phase(t, 3, 3.65);
  $('wordmark').style.opacity = wordmark;
  $('wordmark').style.setProperty('--entrance-shift', `${(1 - wordmark) * 12}px`);
  const cue = phase(t, 3.7, 4.3);
  $('cue').style.opacity = cue;
  $('cue').style.setProperty('--cue-shift', `${(1 - cue) * 8}px`);
  $('cue').style.pointerEvents = t >= 4.1 ? 'auto' : 'none';
  document.body.classList.toggle('finished', t >= 4.3);
  if (t >= 4.3 && !introSeen) {
    localStorage.setItem(introStorageKey, 'true');
    introSeen = true;
  }
}

function tick(now) {
  if (!last) last = now;
  if (playing) {
    time = Math.min(total, time + (now - last) / 1000);
    render(time);
    if (time >= total) {
      playing = false;
    }
  }
  last = now;
  if (playing) requestAnimationFrame(tick);
}

if (preview) {
  document.body.classList.add('preview');
}
render(time);
if (!preview && playing) requestAnimationFrame(tick);
