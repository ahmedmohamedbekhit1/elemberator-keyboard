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
  const preview = document.querySelector('#preview');
  preview.dataset.enAlt = preview.dataset.enAlt || preview.alt;
  preview.alt = ar ? preview.dataset.arAlt : preview.dataset.enAlt;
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
    document.querySelector('#preview').src = 'assets/' + theme.dataset.image + '.png';
    for (const option of themes) option.setAttribute('aria-pressed', String(option === theme));
  };
}
