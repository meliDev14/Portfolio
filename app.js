const hero = document.querySelector('#home');
const curves = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
curves.setAttribute('viewBox', '0 0 500 440');
curves.setAttribute('class', 'waves');
curves.setAttribute('aria-hidden', 'true');
for (let i = 0; i < 16; i++) {
  const line = document.createElementNS(curves.namespaceURI, 'path');
  line.setAttribute('d', `M${20+i*12} -5 C 320 ${50+i*5}, 205 ${375-i*14}, 510 ${425-i*7}`);
  line.setAttribute('pathLength', '1');
  curves.append(line);
}
hero.append(curves, curves.cloneNode(true));

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let scrollEngine;
function configureScroll() {
  scrollEngine?.destroy();
  scrollEngine = null;
  if (!reducedMotion.matches && window.Lenis) {
    scrollEngine = new Lenis({ autoRaf: true, anchors: true, lerp: 0.115 });
  }
}
configureScroll();
reducedMotion.addEventListener('change', configureScroll);

// Keep the reading area sharp and soften text near either viewport edge.
const scrollText = document.querySelectorAll(
  'nav, h1, h2, h3, p, .intro, .actions, .base span, .tabs, .details ul, .details div, footer a'
);
let blurFrame = 0;
let blurTimer;
function clearBlur() {
  cancelAnimationFrame(blurFrame);
  blurFrame = 0;
  scrollText.forEach(el => el.style.removeProperty('--scroll-blur'));
}
function updateBlur() {
  blurFrame = 0;
  const height = window.innerHeight;
  const band = Math.min(100, height * .13);
  const amounts = Array.from(scrollText, el => {
    const rect = el.getBoundingClientRect();
    if (!rect.height || rect.bottom <= 0 || rect.top >= height) return 0;
    const distance = Math.min(rect.top, height - rect.bottom);
    return 1.5 * Math.min(1, Math.max(0, (band - distance) / (band + rect.height * .45)));
  });
  scrollText.forEach((el, i) => {
    if (amounts[i]) el.style.setProperty('--scroll-blur', amounts[i].toFixed(1) + 'px');
    else el.style.removeProperty('--scroll-blur');
  });
}
window.addEventListener('scroll', () => {
  if (reducedMotion.matches) return;
  if (!blurFrame) blurFrame = requestAnimationFrame(updateBlur);
  clearTimeout(blurTimer);
  blurTimer = setTimeout(clearBlur, 100);
}, { passive: true });
reducedMotion.addEventListener('change', clearBlur);

const reveals = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const element = entry.target;
    reveals.unobserve(element);
    if (reducedMotion.matches || element.matches(':focus-within')) continue;
    element.animate([
      { opacity: 0, transform: 'translateY(22px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], {
      duration: 750,
      delay: element.matches('#about p') ? 100 : 0,
      easing: 'cubic-bezier(.2,.75,.2,1)',
      fill: 'backwards'
    });
  }
});
document.querySelectorAll('h2, #about p, .files').forEach(el => reveals.observe(el));


const tabs = [...document.querySelectorAll('.file-tabs button')];
const files = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
let current = 0;


function openFile(next) {
  if (next === current) return;
  tabs[current].setAttribute('aria-pressed', 'false');
  files[current].inert = true;
  current = next;
  tabs[current].setAttribute('aria-pressed', 'true');
  files[current].inert = false;

}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => openFile(index));
  tab.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const next = (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    tabs[next].focus();
    openFile(next);
  });
});

