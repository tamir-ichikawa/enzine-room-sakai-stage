const controls = document.querySelector('.controls');
const watchEntry = 'IntersectionObserver' in window
  ? new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('seen');
          watchEntry.unobserve(entry.target);
        }
      }
    }, { threshold: 0.15 })
  : null;

document.querySelectorAll('.course-entry, .lunch-menu').forEach(element => watchEntry?.observe(element));

function setToolbarHeight() {
  document.documentElement.style.setProperty('--toolbar-height', controls.offsetHeight + 'px');
}
setToolbarHeight();
new ResizeObserver(setToolbarHeight).observe(controls);

function fitPreview(frame) {
  const height = Math.ceil(frame.contentDocument?.querySelector('main')?.getBoundingClientRect().height || 0);
  if (height > 0 && frame.height !== String(height)) frame.height = String(height);
}

const currentPage = new URL('../revised/', location.href);

// Render published B sections with their own stylesheet and native disclosure controls.
function insertCurrent(host, source) {
  const section = source.querySelector('#' + host.dataset.section)?.cloneNode(true);
  if (!section) return;
  if (section.id === 'terms') {
    section.querySelectorAll('.support-board > :not(.food-feature), .terms-more').forEach(el => el.remove());
  }
  const frame = document.createElement('iframe');
  frame.title = '今のB案・' + host.closest('.topic').querySelector('h2').textContent;
  const css = [...source.querySelectorAll('link[rel=stylesheet]')].map(el => el.outerHTML).join('');
  const icons = source.querySelector('.icon-library')?.outerHTML || '';
  const script = source.querySelector('script[src$="motion.js"]')?.outerHTML || '';
  frame.addEventListener('load', () => {
    const inner = frame.contentDocument?.querySelector('main');
    if (!inner) return;
    new ResizeObserver(() => fitPreview(frame)).observe(inner);
    fitPreview(frame);
    host.querySelector('a').hidden = true;
    const target = document.getElementById(location.hash.slice(1));
    if (target?.classList.contains('topic') && !document.documentElement.dataset.interacted) {
      target.scrollIntoView({ block: 'start' });
    }
  }, { once: true });
  frame.srcdoc = `<!doctype html><html lang="ja"><head><meta charset="utf-8"><base href="${currentPage.href}">${css}
    <style>html{overflow:hidden}</style>${script}</head><body class="stage">${icons}<main>${section.outerHTML}</main></body></html>`;
  host.append(frame);
}

async function loadCurrent() {
  try {
    const response = await fetch(currentPage);
    if (!response.ok) return;
    const source = document.createElement('template');
    source.innerHTML = await response.text();
    document.querySelectorAll('.live-sample').forEach(host => insertCurrent(host, source.content));
  } catch {
    // Each section already links to the standalone B page if its preview is unavailable.
  }
}
['pointerdown','keydown','wheel'].forEach(type => {
  window.addEventListener(type, () => { document.documentElement.dataset.interacted = 'true'; }, { once: true, passive: true });
});
loadCurrent();
