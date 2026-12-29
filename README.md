# 编码 · Code Lab

[打开课程](https://zfw3842415.github.io/code-lab/) · [查看目录](https://zfw3842415.github.io/code-lab/#/course) · [实验室](https://zfw3842415.github.io/code-lab/#/labs) · [CS Labs 书架](https://zfw3842415.github.io/cs-labs/)

红色电键按一下发点，按久一点发划。连续输入 `− · − ·`，看看接收端能不能读出 C。再把同样的开关接成一排，试着让两盏灯表示四种状态。顺着这条线，走完从通信到计算机图形的 25 章。

课程依照 Charles Petzold《编码：隐匿在计算机软硬件背后的语言》中文第一版组织。75 个小节各有讲解、例子和一道带解析的练习。每章提供一个独立实验，三个预设分别对应本章的三个小节。每个实验都能修改输入，逐步观察并核对一个挑战目标。

| 学习路线 | 章节 | 可以动手做什么 |
| --- | --- | --- |
| [信号与通信](https://zfw3842415.github.io/code-lab/#/course/1) | 1–6 | [传送电码](https://zfw3842415.github.io/code-lab/#/lab/1)，改变间隔、读取盲文、检查回路和中继 |
| [数制与逻辑](https://zfw3842415.github.io/code-lab/#/course/2) | 7–11 | 按位权转换进制，制造漏检的差错，[切换逻辑门](https://zfw3842415.github.io/code-lab/#/lab/11) |
| [运算与记忆](https://zfw3842415.github.io/code-lab/#/course/3) | 12–16 | [追踪八位进位](https://zfw3842415.github.io/code-lab/#/lab/12)，区分溢出与借位，对照时钟波形读写存储器 |
| [一台计算机](https://zfw3842415.github.io/code-lab/#/course/4) | 17–21 | [执行倒数循环](https://zfw3842415.github.io/code-lab/#/lab/17)，拼接地址、比较字节序、读出字符和总线数据 |
| [软件与图形](https://zfw3842415.github.io/code-lab/#/course/5) | 22–25 | 修复文件链、拆分浮点数、执行栈指令、[画出点阵](https://zfw3842415.github.io/code-lab/#/lab/25) |

## 怎么使用

- 用顶栏的九点菜单切换课程。搜索支持章号、节号、术语和正文，试试 `13.2`、`补码` 或 `UTF-8`。
- 在实验画布聚焦后用空格播放或暂停，左右方向键单步移动。点击位、触点或真值表行就能改动对应输入。调节区支持切换预设、撤销和重置。电码、字符编码、浮点数与表达式实验都有可直接选择的输入示例。点阵实验还可选择行号，使用下方八个按键逐位修改本行。
- 小节中的「原书对读」按 438 页 PDF 排版对齐。正文第 1 页对应 PDF 第 18 页，第 420 页对应 PDF 第 437 页。可在本机打开相符的原书。公开仓库和下载包不附书。
- 学习记录、收藏、笔记和练习结果留在当前浏览器。书架读取同源的进度、最近阅读和收藏。浏览器清理站点数据后记录会消失，离线文件与在线版不保证共享进度。

## 本地开发

使用 Node.js 22.12 或更高版本，在项目根目录运行下列命令。

```sh
npm ci
npm run dev
npm test
npm run test:visuals
npm run build
npm run check:release
```

构建会生成适合 GitHub Pages 子路径的 `dist/` 和单文件 `dist/offline.html`。在线版按需加载 PDF.js。离线版内联运行所需的脚本、样式、字体和阅读器。GitHub Pages 发布源为 `gh-pages` 分支的根目录。

- `src/course` 保存课程、页码与练习。小节编号是学习记录和跨站深链的稳定标识。
- `src/sim/model.ts` 实现数值和编码模型，`config.ts` 定义控件、预设及挑战，三个场景文件负责输出 SVG。
- `src/components/ui` 采用 shadcn/ui 和 Radix 的菜单、选择器、对话框及滑块。页面还使用 React、Tailwind CSS、Sonner 和 Embla Carousel。
- `npm test` 核验章节页码、题目、路由、进度、阅读器以及实验模型。`npm run test:visuals` 将多个状态渲染为静态 SVG 标记，用于发现无效数值。浏览器截图验收见 [设计与交付规则](AGENTS.md)。

课程制作 [George · @zfw3842415](https://github.com/zfw3842415)　原著 Charles Petzold

[参考资料和实验边界](SOURCES.md) · [第三方许可](THIRD_PARTY_NOTICES.txt)

## 阅读配乐

顶栏的音符按钮打开配乐面板。点一首曲目开始循环，再点一次暂停。收起面板或切换章节不会中断播放。支持静音、音量调节和 15、30、60 分钟定时暂停。全新页面默认安静，音量和静音偏好仅保存在本机。当前标签页会记住暂停的位置。

《纸上微光》《窗边》《夜航》用 OpenAI Sound 为 CS Labs 创作，经过响度匹配和循环接缝处理。在线版只在点播时加载所选音轨。离线 HTML 包含三首曲目，断网也能播放。构建时根据 src/reading-tracks.json 校验音轨内容。
