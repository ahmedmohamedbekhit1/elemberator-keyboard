const toggle = document.querySelector('#language');
toggle.hidden = false;
document.querySelector('.picker').hidden = false;
const englishTitle = document.title;
function language(ar) {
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
    document.querySelector('#preview').src = 'assets/' + theme.dataset.image + '.png';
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
