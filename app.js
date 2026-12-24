'use strict';
(() => {
  const $ = s => document.querySelector(s);
  const welcome = $('#welcome');
  const details = $('#book-dialog');
  const params = new URLSearchParams(location.search);
  const validLanguage = v => v === 'en' || v === 'es';
  let saved;
  try { saved = localStorage.getItem('daniel-language'); } catch (_) { /* Private browsing may disable storage. */ }
  let language = validLanguage(params.get('lang')) ? params.get('lang') : validLanguage(saved) ? saved : 'en';
  let filter = 'all';
  let activeBook = null;
  const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const t = key => window.COPY[language][key];
  function category(book) { return t(book.category === 'faith' ? 'categoryFaith' : 'categoryStories'); }
  function bookLanguage(book) { return t(book.language === 'en' ? 'bookLanguageEn' : book.language === 'es' ? 'bookLanguageEs' : 'bookLanguageUnknown'); }
  function purchaseLinks(book) {
    const links = [{url:book.amazon,label:t('amazon')}];
    if (book.publisher) links.push({url:book.publisher,label:book.publisherLabel});
    return `<div class="purchase-links">${links.map(link => `<a href="${escapeHTML(link.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHTML(link.label + ' — ' + book.title + ' (' + t('opensNew') + ')')}">${escapeHTML(link.label)} <span aria-hidden="true">↗</span></a>`).join('')}</div>`;
  }
  function protectImages(root) {
    root.querySelectorAll('img').forEach(img => {
      img.addEventListener('error', () => {
        const parent = img.parentElement;
        if (parent.querySelector('.image-error')) return;
        img.style.display = 'none';
        const fallback = document.createElement('span');
        fallback.className = 'image-error';
        fallback.textContent = `${t('coverMissing')} — ${img.alt}`;
        fallback.style.cssText = 'font-size:12px;max-width:220px;text-align:center;padding:20px';
        parent.appendChild(fallback);
      }, {once:true});
    });
  }
  function renderBooks() {
    const books = window.BOOKS.filter(book => filter === 'all' || book.category === filter);
    $('#book-count').textContent = `${books.length} ${t('count')}`;
    $('#book-grid').innerHTML = books.map(book => `<article class="book-card">
      <button class="book-display" type="button" data-book="${book.id}" aria-label="${escapeHTML(t('details') + ': ' + book.title)}"><span class="book-tag">${book.year}</span><img src="${escapeHTML(book.cover)}" alt="${escapeHTML(t('cover') + ' ' + book.title)}" loading="lazy" width="180" height="270"><span class="book-open" aria-hidden="true">↗</span></button>
      <div class="book-meta"><span>${escapeHTML(category(book))}</span><span>${escapeHTML(bookLanguage(book))}</span></div>
      <h3><button type="button" data-book="${book.id}">${escapeHTML(book.title)}</button></h3>
      ${book.subtitle ? `<p class="book-subtitle">${escapeHTML(book.subtitle)}</p>` : ''}
      <p class="book-description">${escapeHTML(book.description[language])}</p>${purchaseLinks(book)}</article>`).join('');
    protectImages($('#book-grid'));
  }
  function renderDetails(book) {
    $('#book-dialog-content').innerHTML = `<div class="book-detail-layout"><div class="detail-image"><img src="${escapeHTML(book.cover)}" alt="${escapeHTML(t('cover') + ' ' + book.title)}"></div><div><p class="eyebrow">${escapeHTML(t('bookDetails'))}</p><h2 id="dialog-title">${escapeHTML(book.title)}</h2>${book.subtitle ? `<p>${escapeHTML(book.subtitle)}</p>` : ''}<p>${escapeHTML(book.description[language])}</p><div class="detail-facts">${escapeHTML(bookLanguage(book))} · ${book.year} · ${book.pages} ${t('pages')}<br>ISBN: ${escapeHTML(book.isbn)}</div><p>${escapeHTML(t('retailer'))}</p>${purchaseLinks(book)}</div></div>`;
    protectImages($('#book-dialog-content'));
  }
  function closeMenu() {
    $('#navigation').classList.remove('open');
    $('#menu-toggle').setAttribute('aria-expanded','false');
    $('#menu-toggle').setAttribute('aria-label',t('menuOpen'));
  }
  function setLanguage(next, persist = true) {
    if (!validLanguage(next)) return;
    language = next;
    document.documentElement.lang = language;
    document.title = t('metaTitle');
    document.querySelector('meta[name="description"]').content = t('metaDescription');
    document.querySelector('meta[property="og:title"]').content = t('metaTitle');
    document.querySelector('meta[property="og:description"]').content = t('metaDescription');
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
    document.querySelectorAll('[data-language]').forEach(el => el.setAttribute('aria-pressed',String(el.dataset.language === language)));
    $('#navigation').setAttribute('aria-label',t('mainNav'));
    $('.filters').setAttribute('aria-label',t('filterLabel'));
    $('#close-book').setAttribute('aria-label',t('close'));
    closeMenu();
    renderBooks();
    if (activeBook) renderDetails(activeBook);
    if (persist) {
      try { localStorage.setItem('daniel-language',language); } catch (_) {}
      const url = new URL(location.href);
      url.searchParams.set('lang',language);
      history.replaceState(null,'',url);
    }
  }
  document.querySelectorAll('[data-language]').forEach(button => button.addEventListener('click',() => setLanguage(button.dataset.language)));
  document.querySelectorAll('[data-enter]').forEach(button => button.addEventListener('click',() => { setLanguage(button.dataset.enter); welcome.close(); $('#home h1').setAttribute('tabindex','-1'); $('#home h1').focus({preventScroll:true}); }));
  document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click',() => {
    filter = button.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(el => el.setAttribute('aria-pressed',String(el === button)));
    renderBooks();
  }));
  $('#book-grid').addEventListener('click',event => {
    const target = event.target.closest('[data-book]');
    if (!target) return;
    activeBook = window.BOOKS.find(book => book.id === target.dataset.book);
    renderDetails(activeBook);
    details.showModal();
  });
  $('#close-book').addEventListener('click',() => details.close());
  details.addEventListener('close',() => { activeBook = null; });
  details.addEventListener('click',event => { if (event.target === details) { const r = details.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) details.close(); } });
  $('#menu-toggle').addEventListener('click',() => {
    const open = $('#navigation').classList.toggle('open');
    $('#menu-toggle').setAttribute('aria-expanded',String(open));
    $('#menu-toggle').setAttribute('aria-label',t(open ? 'menuClose' : 'menuOpen'));
  });
  $('#navigation').addEventListener('click',event => { if (event.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown',event => { if (event.key === 'Escape') closeMenu(); });
  $('#year').textContent = new Date().getFullYear();
  setLanguage(language,false);
  // A first visit starts with an explicit choice. Returning visitors keep their preference.
  if (!validLanguage(params.get('lang')) && !validLanguage(saved)) welcome.showModal();
  const structured = document.createElement('script');
  structured.type = 'application/ld+json';
  structured.textContent = JSON.stringify({'@context':'https://schema.org','@graph':[{'@type':'Person',name:'Daniel Beteta',honorificPrefix:'Dr.',jobTitle:'Pastor and author',image:'https://i.imgur.com/sUMWKb9.jpeg'},...window.BOOKS.map(book => ({'@type':'Book',name:book.title,author:{'@type':'Person',name:'Daniel Beteta'},isbn:book.isbn,image:book.cover,...(book.language ? {inLanguage:book.language} : {}),description:book.description[language],sameAs:[book.amazon,...(book.publisher ? [book.publisher] : [])]}))]});
  document.head.appendChild(structured);
})();
