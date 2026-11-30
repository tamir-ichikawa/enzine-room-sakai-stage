const courses = [
  {
    "name": "動画編集",
    "action": "映像をつなぐ。",
    "desc": "カット編集や字幕、BGMの入れ方を学びます。",
    "src": "../assets/v1/video.webp",
    "alt": "動画編集ソフトを開いたパソコン"
  },
  {
    "name": "ナレーション",
    "action": "声を録る。",
    "desc": "発声や滑舌を練習して、アフレコやナレーションを収録します。",
    "src": "../assets/v1/voice.webp",
    "alt": "収録用のマイクとモニター"
  },
  {
    "name": "イラスト",
    "action": "線を描く。",
    "desc": "線を描いて色を塗り、オリジナルのキャラクターづくりを目指します。",
    "src": "../assets/v1/illustration.webp",
    "alt": "ペンを使ってタブレットに絵を描く手元"
  },
  {
    "name": "ボカロ",
    "action": "曲をつくる。",
    "desc": "音楽制作ソフトで作曲や編曲を学び、ボカロの楽曲づくりを目指します。",
    "src": "../revised/vocaloid-keys.webp",
    "alt": "鍵盤を弾く手元"
  },
  {
    "name": "デザイン",
    "action": "文字と色を組む。",
    "desc": "Illustratorなどを使って、ロゴや名刺、チラシをつくります。",
    "src": "../revised/design-proofs.webp",
    "alt": "机に並んだ配色見本と印刷物"
  },
  {
    "name": "軽作業",
    "action": "ひとつずつ、封入する。",
    "desc": "シール貼りや封入、商品の検品に取り組みます。",
    "src": "../assets/v1/work.webp",
    "alt": "机の上で手作業をする様子"
  }
];

const controls = document.querySelector('.controls');
const topics = [...document.querySelectorAll('.topic')];
const modeButtons = [...document.querySelectorAll('[data-mode]')];
const courseButtons = [...document.querySelectorAll('.choice')];
const sample = document.querySelector('.course-sample');
const meal = document.querySelector('.lunch-menu');

function restart(element, className) {
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
}

function animateOnEntry(element, className, target = element) {
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      restart(element, className);
      observer.disconnect();
    }
  }, { threshold: 0.2 });
  observer.observe(target);
}

courseButtons.forEach((button, index) => {
  button.addEventListener('click', () => {
    const course = courses[index];
    courseButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    const photo = document.getElementById('work-photo');
    photo.src = course.src;
    photo.alt = course.alt;
    document.getElementById('work-action').textContent = course.action;
    document.getElementById('description').textContent = course.desc;
    document.getElementById('status').textContent = course.name + '。' + course.action + course.desc;
    restart(sample, 'ink');
  });
});
document.getElementById('replay-course').addEventListener('click', () => restart(sample, 'ink'));
document.getElementById('replay-meal').addEventListener('click', () => restart(meal, 'seen'));
animateOnEntry(sample, 'ink', document.querySelector('.course-frame'));
animateOnEntry(meal, 'seen');

function setToolbarHeight() {
  document.documentElement.style.setProperty('--toolbar-height', controls.offsetHeight + 'px');
}
setToolbarHeight();
new ResizeObserver(setToolbarHeight).observe(controls);

function fitPreview(frame) {
  const height = Math.ceil(frame.contentDocument?.querySelector('main')?.getBoundingClientRect().height || 0);
  if (height > 0 && frame.height !== String(height)) frame.height = String(height);
}

modeButtons.forEach(button => {
  button.addEventListener('click', () => {
    const mode = button.dataset.mode;
    if (mode === document.body.dataset.view) return;
    const toolbar = controls.getBoundingClientRect();
    let active;
    let largest = 0;
    for (const topic of topics) {
      const rect = topic.getBoundingClientRect();
      const visible = Math.min(rect.bottom, innerHeight) - Math.max(rect.top, toolbar.bottom);
      if (visible > largest) {
        active = topic;
        largest = visible;
      }
    }
    document.body.dataset.view = mode;
    modeButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    if (mode === 'before') document.querySelectorAll('.live-sample iframe').forEach(fitPreview);
    if (toolbar.top <= 1 && active) active.scrollIntoView({ block: 'start' });
  });
});
document.documentElement.classList.add('js');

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
