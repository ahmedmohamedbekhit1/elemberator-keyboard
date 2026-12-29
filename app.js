const toggle = document.querySelector('#language');
toggle.hidden = false;
document.querySelector('.picker').hidden = false;
const englishTitle = document.title;
function language(ar) {
  document.querySelector('#qr').src = ar ? 'assets/install-ar.png' : 'assets/install-en.png';
  document.documentElement.lang = ar ? 'ar' : 'en';
  document.documentElement.dir = ar ? 'rtl' : 'ltr';
  document.title = ar ? 'ElEmberator Keyboard · لوحة مفاتيح عربية وفرانكو لأندرويد' : englishTitle;
  toggle.lang = ar ? 'en' : 'ar';
  toggle.lastElementChild.textContent = ar ? 'English' : 'العربية';
  for (const el of document.querySelectorAll('[data-ar]')) {
    el.dataset.en = el.dataset.en || el.textContent;
    el.textContent = ar ? el.dataset.ar : el.dataset.en;
  }
  for (const el of document.querySelectorAll('[data-ar-label]')) {
    el.dataset.enLabel = el.dataset.enLabel || el.getAttribute('aria-label');
    el.setAttribute('aria-label', ar ? el.dataset.arLabel : el.dataset.enLabel);
  }
  for (const image of document.querySelectorAll('[data-ar-alt]')) {
    image.dataset.enAlt = image.dataset.enAlt || image.alt;
    image.alt = ar ? image.dataset.arAlt : image.dataset.enAlt;
  }
}
const url = new URL(location.href);
language((url.searchParams.get('lang') || navigator.language).startsWith('ar'));
toggle.onclick = () => {
  language(document.documentElement.lang !== 'ar');
  const current = new URL(location.href);
  current.searchParams.set('lang', document.documentElement.lang);
  history.replaceState(null, '', current);
};
const themes = document.querySelectorAll('#themes button');
for (const theme of themes) {
  theme.onclick = () => {
    document.querySelector('.showcase').dataset.skin = theme.dataset.image;

    for (const option of themes) option.setAttribute('aria-pressed', String(option === theme));
  };
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const phrases = document.querySelectorAll('.suggestions button');
const bubble = document.querySelector('.bubble');
const result = document.querySelector('#franco');
let typing;
function showPhrase(button) {
  clearInterval(typing);
  for (const item of phrases) item.setAttribute('aria-pressed', String(item === button));
  const word = button.dataset.franco;
  bubble.textContent = button.textContent + ' ' + button.dataset.emoji;
  result.textContent = word;
  if (reduced.matches) return;
  const keycaps = document.querySelectorAll('.letterRow span');
  for (const key of keycaps) {
    if (key.lastChild.textContent === button.textContent[0]) {
      key.classList.add('flash');
      setTimeout(() => key.classList.remove('flash'), 320);
    }
  }
  if (bubble.animate) bubble.animate([{transform:'translateY(5px)',opacity:.5},{transform:'none',opacity:1}],{duration:260});
  let position = 1;
  result.textContent = word.slice(0,position);
  typing = setInterval(() => {
    result.textContent = word.slice(0,++position);
    if (position >= word.length) clearInterval(typing);
  },65);
}
for (const button of phrases) button.onclick = () => showPhrase(button);
const slides = document.querySelectorAll('.slide');
const tabs = document.querySelectorAll('.tourNav button');
let currentSlide = 0;
function selectSlide(index) {
  currentSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    slide.hidden = i !== currentSlide;
    tabs[i].setAttribute('aria-pressed', String(i === currentSlide));
  });
}
tabs.forEach((tab,i) => tab.onclick = () => selectSlide(i));
document.querySelector('#back').onclick = () => selectSlide(currentSlide - 1);
document.querySelector('#next').onclick = () => selectSlide(currentSlide + 1);
selectSlide(0);
if ('IntersectionObserver' in window && !reduced.matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealing');
        reveal.unobserve(entry.target);
      }
    }
  }, {threshold: 0.12});
  document.querySelectorAll('.tourhead, article, .panel').forEach(el => reveal.observe(el));
}
const font = document.querySelector('#typeface');
font.onchange = () => document.documentElement.style.setProperty('--keyFont', font.value);
const mode = document.querySelector('#mode');
const preference = matchMedia('(prefers-color-scheme: dark)');
let chosen;
try { chosen = localStorage.getItem('appearance'); } catch {}
function appearance() {
  const dark = chosen ? chosen === 'dark' : preference.matches;
  document.documentElement.dataset.mode = dark ? 'dark' : 'light';
  mode.setAttribute('aria-pressed', String(dark));
  document.querySelector('meta[name="theme-color"]').content = dark ? '#091619' : '#f1f6f6';
  for (const image of document.querySelectorAll('[data-screen]')) {
    image.src = 'assets/' + image.dataset.screen + (dark ? '-dark' : '-light') + '.png';
  }
}
mode.hidden = false;
mode.onclick = () => {
  chosen = document.documentElement.dataset.mode === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('appearance', chosen); } catch {}
  appearance();
};
preference.addEventListener('change', appearance);
appearance();
const strip = document.querySelector('.filmstrip');
const allFrames = [...strip.querySelectorAll('button')];
let frames = allFrames;
const filters = document.querySelector('.filters');
filters.hidden = false;
function selectCategory(category) {
  for (const button of filters.children) button.setAttribute('aria-pressed',String(button.dataset.filter === category));
  for (const frame of allFrames) frame.hidden = category !== 'all' && category !== frame.dataset.category;
  frames = allFrames.filter(frame => !frame.hidden);
  strip.scrollLeft = 0;
  updateArrows();
}
for (const filter of filters.children) filter.onclick = () => selectCategory(filter.dataset.filter);
function updateArrows() {
  const offset = Math.abs(strip.scrollLeft);
  document.querySelector('#earlier').disabled = offset < 2;
  document.querySelector('#later').disabled = offset + strip.clientWidth >= strip.scrollWidth - 2;
}
strip.addEventListener('scroll',updateArrows,{passive:true});
new ResizeObserver(updateArrows).observe(strip);

