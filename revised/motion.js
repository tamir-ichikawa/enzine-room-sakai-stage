// Content is visible before enhancement and remains readable throughout the animation.
const motionSetting = window.matchMedia('(prefers-reduced-motion: reduce)');
const targets = document.querySelectorAll('[data-reveal], .backed-title');
let observer;

function setMotion() {
  observer?.disconnect();
  if (motionSetting.matches || !('IntersectionObserver' in window)) return;
  observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('entered');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.06 });
  for (const element of targets) {
    if (!element.classList.contains('entered')) observer.observe(element);
  }
}
setMotion();
motionSetting.addEventListener('change', setMotion);
