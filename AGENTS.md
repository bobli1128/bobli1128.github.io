# Bobli 信奥课堂 · 项目规范

写给四年级~初三同学的 C++ 信奥赛（CSP-J/S）MkDocs Material 教程，
附带独立顶级栏目「数学课堂」（高数 / 线代 / 概率统计）。
推送 master 即由 GitHub Actions 自动构建部署到 https://bobli1128.github.io/ 。

## 常用命令

```bash
# 本地构建验证（必须做到零 WARNING / 零 ERROR 再提交）
.venv/Scripts/python.exe -m mkdocs build

# 本地实时预览（127.0.0.1:8000）
.venv/Scripts/python.exe -m mkdocs serve

# 动画 JS 语法检查
node --check docs/javascripts/math-anim.js
```

## 内容版式规范

### 章首页（每章 index.md）

- 标题格式 `# 第 N 章 · 章名`（数学课堂三科的 index 用科目名，不带章号）
- 固定顺序：一句导语 → `## 学习目标`（`- [ ]` 清单）→ 课程表格
  （列：课程 | 内容 | 状态，状态用 ✅ 已上线 / 🚧 编写中 / 🕓 规划中）
  → `!!! tip` 提示框（交代与相邻知识的联系）

### 正文课

- 固定骨架：生活化比喻开场 → 概念 + 公式 → **记忆锚点**（加粗行）→
  C++ 编程实验 → 例题 → `## 动手试一试`（3~4 题，括号内附答案）→
  结尾一行：预告下一课 + 返回课程目录链接
- 例题题面用引用块：`> **题目描述** / **输入格式** / **输出格式** /
  **数据范围** / **样例输入 / 样例输出**`（样例用 text 代码块），
  随后 **思路分析** + **参考代码**（cpp 代码块）
- C++ 为竞赛风格、中文注释；例题尽量对应洛谷真题

### 数学课堂（独立栏目）

- 目录：`docs/calc`（高数）、`docs/linalg`（线代）、`docs/prob`（概率统计），
  不占用 CSP 第 0~15 章编号
- **章节体系参照考研数学一大纲**：高数 8 章 / 线代 6 章 / 概率统计 8 章；
  每章一个 `chNN/` 目录（如 `calc/ch01/`），内含章首页 `index.md` 与课程页；
  未开课章节在三科总览表中标 🕓，不建空目录
- 科目总览（`calc/index.md` 等）= 章节目录表（全部章节 + 状态）；
  章首页 = 学习目标 + 本章节课程表 + tip
- 面向更广读者，不要求信奥背景，但每课保留「C++ 数值实验」这一站点特色
- 公式直接用 `$...$` 行内 / `$$...$$` 独立（MathJax 已配好，矩阵环境也可用）

## 动画规范（math-anim）

- Canvas 动画挂载写法：

  ```html
  <div class="anim" data-anim="组件名" data-caption="一句话字幕">（启用 JavaScript 后可观看动画）</div>
  ```

- 组件在 `docs/javascripts/math-anim.js` 末尾的 `DEMOS` 表注册。
  现有：`limit-circle`、`tangent`（`data-fn="quad"` 或 `"cubic"`）、`riemann`、
  `taylor`、`matrix`、`eigen`、`dice`、`binormal`、`montecarlo`、`clt`、`disc`
- 纯 CSS 分步动画（无 JS）：

  ```html
  <div class="anim anim-steps" data-caption="...">
    <div class="step" style="--i:0">第一步内容</div>
    <div class="step" style="--i:1">第二步内容</div>
  </div>
  ```

- 新动画组件必须：配色走 `theme()`（跟随明暗模式）、支持 `REDUCED`
  （prefers-reduced-motion）降级、带暂停/重置控件；改完 JS 先 `node --check`，
  再用浏览器截图验证渲染效果

## 部署约定

- 提交信息用中文：首行概括改动，正文列要点，风格对齐 `git log` 既有提交
- 推送 master 后 GitHub Actions 自动部署；「Deploy to GitHub Pages」一步
  偶发 `No artifacts named github-pages` / `Fetching artifact metadata failed`
  瞬时失败（GitHub 抖动，非内容问题）→ `gh run rerun <run-id>` 重跑即可
- 部署成功后用 `curl` 抽查线上页面对应改动；直连超时可加
  `-x socks5h://127.0.0.1:10808` 走代理重试

## 写作语气

- 信奥篇：面向四~初三同学，比喻要生活化（变量是盒子、排序是擂台赛），
  保持防坑意识（组合数 long long、浮点精度、主元选取）
- 数学课堂：行文更成熟一档，但保留比喻与记忆锚点；每个知识点尽量落到
  一个编程结合点（梯度下降、蒙特卡洛、幂迭代……）
