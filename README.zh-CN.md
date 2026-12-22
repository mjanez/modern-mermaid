# <img src="public/favicon.svg" width="32" height="32" align="center" alt=""> Modern Mermaid

在线 [Mermaid](https://mermaid.js.org/) 图表编辑器。一侧写代码，另一侧看图，选好主题后导出，就能用在文档、幻灯片或 Pull Request 里。无需安装，也不用注册账号。

**[打开编辑器](https://modern-mermaid.mjanez.dev/zh-CN/)** · [文档（英文）](https://modern-mermaid.mjanez.dev/docs/)

[English](README.md) · [Español](README.es.md) · [Português](README.pt.md) · [日本語](README.ja.md) · 简体中文

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/editor-dark.png">
  <img src="docs/images/editor-light.png" alt="Modern Mermaid 界面：左侧是 AWS 架构的代码，右侧是渲染出的图表">
</picture>

## 这个分支增加了什么

本项目是 [gotoailab/modern_mermaid](https://github.com/gotoailab/modern_mermaid) 的扩展分支。编辑器、实时预览、标注工具和其中 24 个主题来自原项目，本版本在此基础上做了以下扩展：

|  | 原项目 | 本分支 |
|---|---|---|
| Mermaid | 11 | 13（测试版） |
| 主题 | 24 | 38 |
| 架构图图标 | Mermaid 自带的 5 个 | 新增 240 个，包括 Azure、AWS 和 Google Cloud |
| 编辑器 | 语法高亮 | 新增自动补全、撤销历史、图标搜索和拖入文件 |
| 导出 | PNG 和 JPG | 新增 SVG、`.mmd` 和 ASCII 文本，图片支持 1x 到 4x |
| 分享链接 | 代码、主题、背景和字体 | 新增标注和节点颜色 |
| 本地保存 | 无 | 恢复上次的内容，并可按名称保存图表 |
| 触摸屏 | 不支持 | 拖动平移、双指缩放，小屏幕上用标签页切换 |

另外还有一份[参考文档](https://modern-mermaid.mjanez.dev/docs/)，其中的示例可以直接在编辑器中打开。

## 主题

同一张流程图在 38 个主题中的 6 个下的效果。点击任意一张即可在编辑器中打开。

<table>
  <tr>
    <td width="33%"><a href="https://modern-mermaid.mjanez.dev/?theme=githubDark&amp;c=GYGw9g7gxgFghgJwC4AIAyAlAUClVFIDaAwgQLooC0lAfCgA5wCWAJgN4AKzLA-AL44G3KrQA%2BATQCmAZ1EppMJvUIBlRfRRgELSQjKDGrETVEA5MHISSkCAJ6EM1u0NsBbSQDsk%2B3FZu3jPAIsIA"><img src="docs/images/theme-githubDark.png" alt="GitHub Dark"></a><br>GitHub Dark</td>
    <td width="33%"><a href="https://modern-mermaid.mjanez.dev/?theme=gitlabLight&amp;c=GYGw9g7gxgFghgJwC4AIAyAlAUClVFIDaAwgQLooC0lAfCgA5wCWAJgN4AKzLA-AL44G3KrQA%2BATQCmAZ1EppMJvUIBlRfRRgELSQjKDGrETVEA5MHISSkCAJ6EM1u0NsBbSQDsk%2B3FZu3jPAIsIA"><img src="docs/images/theme-gitlabLight.png" alt="GitLab Light"></a><br>GitLab Light</td>
    <td width="33%"><a href="https://modern-mermaid.mjanez.dev/?theme=academic&amp;c=GYGw9g7gxgFghgJwC4AIAyAlAUClVFIDaAwgQLooC0lAfCgA5wCWAJgN4AKzLA-AL44G3KrQA%2BATQCmAZ1EppMJvUIBlRfRRgELSQjKDGrETVEA5MHISSkCAJ6EM1u0NsBbSQDsk%2B3FZu3jPAIsIA"><img src="docs/images/theme-academic.png" alt="Academic Paper"></a><br>Academic Paper</td>
  </tr>
  <tr>
    <td width="33%"><a href="https://modern-mermaid.mjanez.dev/?theme=solarizedLight&amp;c=GYGw9g7gxgFghgJwC4AIAyAlAUClVFIDaAwgQLooC0lAfCgA5wCWAJgN4AKzLA-AL44G3KrQA%2BATQCmAZ1EppMJvUIBlRfRRgELSQjKDGrETVEA5MHISSkCAJ6EM1u0NsBbSQDsk%2B3FZu3jPAIsIA"><img src="docs/images/theme-solarizedLight.png" alt="Solarized Light"></a><br>Solarized Light</td>
    <td width="33%"><a href="https://modern-mermaid.mjanez.dev/?theme=ghibli&amp;c=GYGw9g7gxgFghgJwC4AIAyAlAUClVFIDaAwgQLooC0lAfCgA5wCWAJgN4AKzLA-AL44G3KrQA%2BATQCmAZ1EppMJvUIBlRfRRgELSQjKDGrETVEA5MHISSkCAJ6EM1u0NsBbSQDsk%2B3FZu3jPAIsIA"><img src="docs/images/theme-ghibli.png" alt="Studio Ghibli"></a><br>Studio Ghibli</td>
    <td width="33%"><a href="https://modern-mermaid.mjanez.dev/?theme=brutalist&amp;c=GYGw9g7gxgFghgJwC4AIAyAlAUClVFIDaAwgQLooC0lAfCgA5wCWAJgN4AKzLA-AL44G3KrQA%2BATQCmAZ1EppMJvUIBlRfRRgELSQjKDGrETVEA5MHISSkCAJ6EM1u0NsBbSQDsk%2B3FZu3jPAIsIA"><img src="docs/images/theme-brutalist.png" alt="Brutalist"></a><br>Brutalist</td>
  </tr>
</table>

## 云架构图标

在 `architecture-beta` 图表中，用 `图标包:名称` 的格式指定图标：

```text
architecture-beta
  group cloud(azure:subscription)[Azure]
  service api(azure:container-apps)[API] in cloud
  service db(azure:postgresql)[Database] in cloud

  api:R --> L:db
```

可以在[图标目录](https://modern-mermaid.mjanez.dev/docs/icons)中搜索全部图标，也可以在编辑器中按 `Ctrl/Cmd + K`。这些图标包属于 Modern Mermaid，GitHub 和其他 Mermaid 渲染工具可能无法显示，这时请把图表导出为图片。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/icons-dark.png">
  <img src="docs/images/icons-light.png" alt="带搜索框和图标包筛选的图标目录">
</picture>

## 使用须知

- 草稿和已保存的图表只存在你的浏览器里，清除网站数据后就会丢失。
- 分享链接包含完整的图表内容，任何拿到链接的人都能看到。
- 标注会随分享链接一起传递，但不会出现在导出的图片中。
- ASCII 文本支持流程图、时序图、ER 图和其他几种类型。遇到不支持的类型，编辑器会提示。
- 右键点击节点，或在触摸屏上长按节点，可以更改颜色。

| 快捷键 | 操作 |
|---|---|
| `Ctrl/Cmd + K` | 查找图标 |
| `Ctrl/Cmd + /` | 注释或取消注释 |
| `Ctrl/Cmd + Z`, `Ctrl/Cmd + Shift + Z` | 撤销、重做 |
| `Esc` | 退出全屏或关闭菜单 |

## 本地运行

需要 Node.js 20.19+ 或 22.12+，以及 pnpm。

```bash
git clone https://github.com/mjanez/modern-mermaid.git
cd modern-mermaid
pnpm install
pnpm dev
```

编辑器地址为 http://localhost:5173。如需作为 Chrome 扩展使用，请运行 `pnpm build:extension`，然后在 `chrome://extensions` 中开启开发者模式并加载 `dist-extension` 文件夹。

提交 Pull Request 之前，请阅读 [CONTRIBUTING.md](CONTRIBUTING.md)，并运行 `pnpm lint`、`pnpm test` 和 `pnpm build`。编程智能体可参考 [AGENTS.md](AGENTS.md)，以及用本编辑器创建图表的[技能说明](skills/modern-mermaid/SKILL.md)。

## 许可证与致谢

与原项目一样采用 [MIT](LICENSE) 许可证。感谢 [gotoailab/modern_mermaid](https://github.com/gotoailab/modern_mermaid) 及其贡献者为这个编辑器打下基础，也感谢 [Mermaid](https://mermaid.js.org/) 团队开发的图表引擎。
