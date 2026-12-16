import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { marked } from 'marked';

const repo = `https://github.com/${process.env.GITHUB_REPOSITORY || 'BG6TPX/bg6tpx.github.io'}`;
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const render = text => marked.parse(text, { breaks: true });
const sortNames = (a, b) => a.name.localeCompare(b.name, 'zh-CN', { numeric: true });
const posts = [];
const descriptions = JSON.parse(readFileSync('site/notes.json', 'utf8'));

// Only numbered sections are public. The numeric ID keeps URLs stable when titles change.
for (const dir of readdirSync('.', { withFileTypes: true }).sort(sortNames)) {
  const section = dir.name.match(/^(\d+)\.(.+)$/);
  if (!section || !dir.isDirectory()) continue;
  for (const file of readdirSync(dir.name, { withFileTypes: true }).sort(sortNames)) {
    const match = file.name.match(/^(\d+\.\d+)\s*(.+)\.md$/i);
    if (!file.isFile() || !match) continue;
    const source = readFileSync(`${dir.name}/${file.name}`, 'utf8').trim();
    if (!source) continue;
    const [, id, title] = match;
    if (posts.some(p => p.id === id)) throw new Error(`文章编号重复：${id}`);
    const meta = descriptions[id] || {};
    const post = { id, title: escape(meta.title || title),
      category: escape(section[2] === 'Homelib搭建' ? '家庭实验室' : section[2]),
      summary: escape(meta.summary || ''),
      url: `post-${id}.html`, body: render(source),
      outline: source.split(/\r?\n/).every(line => !line.trim() || line.trim().endsWith('：')) };
    posts.push(post);
  }
}

mkdirSync('dist', { recursive: true });
for (const file of ['style.css', 'fpga.webp', 'mark.svg']) copyFileSync(`site/${file}`, `dist/${file}`);

const icons = {
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  external: 'M6 18 18 6M6 6h12v12',
  chip: 'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
  signal: 'M2 17h4V7h6v10h6V7h4',
  board: 'M3 4h18v16H3zM7 8h5v5H7zm9 1h2m-2 4h2M7 16h1m3 0h1',
  draft: 'M5 3h10l4 4v14H5zM14 3v5h5m-10 4h6m-6 4h4',
  up: 'M12 20V4m-7 7 7-7 7 7',
};
const icon = name => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[name]}"/></svg>`;
const github = `<svg class="icon" aria-hidden="true" viewBox="0 0 16 16" fill="currentColor"><path d="M8 0C3.58 0 0 3.58 0 8a8 8 0 0 0 5.47 7.59c.4.07.55-.17.55-.38v-1.49c-2.23.48-2.7-.95-2.7-.95-.36-.93-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.8.06 1.22.83 1.22.83.72 1.23 1.88.88 2.34.67.07-.52.28-.88.51-1.08-1.78-.2-3.65-.89-3.65-3.96 0-.88.31-1.59.82-2.15-.08-.2-.35-1.02.08-2.12 0 0 .67-.21 2.2.82A7.6 7.6 0 0 1 8 3.85c.68 0 1.36.09 2 .27 1.53-1.03 2.2-.82 2.2-.82.43 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.08-1.88 3.75-3.66 3.95.29.25.54.73.54 1.48v2.21c0 .21.15.46.55.38A8 8 0 0 0 8 0Z"/></svg>`;

function page(filename, title, content) {
  const about = filename === 'about.html';
  const home = filename === 'index.html';
  writeFileSync(`dist/${filename}`, `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} · BG6TPX</title>
  <link rel="icon" href="mark.svg">
  <link rel="stylesheet" href="style.css">
</head>
<body id="top">
  <header><nav class="wrap" aria-label="主导航">
    <a class="brand" href="index.html"><img src="mark.svg" alt="" width="34" height="34">BG6TPX</a>
    <a href="index.html" ${home ? 'aria-current="page"' : ''}>首页</a>
    <a href="index.html#notes" ${!home && !about ? 'aria-current="true"' : ''}>技术笔记</a>
    <a href="about.html" ${about ? 'aria-current="page"' : ''}>关于我</a>
    <a href="${repo}" class="github" aria-label="GitHub 仓库">${github}<span>GitHub</span>${icon('external')}</a>
  </nav></header>
  <main>${content}</main>
  <footer class="wrap"><span>© BG6TPX</span><a href="#top">返回顶部 ${icon('up')}</a></footer>
</body>
</html>\n`);
}

const notes = posts.filter(p => !p.outline);
const drafts = posts.filter(p => p.outline);
const series = p => `<span class="series">${p.category}<b>${p.id}</b></span>`;
const row = p => `<a class="row" href="${p.url}">
  ${series(p)}<h3>${p.title}</h3>${p.summary ? `<p>${p.summary}</p>` : ''}${icon('arrow')}
</a>`;
const outline = p => `<a class="draft" href="${p.url}">${icon('draft')}<span>${p.title}</span>${icon('external')}</a>`;

page('index.html', '芯片与 FPGA 研发笔记', `
  <div class="hero">
    <img class="board" src="fpga.webp" alt="" width="1536" height="1024" fetchpriority="high">
    <div class="wrap">
      <div class="kicker">ENGINEERING NOTES</div>
      <h1>芯片与 <span>FPGA</span> 研发笔记</h1>
      <p>记录从 RTL 设计、功能验证到板级调试的工程实践。</p>
      <ul class="topics">
        <li>${icon('chip')}数字 IC 设计</li>
        <li>${icon('signal')}FPGA 开发</li>
        <li>${icon('board')}嵌入式系统</li>
      </ul>
    </div>
  </div>
  <div class="wrap archive" id="notes">
    <section><h2>技术笔记</h2>${notes.map(row).join('\n')}</section>
    ${drafts.length ? `<aside><h2>写作提纲</h2>${drafts.map(outline).join('\n')}</aside>` : ''}
  </div>`);

const bio = readFileSync('1.介绍篇/关于我.md', 'utf8').trim()
  .replace(/^简述：\s*(?:&emsp;)*/, '').replace(/^\*(电子邮箱|社交网站)/gm, '* $1');
page('about.html', '关于我', `<article class="wrap"><div class="kicker">BG6TPX</div><h1>关于我</h1>${render(bio)}</article>`);

for (const [i, p] of posts.entries()) {
  const next = posts[i + 1];
  page(p.url, p.title, `<article class="wrap">
    <div class="crumb"><a href="index.html#notes">← ${p.outline ? '写作提纲' : '技术笔记'}</a>${series(p)}</div>
    <h1>${p.title}</h1>${p.body}
    ${next ? `<a class="next" href="${next.url}">${next.outline ? '下一份提纲' : '下一篇'}：${next.title} →</a>` : ''}
  </article>`);
}
console.log(`已生成首页、关于我和 ${posts.length} 篇文章。`);
