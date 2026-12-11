(() => {
  const projects = window.ENVIRONMENT_PROJECTS;
  const get = id => document.getElementById(id);
  const dialog = get('ip-detail');
  const grid = get('environment-grid');
  const query = new URLSearchParams(location.search);
  let lang = query.get('lang') === 'en' ? 'en' : 'zh';
  let project, version, opener;

  function renderBoards() {
    const paths = project.boards[version];
    get('ip-title').textContent = project.title[lang];
    const toggle = get('ip-version');
    toggle.hidden = Object.keys(project.boards).length < 2;
    toggle.textContent = version === 'zh' ? 'English boards' : '中文展板';
    const language = version === 'zh' ? (lang === 'zh' ? '中文展板' : 'Chinese boards') : (lang === 'zh' ? '英文展板' : 'English boards');
    get('ip-version-note').textContent = lang === 'zh'
      ? language + ' · ' + paths.length + ' 张 · 点击图片查看大图'
      : language + ' · ' + paths.length + ' images · Select an image to enlarge';
    get('ip-boards').replaceChildren(...paths.map((path, i) => {
      const link = document.createElement('a');
      link.href = path;
      link.target = '_blank';
      link.rel = 'noopener';
      const img = document.createElement('img');
      img.src = path;
      img.alt = project.title[lang] + ' · ' + (i + 1);
      img.loading = 'lazy';
      img.decoding = 'async';
      link.append(img);
      return link;
    }));
    dialog.scrollTop = 0;
  }

  function openProject(item, button) {
    project = item;
    opener = button;
    version = item.boards[lang] ? lang : Object.keys(item.boards)[0];
    renderBoards();
    dialog.showModal();
    document.body.classList.add('ip-modal-open');
  }

  function render() {
    const zh = lang === 'zh';
    document.documentElement.lang = zh ? 'zh-CN' : 'en';
    const title = zh ? '环境设计' : 'Environmental Design';
    document.title = title + ' · Yuqing Xia';
    get('environment-heading').textContent = title;
    get('environment-intro').textContent = zh ? '景观规划、乡村更新与公共空间设计作品。' : 'Landscape planning, rural renewal and public space design.';
    get('back').textContent = zh ? '返回设计作品' : 'Back to design work';
    get('back').href = 'index.html?lang=' + lang + '#design';
    get('environment-language').setAttribute('aria-label', zh ? 'Switch to English' : '切换到中文');
    get('ip-close').setAttribute('aria-label', zh ? '关闭作品' : 'Close project');
    grid.replaceChildren(...projects.map(item => {
      const card = document.createElement('article');
      card.className = 'ip-card';
      const button = document.createElement('button');
      button.className = 'ip-open';
      button.type = 'button';
      button.setAttribute('aria-haspopup', 'dialog');
      const img = document.createElement('img');
      img.src = item.cover;
      img.alt = '';
      img.width = 800;
      img.height = 520;
      img.loading = 'lazy';
      const info = document.createElement('span');
      info.className = 'ip-info';
      const heading = document.createElement('strong');
      heading.textContent = item.title[lang];
      const desc = document.createElement('span');
      desc.className = 'environment-description';
      desc.textContent = item.desc[lang];
      info.append(heading, desc);
      button.append(img, info);
      button.addEventListener('click', () => openProject(item, button));
      card.append(button);
      return card;
    }));
  }

  get('environment-language').addEventListener('click', () => {
    lang = lang === 'zh' ? 'en' : 'zh';
    render();
  });
  get('ip-version').addEventListener('click', () => {
    version = version === 'zh' ? 'en' : 'zh';
    renderBoards();
  });
  get('ip-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    document.body.classList.remove('ip-modal-open');
    get('ip-boards').replaceChildren();
    opener?.focus({preventScroll:true});
  });
  render();
})();
