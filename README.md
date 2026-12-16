# Bobli 信奥课堂

> 🌐 **在线阅读**：[https://bobli1128.github.io/](https://bobli1128.github.io/)

一套写给 **小学四年级 ~ 初三** 同学的 C++ 信息学奥赛（CSP-J / CSP-S）在线教程，
从「什么是编程」一路讲到图论、动态规划、数论与博弈，全部内容免费开放。

## ✨ 特色

- **零基础友好**：生活化的比喻讲概念（变量是盒子、排序是擂台赛），四年级同学也能跟上
- **图解丰富**：27 张手绘示意图（流程图、递归调用树、背包填表、堆与图结构……）
- **动画课堂**：独立「数学课堂」栏目（高等数学 / 线性代数 / 概率论与数理统计），
  12 个可交互 Canvas 动画（割圆术、切线、黎曼和、矩阵变换、蒙特卡洛求 π……）
- **例题完整**：50+ 道完整例题（题面 → 样例 → 思路 → 参考代码），绝大多数对应洛谷真题
- **大纲对齐**：参照 CCF 官方《NOI 系列认证大纲》组织，覆盖 CSP-J 与 CSP-S 核心考点
- **自动部署**：推送到 `master` 即由 GitHub Actions 自动构建上线

## 📚 课程结构

| 部分 | 内容 | 章节 |
| ---- | ---- | ---- |
| 第一部分 · CSP-J 入门篇 | 语法、分支循环、数组、函数递归、基础算法、数据结构、搜索、DP 入门、竞赛数学 | 第 0 ~ 9 章 |
| 第二部分 · CSP-S 提高篇 | 数据结构进阶、树与图论、DP 进阶、字符串算法、搜索优化、数论进阶 | 第 10 ~ 15 章 |
| 数学课堂（独立栏目） | 高等数学、线性代数、概率论与数理统计，章节按考研数学一大纲编排（8+6+8 章），每课配交互动画与 C++ 数值实验 | 3 门 22 章 |
| 备赛指南 | 报名流程、临场策略、推荐资源 | 附录 |

## 🛠 本地运行

```bash
# 克隆仓库
git clone https://github.com/bobli1128/bobli1128.github.io.git
cd bobli1128.github.io

# 创建虚拟环境并安装依赖
python -m venv .venv
.venv\Scripts\activate        # Windows
# source .venv/bin/activate   # Linux / macOS
pip install -r requirements.txt

# 启动本地实时预览
mkdocs serve
```

浏览器打开 <http://127.0.0.1:8000> 即可预览。

## 🙏 致谢

本站在搭建过程中参考了以下两个优秀的开源仓库，在此致以诚挚的感谢：

- [**hello-algo**（krahets/hello-algo）](https://github.com/krahets/hello-algo)
  —— 站点视觉样式（配色、星空首页、图解风格）借鉴自 hello-algo 的 MkDocs 定制方案，
  其「动画图解、一键运行」的呈现方式直接启发了本站的教学设计。
- [**OI Wiki**（oi-wiki/oi-wiki）](https://github.com/OI-wiki/OI-wiki)
  —— 课程大纲与知识点的组织方式大量参考了 OI Wiki 的体系，它是中文信息学竞赛
  最全面的知识库，本站的许多章节都以它为查漏补缺的标尺。

同时感谢 [洛谷](https://www.luogu.com.cn/) 提供的在线评测平台——本站例题
绝大多数可以在洛谷找到对应题目提交验证。

## 📄 说明

本站内容仅供学习交流使用。发现错误或有改进建议，欢迎在仓库提
[Issue](https://github.com/bobli1128/bobli1128.github.io/issues)。
