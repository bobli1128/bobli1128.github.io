# 向量与矩阵：从方程组说起

二元方程组手算还行，到了五元、十元呢？把「解方程」这件事**机械化、表格化**，正是矩阵诞生的初心——本章从这场「章法革命」讲起。

## 从方程组到增广矩阵

看这个方程组：

$$\begin{cases} x + 3y = 10 \\ 2x + y = 5 \end{cases}$$

解方程时，真正起作用的只有**系数和常数**，未知数 $x, y$ 只是占位符。把它们抽出来排成表格，就是**增广矩阵**：

$$\left[\begin{array}{cc|c} 1 & 3 & 10 \\ 2 & 1 & 5 \end{array}\right]$$

每一行是一个方程，竖线右边是等号后的常数。从此解方程 = 对这张表做操作。

## 高斯消元：三种合法动作

对方程组做变换不改变解，翻译到表格上，只有三种**合法动作**（初等行变换）：

1. **换行**：两行交换（两个方程调个位置）
2. **倍乘**：某行整体乘非零常数（方程两边同乘）
3. **倍加**：某行乘 $k$ 后加到另一行（消元的标准动作）

目标：把表格削成「上三角」——第一列只剩一个非零元，再逐层回代。看自动播放的完整过程：

<div class="anim anim-steps" data-caption="高斯消元全过程：消元 → 求出 y → 回代求出 x（自动逐步播放）">
  <div class="step" style="--i:0"><span class="anim-mono">[ 1  3 | 10 ]
[ 2  1 |  5 ]</span>　<span class="dim">起点：首元恰好是 1，不用交换</span></div>
  <div class="step" style="--i:1"><span class="anim-mono">[ 1  3 | 10 ]
[ 0 -5 | -15 ]</span>　<span class="hl">R₂ ← R₂ − 2R₁</span>　<span class="dim">（消掉第二行首元）</span></div>
  <div class="step" style="--i:2"><span class="anim-mono">[ 1  3 | 10 ]
[ 0  1 |   3 ]</span>　<span class="hl">R₂ ← R₂ ÷ (−5)</span>　<span class="dim">（y = 3 出炉）</span></div>
  <div class="step" style="--i:3"><span class="anim-mono">[ 1  0 |  1 ]
[ 0  1 |   3 ]</span>　<span class="hl">R₁ ← R₁ − 3R₂</span>　<span class="dim">（回代：x = 1）</span></div>
  <div class="step" style="--i:4"><span class="hl">解：x = 1，y = 3</span>　<span class="dim">验算：1 + 3×3 = 10 ✓，2×1 + 3 = 5 ✓</span></div>
</div>

**记忆锚点**：消元三部曲——**削成上三角（消元）→ 最底下那行直接报答案 → 逐层往回代**。三元、四元同理，只是多削几轮。

## 矩阵乘法：不是「对应相乘」

两个矩阵相乘的规则初看古怪——**行乘列**：结果第 $i$ 行第 $j$ 列 = 左矩阵第 $i$ 行 与 右矩阵第 $j$ 列 对应相乘再求和：

$$\begin{bmatrix} a & b \\ c & d \end{bmatrix}\begin{bmatrix} w \\ z \end{bmatrix} = \begin{bmatrix} aw + bz \\ cw + dz \end{bmatrix}$$

为什么这样定义？因为矩阵乘法的本义是**变换的接力**：先用 $\begin{bmatrix} a&b\\c&d\end{bmatrix}$ 变换一个向量，再接另一个变换，合起来恰好是「行乘列」的结果（第 3 章「向量」中的线性变换一课会彻底讲清这一点）。

**记忆锚点**：可乘的条件是「左矩阵的**列数** = 右矩阵的**行数**」；且一般 $AB \neq BA$——先穿袜子再穿鞋，和先穿鞋再穿袜子，结果不同。

## 例题 1：消元解方程组

> **题目**　解方程组 $\begin{cases} 2x - y = 3 \\ x + 2y = 4 \end{cases}$

**解答**　先交换两行，让首元为 $1$：

