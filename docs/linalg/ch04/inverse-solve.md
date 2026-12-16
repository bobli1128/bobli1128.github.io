# 逆矩阵与方程组求解

解方程组 $Ax = b$，小学生版本的思路是「两边同除以 $a$」。矩阵版的「除以」是什么？——乘上**逆矩阵** $A^{-1}$：矩阵世界里的撤销键。

## 逆矩阵：矩阵的「撤销键」

数字的世界里，$5 \times \frac15 = 1$；矩阵的世界里，扮演「$1$」角色的是**单位矩阵** $I$（对角线全 $1$，其余全 $0$——乘任何矩阵都不改变它）。若存在矩阵 $A^{-1}$ 使得：

$$A\,A^{-1} = A^{-1}A = I$$

就称 $A$ **可逆**，$A^{-1}$ 是它的逆矩阵。于是 $Ax = b$ 两边左乘 $A^{-1}$：

$$x = A^{-1}b$$

解方程变成了一次乘法——代价是先要求出撤销键本身。

**什么时候有撤销键？** 第 1 章「行列式与秩」的答案直接搬来：**当且仅当 $\det A \neq 0$（满秩）**。行列式为 $0$ 意味着矩阵把平面压扁了，压扁后的信息无法逆转——你无法从一条影子还原一只手。

**记忆锚点**：可逆 $\Leftrightarrow \det \neq 0 \Leftrightarrow$ 满秩 $\Leftrightarrow$ 方程组对任意 $b$ 有唯一解。四句话是同一个事实的四种口音。

## 二阶矩阵：一行公式

$$\begin{bmatrix} a & b \\ c & d \end{bmatrix}^{-1} = \frac{1}{ad - bc}\begin{bmatrix} d & -b \\ -c & a \end{bmatrix}$$

口诀：**主对角线互换，副对角线变号，再除以行列式**。分母 $ad - bc$ 为零则不可逆。

## 通用方法：初等行变换求逆

高阶矩阵用消元法：把 $A$ 和 $I$ 并排写成 $[\,A \mid I\,]$，一起做初等行变换，当左边变成 $I$ 时，右边就是 $A^{-1}$：

$$[\,A \mid I\,] \xrightarrow{\ \text{行变换}\ } [\,I \mid A^{-1}\,]$$

道理：每一步行变换相当于左乘一个「小矩阵」，左边的 $A$ 被一路消成 $I$，右边记录了这一路乘积——正是 $A^{-1}$。

## 方程组的三种结局

$Ax = b$ 的世界只有三种剧本，都能用秩的语言预告：

| 情形 | 秩的判据 | 几何画面 |
| ---- | ---- | ---- |
| 唯一解 | $\text{rank}(A) = \text{rank}([A|b]) = n$ | 两条直线交于一点 |
| 无穷多解 | 秩相等但 $< n$ | 两条直线重合 |
| 无解 | $\text{rank}(A) < \text{rank}([A|b])$ | 两条直线平行 |

## 例题：求逆并解方程组

> **题目**　用逆矩阵解 $\begin{cases} 3x + y = 5 \\ 2x + y = 3 \end{cases}$

**解答**　$A = \begin{bmatrix} 3 & 1 \\ 2 & 1 \end{bmatrix}$，$\det A = 3 - 2 = 1 \neq 0$，可逆：

$$A^{-1} = \frac{1}{1}\begin{bmatrix} 1 & -1 \\ -2 & 3 \end{bmatrix}$$

$$x = A^{-1}b = \begin{bmatrix} 1 & -1 \\ -2 & 3 \end{bmatrix}\begin{bmatrix} 5 \\ 3 \end{bmatrix} = \begin{bmatrix} 2 \\ -1 \end{bmatrix}$$

即 $x = 2,\ y = -1$。验算：$6 - 1 = 5$ ✓，$4 - 1 = 3$ ✓。

## 编程实验：高斯–约当消元求逆

把 $[\,A \mid I\,]$ 消到 $[\,I \mid A^{-1}\,]$ 的完整实现（思路与第 2 章的消元模板相同，只是这次「两边都消干净」）：

```cpp
#include <iostream>
#include <cmath>
using namespace std;

double a[15][30];   // [A | I]：左半 a[i][0..n-1]，右半 a[i][n..2n-1]
int n;

int main() {
    cin >> n;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) cin >> a[i][j];
        a[i][n + i] = 1;                        // 右半放单位阵
    }
    for (int col = 0; col < n; col++) {
        int piv = col;
        for (int r = col + 1; r < n; r++)
            if (fabs(a[r][col]) > fabs(a[piv][col])) piv = r;
        if (fabs(a[piv][col]) < 1e-9) {
            cout << "矩阵奇异，不可逆" << endl;
            return 0;
        }
        swap(a[col], a[piv]);
        double d = a[col][col];
        for (int j = 0; j < 2 * n; j++) a[col][j] /= d;      // 主行归一
        for (int r = 0; r < n; r++) {                        // 其他行全部消零
            if (r == col) continue;
            double f = a[r][col];
            for (int j = 0; j < 2 * n; j++) a[r][j] -= f * a[col][j];
        }
    }
    cout.precision(4);
    for (int i = 0; i < n; i++) {
        for (int j = n; j < 2 * n; j++) cout << a[i][j] << "\t";
        cout << endl;
    }
    return 0;
}
```

输入例题的矩阵 $3\ 1\ 2\ 1$，输出 $1\ -1\ -2\ 3$，与手算公式完全一致。

## 动手试一试

1. 求 $\begin{bmatrix} 2 & 3 \\ 1 & 2 \end{bmatrix}^{-1}$。（答案：$\begin{bmatrix} 2 & -3 \\ -1 & 2 \end{bmatrix}$，$\det = 1$）
2. $\begin{bmatrix} 4 & 2 \\ 2 & 1 \end{bmatrix}$ 可逆吗？为什么？（答案：不可逆，$\det = 4 - 4 = 0$，两行成比例）
3. 已知 $A$ 可逆，证明 $(A^{-1})^{-1} = A$、$(AB)^{-1} = B^{-1}A^{-1}$。（提示：穿脱鞋袜定理——先穿的最后脱）
4. 编程：程序开头加一句 `det` 计算（复用第 1 章的递归行列式代码），不可逆时提前报错，比较「先判后算」与「消元时发现主元为零」两种防线的优劣。

---

**撤销键在手，解方程已经机械化。** 下一课「特征值与特征向量」是线代压轴戏：在千变万化的变换里，寻找那些**方向永远不变**的特殊方向。返回[线性代数 · 课程目录](../index.md)。
