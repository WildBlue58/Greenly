<div align="center">

# Greenly · 小养

### 让每一片叶子，都有自己的节奏

面向植物爱好者的个人植物养护工作台：把植物档案、今日养护、计划提醒与 AI 咨询，收进一张安静、清晰、真正好用的桌面与移动界面。

[![React](https://img.shields.io/badge/React-19-20232a?style=for-the-badge&logo=react&logoColor=61dafb)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646cff?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Zustand](https://img.shields.io/badge/Zustand-5-f2b84b?style=for-the-badge)](https://zustand.docs.pmnd.rs/)
[![在线体验](https://img.shields.io/badge/在线体验-Vercel-18392D?style=for-the-badge&logo=vercel&logoColor=white)](https://greenly-olive.vercel.app/)

</div>

---

## 在线演示

打开 **[greenly-olive.vercel.app](https://greenly-olive.vercel.app/)** 即可直接体验：

1. 在首页查看植物健康概览、今日焦点与今日养护；
2. 进入「我的植物」搜索、按健康状态或摆放位置筛选植物；
3. 打开任意植物详情，一键记录浇水、查看养护需求与养护技巧；
4. 进入「养护」管理待完成、已完成任务与养护记录；
5. 在「AI助手」使用植物识别与养护咨询（需配置可选密钥）。

<p align="center">
  <a href="https://greenly-olive.vercel.app/"><img src="./docs/preview/greenly-desktop.png" alt="Greenly 小养桌面端首页" width="920" /></a>
</p>

<p align="center">
  <a href="https://greenly-olive.vercel.app/"><img src="./docs/preview/greenly-mobile.png" alt="Greenly 小养移动端首页" width="260" /></a>
</p>

## 本轮 UI/UX 升级

Greenly 的首页已经切换为 **Botanical Atelier / 植物养护手账**，本轮把同一套设计语言完整落到所有内部页面，而不是只停留在首页：

- **应用壳统一**：品牌页头、快捷操作抽屉、五栏底部导航；补齐跳转主内容链接、`aria-current`、`aria-expanded`、Esc 关闭抽屉与 `:focus-visible` 焦点样式。
- **植物档案统一**：植物列表改为桌面端横向双列卡片、移动端单列卡片；新增位置筛选（借鉴 HortusFox 的位置化管理思路）、状态筛选、结果计数、空状态与清空筛选；详情页重做植物主视觉、养护需求横条、浇水周期进度、养护技巧与摆放位置。
- **真实可用的浇水记录**：详情页「立即浇水」不再只是提示，而是真正写入 `lastWatered` 与 `nextWatering`，并在页面上即时反馈下一次浇水日期。
- **养护计划统一**：用一张养护概览替代旧版大渐变块；保留待完成 / 已完成 / 记录三个视图，按植物分组展示计划、下一个任务、优先级与逾期状态；完成任务时自动生成养护记录。
- **AI 体验统一**：AI 助手直接展示 store 中的流式消息，修复旧页面重复维护本地消息导致的回复丢失问题；植物识别改为结构化结果卡（名称、学名、置信度、描述、建议）+ 连续追问；无密钥时给出清晰的配置指引与禁用态，而不是静默失败。
- **个人中心与 404 统一**：头像上传、昵称编辑、四项数据条、服务菜单、成就、最近活动与退出登录全部换新；404 页改为编辑式版面。
- **清理旧视觉债**：移除未使用的旧页面、旧组件、旧 `home.module.css` 以及 emoji 图标、亮绿渐变、毛玻璃卡片等遗留风格。
- **修正演示数据**：默认「绿萝」「娃娃菜」改用仓库内 `public/plants` 的真实植物照片；加入旧数据迁移，自动替换历史数据里错误的默认图片 URL，并从已完成任务补生成养护记录。

完整设计方向见 [`DESIGN.md`](./DESIGN.md)，产品事实与边界见 [`PRODUCT.md`](./PRODUCT.md)。

## 开源调研与高 ROI 借鉴

本轮在前端改造前后调研了多个植物养护类开源项目，并只落地真正适合 Greenly 现有数据模型、能直接提升日常体验的点：

| 参考项目 | 值得借鉴的设计 | 在 Greenly 中的落地 |
| --- | --- | --- |
| [HortusFox](https://github.com/danielbrendel/hortusfox-web) | 以「摆放位置」组织植物，搜索与筛选是高频入口 | 植物列表新增位置筛选、位置元信息与结果计数 |
| [My Plants](https://github.com/benmotyka/myplants-app) | 一键标记「已浇水」，把浇水记录和周期绑定 | 植物详情「立即浇水」写入上次/下次浇水时间，并即时反馈 |
| [Florae](https://github.com/aeri/Florae) | 提前查看未来养护、关注到期与完成率 | 养护概览新增完成率、待完成与逾期统计，任务增加逾期/优先级标识 |
| [Plant Talk](https://github.com/openai/planttalk) | 结构化观察 + 连续追问，而不是一次性结果 | 植物识别结果结构化展示，并支持围绕识别结果的连续追问 |

## 核心功能

| 模块 | 当前可用能力 |
| --- | --- |
| 首页 | 植物健康概览、今日焦点、植物卡片、快捷操作、今日养护 |
| 植物档案 | 搜索、健康状态筛选、位置筛选、植物列表、详情、添加、编辑、删除、图片上传、一键记录浇水 |
| 养护计划 | 养护概览、今日提醒、待完成 / 已完成 / 记录视图、按植物分组、添加 / 编辑 / 完成 / 删除任务 |
| 养护记录 | 查看已有记录、删除记录；完成任务时自动生成新记录（记录编辑入口目前提示开发中） |
| AI 助手 | DeepSeek / Kimi 密钥状态提示、流式养护对话、常见问题、植物识别（Kimi 视觉）与连续追问 |
| 个人中心 | 头像上传、昵称编辑、植物与任务统计、服务入口、成就、最近活动、退出登录 |
| 本地演示 | 首次访问自动写入 2 株示例植物、6 项养护任务、3 条养护记录；所有状态保存在当前浏览器 |

> 图片生成与 AI 设置目前保留入口并明确标注「即将上线」，不代表已经可用。

## 技术栈

```text
React 19 · TypeScript 5.8 · Vite 6
React Router 7 · Zustand 5 · React Vant 3
@react-vant/icons · CSS Modules
```

- 应用源码（`src/`、`mock/`）全部使用 `.ts` / `.tsx`，开启严格模式与 `noUnusedLocals` / `noUnusedParameters`。
- 页面布局使用 16px 根字号与真实响应式 CSS，不再依赖旧版 `lib-flexible + pxtorem` 缩放。
- React Vant 主题变量已替换为像素级 Botanical Atelier 令牌（按钮 44px、正文 14px 等），避免旧版 `rem` 变量导致控件缩小。

## 快速开始

环境要求：Node.js 18+、pnpm 8+。本轮在 Node.js 26 / pnpm 12 下完成了生产构建与浏览器验收。

```bash
pnpm install
pnpm dev
```

生产构建与本地预览：

```bash
pnpm build
pnpm preview
```

类型检查：

```bash
pnpm exec tsc -b
```

## AI 密钥配置（可选）

不配置密钥时，植物档案、养护计划、个人中心等核心流程都可以正常使用；AI 助手与植物识别会展示配网提示并禁用相关操作。

在项目根目录创建 `.env.local`：

```bash
VITE_DEEPSEEK_API_KEY=sk-your-deepseek-key
VITE_KIMI_API_KEY=sk-your-kimi-key
```

- **DeepSeek**：优先用于养护对话；密钥缺失或鉴权失败时会自动回退到 Kimi。
- **Kimi**：用于养护对话与植物识别（视觉输入），当前使用 `kimi-k3`；请确保密钥账号拥有该模型权限，并留意账号的 RPM 限额。
- 若部署在 Vercel，请在项目 Environment Variables 中填入有效密钥；`.env.local` 仅用于本地开发。
- 修改 `.env.local` 后需要重启开发服务。
- 说明：Vite 的 `VITE_` 环境变量会进入前端产物，只适合个人本地演示；若要公开部署并保护密钥，应改为服务端代理。

## 项目结构

```text
src/
├── components/
│   ├── common/          # ui.module.css、PlantGlyph、PlantImage、AvatarUpload、Loading 等
│   ├── layout/          # 页头、底部导航、快捷操作抽屉、搜索栏
│   └── care/            # 养护概览、计划、提醒、记录与任务表单组件
├── pages/
│   ├── home/            # Botanical Atelier 首页
│   ├── plant/           # 列表、详情、添加/编辑与共用 PlantForm
│   ├── care/            # 养护计划与任务编辑
│   ├── ai/              # AI 助手与植物识别
│   ├── user/profile/    # 个人中心
│   └── error/           # 404 页面
├── store/               # Zustand 状态（植物、养护、AI、用户）
├── hooks/               # usePlant、useCare、useAI、useTitle 等
├── utils/               # 日期、请求、图片处理、LLM 与 mock 初始化
├── api/                 # 接口封装
└── index.css            # 全局设计令牌、基础样式与 React Vant 主题变量
public/
└── plants/              # 演示植物照片（pothos.jpg、succulent.jpg）
docs/preview/            # 已归档的首页预览图
```

## 设计与可访问性

- **色彩**：暖羊皮纸 `#F4EFE3`、森林墨绿 `#18392D`、苔绿 `#3F7258`、青柠 `#C8E06A`、陶土 `#C96E4B`。
- **字体**：编辑式衬线标题 + 干净无衬线界面字体，数据使用等宽数字（`tabular-nums`）。
- **布局**：桌面端 1180px 工作台 + 底部居中的浮动导航；移动端 390px 单列构图，无横向溢出。
- **触控与焦点**：交互按钮最小 44px；所有交互使用语义化 `button` / `a`；快捷操作抽屉使用原生 `<dialog>` 与 `showModal()`，由浏览器处理焦点圈定、页面 inert、Esc 关闭与焦点返回；Tabs 使用 `tablist` / `tab` / `tabpanel`，支持左右方向键与 Home/End。
- **动态效果**：仅保留克制悬停与进度过渡，支持 `prefers-reduced-motion`。
- **状态覆盖**：加载、空状态、错误、筛选无结果、无 AI 密钥、已有/未获得成就等均有明确反馈。

## 数据与验证

当前演示流程以本地状态与 mock 数据为主，数据保存在当前浏览器的 `localStorage` 中：

- 首次访问会写入 2 株示例植物、6 项养护任务和 3 条已完成的养护记录；
- 截图或演示前如想恢复初始数据，在浏览器控制台执行 `localStorage.clear()` 并刷新即可；
- 历史版本里两条错误的默认图片 URL 会在启动时自动迁移为 `/plants/pothos.jpg` 与 `/plants/succulent.jpg`。

本轮交付前已完成：

- `pnpm exec tsc -b`：通过；
- `pnpm build`：生产构建通过；
- `ego-browser` 桌面端（约 1450px）与移动端（390×844）验收：所有主要路由无横向溢出；
- 交互验收：植物搜索/状态筛选/位置筛选/清空筛选、植物新增→详情字段保留→删除、编辑植物保存、立即浇水写入、养护任务新增→完成→自动生成记录→删除、完成记录删除、养护任务编辑保存、AI 无密钥状态与图片上传预览/移除、个人中心昵称修改与头像上传、快捷操作抽屉 Esc 关闭与跳转。
- Vercel 线上验收（`ego-browser`）：所有内部路由可直达（包括 `/error/404`，由 `vercel.json` 的 SPA rewrite 保障），植物筛选/浇水/编辑/增删、养护任务完成自动生成记录与删除、个人中心昵称/头像、390px 移动端均通过；历史演示数据里的错误图片与空记录迁移生效。
- AI 线上实测：DeepSeek 鉴权失败时自动回退到 Kimi（`kimi-k3`），养护对话可完整返回建议；植物识别可返回结构化结果（名称、学名、置信度与养护建议）；触发账号限额时会展示明确的页内错误提示。

> 按项目约定，本轮不新增自动化测试文件或测试框架，交互由真实浏览器手动验收。

## 素材说明

`public/plants/` 与 `docs/preview/` 中的图片仅用于界面演示与 README 预览；第三方图片素材的使用请遵循原始来源许可。
