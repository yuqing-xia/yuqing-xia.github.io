(() => {
  const section = document.body.dataset.section;
  const copy = {
    zh: {
      home: '返回首页', research: '科研项目', publications: '学术成果', awards: '竞赛和实践',
      honors: '竞赛与荣誉', competitions: '竞赛奖项', recognitions: '荣誉表彰', practice: '其他实践',
      researchIntro: '研究问题、方法与跨学科探索。', awardsIntro: '设计竞赛、学术交流与实践记录。'
    },
    en: {
      home: 'Back to home', research: 'Research Projects', publications: 'Publications', awards: 'Competitions & Practice',
      honors: 'Competitions & Honors', competitions: 'Competition Awards', recognitions: 'Honors & Recognition', practice: 'Other Practice',
      researchIntro: 'Research questions, methods and interdisciplinary exploration.', awardsIntro: 'Design competitions, academic exchange and creative practice.'
    }
  };
  const details = window.ACADEMIC_DETAILS;
  let lang = 'zh';
  try { lang = localStorage.getItem('yx-language') || 'zh'; } catch {}
  if (!copy[lang]) lang = 'zh';
  window.PAGE_ENTRY = { zh: copy.zh[section], en: copy.en[section] };

  function element(tag, className, value) {
    const node = document.createElement(tag);
    node.className = className;
    if (value) node.textContent = value;
    return node;
  }

  function renderEntry(entry, index) {
    const value = entry[lang];
    const card = element('article', 'editorial-card');
    if (section === 'research') {
      const aside = element('div', 'research-index');
      aside.append(element('span', 'project-number', String(index + 1)), element('p', 'project-period', value.period));
      card.append(aside);
    } else if (entry.image) {
      const img = document.createElement('img');
      img.src = entry.image;
      img.alt = '';
      img.loading = 'lazy';
      card.append(img);
    }
    const content = element('div', 'editorial-copy');
    const title = element(section === 'research' ? 'h3' : 'h4', 'entry-title', value.title);
    const meta = element('p', 'entry-meta', value.meta);
    content.append(...(section === 'research' ? [meta, title] : [title, meta]));
    if (value.body) content.append(element('p', 'entry-body', value.body));
    card.append(content);
    return card;
  }

  function renderDetails(c) {
    const group = element('section', 'detail-group');
    if (section === 'research') {
      const grid = element('div', 'detail-grid');
      grid.append(...details.research.map(renderEntry));
      group.append(grid);
      return group;
    }

    const columns = element('div', 'honors-columns');
    const entriesByColumn = {
      competitions: details.awards.filter(entry => !entry.category),
      recognitions: details.awards.filter(entry => entry.category === 'recognitions'),
      practice: [...details.practice, ...details.awards.filter(entry => entry.category === 'practice')]
    };
    for (const [key, entries] of Object.entries(entriesByColumn)) {
      const column = element('section', 'honors-column');
      const list = element('div', 'honors-list');
      list.append(...entries.map(renderEntry));
      column.append(element('h3', '', c[key]), list);
      columns.append(column);
    }
    group.append(element('h2', '', c.honors), columns);
    return group;
  }

  const languageButton = document.getElementById('detail-language');
  function render() {
    const c = copy[lang];
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = c[section] + ' · Yuqing Xia';
    document.querySelector('h1').textContent = c[section];
    document.getElementById('section-intro').textContent = c[section + 'Intro'];
    document.querySelectorAll('[data-page-copy]').forEach(node => { node.textContent = c[node.dataset.pageCopy]; });
    languageButton.setAttribute('aria-label', lang === 'zh' ? 'Switch to English' : '切换到中文');
    document.querySelector('.section-links').setAttribute('aria-label', lang === 'zh' ? '学术栏目' : 'Academic sections');
    document.querySelectorAll('.section-links a').forEach(link => {
      if (link.getAttribute('href') === section + '.html') link.setAttribute('aria-current', 'page');
    });
    document.getElementById('detail-content').replaceChildren(renderDetails(c));
  }

  languageButton.addEventListener('click', () => {
    lang = lang === 'zh' ? 'en' : 'zh';
    try { localStorage.setItem('yx-language', lang); } catch {}
    render();
  });
  render();
})();
