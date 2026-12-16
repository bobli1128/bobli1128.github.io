---
description: 构建、提交、推送并部署站点到 GitHub Pages（含部署抖动自动重试）
---

# /deploy 站点部署

把当前工作区的改动构建、提交、推送并部署上线。$ARGUMENTS（用户附加说明，可为空）非空时并入提交信息正文。

按顺序执行：

1. `git status --porcelain` 查看工作树。若为空：告知「没有可部署的改动」并停止。
   若存在与本次任务明显无关的脏文件：先向用户列出并确认是否一并提交，不要默默带上。
2. 用 `.venv/Scripts/python.exe -m mkdocs build` 构建验证；输出含 WARNING 或 ERROR
   时先修复再继续，不要带着警告上线。
3. `git add` 本次相关文件并提交：提交信息用中文，首行概括改动、正文列要点，
   风格对齐 `git log` 既有提交。
4. `git push origin master`。
5. 用 `gh run list --limit 1 --json databaseId` 取最新部署 run 的 id，随后每 10 秒
   轮询一次 `gh run list --limit 1 --json status,conclusion`，直至 completed。
6. 若结果为 failure：用 `gh run view <run-id> --log-failed` 查原因。若是
   「No artifacts named github-pages」或「Fetching artifact metadata failed」类
   GitHub 瞬时抖动，执行 `gh run rerun <run-id>` 后回到第 5 步继续轮询
   （最多自动重试 2 次）；其他错误原样报告用户并停止。
7. 部署成功后，`curl` 线上 https://bobli1128.github.io/ 下与本次改动对应的
   1~2 个页面抽查（确认新内容已出现；直连超时再加
   `-x socks5h://127.0.0.1:10808` 走代理重试一次）。
8. 向用户汇报：提交号、Actions 结论、线上验证结果；如 Pages 存在分钟级缓存延迟，如实说明。
