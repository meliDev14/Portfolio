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

// Fine postmark lines behind the project stamps.
const postmark = curves.cloneNode(false);
postmark.setAttribute('class', 'postmark');
postmark.setAttribute('viewBox', '0 0 500 200');
postmark.setAttribute('preserveAspectRatio', 'none');
for (let i = 0; i < 9; i++) {
  const line = document.createElementNS(postmark.namespaceURI, 'path');
  line.setAttribute('d', `M0 ${115 + i * 6} C135 ${-30 + i * 13}, 345 ${240 - i * 3}, 500 ${38 + i * 8}`);
  postmark.append(line);
}
for (const [x, y, size] of [[76, 46, 1], [97, 31, .42], [427, 160, .72]]) {
  const star = document.createElementNS(postmark.namespaceURI, 'path');
  star.setAttribute('d', 'M0 -17 Q1 -1 13 0 Q1 1 0 17 Q-1 1 -13 0 Q-1 -1 0 -17');
  star.setAttribute('transform', `translate(${x} ${y}) scale(${size})`);
  star.setAttribute('class', 'spark');
  postmark.append(star);
}
document.querySelectorAll('#projects article').forEach(project => {
  project.prepend(postmark.cloneNode(true));
});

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
