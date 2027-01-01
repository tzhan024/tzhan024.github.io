# 个人主页 · React + Vite

主页和在线简历共用 `public/` 里的 JSON。新增记录时，在对应文件的 `items` 数组中复制一条记录并修改内容即可。记录按数组顺序显示，无需修改 React 代码。

| 文件 | 维护内容 |
| --- | --- |
| `public/education.json` | 学历 |
| `public/experience.json` | 工作与研究经历 |
| `public/publication.json` | 论文和在研项目 |
| `public/content.json` | 个人简介、头像路径、联系方式、栏目顺序及界面文案 |

## 本地运行

将压缩包内 `tzhan024.github.io` 的内容复制到原仓库根目录，保留本地的 `.git`。也可以直接在解压后的目录预览。建议使用 Node.js 22.12+ 或 24。

```sh
npm ci
npm run dev
```

打开终端显示的地址，保存 JSON 后刷新页面。`npm run check` 可以检查 JSON 结构、重复栏目 ID、部分字段和本地头像、简历路径。复制一条记录时记得在相邻对象之间加逗号，最后一条后面不要加逗号。JSON 不支持注释。

## 修改 `public/content.json`

| 位置 | 控制内容 |
| --- | --- |
| `site` | 页面语言、浏览器标题、描述和页脚 |
| `profile` | 姓名、邮箱、头像、个人介绍段落和社交链接 |
| `sections` | 按显示顺序列出文件名或直接填写栏目对象 |
| `cv` | 简历开关、副标题、可选外部简历链接 |
| `ui` | 菜单、筛选、头像替代文字、复制按钮等文字 |

简介、说明文字可写 `[链接名](https://example.org)`。简介、说明、个人链接地址和页脚支持 `{name}`、`{email}`、`{year}`。社交图标可选 `email`、`github`、`scholar`、`linkedin`，其他链接默认使用通用图标。

### 放入圆形头像

将照片放到 `public/images/profile.jpg`，修改 `public/content.json` 的 `profile.photo`。也可以直接使用已有图片的 HTTPS 地址。

```json
{
  "src": "/images/profile.jpg",
  "position": "50% 35%"
}
```

页面会保持原图比例并裁成圆形。第二个百分比越小，显示的区域越靠上。图片路径为空或加载失败时会显示 `public/images/profile.svg` 中的固定占位图。

### 给一条记录添加要点

`education.json`、`experience.json`、`publication.json` 中的每条记录都可以写 `bullets`。数组里每个字符串显示为一个圆点，按填写顺序排列，长句换行后与正文对齐。主页、在线简历和打印版共用同一份要点。示例记录如下。

```json
{
  "date": "Aug 2024 – Present",
  "title": "Teaching Assistant",
  "organization": "University of Florida",
  "bullets": [
    "Design and deploy autograders on **Gradescope**.",
    "Lead discussion sections for Data Structures."
  ]
}
```

- 只写 `description` 显示普通段落。也可同时填写 `description` 和 `bullets`，要点会排在段落下方。省略 `bullets` 或填 `[]` 时不显示列表。
- 要点内可用 `**关键词**` 加粗，用 `[链接名](https://example.org)` 添加链接。无需输入圆点符号。
- 可选的 `tech` 是一行技术栈说明，例如 `"tech": "Tech used: Python, Flask, Docker"`。它排在列表下方。
- 论文在在线简历中默认省略有作者的摘要，仍会显示要点。`cvDescription` 只替换简历中的段落。

### 添加论文

打开 `public/publication.json`，将以下结构的一条记录放进它的 `items` 数组。标题默认打开第一条链接，也可以用 `url` 单独指定。分类按钮由 `category` 自动生成。作者名与 `profile.name` 一致时自动加粗，支持共同一作的星号。

```json
{
  "category": "Papers",
  "meta": "Conference 2027",
  "title": "Your paper title",
  "authors": ["Tinghui Zhang", "Coauthor"],
  "description": "What problem did you solve and how?",
  "links": [
    { "label": "Paper", "url": "https://example.org/paper" },
    { "label": "Code", "url": "https://example.org/code" }
  ]
}
```

可选字段有 `note`、`details`、`bibtex`。BibTeX 直接填写字符串或逐行数组，省略后自动隐藏引用按钮。引用信息按原文展示，修改论文元数据后如有 BibTeX 请一并更新。

### 添加学历或工作经历

将记录加到 `public/education.json` 或 `public/experience.json` 的 `items` 中。没有描述或链接时可以省略对应字段。

```json
{
  "date": "Jun – Aug 2027",
  "title": "Your role or degree",
  "organization": "Organization name",
  "description": "A short description"
}
```

### 新增整栏

可以将以下对象保存为 `public/talks.json`，在 `public/content.json` 的 `sections` 数组中加入 `"talks.json"`。也可以将整个对象直接放入该数组。导航栏会自动出现 Talks，链接为 `/#talks`。调整数组顺序即可调整页面和导航顺序。

```json
{
  "id": "talks",
  "title": "Invited Talks",
  "nav": "Talks",
  "layout": "timeline",
  "items": [
    { "date": "May 2027", "title": "Talk title", "organization": "Host" }
  ]
}
```

- `layout` 支持 `publications`（论文、项目）、`timeline`（经历、获奖、报告）、`text`（可只写 description 和 links）、`contact`（默认使用个人邮箱）。全新交互或全新视觉布局需要增加组件。
- `id` 要唯一，以小写英文字母开头，仅用小写字母、数字、连字符。可选 `aliases` 为旧路径数组，已保留 `/projects`、`/about`、`/contact`。
- 省略 `nav` 时使用栏目标题。设为 `false` 可只隐藏导航项。栏目或条目设置 `"visible": false` 可以暂时隐藏。**所有 JSON 内容都能被访问网站的人读取，隐藏字段不适合存放保密信息。**
- 默认简历直接使用同一份数据。`showInCV: false` 只从简历排除这一项或整栏。`cvOrder` 控制简历中的栏目顺序，`cvTitle` 和 `cvDescription` 可分别覆盖简历中的栏目名和条目说明。论文有作者时，简历默认省略摘要。
- `cv.url` 留空会生成可打印简历。若想改用现成 PDF，把文件放进 `public/cv.pdf` 并设置 `"url": "/cv.pdf"`。外部 PDF 需自行更新。

## 构建和 GitHub Pages

```sh
npm run build
npm run preview
```

构建会先校验内容，再生成 `dist/` 和兼容 GitHub Pages 的 `404.html`。直接双击 HTML 无法可靠地加载 JSON，请使用上述预览命令。

保留原项目的 `gh-pages` 脚本。当你准备公开发布时，在已配置 Git 远程仓库的项目根目录运行 `npm run deploy`。它会先自动构建，再将 `dist/` 发布到 `gh-pages` 分支。此方式适用于站点根路径 `https://tzhan024.github.io/`，Pages 发布源应指向该分支的根目录。

只修改本地 JSON 不会自动更新线上站点。走源码发布流程时，每次改完运行 `npm run deploy` 即可。如直接维护静态服务器，也可以只替换站点根目录中对应的 JSON 文件，刷新即可读取新数据。请同时保留 `public/` 目录中的修改，避免下次构建时覆盖。若要更新搜索引擎读取的初始 HTML 标题和描述，需要重新构建。