const viewer = document.querySelector('#viewer');
const rtl = () => document.documentElement.dir === 'rtl';
let frameIndex = 0;
function viewFrame(index) {
  frameIndex = (index + frames.length) % frames.length;
  const screen = frames[frameIndex];
  const title = screen.querySelector('span').textContent;
  document.querySelector('#caption').textContent = title;
  document.querySelector('#position').textContent = (frameIndex + 1) + ' / ' + frames.length;
  const large = document.querySelector('#large');
  large.alt = title;
  large.src = screen.querySelector('img').src;
}
allFrames.forEach(screen => screen.onclick = () => {
  viewFrame(frames.indexOf(screen));
  viewer.showModal();
});
document.querySelector('#dismiss').onclick = () => viewer.close();
document.querySelector('#prevShot').onclick = () => viewFrame(frameIndex - 1);
document.querySelector('#nextShot').onclick = () => viewFrame(frameIndex + 1);
viewer.onkeydown = event => {
  if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  viewFrame(frameIndex + ((event.key === 'ArrowLeft') === rtl() ? 1 : -1));
};
function moveStrip(step) {
  const width = frames[0].offsetWidth + 20;
  const increment = Math.max(1, Math.floor(strip.clientWidth / width));
  strip.scrollBy({left:step * (rtl() ? -1 : 1) * width * increment, behavior:reduced.matches ? 'instant' : 'smooth'});
}
document.querySelector('#earlier').onclick = () => moveStrip(-1);
document.querySelector('#later').onclick = () => moveStrip(1);
let swipeStart;
viewer.addEventListener('touchstart', e => { swipeStart = e.touches[0].clientX; }, {passive:true});
viewer.addEventListener('touchend', e => {
  const distance = e.changedTouches[0].clientX - swipeStart;
  if (Math.abs(distance) > 60) viewFrame(frameIndex + ((distance > 0) === rtl() ? 1 : -1));
}, {passive:true});

const menu = document.querySelector('#menu');
const navigation = document.querySelector('#sections');
menu.hidden = false;
function menuState(open) {
  menu.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('open', open);
}
menu.onclick = () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menuState(open);
  if (open) navigation.querySelector('a').focus();
};
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) menuState(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    menuState(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!menu.contains(event.target) && !navigation.contains(event.target)) menuState(false);
});
const sections = [...navigation.querySelectorAll('a')];
function markSection() {
  const active = sections.filter(link => document.querySelector(link.hash).getBoundingClientRect().top <= 125).pop();
  for (const link of sections) {
    if (link === active) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
document.addEventListener('scroll',markSection,{passive:true});
markSection();
const deepLink = allFrames.find(frame => location.hash === '#screen-' + frame.querySelector('img').dataset.screen);
if (deepLink) {
  document.querySelector('#gallery').scrollIntoView({behavior:'instant'});
  deepLink.click();
  viewer.addEventListener('close', () => history.replaceState(null,'','#gallery'), {once:true});
}
