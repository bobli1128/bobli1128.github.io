# 向量运算：点积、叉积与混合积

三维世界里，向量 $\vec a = (a_1, a_2, a_3)$ 是一支带方向的箭头，模长 $|\vec a| = \sqrt{a_1^2 + a_2^2 + a_3^2}$。两个向量之间的「乘法」不止一种——因为「两个方向的关系」本身有好几种值得量化的东西：夹角多小（点积）、围出多大的面（叉积）、张成多大的体（混合积）。

## 数量积（点积）：一个数，量「夹角」

$$\vec a \cdot \vec b = |\vec a|\,|\vec b|\cos\theta = a_1b_1 + a_2b_2 + a_3b_3$$

左边是几何定义（$\theta$ 为夹角），右边是坐标算法，两者划等号正是这套理论的妙处。三大用途：

- **判垂直**：$\vec a \perp \vec b \iff \vec a \cdot \vec b = 0$（夹角 $90°$，余弦归零）；
- **求夹角**：$\cos\theta = \dfrac{\vec a \cdot \vec b}{|\vec a||\vec b|}$；
- **算投影与功**：物理里 $\vec a \cdot \vec b$ 就是「力乘位移在力方向上的分量」。

**记忆锚点**：点积输出一个**标量**，本质是「两个方向有多合拍」——越同向越正，垂直为零，反向为负。

## 向量积（叉积）：一个向量，量「围出的面」

$$\vec c = \vec a \times \vec b$$

- **方向**：同时垂直于 $\vec a$ 与 $\vec b$，具体指向由**右手定则**决定（四指从 $\vec a$ 转向 $\vec b$，拇指即 $\vec c$）；
- **模长**：$|\vec a \times \vec b| = |\vec a||\vec b|\sin\theta$，恰是以 $\vec a, \vec b$ 为邻边的**平行四边形面积**。

坐标公式用三阶行列式记忆（第一行放单位向量「占位」）：

$$\vec a \times \vec b = \begin{vmatrix} \vec i & \vec j & \vec k \\ a_1 & a_2 & a_3 \\ b_1 & b_2 & b_3 \end{vmatrix} = \big(a_2b_3 - a_3b_2,\ \ a_3b_1 - a_1b_3,\ \ a_1b_2 - a_2b_1\big)$$

两条高频性质：$\vec a \times \vec b = -\,\vec b \times \vec a$（**反交换**，右手一翻就懂）；$\vec a \parallel \vec b \iff \vec a \times \vec b = \vec 0$（夹角零度，面积归零）。

## 混合积：最后一个数，量「张成的体」

$$(\vec a \times \vec b)\cdot \vec c = \begin{vmatrix} a_1 & a_2 & a_3 \\ b_1 & b_2 & b_3 \\ c_1 & c_2 & c_3 \end{vmatrix}$$

绝对值 = 以三向量为棱的**平行六面体体积**；等于零 ⇔ 三向量**共面**（体积被压扁）。叉积造出面，点积量出高——混合积就是前两章知识的接力。

## 例题：一次算全三件套

> **题目**　已知 $\vec a = (2, -1, 1)$，$\vec b = (1, 2, -1)$。求 $\vec a \cdot \vec b$、夹角 $\theta$ 与 $\vec a \times \vec b$。

**解答**　$\vec a \cdot \vec b = 2 - 2 - 1 = -1$；$|\vec a| = |\vec b| = \sqrt6$：

$$\cos\theta = \frac{-1}{\sqrt6\sqrt6} = -\frac16 \quad\Longrightarrow\quad \theta \approx 99.6°$$

$$\vec a \times \vec b = \begin{vmatrix} \vec i & \vec j & \vec k \\ 2 & -1 & 1 \\ 1 & 2 & -1 \end{vmatrix} = (-1-2,\ \ 1+2,\ \ 4+1) = (-1,\ 3,\ 5)$$

自检：$|\vec a \times \vec b| = \sqrt{35}$，而 $|\vec a||\vec b|\sin\theta = 6\sqrt{1-\frac1{36}} = \sqrt{35}$ ✓——两条路算面积严丝合缝。

## 编程实验：三点定一块面

给空间三点，叉积一步给出**法向量**与**三角形面积**（$|AB \times AC|/2$）：

```cpp
#include <iostream>
#include <cmath>
using namespace std;

int main() {
    double p[3][3];
    for (int i = 0; i < 3; i++)
        for (int j = 0; j < 3; j++) cin >> p[i][j];
    double ab[3] = {p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]};
    double ac[3] = {p[2][0] - p[0][0], p[2][1] - p[0][1], p[2][2] - p[0][2]};
    double n[3] = {                               // 法向量 = AB × AC
        ab[1] * ac[2] - ab[2] * ac[1],
        ab[2] * ac[0] - ab[0] * ac[2],
        ab[0] * ac[1] - ab[1] * ac[0]
    };
    double area = 0.5 * sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]);
    cout.precision(4);
    cout << "法向量 (" << n[0] << ", " << n[1] << ", " << n[2] << ")" << endl;
    cout << "三角形面积 = " << area << endl;
    return 0;
}
```

输入 $A(0,0,0), B(1,0,0), C(0,1,0)$，输出法向量 $(0, 0, 1)$、面积 $0.5$——与手算一致。这个「三点 → 法向量」的流水线正是下一课平面方程的原料，也是 3D 建模软件给曲面算光照的底层操作。

## 动手试一试

1. 判断 $\vec a = (1, 2, -1)$ 与 $\vec b = (2, 0, 2)$ 是否垂直。（答案：$\vec a \cdot \vec b = 2 + 0 - 2 = 0$，垂直）
2. 求顶点 $A(1,0,0)$、$B(0,1,0)$、$C(0,0,1)$ 的三角形面积。（提示：$\vec{AB} \times \vec{AC} = (1,1,1)$；答案：$\dfrac{\sqrt3}{2}$）
3. 判断 $\vec a = (1,0,0)$、$\vec b = (0,1,0)$、$\vec c = (2,3,0)$ 是否共面。（答案：混合积行列式第一列全有效但三向量都躺在 $xy$ 面，$\vec a \times \vec b = (0,0,1)$ 与 $\vec c$ 点积为 $0$，共面）
4. 编程：把实验改造成四面体体积计算器——体积 = $|(\vec{AB} \times \vec{AC}) \cdot \vec{AD}| / 6$，输入四点验算一个正四面体。

---

**三大乘法在手，空间里「角、面、体」全能量化。** 下一课把它们串成方程：平面、直线与曲面。返回[第 4 章 · 向量代数和空间解析几何](index.md)。
