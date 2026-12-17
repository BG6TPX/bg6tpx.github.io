# BG6TPX 博客维护

## 首次发布

1. 在仓库 **Settings → Pages** 中，将 **Build and deployment → Source** 设为 **GitHub Actions**。
2. 将站点配置提交并推送到 `master`。如果先推送后开启 Pages，可在 **Actions → Publish blog to GitHub Pages** 里选择 **Run workflow**，使用 `master` 分支重新发布。
3. 等 `deploy` 成功后，打开部署页面给出的网址。仓库名为 `bg6tpx.github.io` 时，博客地址为 <https://bg6tpx.github.io/>；其他仓库名需在网址后加上仓库名和斜杠。自动发布使用 GitHub 提供的临时权限，无需添加密钥。

## 写文章

- 直接编辑现有 Markdown。新增文章示例：`2.Homelib搭建/2.8电源选择.md`，新栏目示例：`5.嵌入式开发/5.1串口调试.md`。
- 网站读取根目录下 `数字.栏目名` 文件夹内的 `数字.数字标题.md`，按编号排序。编号全站唯一，修改标题不会改变文章链接。
- `site/notes.json` 可以按编号设置网页标题（`title`）和首页摘要（`summary`）。不填时用文件名作为标题，不显示摘要。只有条目名（每行以中文冒号结尾）的文章会单独列在「写作提纲」。
- 所有符合规则的非空文章都会公开，包括提纲。空白文件和没有 `.md` 后缀的文件不展示。草稿请放到不符合编号规则的目录中（公开仓库中的文件在 GitHub 上仍然可见）。
- 个人简介取自 `1.介绍篇/关于我.md`。发布内容仅包含生成的 HTML 和站点样式、图标、插图；正文图片请使用公开的 HTTPS 地址。
- 以后推送到 `master` 后自动重新构建并发布，不要提交 `dist` 或 `node_modules`。

## 英文版

中文首页为 `/`，英文首页为 `/en/`。导航栏中的 English / 中文链接指向当前页的另一种语言版本，不依赖浏览器翻译。

1. 中文文章按原规则编写。英文译文放在 `site/en/编号.md`，例如 `site/en/2.1.md`，正文不需要重复写文章标题。
2. 在 `site/notes.json` 同一编号下添加 `en` 对象，填写 `title`、`category` 和可选的 `summary`。英文标题与非空译文都存在时才发布英文文章，否则只列在中文站。中英文共用文章编号和提纲分类。
3. 英文个人简介放在 `site/en/about.md`，导航和首页文字在 `site/build.mjs` 的 `languages` 中。英文译文独立维护，修改中文内容后请同步更新译文。

## 本地预览

安装 Node.js 24，在仓库根目录的 PowerShell 中运行：

```powershell
npm.cmd ci --ignore-scripts
npm.cmd run build
Start-Process .\dist\index.html
Start-Process .\dist\en\index.html
```

修改内容后重新运行构建命令并刷新页面即可。