$$\left[\begin{array}{cc|c} 1 & 2 & 4 \\ 2 & -1 & 3 \end{array}\right] \xrightarrow{R_2 \leftarrow R_2 - 2R_1} \left[\begin{array}{cc|c} 1 & 2 & 4 \\ 0 & -5 & -5 \end{array}\right] \xrightarrow{R_2 \div (-5)} \left[\begin{array}{cc|c} 1 & 2 & 4 \\ 0 & 1 & 1 \end{array}\right]$$

$y = 1$，回代：$x + 2 \times 1 = 4$，得 $x = 2$。验算：$2×2 - 1 = 3$ ✓

## 例题 2：矩阵乘法

> **题目**　计算 $\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}\begin{bmatrix} 0 & 1 \\ 1 & 0 \end{bmatrix}$。

**解答**　右边矩阵的每一列分别是 $(0,1)^{T}$、$(1,0)^{T}$：

$$\begin{bmatrix} 1{\times}0 + 2{\times}1 & 1{\times}1 + 2{\times}0 \\ 3{\times}0 + 4{\times}1 & 3{\times}1 + 4{\times}0 \end{bmatrix} = \begin{bmatrix} 2 & 1 \\ 4 & 3 \end{bmatrix}$$

## 编程实验：C++ 高斯消元解 n 元方程组

把「三部曲」翻译成代码——竞赛里的解方程组模板（浮点版，$O(n^3)$）：

```cpp
#include <iostream>
#include <cmath>
using namespace std;

double a[15][15];   // 增广矩阵：a[i][n] 是常数项
int n;

int main() {
    cin >> n;
    for (int i = 0; i < n; i++)
        for (int j = 0; j <= n; j++)
            cin >> a[i][j];

    for (int col = 0; col < n; col++) {
        int piv = col;                       // 选本列绝对值最大的行做主元
        for (int r = col + 1; r < n; r++)
            if (fabs(a[r][col]) > fabs(a[piv][col])) piv = r;
        if (fabs(a[piv][col]) < 1e-9) {
            cout << "矩阵奇异，无唯一解" << endl;
            return 0;
        }
        swap(a[col], a[piv]);                // 动作一：换行
        for (int r = 0; r < n; r++) {        // 动作三：倍加，消掉其他行的本列
            if (r == col) continue;
            double f = a[r][col] / a[col][col];
            for (int c = col; c <= n; c++) a[r][c] -= f * a[col][c];
        }
    }
    cout.precision(6);
    for (int i = 0; i < n; i++)              // 对角线就位，直接读答案
        cout << "x" << i + 1 << " = " << a[i][n] / a[i][i] << endl;
    return 0;
}
```

输入上面的例题 1（$n=2$）：

```text
2
2 -1 3
1 2 4
```

输出 `x1 = 2`、`x2 = 1`，与手算一致。「选绝对值最大的行当主元」是数值计算的老规矩——**小数做除数会放大误差**，大数当分母更稳。

## 动手试一试

1. 消元解 $\begin{cases} 3x + y = 7 \\ x - y = 1 \end{cases}$。（答案：$x = 2, y = 1$）
2. 判断：$\begin{bmatrix} 1 & 2 & 3 \end{bmatrix}$ 与 $\begin{bmatrix} 4 \\ 5 \end{bmatrix}$ 能相乘吗？（答案：能，$1{\times}3$ 乘 $3{\times}1$ = $1{\times}1$，结果 $\begin{bmatrix} 22 \end{bmatrix}$）
3. 已知 $A = \begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$，计算 $A^2, A^3$，猜猜 $A^{100}$ 长什么样？（答案：$\begin{bmatrix} 1 & 100 \\ 0 & 1 \end{bmatrix}$——这个「计数矩阵」是矩阵快速幂的主角）
4. 编程：给程序加一段「回代」逻辑，把消元目标改成严格的**上三角**（只往下消、不全消），对比两种写法的运算量。

---

**方程组的表格式思维就位。** 上一章「行列式与秩」已给矩阵装上「体检指标」；下一课「线性变换与向量空间」换副眼镜：矩阵不是数表，而是**空间运动的快照**。返回[线性代数 · 课程目录](../index.md)。
