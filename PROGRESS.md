# ChatQuads v0.1.0 进度

2026-12-27 · 马来西亚时间

## 已完成

- GitHub 公开仓库和 MIT 许可已建立。首版支持 ChatGPT、Claude、Gemini 桌面网页，以对话链接为单位分四象限，支持各象限内的独立文件夹、整组移动、专注模式和返回原对话。
- 上传了中英文操作说明、独立演示和可复现测试。新增 [零基础维护指南](docs/maintain-zh.md)。
- 修正了中英文象限标题错位，扩大拖动区域。测试环境已改为 Ubuntu 24.04。
- [首轮通过记录](https://github.com/jasonhongxu05/ChatQuads/actions/runs/51973967121) 包括 13 项数据测试和 Chromium 加载实际 Manifest V3 扩展。模拟三个站点的侧栏，检查保存、重开、跨站共享、分组、切换象限、恢复和撤销。未登录真实用户账号。

## 最终验收 · 已完成

- [扩展复测记录](https://github.com/jasonhongxu05/ChatQuads/actions/runs/52048129096) 对应功能与测试版本 [f8df7cd](https://github.com/jasonhongxu05/ChatQuads/commit/f8df7cdff1f08dcdf046ded51b24a2b4648f5809)。13 项数据测试全部通过，Chromium 实际加载扩展，连续拖入四个象限、批量归类、撤销、文件夹移动、恢复和重新打开均通过。
- 已检查交付 ZIP 的 18 个文件与上述版本一致，清单在压缩包根目录，脚本语法、图标、入口和压缩包完整性通过检查。仓库的 Download ZIP 另含开发测试和进度文件。
- 演示使用虚构数据，刷新重置。扩展仅处理桌面网页中已加载的侧栏和当前对话，网址也可手动粘贴。测试未涉及真实账号、手机原生 App 或 Chrome 商店上架。

## 剩余与下一步

本次首版范围内没有遗留开发任务。使用者按 [安装说明](README.md) 在本机加载扩展。后续修改以新的需求或可复现的问题为准。
