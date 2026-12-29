# 课程依据与实验边界

## 书目

Charles Petzold 著，《编码：隐匿在计算机软硬件背后的语言》，电子工业出版社，中文第一版，ISBN 978-7-121-18118-4。

课程按原著的 25 章编排。正文 1–420 页划入 75 个教学小节。小节标题、示例和练习由课程重新组织，页码表示配套阅读范围。公开网页不含原书扫描页、原文数据或 PDF 文件。原书对读通过 PDF.js 在浏览器内解码读者选择的本地文件。阅读器检查文件头、大小和总页数，相同页数的不同排版仍可能错位。

## 模型怎样理解

- 第 1–3 章选取国际莫尔斯电码的 A–Z、0–9 与基本英文六点盲文。时间比例按 [ITU-R M.1677-1](https://www.itu.int/rec/R-REC-M.1677-1-200910-I/en) 设置。点与划分别占 1 和 3 拍，符号、字母、单词间的间隔依次为 1、3、7 拍。首页电键用按压时间识别单个字符。盲文模型仅演示字母、大小写与数字前缀。
- 第 4–6 章使用理想电源、线性灯阻和离散开关。共用回线时假设公共段电阻为零。中继动画按级推进，不模拟线圈的连续响应。
- 第 7–16 章用八位运算展示数制、校验、逻辑门和进借位。借位由减法的最高进位取反得到，有符号溢出单独判断。锁存器与触发器在离散时刻采样，不讨论建立保持时间与亚稳态。
- 第 17–21 章的小型指令机演示取指、执行和回写。逻辑延迟用最长路径上的级数估算，不含布线。8080 和 6800 的字节序实验只比较读取指定地址的指令编码。6800 的扩展寻址指令参考 [Motorola 微处理器手册](https://bitsavers.trailing-edge.com/components/motorola/_dataBooks/1988_DL139_Motorola_Microcontroller_and_Microprocessor_Families_Volume_1.pdf#page=124)。总线实验展示简化映射，每次演示都从示例数据开始。
- 第 20 章补充了现代 [Unicode 编码形式](https://www.unicode.org/faq/utf_bom.html)。码点、UTF-16 代码单元和 UTF-8 字节分别计数，一个可见字形可能包含多个码点。
- 第 22–25 章把文件分配表缩为六个可编辑的簇。浮点实验先把十进制输入读作 JavaScript Number，再按 binary32 舍入。栈机支持非负整数、二元加减乘和括号，限制中间值的绝对值不超过 999999。点阵仅取 8 × 8 个单色像素并按行统计游程。

## 界面参考

根据 [Material 3 菜单](https://m3.material.io/components/menus/guidelines) 与 [自适应窗口宽度](https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes) 组织导航和实验布局。具体控件参考 [shadcn/ui Dropdown Menu](https://ui.shadcn.com/docs/components/radix/dropdown-menu) 与 [Select](https://ui.shadcn.com/docs/components/radix/select)。[Sonner](https://sonner.emilkowal.ski/) 提供操作反馈，[Embla Carousel](https://www.embla-carousel.com/) 用于轮播实验入口。
