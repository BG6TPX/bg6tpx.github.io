import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { marked } from 'marked';

const repo = `https://github.com/${process.env.GITHUB_REPOSITORY || 'BG6TPX/bg6tpx.github.io'}`;
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const render = text => marked.parse(text, { breaks: true });
const sortNames = (a, b) => a.name.localeCompare(b.name, 'zh-CN', { numeric: true });
const posts = [];
const sections = [];

// Only numbered sections are public. The numeric ID keeps URLs stable when titles change.
for (const dir of readdirSync('.', { withFileTypes: true }).sort(sortNames)) {
  const section = dir.name.match(/^(\d+)\.(.+)$/);
  if (!section || !dir.isDirectory()) continue;
  const entries = [];
  for (const file of readdirSync(dir.name, { withFileTypes: true }).sort(sortNames)) {
    const match = file.name.match(/^(\d+\.\d+)\s*(.+)\.md$/i);
    if (!file.isFile() || !match) continue;
    const source = readFileSync(`${dir.name}/${file.name}`, 'utf8').trim();
    if (!source) continue;
    const [, id, title] = match;
    if (posts.some(p => p.id === id)) throw new Error(`文章编号重复：${id}`);
    const post = { id, title: escape(title), category: escape(section[2]),
      url: `post-${id}.html`, body: render(source),
      outline: source.split(/\r?\n/).every(line => !line.trim() || line.trim().endsWith('：')) };
    entries.push(post);
    posts.push(post);
  }
  if (entries.length) sections.push(entries);
}

mkdirSync('dist', { recursive: true });
for (const file of ['style.css', 'lab.svg', 'mark.svg']) copyFileSync(`site/${file}`, `dist/${file}`);

function page(filename, title, content) {
  const about = filename === 'about.html';
  writeFileSync(`dist/${filename}`, `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} · BG6TPX</title>
  <link rel="icon" href="mark.svg">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header><nav aria-label="主导航">
    <a class="brand" href="index.html"><img src="mark.svg" alt="" width="34" height="34">BG6TPX</a>
    <a href="index.html" ${about ? '' : 'aria-current="true"'}>文章</a>
    <a href="about.html" ${about ? 'aria-current="page"' : ''}>关于我</a>
    <a href="${repo}">GitHub ↗</a>
  </nav></header>
  <main>${content}</main>
  <footer><span>© BG6TPX</span><a href="https://github.com/BG6TPX">GitHub ↗</a></footer>
</body>
</html>\n`);
}

const archive = sections.map(entries => `
  <section class="archive">
    <h2>${entries[0].category}<small>${entries.length} 篇</small></h2>
    ${entries.map(p => `<a class="row" href="${p.url}"><span class="number">${p.id}</span>
      <span>${p.title}${p.outline ? '<small>提纲</small>' : ''}</span><span aria-hidden="true">→</span></a>`).join('\n')}
  </section>`).join('\n');

page('index.html', '电子开发手记', `
  <div class="hero">
    <div><span class="label">BG6TPX / LAB NOTES</span>
    <h1>电子开发手记<span>。</span></h1>
    <p>记录我的家庭实验室搭建、嵌入式开发与 SoC 设计实践。</p></div>
    <img src="lab.svg" alt="" width="340" height="240">
  </div>${archive}`);

const bio = readFileSync('1.介绍篇/关于我.md', 'utf8').trim()
  .replace(/^简述：\s*(?:&emsp;)*/, '').replace(/^\*(电子邮箱|社交网站)/gm, '* $1');
page('about.html', '关于我', `<article><span class="label">BG6TPX</span><h1>关于我</h1>${render(bio)}</article>`);

for (const [i, p] of posts.entries()) {
  const next = posts[i + 1];
  page(p.url, p.title, `<article>
    <a href="index.html">← 返回文章列表</a>
    <div class="label">${p.category} / ${p.id}${p.outline ? ' · 提纲' : ''}</div>
    <h1>${p.title}</h1>${p.body}
    ${next ? `<a class="next" href="${next.url}">下一篇：${next.title} →</a>` : ''}
  </article>`);
}
console.log(`已生成首页、关于我和 ${posts.length} 篇文章。`);
