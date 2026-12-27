# ChatQuads · AI 对话四象限 · v0.2.0

Turn conversations from **ChatGPT, Claude and Gemini** into a single priority board. Group related chats in folders, leave a next step, and focus on one quadrant at a time.

把散在三个 AI 网页里的对话按轻重缓急排好，点标题就能回到原对话。所有分类留在本机，无需 API Key。

**[Download ZIP · 下载源码及扩展](https://github.com/jasonhongxu05/ChatQuads/archive/refs/heads/main.zip)**  ·  [零基础维护指南](docs/maintain-zh.md)  ·  [测试记录](https://github.com/jasonhongxu05/ChatQuads/actions/workflows/check.yml)  ·  [MIT License](LICENSE)

## 已经安装过？原地更新

**先在旧版右上角的设置里点“导出备份”。保留原安装文件夹，不要卸载。** 卸载会清除本机保存的分类。备份放在安装目录之外。

1. 在 Chrome 地址栏输入 `chrome://extensions`，找到 ChatQuads → **Details（详情）**，查看 **Loaded from（加载位置）**。这是上次用 Load unpacked 选中的文件夹。
2. 把新版 ZIP 解压到另一个位置。打开新版文件夹，直到能直接看见 `manifest.json`、src 和 icons。Windows 隐藏扩展名时，文件可能只显示为 manifest。
3. 在这一层按 **Ctrl+A → Ctrl+C**。打开第 1 步的旧文件夹，按 **Ctrl+V**，同意合并文件夹及替换同名文件。新旧 manifest 应在同一个位置。不要把完整新版文件夹套进旧文件夹。
4. 回到扩展管理页，打开开发者模式，点 **ChatQuads 卡片上的 ↻ Reload（重新加载）**。刷新已打开的 AI 网页。看板底部显示 **v0.2.0** 即已更新。若原数据缺失，先核对 Chrome 个人资料和加载路径，再从设置导入备份。

## 首次安装和使用

1. 下载 ZIP 并解压到固定位置。直接双击 `demo.html` 可试用虚构数据，刷新就会重置。
2. 在电脑版 Chrome 的地址栏打开 `chrome://extensions`，开启“开发者模式”，点击“加载已解压的扩展程序”。选择包含 `manifest.json` 的那一层文件夹，通常是 `ChatQuads-main`。
3. 刷新 ChatGPT、Claude 或 Gemini 网页，点页面右侧的四色方块。如果界面是英文，点右上角的“中”。
4. 把左侧对话拖进象限。把一条对话拖到另一条未分组的对话上，输入名称，就能合成文件夹。也可以勾选几条对话一起归类。
5. 点象限右上角的专注按钮，只看其中一格。悬停对话点 ✓ 完成，点 … 可改标题、写下一步或移动。点标题另开原对话。

## 查看旧对话、移动和改名

- **找旧对话**。展开原网站侧栏，在 ChatQuads 的“待整理”向下滚动或点“加载更早的对话”。从右上角选择另一个平台，点击“加载”后可继续滚动。选“全部”查看本次已加载的合并列表。读取 Claude 历史或其他平台时会打开临时后台标签页，保留登录状态即可。主动切换到该标签页后扩展会将其留给你。
- **能看到多少**取决于网站提供的列表。ChatGPT 可能只展示最近对话。找不到时，在原网页按 Ctrl+K 搜索并打开该对话，再打开看板或粘贴对话网址。Claude 也可直接从 [历史页](https://claude.ai/chats) 打开看板。分享链接和临时聊天不适用。
- **移回待整理**。直接把对话拖回左侧，或悬停点收件箱图标。移回的对话会排在上方，保留标题和下一步，可重新归类或撤销。同一对话在待整理、四象限和已完成中只出现一次。完成时会有约半秒的彩点，系统开启减少动态效果后会关闭。
- **同步标题**。编辑单条对话，勾选“同步修改 … 原标题”，点“保存并同步”。此前只在本机改过的标题也能这样提交。扩展可能打开原对话，通过原网页菜单改名。仅当对应链接显示新标题时才反馈已看到改动。它无法独立确认服务器保存，刷新原网页可复核。若遇到登录、界面变化或标题不匹配，请在原网站完成。取消勾选仅保存到 ChatQuads。撤销看板操作不会改回网站标题。

## Install on desktop Chrome

1. Unzip the download into a permanent folder. To try it first, open `demo.html` and click **EN**. Sample entries stay in memory.
2. Open `chrome://extensions`, enable **Developer mode**, select **Load unpacked** and pick the folder containing `manifest.json`. No build step.
3. Refresh your AI tabs. Click the four-color icon on the right edge. The toolbar action opens the board on other sites as well.
4. Drag from the inbox to a quadrant or a folder. Drop one chat on another ungrouped chat to name a new folder. Use the checkboxes to file several at once.
5. Focus a quadrant, add a next step under **…**, or mark a chat done. A title opens the original chat in a new tab. Press **/** to search and **Esc** to back out.

### Updating an existing installation

Export a backup in Settings. Copy the **contents** of the new folder containing manifest.json over the original unpacked files. Keep the directory and Chrome profile. Click **Reload** on the extension card and refresh your AI tabs. Uninstalling clears local data.

Scroll down the inbox or click **Load older chats**. Choose a provider and explicitly load its list to combine sources in one session. Drag a card back to the inbox or click its tray icon. To change a title on the original site, opt in under **… → Also rename on … → Save and sync**. A new tab may open. A visible new title is a UI check, not a server receipt. Verify on the site if needed. Local undo does not undo a site rename.

## Scope and privacy · 范围和隐私

- No model calls, telemetry, remote code or credential access. Loading uses your signed-in sites and their own interfaces. The extension collects conversation titles and links, without storing message bodies. Opting into a rename submits the title on that site. Folder names and next steps are local.
- Loading Claude history or another provider uses a temporary tab. The board only sees rows exposed by each site. Missing chats can be opened on the site or added by pasting a conversation URL. Native apps are outside this extension.
- Newly discovered links are temporary until filed. Cards moved back to the inbox stay in local storage with their custom titles and notes. Use **Remove** in the editor to forget a saved link. It may still appear in the provider's own list.
- 扩展按需读取网站呈现的标题和链接。未归类的临时列表会随看板关闭而清空。主动移回的链接和看板数据保留在本机，手动同步只向该平台提交标题。移除本地链接不会删除原聊天。
- One browser profile shares the board across accounts. Use separate profiles for separate people. Export a JSON backup in Settings before moving the folder, switching computers or uninstalling. The backup is plain text and contains private chat links. Import merges matching folders and keeps local edits.
- 同一浏览器个人资料下的不同账号共用看板。共用电脑请分开使用浏览器个人资料。移动安装目录、换电脑或卸载前先在设置导出备份。备份含标题、私有网址和备注，请勿公开上传。原聊天被删除后，已保存的链接会失效。

## 设计取舍

[AI Chat Folders](https://github.com/huangzf128/AIChatFolders) 已能跨平台整理聊天。[dsh-4quadrant-todo](https://github.com/ShenpingDD/dsh-4quadrant-todo) 把四象限待办放进 DeepSeek Harness。ChatQuads 把对话本身当作卡片，先决定处理顺序，再按主题分组。每条对话只出现一次，拖走整组即可调整优先级。

## Development

Plain JavaScript and Manifest V3. `src/core.js` defines the data model. `src/worker.js` serializes local writes and manages requested site tabs. `src/site.js` reads native lists and handles opt-in title edits. `src/content.js` injects a closed shadow root for the panel. The separate demo uses the same interface with sample data only.

Run `node --test tests/core.test.cjs` with Node 22 or newer. For the extension integration suite, use `node tests/browser.cjs` with Playwright and its Chromium browser installed outside the project. The suite serves local mock pages for the three AI origins without sending chat data to any provider.

Independent project, unaffiliated with OpenAI, Anthropic or Google. [MIT](LICENSE).
