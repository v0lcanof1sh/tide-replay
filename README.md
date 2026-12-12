# Tide Replay 🐠

Watch a Git repository or a Codex CLI session unfold in a pixel aquarium. Each fish is a contributor. A dotted line connects two people who edited the same file in quick succession.

**[Live demo](https://v0lcanof1sh.github.io/tide-replay/?lang=en)** · **[中文体验](https://v0lcanof1sh.github.io/tide-replay/)** · [Download HTML](https://raw.githubusercontent.com/v0lcanof1sh/tide-replay/main/tidereplay/Tide-Replay.html) · [Feedback](https://github.com/v0lcanof1sh/tide-replay/issues/new/choose)

![Three contributors edit en.json in under half an hour](./tidereplay/walkthrough.gif)

## Try it in 30 seconds

Open the demo and select **Take the tour**. Follow three edits to the same file in [Orca](https://github.com/stablyai/orca). Change the window from 15 minutes to 5 minutes. Both handoffs disappear. The links help you inspect edits, but they do not establish a merge conflict.

No installation or account is needed to explore the sample. To work offline, save the HTML file and open it in a browser. Use the language button to switch between English and Chinese. Imported files stay in your browser. External links open GitHub.

## Replay your own work

With Node.js 24 and Git installed, run this from the project root and use **Import JSON** in the viewer.

```sh
node tidereplay/export.mjs /path/to/repo 30 > tidereplay/my-replay.json
```

For a live Codex CLI view, run the following from the project you want Codex to work on. Replace the task and the path to this checkout. The command starts a normal Codex task with your own account and settings.

```sh
codex exec --json "YOUR TASK" | node /path/to/tide-replay/tidereplay/capture.mjs --live > replay.json
```

Open the local address printed in the terminal. Press Ctrl+C after the task finishes to close the viewer. Omit `--live` to write only the JSON. The adapter consumes one ordered [Codex event stream](https://developers.openai.com/codex/noninteractive/). It records successful file-change items at receipt time. Shell commands, prompts, replies and failed patches are excluded. A thread represents one fish. Edits performed indirectly by commands may be absent. The adapter never reads session folders.

The tools alias authors, threads and paths by default. Times and collaboration patterns may still identify a project. Review any data you share.

## 中文快速开始

打开[中文演示](https://v0lcanof1sh.github.io/tide-replay/)，点「试试 3 步导览」，跟着虚线查看三位作者在半小时内怎样先后修改同一个文件。也可以下载 [单文件版](./tidereplay/Tide-Replay.html) 离线使用。

[导入自己的仓库或连接 Codex CLI](./tidereplay/README.md) · [反馈与贡献](./CONTRIBUTING.md) · [版本记录](./CHANGELOG.md)

## Follow and contribute

Choose **Watch → Custom → Releases** on GitHub for version notifications. [Tell us](https://github.com/v0lcanof1sh/tide-replay/issues/new/choose) which change was worth reviewing or what got in the way. Please remove private paths, logs and personal details.

Licensed under [Apache-2.0](./LICENSE). The bundled example contains public commit metadata from [stablyai/orca](https://github.com/stablyai/orca) with links to the original commits.
