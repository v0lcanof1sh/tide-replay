# 参与 Tide Replay

## 一句话也能帮上忙

在页面上点「反馈与更新」。选择试用感受、遇到问题或功能建议，写下最想改变的一件事。复制反馈或保存草稿，核对后发给邀请你试用的人。若使用带 GitHub 入口的版本，可以前往 Issues 粘贴提交，英文反馈也欢迎。

请不要直接附带私有仓库的导出文件、日志或未处理的截图。复现问题时可用 A、B 和虚构路径替代真实信息。未经同意的私下反馈只用于改进，不会原文发布。

## 跟进建议与版本

在 GitHub 上，想跟进单个问题可以在对应 Issue 点 Subscribe。想只关注版本更新，可以在项目主页选 **Watch → Custom → Releases**，再保存选择。[GitHub 通知设置说明](https://docs.github.com/en/subscriptions-and-notifications/get-started/configuring-notifications)。独立离线文件不会主动检查更新。

我们会把能复现的问题关联到修复和测试，并在[版本记录](./CHANGELOG.md)里给出验证方法。若与已有建议重复，会指向原讨论。

## 第一次贡献

- **体验测试**　尝试从手机上找到上一位修改者，记录卡住的步骤。
- **文档**　用一个不含私有数据的小例子说明什么情况下接力提示有用。
- **代码**　先描述问题和预期行为。改动后从项目根目录运行以下命令，核对单文件体验版与源码一致。

```sh
cd tidereplay
node --test test/*
node build.mjs v0lcanof1sh/tide-replay
cp Tide-Replay.html ../docs/index.html
```

前端改动请检查窄屏、桌面、键盘操作和离线模式。提交中只保留和该问题有关的改动，不要附带本地项目记录。
