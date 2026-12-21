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
document.querySelectorAll('h2, #about p, article').forEach(el => reveals.observe(el));
