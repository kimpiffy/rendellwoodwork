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
const wordmark = $('wordmark');
const wordmarkTitle = wordmark.querySelector('h1');
const wordmarkSubtitle = wordmark.querySelector('p');
const wordmarkTitleText = document.createRange();
wordmarkTitleText.selectNodeContents(wordmarkTitle);
const bannerWordmarks = [...document.querySelectorAll('.wordmark-small .wordmark-text')];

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
  bannerWordmarks.forEach(wordmarkElement => {
    const title = wordmarkElement.querySelector('.wordmark-title');
    const subtitle = wordmarkElement.querySelector('.wordmark-subtitle');
    subtitle.style.scale = '1';

    const subtitleWidth = subtitle.getBoundingClientRect().width;
    const targetWidth = title.getBoundingClientRect().width;
    subtitle.style.scale = `${targetWidth / subtitleWidth}`;
  });
}

function fitWordmarks() {
  fitWordmarkSubtitle();
  fitBannerWordmarks();
}

fitWordmarks();
window.addEventListener('resize', fitWordmarks);

let lastScrollY = window.scrollY;
let scrollingDown = false;
let heroInView = true;
const cueElement = $('cue');
const heroElement = $('top');
const headerElement = document.querySelector('.site-header');
let heroDismissed = false;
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
  const startTime = performance.now();
  const duration = 600;
  const pageContent = document.querySelector('.page-content');

  pageContent.style.transition = 'none';
  pageContent.style.opacity = '0';
  void pageContent.offsetHeight;
  pageContent.style.transition = 'opacity 0.6s ease';
  pageContent.style.opacity = '1';

  heroElement.classList.add('is-dismissed');
  heroElement.setAttribute('aria-hidden', 'true');
  scrollingDown = false;
  heroInView = false;
  updateCueVisibility();

  function animateScroll(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    window.scrollTo(0, startScroll * (1 - progress));

    if (progress < 1) {
      requestAnimationFrame(animateScroll);
      return;
    }

    setTimeout(() => {
      const introSection = document.querySelector('.intro-section');
      const introTop = introSection.getBoundingClientRect().top + window.scrollY - 76;
      window.scrollTo(0, introTop);

      setTimeout(() => {
        scrollLocked = false;
      }, 1000);
    }, 300);
  }

  requestAnimationFrame(animateScroll);
}

window.addEventListener('scroll', () => {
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

if ('IntersectionObserver' in window) {
  const heroObserver = new IntersectionObserver(([entry]) => {
    heroInView = entry.isIntersecting;
    updateCueVisibility();
  }, { threshold: 0 });
  heroObserver.observe(heroElement);
}
