# ChatQuads · AI 对话四象限

Turn conversations from **ChatGPT, Claude and Gemini** into a single priority board. Group related chats in folders, leave a next step, and focus on one quadrant at a time.

把散在三个 AI 网页里的对话按轻重缓急排好，点标题就能回到原对话。所有分类留在本机，无需 API Key。

**[Download ZIP · 下载源码及扩展](https://github.com/jasonhongxu05/ChatQuads/archive/refs/heads/main.zip)**  ·  [零基础维护指南](docs/maintain-zh.md)  ·  [测试记录](https://github.com/jasonhongxu05/ChatQuads/actions/workflows/check.yml)  ·  [MIT License](LICENSE)

## 安装和使用

1. 下载 ZIP 并解压到固定位置。直接双击 `demo.html` 可试用虚构数据，刷新就会重置。
2. 在电脑版 Chrome 的地址栏打开 `chrome://extensions`，开启“开发者模式”，点击“加载已解压的扩展程序”。选择包含 `manifest.json` 的那一层文件夹，通常是 `ChatQuads-main`。
3. 刷新 ChatGPT、Claude 或 Gemini 网页，点页面右侧的四色方块。如果界面是英文，点右上角的“中”。
4. 把左侧对话拖进象限。把一条对话拖到另一条未分组的对话上，输入名称，就能合成文件夹。也可以勾选几条对话一起归类。
5. 点象限右上角的专注按钮，只看其中一格。悬停对话点 ✓ 完成，点 … 可改标题、写下一步或移动。点标题另开原对话。

只读取打开看板时网页已经加载的侧栏链接和当前页面标题。更早的聊天需要先在原侧栏滚动加载，再重新打开看板。找不到的对话可以用“添加链接”粘贴地址栏里的具体对话网址。分享链接和临时聊天不适用。

## Install on desktop Chrome

1. Unzip the download into a permanent folder. To try it first, open `demo.html` and click **EN**. Sample entries stay in memory.
2. Open `chrome://extensions`, enable **Developer mode**, select **Load unpacked** and pick the folder containing `manifest.json`. No build step.
3. Refresh your AI tabs. Click the four-color icon on the right edge. The toolbar action opens the board on other sites as well.
4. Drag from the inbox to a quadrant or a folder. Drop one chat on another ungrouped chat to name a new folder. Use the checkboxes to file several at once.
5. Focus a quadrant, add a next step under **…**, or mark a chat done. A title opens the original chat in a new tab. Press **/** to search and **Esc** to back out.

## Scope and privacy · 范围和隐私

- Local links only. No model calls, telemetry, external scripts, account credentials or message-body collection. Changes do not alter the original conversations.
- The inbox sees the current chat and links already rendered in supported sidebars. Open an older chat or paste its address if a site changes its layout. Original accounts and access are still required. Native AI apps are outside this extension.
- One browser profile shares the board across accounts. Use separate profiles for separate people. Export a JSON backup in Settings before moving the folder, switching computers or uninstalling. The backup is plain text and contains private chat links. Import merges matching folders and keeps local edits.
- 同一浏览器个人资料下的不同账号共用看板。共用电脑请分开使用浏览器个人资料。移动安装目录、换电脑或卸载前先在设置导出备份。备份含标题、私有网址和备注，请勿公开上传。原聊天被删除后，已保存的链接会失效。

## 设计取舍

[AI Chat Folders](https://github.com/huangzf128/AIChatFolders) 已能跨平台整理聊天。[dsh-4quadrant-todo](https://github.com/ShenpingDD/dsh-4quadrant-todo) 把四象限待办放进 DeepSeek Harness。ChatQuads 把对话本身当作卡片，先决定处理顺序，再按主题分组。每条对话只出现一次，拖走整组即可调整优先级。

## Development

Plain JavaScript and Manifest V3. `src/core.js` defines the data model. `src/worker.js` serializes local writes. `src/content.js` injects a closed shadow root for the panel. The separate demo uses the same interface with sample data only.

Run `node --test tests/core.test.cjs` with Node 22 or newer. For the extension integration suite, use `node tests/browser.cjs` with Playwright and its Chromium browser installed outside the project. The suite serves local mock pages for the three AI origins without sending chat data to any provider.

Independent project, unaffiliated with OpenAI, Anthropic or Google. [MIT](LICENSE).
