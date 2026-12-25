<div align="center">

# Greenly · 小养

### 让每一片叶子，都有自己的节奏

面向植物爱好者的智能养护工作台：把植物档案、今日养护、计划提醒与 AI 咨询，收进一张安静、清晰、真正好用的桌面与移动界面。

[![React](https://img.shields.io/badge/React-18-20232a?style=for-the-badge&logo=react&logoColor=61dafb)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646cff?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Zustand](https://img.shields.io/badge/Zustand-5-f2b84b?style=for-the-badge)](https://zustand.docs.pmnd.rs/)
[![在线体验](https://img.shields.io/badge/在线体验-Vercel-18392D?style=for-the-badge&logo=vercel&logoColor=white)](https://greenly-olive.vercel.app/)

</div>

---

## 在线演示

打开 **[greenly-olive.vercel.app](https://greenly-olive.vercel.app/)** 即可直接体验：

1. 首页查看植物健康概览与今日养护；
2. 进入「我的植物」查看档案与浇水周期；
3. 点击「添加植物」或「问问小养」进入对应工作流。

<p align="center">
  <a href="https://greenly-olive.vercel.app/"><img src="./docs/preview/greenly-desktop.png" alt="Greenly 小养桌面端首页" width="920" /></a>
</p>

<p align="center">
  <a href="https://greenly-olive.vercel.app/"><img src="./docs/preview/greenly-mobile.png" alt="Greenly 小养移动端首页" width="260" /></a>
</p>

## 这次 UI/UX 改造

Greenly 从“绿色渐变卡片堆叠”改成了 **Botanical Atelier / 植物养护手账**。方向不是复刻某个品牌，而是把专业植物管理产品里最有效的结构，翻译成 Greenly 自己的产品气质：

- **先回答最重要的问题**：我的植物现在怎么样、哪些需要关注、今天还要做什么。
- **减少层级噪音**：用一张连续的健康信息条替代四张同构指标卡；让植物本身成为首屏的视觉主角。
- **桌面与手机分别构图**：桌面端使用 1180px 工作台，移动端使用紧凑单列和可访问的底部导航。
- **可访问性从组件开始**：语义化标题、跳转主内容链接、清晰的 `:focus-visible` 状态、图片替代文本与减少动态效果支持。
- **参考方向**：[Mobbin](https://mobbin.com) 的植物养护信息层级、[shadcn/ui](https://ui.shadcn.com) 的组件结构、[Tailark](https://tailark.com) 的编辑式构图、[Refero](https://refero.design) 的状态设计。

完整设计规则见 [`DESIGN.md`](./DESIGN.md)，产品事实与边界见 [`PRODUCT.md`](./PRODUCT.md)。

## 核心体验

| 模块 | 体验重点 |
| --- | --- |
| 植物档案 | 记录名称、品种、位置、浇水周期与植物照片，桌面端以大卡片展示重点植物 |
| 健康概览 | 一屏汇总植物总数、健康数量、需关注数量与今日任务 |
| 养护计划 | 将浇水、光照、施肥等安排集中到同一条工作流中 |
| AI 助手 | 支持植物识别与养护咨询，失败或未配置密钥时给出清晰提示 |
| 用户中心 | 头像、个人资料与本地状态同步 |
| 本地演示 | 通过 mock 数据即可完整体验首页、植物与养护流程 |

## 技术栈

```text
React 18 · TypeScript · Vite 6
React Router · Zustand · React Vant
CSS Modules · Vite Mock
```

应用源码位于 `src/`，使用 `.ts` / `.tsx` 编写；旧版 `lib-flexible + pxtorem` 在桌面端会造成整体缩放失真，本次已移除，改为真实响应式布局。

## 快速开始

环境要求：Node.js 18+、pnpm 8+。

```bash
pnpm install
pnpm dev
```

生产构建：

```bash
pnpm build
pnpm preview
```

## 项目结构

```text
src/
├── components/          # 布局、植物、养护、AI 与通用组件
├── pages/
│   ├── home/            # 改造后的首页
│   ├── plant/           # 植物列表、详情、添加与编辑
│   ├── care/            # 养护计划与任务
│   ├── ai/              # AI 聊天与识别
│   └── user/            # 个人资料
├── store/               # Zustand 状态管理
├── hooks/               # 植物、养护、认证与 AI 逻辑
├── api/                 # 接口封装
├── utils/               # 请求、校验、日期与本地存储
└── index.css            # 全局设计令牌与基础样式
public/
└── plants/              # 演示植物照片
docs/preview/            # README 预览图
```

## 设计与实现原则

- 先确定产品的语气、约束与记忆点，再写界面，不把所有页面做成同一种 SaaS 模板。
- 一个页面只安排一个主要视觉动线：首页先看植物状态，再进入植物与养护。
- 颜色、圆角、边框与动效都从同一套令牌出发；触控目标不小于 44px。
- 构建结果必须成功；本项目不新增自动化测试文件，交互由维护者在真实浏览器中验收。

## 许可与素材

演示植物照片来自 Unsplash，仅用于本地界面预览；产品功能与数据仍由 Greenly 自身模块提供。
