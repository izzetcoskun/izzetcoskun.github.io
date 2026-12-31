// All content and file links are present in the markup without JavaScript.
(() => {
  const get = selector => document.querySelector(selector);
  const toggle = get('.toggle'), nav = get('#site-nav');
  toggle.hidden = false;
  const close = () => toggle.setAttribute('aria-expanded', 'false');
  toggle.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      close();
      toggle.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) close();
  });
  document.addEventListener('focusin', event => {
    if (!toggle.contains(event.target) && !nav.contains(event.target)) close();
  });

  const query = get('#query');
  if (!query) return;
  const compact = window.matchMedia("(max-width:620px)");
  const updateHint = () => { query.placeholder = compact.matches ? "Title or author" : "Search papers or coauthors"; };
  updateHint();
  compact.addEventListener("change", updateHint);
  const papers = [...document.querySelectorAll('.paper')];
  const year = get('#year'), more = get('.more'), reports = get('.results');
  const normalize = value => value.normalize('NFKD').replace(/\p{M}/gu,'')
    .toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const searchable = papers.map(p => normalize(p.textContent + ' ' + p.dataset.year));
  const years = [...new Set(papers.map(p => p.dataset.year))];
  years.filter(y => /^\d{4}$/.test(y)).sort().reverse().forEach(y => year.add(new Option(y,y)));
  for (const [value, label] of [['preprint','Preprints'],['forthcoming','In press'],['undated','Undated']]) {
    if (years.includes(value)) year.add(new Option(label, value));
  }
  get('.filters').hidden = false;
  const limit = 8;
  let expanded = location.hash === '#papers';
  const render = () => {
    const words = normalize(query.value).split(' ').filter(Boolean);
    const filtering = words.length > 0 || year.value;
    let matches = 0;
    papers.forEach((paper,i) => {
      const match = words.every(word => searchable[i].includes(word)) &&
        (!year.value || paper.dataset.year === year.value);
      if (match) matches++;
      paper.hidden = !match || (!filtering && !expanded && matches > limit);
    });
    reports.hidden = !filtering;
    reports.querySelector('span').textContent = matches ? matches + (matches === 1 ? ' result' : ' results') : 'No papers match these filters.';
    more.hidden = Boolean(filtering) || papers.length <= limit;
    more.textContent = expanded ? 'Show fewer papers' : 'Show all ' + papers.length + ' entries';
    more.setAttribute('aria-expanded', String(expanded));
  };
  const reset = () => { query.value = ''; year.value = ''; render(); };
  query.addEventListener('input', render);
  year.addEventListener('change', render);
  get('#clear').addEventListener('click', () => { reset(); query.focus(); });
  more.addEventListener('click', () => {
    expanded = !expanded;
    render();
    if (!expanded) get('#papers').scrollIntoView();
    else papers[limit].querySelector('a')?.focus({preventScroll:true});
  });
  nav.querySelector('[href="#papers"]').addEventListener('click', () => {
    expanded = true;
    reset();
  });
  function updateNav() {
    const pos = get('#papers').getBoundingClientRect().top;
    nav.querySelectorAll('a').forEach((link, i) => {
      if (i === (pos <= 95 ? 1 : 0)) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll',updateNav,{passive:true});
  window.addEventListener('pageshow',() => {render();updateNav();});
  render();
})();
