# Tide Replay · 协作回放

一条鱼对应一位参与者。沿着虚线看谁先后碰过同一个文件，再回到原始提交检查原因。

[单文件体验版](./Tide-Replay.html) · [9 秒动图](./walkthrough.gif) · [反馈与订阅](../CONTRIBUTING.md)

## 60 秒体验

1. 用浏览器打开 [index.html](./index.html)。不需要联网、账号、API Key 或安装依赖。点击原始提交链接会前往 GitHub。
2. 默认显示 Orca 的 22 条公开提交样本。在右侧“同文件接力”点击第二条，找到 harrychan52 和 nwparker 的改动。在小屏幕上，接力列表位于播放器下方。
3. 展开文件清单，点击“回看”返回上一位作者的事件。将时间窗口切换为 5 分钟，观察列表变化。
4. 切换“Agent · 模拟事件”查看虚构的开发过程。播放时每个事件占相同的时间，顶部时钟显示真实事件时间（UTC）。

## 导入自己的 Git 历史

在此目录中使用 Node.js 和 Git 运行下列命令，把生成的文件从页面右上角导入。开发环境为 Node.js 24 和 Git 2.50。当前工作区尚无提交时，请指定一个有历史记录的代码仓库。

```sh
node export.mjs /path/to/repo 30 > my-replay.json
node --test test/*.cjs
```

取 HEAD 可达的最近 30 个非合并提交，跳过空提交。导出只读 Git 历史，不包含源码、Diff、提交说明和提交哈希。按作者邮箱区分参与者，邮箱和路径默认替换为序号，时间与协作关系仍可能暴露信息。仅在本地需要查看路径时使用 `node export.mjs /path/to/repo 30 --paths > my-local.json`。公开前请自行审阅导出内容。

自备事件也可以，文件格式为 JSON 数组。所有事件应来自同一个项目，路径规则保持一致。页面按时间排序，同一时刻按输入顺序。限制为 5 MB、1–500 条事件、最多 12 个参与者和 20,000 条文件记录。

```json
[
  {"time":"2026-12-12T08:00:00Z","actor":"A","files":["src/menu.ts"]},
  {"time":"2026-12-12T08:04:00Z","actor":"B","files":["src/menu.ts"]}
]
```

## 连接 Codex CLI

在要执行任务的仓库中，把下面的任务和本地源码路径替换为实际值。第一段会用你的账号和现有权限执行一次 Codex 任务，可能消耗额度。第二段只读取标准输出中的 [JSONL 事件](https://developers.openai.com/codex/noninteractive/)。

```sh
codex exec --json "YOUR TASK" | node /path/to/tide-replay/tidereplay/capture.mjs --live > replay.json
```

打开终端显示的 127.0.0.1 临时地址。等待期间页面展示标有说明的示例。收到首个成功的文件变更后，切换到采集数据。结束后按 Ctrl+C 关闭本地服务。省略 `--live` 就只输出 JSON。请选择新的输出文件名，避免覆盖原有文件。

每个线程编号对应一条鱼，只支持顺序输入的一路事件。仅收录 item.completed 中状态为 completed 的 file_change。时间使用收到事件的时刻，旧日志不适合还原编辑间隔。脚本不读取历史会话目录，不记录提示词、聊天、命令输出或失败补丁。通过 shell 写入的文件可能没有对应事件。没有符合条件的改动时不会生成有效的回放数据。

## 如何理解接力

对于每条事件中的每个路径，只比较上一次修改该路径的事件。参与者不同且时间差不超过设定窗口，就计一次接力。同一提交中重复路径只算一次。如果两次提交涉及多个共同文件，会逐文件计数。时钟使用提交时间，不能据此推断实际编辑时段、同一行被覆盖、合并冲突或谁是 Agent。重命名按删除和新增处理，跨分支也可能出现同路径。Git 历史不能自动识别 Agent。当前不支持视频导出。

## 公开样本与复现

[examples/orca.js](./examples/orca.js) 保留 2026-12-12 读取的 [stablyai/orca](https://github.com/stablyai/orca) 22 条公开提交的 GitHub 用户名、时间、SHA 和文件名。固定样本仅用于验证回放，不推断仓库整体情况。以下是样本中三次修改 `src/renderer/src/i18n/locales/en.json` 的记录。

| UTC | GitHub 提交 | 距上一次 |
|---|---|---|
| 09:06:48 | [4628f6b](https://github.com/stablyai/orca/commit/4628f6b39ce4d64c09beb4ca7545e1c2221d54b2) | — |
| 09:21:32 | [335757d](https://github.com/stablyai/orca/commit/335757d99f3623358fcc909976f1e94b4585ac96) | 14 分 44 秒 |
| 09:35:18 | [f3b7693](https://github.com/stablyai/orca/commit/f3b769373b03edba05b1ad0711243945bf9bbe41) | 13 分 46 秒 |

算法见 [replay.js](./replay.js)，动画见 [tank.js](./tank.js)，交互见 [app.js](./app.js)。运行 `node build.mjs v0lcanof1sh/tide-replay` 可重新打包带反馈入口的单文件版，省略仓库名时生成独立离线版。
