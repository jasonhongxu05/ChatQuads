# 零基础维护 ChatQuads

日常使用只需装好扩展。要修改功能，用 Codex 或 Claude Code 选一个就够了。

## 只想用新版

从 GitHub 下载 ZIP 安装的版本可以[原地更新](../README.md)。先导出备份，把新文件复制到原来的扩展文件夹里，再重新加载扩展并刷新网页。不用重新安装或学习 Git。

## 第一次把项目放到电脑

1. 打开 [GitHub Desktop](https://desktop.github.com/) 登录自己的 GitHub。点 **File → Clone repository**，选择自己的 ChatQuads 仓库和一个固定目录。没有写权限的贡献者先在 GitHub 点 **Fork**，再克隆自己的副本。
2. 打开 [ChatGPT 桌面版](https://learn.chatgpt.com/docs/app)，选 **Codex**，打开刚才克隆的整个文件夹。已有合适的 Claude 订阅也可用 [Claude 桌面版](https://code.claude.com/docs/en/desktop-quickstart) 的 **Code → Local → Open folder**。
3. 如果这份副本用作测试，请在单独的 Chrome 个人资料里加载它。这样即使试验失败，也不会动到日常使用的看板。正式使用的扩展更新前，先从设置导出 JSON 备份。

## 每次改一个功能

在 GitHub Desktop 点 **Current branch → New branch**，取名例如 `remember-folders`，让编程助手在当前文件夹执行。可以直接发这段话。

> 先阅读 README、manifest.json、src 和 tests，给 ChatQuads 加一个功能。让我折叠文件夹后，关闭看板再打开仍能保持折叠状态。搜索时临时展开匹配项，清空搜索后恢复。旧版数据和导入备份仍要能用。只在本机保存，保持中英文界面，不增加权限和外部服务。请直接修改代码，运行已有测试并添加一个重开看板的测试，说明你实际验证了什么。先不要提交或发布。

验收时按用户的动作检查。用测试账号加两条对话，合成一个文件夹，折叠后刷新，搜索其中一条，清空搜索，再确认文件夹恢复折叠。遇到问题，发截图和操作顺序给同一个助手。截图记得遮住真实聊天标题和网址。

## 看见修改，再决定发布

在 `chrome://extensions` 找到测试版，点卡片上的刷新按钮，再刷新 AI 网页。改了保存逻辑或侧栏识别时，单开演示文件无法验证这部分功能。

满意后，在 GitHub Desktop 检查 **Changes**，别勾选个人备份、聊天截图或临时文件。填写改动摘要，点 **Commit to 当前分支 → Publish branch**，到 GitHub 建立 Pull Request，确认测试和变更范围后合并到 `main`。项目的下载链接会跟随主分支。发布正式版前同步更新 `manifest.json` 的版本号，并在 **Releases → Draft a new release** 为通过测试的版本打标签，例如 `v0.2.0`。

使用 GitHub ZIP 安装的人需要自行更新。保持原安装文件夹路径，更新文件后点扩展卡片的刷新按钮。以后若想让普通用户点一次就安装和自动更新，再准备 [Chrome Web Store 发布](https://developer.chrome.com/docs/webstore/publish)。

## 功能在哪个文件

| 想改什么 | 让助手先读 |
| --- | --- |
| 支持更多 AI、识别网址、去重 | `manifest.json`、`src/core.js` |
| 修改四象限、文件夹、拖动或操作按钮 | `src/ui.js`、`src/strings.js` |
| 修改颜色、字号与布局 | `src/styles.js` |
| 保存、跨标签页同步、导入或撤销 | `src/worker.js`、`src/core.js`、`src/content.js` |
| 模拟数据和浏览器测试 | `src/demo.js`、`tests/` |

[GitHub Desktop 入门](https://docs.github.com/en/desktop/overview/getting-started-with-github-desktop) · [Chrome 加载本地扩展](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world) · [Playwright 扩展测试](https://playwright.dev/docs/chrome-extensions)
