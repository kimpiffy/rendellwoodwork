const menuButton = document.querySelector('.menu-toggle');
const primaryNav = document.querySelector('.primary-nav');
const mobileMenu = matchMedia('(max-width: 760px)');

document.documentElement.classList.add('has-js');

function setMenuOpen(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  primaryNav.hidden = mobileMenu.matches && !open;
}

setMenuOpen(false);

menuButton.addEventListener('click', () => {
  setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true');
});

primaryNav.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link) return;
  if (link.hasAttribute('data-placeholder')) event.preventDefault();
  setMenuOpen(false);
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
    menuButton.focus();
  }
});

mobileMenu.addEventListener('change', () => setMenuOpen(false));

const revealItems = [...document.querySelectorAll('.reveal')];
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });
  revealItems.forEach(item => revealObserver.observe(item));
} else {
  revealItems.forEach(item => item.classList.add('is-visible'));
}

document.querySelector('#copyright-year').textContent = new Date().getFullYear();

const contactForm = document.querySelector('#contact-form');
const formStatus = document.querySelector('#form-status');

contactForm.addEventListener('submit', event => {
  event.preventDefault();
  formStatus.textContent = 'Your details are ready. Email delivery will be connected before publication.';
  contactForm.reset();
});
