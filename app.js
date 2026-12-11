(() => {
  'use strict';
  const data = window.PORTFOLIO;
  if (!data) return;
  const root = document.documentElement;
  const $ = (selector) => document.querySelector(selector);
  const all = (selector) => [...document.querySelectorAll(selector)];
  const storage = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* File and private browsing remain usable. */ } }
  };
  const queryLanguage = new URLSearchParams(location.search).get('lang');
  let lang = ['en', 'zh'].includes(queryLanguage) ? queryLanguage : storage.get('yx-language') || 'en';
  if (!data[lang]) lang = 'en';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  let manualPause = false;
  let dialogKey = null;
  let dialogOpener = null;
  let introFrame = 0;
  let introTimer = 0;
  let introSafetyTimer = 0;
  let introExitTimer = 0;
  let introReturnFocus = null;
  let introActive = false;
  let heroVisible = true;
  const t = key => data[lang][key] || key;
  const motionOff = () => reduce.matches || manualPause;
  const announce = message => { $('#announcer').textContent = message; };

  function art(kind) { return `<span class="card-art art-${kind}" aria-hidden="true"><i></i><i></i><i></i></span>`; }
  const folderLayers = '<span class="folder-back" aria-hidden="true"></span><span class="folder-papers" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
  $('#academic-cards').innerHTML = data.academicCards.map(card => `<article id="${card.id}" class="glass-card academic-card folder-card reveal">${folderLayers}<a class="card-button" href="${card.key}.html"><span class="card-plus" aria-hidden="true">+</span>${art(card.art)}<h3 class="card-heading" data-i18n="${card.key}"></h3><span class="card-status" data-i18n="${card.key === 'publications' ? 'viewPapers' : 'viewDetails'}"></span></a></article>`).join('');
  function designIcon(kind) {
    const symbols={
      interaction:'<path fill-rule="evenodd" d="M27 19h66a14 14 0 0 1 14 14v51a14 14 0 0 1-14 14H65L55 110V98H27a14 14 0 0 1-14-14V33a14 14 0 0 1 14-14ZM33 34a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm14 0a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm14 0a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM55 57v41l14-19 28 3Z"/><path d="m69 86 8 17 12-6-8-12Z"/>',
      visual:'<path fill-rule="evenodd" d="M18 18h84v84H18Zm26 8a19 19 0 1 0 0 38 19 19 0 0 0 0-38Zm31 10v45h23V36ZM22 82v16h53V82Z"/>',
      environment:'<path d="M14 14 58 38v46L14 110ZM61 41l45-15v77L92 95V52l-20 5v28H61ZM60 88h12l36 25H17Z"/>'
    };
    return `<span class="design-symbol" aria-hidden="true"><svg viewBox="0 0 120 120" fill="currentColor">${symbols[kind]}</svg></span>`;
  }
  $('#category-cards').innerHTML = data.categories.map(category => {
    const {key} = category;
    const page = {environment: 'environment.html', interaction: 'interaction.html'}[key];
    const status = page ? 'viewDetails' : key === 'visual' ? 'viewIP' : 'comingSoon';
    const card = `${designIcon(key)}<h3 class="card-heading" data-i18n="${key}"></h3><p class="category-summary" data-i18n="${key}Desc"></p><span class="card-status" data-i18n="${status}"></span><span class="card-plus" aria-hidden="true">+</span>`;
    const control = page
      ? `<a class="card-button" data-design-page="${page}" href="${page}">${card}</a>`
      : `<button class="card-button" data-dialog="${key}" aria-haspopup="dialog">${card}</button>`;
    return `<article class="glass-card category-card folder-card reveal">${folderLayers}${control}</article>`;
  }).join('');

  // Preserve the same visible section and offset even if translated text changes height.
  function setLanguage(next, preserve = true) {
    const readingNodes = all('section, .academic-card, .category-card, #cv, footer');
    const anchor = preserve ? readingNodes.find(node => { const box = node.getBoundingClientRect(); return box.top >= 75 && box.top < innerHeight; }) : null;
    const before = anchor?.getBoundingClientRect().top;
    lang = next;
    root.lang = lang === 'zh' ? 'zh-CN' : 'en';
    root.dataset.language = lang;
    all('[data-design-page]').forEach(link => { link.href = `${link.dataset.designPage}?lang=${lang}`; });
    document.title = t('title');
    $('meta[name="description"]').content = t('description');
    all('[data-i18n]').forEach(node => { node.textContent = t(node.dataset.i18n); });
    all('[data-i18n-aria]').forEach(node => node.setAttribute('aria-label', t(node.dataset.i18nAria)));
    all('[data-i18n-alt]').forEach(node => node.alt = t(node.dataset.i18nAlt));
    if (!introActive) $('#intro-title').textContent = 'Yuqing Xia';
    ['#language', '#dialog-language'].forEach(selector => {
      $(selector).setAttribute('aria-label', t('langLabel'));
      $(selector).title = t('langLabel');
    });
    $('#menu').setAttribute('aria-label', t($('#menu').getAttribute('aria-expanded') === 'true' ? 'closeMenu' : 'openMenu'));
    storage.set('yx-language', lang);
    if (dialogKey) updateDialog();
    updateMotionLabel();
    if (anchor && before !== undefined) {
      const difference = anchor.getBoundingClientRect().top - before;
      if (Math.abs(difference) > 1) window.scrollBy({ top: difference, behavior: 'instant' });
    }
  }
  function toggleLanguage() { setLanguage(lang === 'en' ? 'zh' : 'en'); announce(t('switched')); }
  $('#language').addEventListener('click', toggleLanguage);
  $('#dialog-language').addEventListener('click', toggleLanguage);

  function setMenu(open) {
    $('#menu').setAttribute('aria-expanded', String(open));
    $('#menu').setAttribute('aria-label', t(open ? 'closeMenu' : 'openMenu'));
    $('#navigation').classList.toggle('open', open);
  }
  $('#menu').addEventListener('click', () => setMenu($('#menu').getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', event => { if (!event.target.closest('.site-header')) setMenu(false); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && $('#menu').getAttribute('aria-expanded') === 'true') { setMenu(false); $('#menu').focus(); }
    if (event.key === 'Escape' && introActive) finishIntro(true);
  });
  matchMedia('(min-width:1101px)').addEventListener('change', event => { if(event.matches) setMenu(false); });
  all('a[href^="#"]').forEach(link => link.addEventListener('click', () => {
    setMenu(false);
    all('#navigation a').forEach(item => item.removeAttribute('aria-current'));
    const current = all('#navigation a').find(item => item.hash === link.hash);
    current?.setAttribute('aria-current', 'location');
    // Keep focus in the destination when a keyboard user selects a mobile menu item.
    const destination = document.getElementById(link.hash.slice(1));
    if (destination) {
      destination.setAttribute('tabindex', '-1');
      destination.focus({ preventScroll: true });
    }
  }));

  const dialog = $('#detail-dialog');
  function updateDialog() {
    $('#dialog-title').textContent = t(dialogKey);
    $('#dialog-status').textContent = t('dialogStatus');
    const entries = window.ACADEMIC_DETAILS?.[dialogKey];
    dialog.classList.toggle('academic-detail', Boolean(entries));
    dialog.querySelector('.eyebrow').textContent = t(entries ? 'detailHeading' : 'preview');
    if (entries) {
      const holder = $('#dialog-description'); holder.replaceChildren();
      for (const entry of entries) {
        const section = document.createElement('section'); section.className='detail-entry';
        const value = entry[lang];
        for (const [tag, key] of [['h3','title'],['p','meta'],['p','body']]) {
          if (!value[key]) continue;
          const node=document.createElement(tag); node.className='detail-'+key; node.textContent=value[key]; section.append(node);
        }
        holder.append(section);
      }
      $('#dialog-status').textContent=t('detailSource');
      return;
    }
    const category = data.categories.find(item => item.key === dialogKey);
    const card = data.academicCards.find(item => item.key === dialogKey);
    $('#dialog-description').textContent = dialogKey === 'cv' ? t('cvPending') : `${t(category ? `${dialogKey}Desc` : card.desc)} ${t(category ? 'categoryPending' : 'sectionPending')}`;
  }
  all('[data-dialog]').forEach(button => button.addEventListener('click', () => {
    if(button.dataset.dialog === 'visual'){ location.href='ip.html'; return; }
    if(button.dataset.dialog === 'publications'){ location.href='publications.html'; return; }
    dialogKey = button.dataset.dialog;
    dialogOpener = button;
    updateDialog();
    dialog.showModal();
    document.body.classList.add('modal-open');
    $('#dialog-close').focus();
  }));
  $('#dialog-close').addEventListener('click', () => dialog.close());
  $('#dialog-return').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const box = dialog.getBoundingClientRect();
    if(event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
  });
  dialog.addEventListener('close', () => {
    dialogKey = null;
    document.body.classList.remove('modal-open');
    dialogOpener?.focus({preventScroll:true});
  });

  function updateMotionLabel() {
    const button = $('#motion');
    if (!button) return;
    button.textContent = t(reduce.matches ? 'systemMotion' : manualPause ? 'resumeMotion' : 'pauseMotion');
    button.setAttribute('aria-pressed', String(motionOff()));
    button.disabled = reduce.matches;
    button.title = reduce.matches ? t('systemMotionHint') : '';
    $('#replay').disabled = reduce.matches;
    $('#replay').title = reduce.matches ? t('systemMotionHint') : '';
  }
  function updateMotion() {
    root.classList.toggle('no-motion', motionOff());
    updateMotionLabel();
    if (motionOff()) {
      resetParallax();
      all('.reveal').forEach(node => node.classList.add('visible'));
      // The entrance sequence remains available independently of background motion.
    }
  }
  $('#motion')?.addEventListener('click', () => {
    manualPause = !manualPause;
    storage.set('yx-motion', manualPause ? 'paused' : 'on');
    updateMotion();
    announce(t(manualPause ? 'motionPaused' : 'motionResumed'));
  });
  reduce.addEventListener('change', updateMotion);

  const heroArt = $('#hero-art');
  let pointerX = 0, pointerY = 0, pointerFrame = 0;
  function resetParallax() { pointerX=0; pointerY=0; heroArt.style.setProperty('--px', '0'); heroArt.style.setProperty('--py', '0'); heroArt.style.setProperty('--sy', '0px'); }
  $('#home').addEventListener('pointermove', event => {
    if(motionOff() || !finePointer.matches || !heroVisible || event.pointerType === 'touch') return;
    const bounds = $('#home').getBoundingClientRect();
    pointerX = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
    pointerY = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
    if(!pointerFrame) pointerFrame = requestAnimationFrame(() => { heroArt.style.setProperty('--px', pointerX.toFixed(3)); heroArt.style.setProperty('--py', pointerY.toFixed(3)); pointerFrame=0; });
  });
  $('#home').addEventListener('pointerleave', resetParallax);
  finePointer.addEventListener('change', resetParallax);
  document.addEventListener('visibilitychange', () => root.classList.toggle('page-hidden', document.hidden));

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if(entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    }), {threshold:.08, rootMargin:'0px 0px -25px 0px'});
    all('.reveal').forEach(node => observer.observe(node));
    root.classList.add('motion-ready');
    new IntersectionObserver(entries => {heroVisible=entries[0].isIntersecting;root.classList.toggle('offscreen',!heroVisible);}, {threshold:0}).observe($('#home'));
  }
  let scrollFrame = 0;
  function onScroll() {
    scrollFrame=0;
    const extent = root.scrollHeight - innerHeight;
    $('#reading-progress').style.transform = `scaleX(${extent > 0 ? Math.min(1, scrollY / extent) : 0})`;
    root.classList.toggle('scrolled',scrollY>35);
    if(heroVisible && !motionOff() && finePointer.matches) heroArt.style.setProperty('--sy', `${Math.min(scrollY*.08,45)}px`);
    const navLinks = all('#navigation a');
    let active = 'home';
    // Follow section order; navigation order is different from the cards' order.
    if($('#academic-profile').getBoundingClientRect().top <= 170) active = ['academic','research','publications','awards'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'academic';
    if($('#design').getBoundingClientRect().top <= 170) active = 'design';
    if($('#about').getBoundingClientRect().top <= 170) active = location.hash === '#cv' ? 'cv' : 'about';
    navLinks.forEach(link => { if(link.hash===`#${active}`) link.setAttribute('aria-current','location'); else link.removeAttribute('aria-current'); });
  }
  window.addEventListener('scroll', () => {if(!scrollFrame) scrollFrame=requestAnimationFrame(onScroll);}, {passive:true});
  window.addEventListener('resize', () => {if(!scrollFrame) scrollFrame=requestAnimationFrame(onScroll);}, {passive:true});

  const intro = $('#intro');
  function finishIntro(instant = false) {
    if(!introActive) return;
    introActive=false;
    cancelAnimationFrame(introFrame);
    clearTimeout(introTimer);
    clearTimeout(introSafetyTimer);
    $('#counter').textContent='100';
    $('#intro-title').textContent='Yuqing Xia';
    $('#intro-progress').style.transform='scaleX(1)';
    storage.set('yx-intro-seen','1');
    const showHome = () => {
      intro.hidden = true;
      document.body.classList.remove('intro-active');
      if (!instant) document.body.classList.add('hero-entering');
    };
    $('#site').inert = false;
    if (instant) {
      showHome();
    } else {
      intro.classList.add('exiting');
      introExitTimer = setTimeout(showHome, 1050);
    }
    const target=introReturnFocus || $('#language');
    if(document.activeElement=== intro || introReturnFocus) target.focus({preventScroll:true});
    introReturnFocus=null;
  }
  function runIntro(replay = false) {
    cancelAnimationFrame(introFrame);
    clearTimeout(introTimer);
    clearTimeout(introSafetyTimer);
    clearTimeout(introExitTimer);
    introReturnFocus=replay ? $('#replay') : null;
    document.body.classList.remove('hero-entering');
    intro.classList.remove('exiting');
    intro.hidden=false;
    introActive=true;
    $('#counter').textContent='1';
    $('#intro-title').textContent='';
    $('#intro-progress').style.transform='scaleX(0)';
    document.body.classList.add('intro-active');
    $('#site').inert=true;
    $('#intro').focus({preventScroll:true});
    if(replay) window.scrollTo({top:0,behavior:'instant'});
    const start=performance.now();
    function step(now) {
      if(!introActive) return;
      const elapsed=now-start;
      const timeline=Math.min(elapsed/3000,1);
      const value=1+Math.floor(timeline*99);
      $('#intro-title').textContent='Yuqing Xia'.slice(0,Math.floor(timeline*10));
      $('#counter').textContent=String(value);
      $('#intro-progress').style.transform=`scaleX(${value/100})`;
      if(value===100) introTimer=setTimeout(()=>finishIntro(),220);
      else introFrame=requestAnimationFrame(step);
    }
    introFrame=requestAnimationFrame(step);
    // Never block access indefinitely if an image or font fails to load.
    introSafetyTimer=setTimeout(()=>finishIntro(),5500);
  }
  $('#replay')?.addEventListener('click', () => runIntro(true));
  setLanguage(lang,false);
  updateMotion();
  onScroll();
  runIntro();
})();
