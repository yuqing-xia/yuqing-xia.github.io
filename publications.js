(() => {
'use strict';
const papers=window.PAPERS;
let lang='zh';try{lang=localStorage.getItem('yx-language')||'zh';}catch{}
if(!['zh','en'].includes(lang))lang='zh';
const selected={author:'all',topic:'all',tier:'all'};
const copy={zh:{home:'返回首页',heading:'论文与研究稿件',intro:'从人机交互到智能设计，探索技术、空间与人的体验。',reset:'重置筛选',empty:'没有符合组合条件的论文，请调整筛选。',footer:'完整作者名单与论文链接正在核对。'},en:{home:'Back to home',heading:'Publications & Manuscripts',intro:'Exploring technology, space and human experience through HCI and intelligent design.',reset:'Reset filters',empty:'No papers match these filters. Try another combination.',footer:'Full author lists and publication links are being verified.'}};
const groups={author:[['all','所有论文','All papers'],['first','一作论文（含共同一作）','First / co-first author']],topic:[['all','所有方向','All topics'],['hci','人机交互','Human–computer interaction'],['ai','AI 与智能设计','AI & intelligent design'],['heritage','建筑与数字遗产','Architecture & digital heritage'],['edm','教育数据挖掘','Educational data mining'],['sustainability','绿色建筑','Green buildings']],tier:[['all','全部类别','All categories'],['q1','JCR Q1','JCR Q1'],['q2','JCR Q2','JCR Q2'],['conference','CCF-A 会议论文','CCF-A full paper'],['poster','CHI Poster','CHI Poster'],['core','北大核心','Chinese core journal']]};
const labels={zh:{author:'作者角色',topic:'研究方向',tier:'分区／类别'},en:{author:'Authorship',topic:'Research topic',tier:'Ranking / category'}};
const label=(group,value)=>groups[group].find(x=>x[0]===value)[lang==='zh'?1:2];
function matches(p,filters=selected){return (filters.author==='all'||p.first)&&(filters.topic==='all'||p.topic===filters.topic)&&(filters.tier==='all'||p.tier===filters.tier);}
function render(){
 document.documentElement.lang=lang==='zh'?'zh-CN':'en';document.title=copy[lang].heading+' · Yuqing Xia';
 document.querySelectorAll('[data-copy]').forEach(n=>n.textContent=copy[lang][n.dataset.copy]);
 document.querySelector('.filters').setAttribute('aria-label',lang==='zh'?'论文筛选':'Paper filters');
 document.getElementById('paper-language').setAttribute('aria-label',lang==='zh'?'Switch to English':'切换到中文');
 for(const group of Object.keys(groups)){
  const holder=document.getElementById(group+'-filters');holder.replaceChildren();
  const title=document.createElement('span');title.className='filter-label';title.textContent=labels[lang][group];holder.append(title);
  for(const [value,zh,en] of groups[group]){
   const button=document.createElement('button');button.type='button';button.setAttribute('aria-pressed',String(selected[group]===value));
   const count=papers.filter(p=>matches(p,{...selected,[group]:value})).length;
   button.textContent=(lang==='zh'?zh:en)+' ('+count+')';
   button.addEventListener('click',()=>{selected[group]=value;render();const replacement=[...document.getElementById(group+'-filters').querySelectorAll('button')][groups[group].findIndex(x=>x[0]===value)];replacement.focus({preventScroll:true});});holder.append(button);
  }
 }
 const shown=papers.filter(p=>matches(p));
 document.getElementById('results').textContent=lang==='zh'?`显示 ${shown.length} / ${papers.length} 项论文与研究稿件`:`Showing ${shown.length} of ${papers.length} papers and manuscripts`;
 document.getElementById('empty').hidden=shown.length!==0;
 const grid=document.getElementById('papers-grid');grid.replaceChildren();
 for(const p of shown){
  const card=document.createElement('article');card.className='paper-card';
  const illustration = document.createElement('img');
  illustration.className = p.cover ? 'paper-editorial paper-editorial--figure' : 'paper-editorial';
  illustration.src = p.cover?.src ?? 'assets/editorial/publications.svg';
  illustration.alt = p.cover?.[lang] ?? '';
  illustration.width = 800;
  illustration.height = 480;
  illustration.loading = 'lazy';
  if (p.cover?.secondPanel) {
    const cover = document.createElement('div');
    cover.className = 'paper-cover-stack';
    const secondPanel = illustration.cloneNode();
    secondPanel.src = p.cover.secondPanel.src;
    secondPanel.alt = p.cover.secondPanel[lang];
    illustration.width = secondPanel.width = 3960;
    illustration.height = 2121;
    secondPanel.height = 2229;
    cover.append(illustration, secondPanel);
    card.append(cover);
  } else if (p.cover?.href) {
    const figureLink = document.createElement('a');
    figureLink.className = 'paper-cover-link';
    figureLink.href = p.cover.href;
    figureLink.target = '_blank';
    figureLink.rel = 'noopener';
    figureLink.title = p.cover.credit;
    figureLink.append(illustration);
    card.append(figureLink);
  } else {
    card.append(illustration);
  }
  const add=(tag,cls,text,parent=card)=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;parent.append(n);return n;};
  add('p','venue',p.venue);add('h2','',p[lang]);add('p','paper-role',lang==='zh'?'夏雨晴 · '+p.roleZh:'Yuqing Xia · '+p.roleEn);
  add('p','paper-desc',lang==='zh'?p.descZh:p.descEn);
  const bottom=add('div','paper-bottom','');const tags=add('div','paper-tags','',bottom);
  add('span','',label('topic',p.topic),tags);add('span','',label('tier',p.tier),tags);
  add('p','paper-status',lang==='zh'?p.statusZh:p.statusEn,bottom);
  if (p.articleNumber) {
    add('p', 'paper-article-number', (lang === 'zh' ? '文章编号 ' : 'Article number ') + p.articleNumber, bottom);
  }
  if (p.doi) {
    const doi = add('a', 'paper-doi', 'DOI ' + p.doi, bottom);
    doi.href = 'https://doi.org/' + p.doi;
    doi.target = '_blank';
    doi.rel = 'noopener';
  }
  grid.append(card);
 }
}
document.getElementById('paper-language').addEventListener('click',()=>{lang=lang==='zh'?'en':'zh';try{localStorage.setItem('yx-language',lang);}catch{}render();});
document.getElementById('reset').addEventListener('click',()=>{selected.author=selected.topic=selected.tier='all';render();});
render();
})();
