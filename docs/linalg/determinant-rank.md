# 行列式与秩

矩阵乘上向量会把平面**拉伸、旋转、压扁**——压到什么程度算「彻底压坏」？行列式与秩就是给矩阵做体检的两个指标：一个量**变形的幅度**，一个数**信息的存量**。

## 二阶行列式：一秒算出「面积缩放倍数」

$$\det\begin{bmatrix} a & b \\ c & d \end{bmatrix} = ad - bc$$

这不是死记的公式——它有精确的几何身份：**单位正方形经这个矩阵变换后的（有向）面积**。面积放大几倍，行列式就是几；符号告诉你平面有没有被「翻转」（镜像）。

下面这个动画把「面积缩放」演给你看，盯住右下角的 `det` 读数：

<div class="anim" data-anim="matrix" data-caption="拖动滑杆切换旋转 / 剪切 / 缩放：行列式 = 单位正方形被变换后的有向面积（剪切时面积不变！det = 1）">（启用 JavaScript 后可观看动画）</div>

三个值得记住的读数：

- **旋转**：$\det = \cos^2\theta + \sin^2\theta = 1$——旋转不改变面积；
- **剪切**：$\det = 1$——把正方形推成平行四边形，底和高都没变；
- **缩放 $k$ 倍**：$\det = k^2$——两个方向各缩 $k$ 倍，面积平方。

$\det = 0$ 最危险：矩阵把整个平面**压成一条线**，面积归零，信息塌方。

## 三阶行列式：降阶展开

三阶以上用「按某一行展开」递推——比如按第一行：

$$\det\begin{bmatrix} a & b & c \\ d & e & f \\ g & h & i \end{bmatrix} = a\,\det\begin{bmatrix} e & f \\ h & i \end{bmatrix} - b\,\det\begin{bmatrix} d & f \\ g & i \end{bmatrix} + c\,\det\begin{bmatrix} d & e \\ g & h \end{bmatrix}$$

划掉 $a$ 所在的行与列，剩下的小行列式乘上 $a$；符号 $+,-,+$ 交替（棋盘格规则 $(-1)^{i+j}$）。四阶按三阶展开……层层降阶，正好是**递归**的形状。

## 秩：矩阵里的「信息量」

消元后剩下的非零行数，叫矩阵的**秩**（rank）。它回答一个问题：**这一堆行里，真正「有料」的有几行？**

$$A = \begin{bmatrix} 1 & 2 \\ 2 & 4 \\ 3 & 6 \end{bmatrix} \xrightarrow{\text{消元}} \begin{bmatrix} 1 & 2 \\ 0 & 0 \\ 0 & 0 \end{bmatrix} \quad\Longrightarrow\quad \text{rank}(A) = 1$$

三行其实只说了一件事（另外两行都是第一行的倍数）——方程组里写了「废话方程」。秩衡量有效信息的条数：

- $\text{rank}(A) = n$（满秩，$\det \neq 0$）：$n$ 条独立信息，方程组**唯一解**；
- $\text{rank}(A) < n$：信息不足——可能**无穷多解**（相容），也可能**无解**（互相矛盾）。

**记忆锚点**：行列式看「变换的幅度」，秩看「信息的存量」；$\det = 0$ 与「不满秩」是同一件事的两种说法——**平面被压扁，独立方程变少**。

## 例题：一行列式判断解

> **题目**　$\lambda$ 为何值时，$\begin{cases} \lambda x + y = 1 \\ x + \lambda y = 1 \end{cases}$ 无唯一解？

**解答**　系数行列式 $\begin{vmatrix} \lambda & 1 \\ 1 & \lambda \end{vmatrix} = \lambda^2 - 1$。无唯一解 $\Leftrightarrow \det = 0 \Leftrightarrow \lambda = \pm 1$。（$\lambda = 1$ 时两方程相同 → 无穷多解；$\lambda = -1$ 时两方程矛盾 → 无解。）

## 编程实验：递归算行列式

「按第一行展开」直接写成递归——第 4 章（递归入门）学过的套路：

```cpp
#include <iostream>
using namespace std;

double a[10][10];

// 对 n 阶矩阵（存在 a 的左上角）求行列式
double det(double m[10][10], int n) {
    if (n == 1) return m[0][0];
    double sum = 0, sign = 1;
    for (int c = 0; c < n; c++) {
        double sub[10][10];                       // 划掉第 0 行、第 c 列
        for (int i = 1; i < n; i++) {
            int sc = 0;
            for (int j = 0; j < n; j++) {
                if (j == c) continue;
                sub[i - 1][sc++] = m[i][j];
            }
        }
        sum += sign * m[0][c] * det(sub, n - 1);  // 递归降阶
        sign = -sign;                             // 棋盘格符号
    }
    return sum;
}

int main() {
    int n; cin >> n;
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++) cin >> a[i][j];
    cout.precision(6);
    cout << det(a, n) << endl;
    return 0;
}
```

递归版行列式是 $O(n!)$，教学刚刚好，实战太贵——大规模矩阵用 LU 分解（消元的副产品），又是下一课的伏笔。

## 动手试一试

1. 心算 $\det\begin{bmatrix} 3 & 2 \\ 6 & 4 \end{bmatrix}$，并用「面积」解释为什么是这个数。（答案：$0$——第二行是第一行的 2 倍，平面被压成一条线）
2. 求 $\det\begin{bmatrix} 2 & 0 & 0 \\ 5 & 3 & 0 \\ 7 & 9 & 4 \end{bmatrix}$。（提示：下三角矩阵；答案：$2 \times 3 \times 4 = 24$，三角阵行列式 = 对角线之积）
3. $\begin{cases} x + 2y = 3 \\ 2x + 4y = 6 \end{cases}$ 与 $\begin{cases} x + 2y = 3 \\ 2x + 4y = 7 \end{cases}$ 的解分别是什么情形？（答案：前者无穷多解——两方程重复；后者无解——矛盾）
4. 编程：把递归版行列式改成「先消元成上三角、再连乘对角线」，$n = 8$ 时对比两种方法的耗时差距（$8! = 40320$ 次递归 vs $8^3$ 次乘加）。

---

**会看「体检报告」了。** 下一课「逆矩阵与方程组求解」：给矩阵找「撤销键」，把解方程变成一次乘法。返回[线性代数 · 课程目录](../linalg/index.md)。
