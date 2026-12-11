(() => {
  const links = [...document.querySelectorAll('[data-en]')];
  const chinese = links.map(node => node.textContent);
  const language = document.getElementById('language');
  let lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'zh';
  function render() {
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
    links.forEach((node, i) => { node.textContent = lang === 'en' ? node.dataset.en : chinese[i]; });
    document.title = (lang === 'en' ? 'Interaction Design' : '交互设计') + ' · Yuqing Xia';
    document.getElementById('back').href = 'index.html?lang=' + lang + '#design';
    language.setAttribute('aria-label', lang === 'en' ? '切换到中文' : 'Switch to English');
  }
  language.addEventListener('click', () => { lang = lang === 'en' ? 'zh' : 'en'; render(); });
  render();
})();
