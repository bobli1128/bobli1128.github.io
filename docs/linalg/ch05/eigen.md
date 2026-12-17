# 特征值与特征向量

大多数向量经过矩阵变换，方向都会被掰弯。但总有一些**特殊方向**：变换对它们只做拉伸、绝不转弯——它们是整个变换的**骨架**。找到骨架，复杂的矩阵就变得一眼透明。

## 定义：方向不变的向量

若矩阵 $A$ 作用在非零向量 $v$ 上，结果只是 $v$ 自身的倍数：

$$A\,v = \lambda\,v$$

就称 $v$ 是 $A$ 的**特征向量**（eigenvector），$\lambda$ 是对应的**特征值**（eigenvalue）。$\lambda$ 就是该方向上的伸缩倍数：$\lambda = 2$ 拉长一倍，$\lambda = 0.5$ 压缩一半，$\lambda = -1$ 反向，$\lambda = 0$ 直接拍扁。

## 怎么找？一个方程变一刀

$Av = \lambda v$ 移项得 $(A - \lambda I)v = 0$。它要有**非零解** $v$，当且仅当左边矩阵不可逆（否则只能解出 $v = 0$）——于是：

$$\det(A - \lambda I) = 0$$

这叫**特征方程**。对二阶矩阵它是一元二次方程，解出 $\lambda$，再回代解 $v$。特征值和特征向量从此整套拿下。

## 完整算例：$A = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$

**第一步**，特征方程：

$$\det\begin{bmatrix} 2-\lambda & 1 \\ 1 & 2-\lambda \end{bmatrix} = (2-\lambda)^2 - 1 = 0 \quad\Longrightarrow\quad \lambda_1 = 3,\ \lambda_2 = 1$$

**第二步**，回代求特征向量：

- $\lambda_1 = 3$：$\begin{bmatrix} -1 & 1 \\ 1 & -1 \end{bmatrix}v = 0 \Rightarrow v_1 = (1, 1)$ 方向
- $\lambda_2 = 1$：$\begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix}v = 0 \Rightarrow v_2 = (1, -1)$ 方向

动画把这套结论演得明明白白——两条虚线方向在变形中**纹丝不动**，只被各自拉伸：

<div class="anim" data-anim="eigen" data-caption="A = [[2,1],[1,2]]：从 I 连续变形到 A，网格整体被拉伸，但两条特征方向始终不动（只沿自身伸缩）">（启用 JavaScript 后可观看动画）</div>

**记忆锚点**：找特征值先解 $\det(A - \lambda I) = 0$；特征向量可以整批乘常数（方向唯一、长度随意）。

## 对角化：换到「特征坐标系」思考

两个特征方向撑起了这个平面的一套新基。在特征坐标系里看，$A$ 的动作变得无比简单：**只在两个轴上分别乘 $3$ 和 $1$**。数学上写成

$$A = P\,D\,P^{-1}, \qquad D = \begin{bmatrix} 3 & 0 \\ 0 & 1 \end{bmatrix}$$

$P$ 的列是特征向量（换基字典），$D$ 是「特征坐标系里的 $A$」。这有什么用？算幂：

$$A^n = P\,D^n\,P^{-1}, \qquad D^n = \begin{bmatrix} 3^n & 0 \\ 0 & 1 \end{bmatrix}$$

对角阵的 $n$ 次幂只需把对角线各自乘方——**原本 $n$ 次矩阵乘法，塌缩成两次换基加一次对角乘方**。竞赛里的「矩阵快速幂」加速递推（把 $O(n)$ 的斐波那契递推降到 $O(\log n)$），底牌正是这一张。

## 例题：三角形矩阵快速搞定

> **题目**　求 $A = \begin{bmatrix} 3 & 1 \\ 0 & 2 \end{bmatrix}$ 的特征值与特征向量。

**解答**　$\det(A - \lambda I) = (3-\lambda)(2-\lambda) = 0$，特征值 $\lambda = 3, 2$（三角矩阵的特征值 = 对角线元素，下次直接抄）。

- $\lambda = 3$：$(A - 3I)v = 0 \Rightarrow \begin{bmatrix} 0 & 1 \\ 0 & -1 \end{bmatrix}v = 0 \Rightarrow y = 0$，$v_1 = (1, 0)$
- $\lambda = 2$：$\begin{bmatrix} 1 & 1 \\ 0 & 0 \end{bmatrix}v = 0 \Rightarrow y = -x$，$v_2 = (1, -1)$

## 编程实验：幂迭代——十行代码摸出最大特征值

不去解方程也能「撞见」主特征值：随便取个向量，反复乘 $A$。每乘一次，$3$ 方向的成分被放大 $3$ 倍、$1$ 方向只放大 $1$ 倍——比例悬殊之下，**迭代向量会自动倒向主特征方向**，相邻两次的伸缩比就是 $\lambda_{\max}$：

```cpp
#include <iostream>
#include <cmath>
using namespace std;

int main() {
    double x = 1, y = 0;            // 随便一个起点（别恰好垂直于主特征方向）
    cout.precision(8);
    for (int i = 1; i <= 15; i++) {
        double nx = 2 * x + y;      // Av
        double ny = x + 2 * y;
        double len = sqrt(nx * nx + ny * ny);
        nx /= len; ny /= len;       // 归一化，防止数值爆表
        double ratio = len;         // 本轮伸缩量 → λ 的估计
        x = nx; y = ny;
        cout << "第 " << i << " 轮：方向 (" << x << ", " << y << ")，λ ≈ " << ratio << endl;
    }
    return 0;
}
```

十几轮后方向稳定在 $(0.707, 0.707)$（正是 $(1,1)$ 的单位化），伸缩比收敛到 $3$——**没有解方程，最大特征值自己浮出了水面**。谷歌当年给网页排序的 PageRank，用的就是这套「反复迭代直到稳定」的思路（矩阵换成了网页链接矩阵）。

## 动手试一试

1. 求 $\begin{bmatrix} 5 & 0 \\ 0 & -3 \end{bmatrix}$ 的特征值与特征向量。（答案：$\lambda = 5, -3$；$v = (1,0)$ 与 $(0,1)$——对角阵的特征值就是对的角线）
2. $\lambda = -1$ 的特征方向在变换中如何表现？举一个矩阵的例子。（答案：被反向——如 $\begin{bmatrix} -1 & 0 \\ 0 & 2 \end{bmatrix}$ 对 $x$ 轴镜像，$x$ 方向向量乘 $-1$）
3. $\begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$（剪切阵）的特征值有几个？特征向量呢？（答案：只有 $\lambda = 1$ 一个方向 $v = (1,0)$——这类矩阵「不可对角化」，正是反复剪切总在 $x$ 轴留痕的原因）
4. 编程：把幂迭代换成 $A = \begin{bmatrix} 3 & 1 \\ 0 & 2 \end{bmatrix}$，验证它找到 $\lambda_{\max} = 3$；再把起点取成恰好 $(0,1)$（与主特征方向垂直），观察会发生什么，并解释原因。

---

**🎉 线性代数六章全部完结**：行列式是体检报告，矩阵乘法是变换的接力，向量空间是舞台，逆矩阵是撤销键，特征值是骨架，二次型定下了「好矩阵」的标准。下一站——[概率论与数理统计：随机与数据的语言](../../prob/index.md)。返回[线性代数 · 课程目录](../index.md)。
