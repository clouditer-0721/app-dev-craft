# app-dev-craft

一套面向 **跨端交互 App 与单文件工具**（Web / 单文件 HTML / PWA / Compose Multiplatform / Flutter / SwiftUI / Desktop）的开发方法论、AI Agent 规范（Skill + 极瘦常驻规则）、单文件启动模板与自动化校验脚本。

同时适配 **Antigravity** 与第三方 Agent（如 **Codex / Claude Code / Cursor**，内置完全自包含的弹簧物理与 G2 连续圆角参考文档，无外部依赖）。

## 核心特性

1. **UX 优先 & 去 AI 味文案红线**：隐式手势必配可见控件兜底 + 场景首触动作提示（用过即退）；严禁开屏多步弹窗教程，严禁在界面里堆砌解释原理/架构的小标题与科普说明。
2. **默认视觉：MD3 + Google AI 时代新视觉**：MD3 色调层级容器 + **One Hue Per Tool（一工具一主色）** + 仅在徽标与 AI 激活态克制使用的色相偏移柔光渐变与多感官微反馈。*(品牌官网/落地页或指定其他风格时不强行覆盖)*
3. **全量 G2 连续圆角（[Kyant0/Shapes](https://github.com/Kyant0/Shapes)）+ 同心圆角法则**：
   - 每个带圆角的位置均强制使用曲率连续平滑圆角（Compose/KMP 用 `io.github.kyant0:shapes` 的 `ContinuousRoundedRectangle` / `ContinuousCapsule` + `G2Continuity`；SwiftUI 用 `.continuous`；Flutter 用 `ContinuousRectangleBorder`；Web 用 `corner-shape: squircle`）；
   - 能读取硬件屏幕圆角的设备统一遵守 **`实际圆角 = max(下限, 设备圆角 - padding)`**，所有嵌套容器遵守 **`内层圆角 = max(下限, 外层圆角 - padding)`**。
4. **全量化可中断弹簧物理动效**：质量归一化阻尼弹簧方程 + 半隐式欧拉子步；连续改目标不清空速度；画布平移与滑条松手采用无回弹阻尼惯性；仅驱动 `transform` / `opacity`，尊重 `prefers-reduced-motion`。
5. **严格前后端解耦（含单文件内部分层）**：`LAYER 1: BACKEND/CORE` ↔ `LAYER 2: CONTRACT/ErrorCatalog` ↔ `LAYER 3: FRONTEND/UI`。
6. **短而唯一的报错码体系**：用户只看简短人话 + 唯一短码（如 `保存失败 (E-STOR-014)`）+ 一键复制诊断包；全代码库每个错误码 1-to-1 绑定单一抛出点。
7. **可反悔 UX & 显式状态机 & Context Doctor 兼容**：Snackbar 撤销替代二次确认弹窗、自动草稿保存与 Schema 迁移、显式 FSM、极瘦常驻规则（12 行）+ 确定性 Harness 脚本。

## 目录结构

```text
app-dev-craft/
├── README.md
├── LICENSE                                     # MIT 开源许可证
├── ACKNOWLEDGMENTS.md                          # 致谢与第三方开源声明（含 Kyant0/Shapes）
├── docs/
│   └── app_dev_playbook.md                     # 完整跨端 App 开发方法论总纲
├── rules/
│   └── app-dev-invariants.md                   # 极瘦常驻规则（可放全局 rules/ 或项目 AGENTS.md）
└── skills/
    └── app-dev-craft/
        ├── SKILL.md                            # 按需主规范
        ├── references/
        │   ├── spring-motion.md                # 第三方 Agent 自包含物理动效完整规范
        │   └── shapes-and-corners.md           # Kyant0/Shapes G2 连续圆角 & 同心圆角跨端指南
        ├── assets/
        │   └── single-file-md3-ai-starter.html # MD3 + AI 新视觉 + 同心连续圆角 + 预留致谢抽屉模板
        └── scripts/
            └── check_app_invariants.mjs        # 唯一报错码 & 前后端边界自动校验脚本
```

## 快速安装

### 方式一：一句话交给 AI 自动安装（推荐）

直接复制下面这段话发给你的 AI 编程助手（Antigravity / Codex / Claude Code / Cursor 等）：

```text
https://github.com/clouditer-0721/app-dev-craft
帮我安装这个 app-dev-craft skill 与规则，并运行一次校验脚本确认可用
```

### 方式二：手动安装

- **Antigravity**：将 `skills/app-dev-craft/` 复制到 `~/.gemini/config/skills/app-dev-craft/`，将 `rules/app-dev-invariants.md` 复制到 `~/.gemini/config/rules/`（或放进项目 `AGENTS.md`）。
- **Codex / Claude Code / 其他第三方 Agent**：将 `skills/app-dev-craft/`（内含自包含的 `references/spring-motion.md` 与 `references/shapes-and-corners.md`）放入对应 Agent 的 skills 目录，并在 `AGENTS.md` / `CLAUDE.md` 中引入 `rules/app-dev-invariants.md`。

## 运行自动化守卫脚本

```bash
node skills/app-dev-craft/scripts/check_app_invariants.mjs skills/app-dev-craft/assets/single-file-md3-ai-starter.html
```

## 致谢与开源合规（Credits & Attribution）

- 特别感谢 **Kyant (`Kyant0`)** 开源的 **[Kyant0/Shapes](https://github.com/Kyant0/Shapes)**（Apache License 2.0），为 Compose Multiplatform 提供了优雅的 G2 连续曲率圆角能力。本规范仅作引用推荐，未复制其源代码；所有基于本规范开发的 App 均应保留应用内「开发致谢与开源许可」页面并遵守 Apache-2.0 署名要求。
- 视觉规范参考了 [Google Material Design 3](https://m3.material.io/) 与 [Google AI Era Visual Identity](https://design.google/library/google-ai-era-visual-identity)（Material Design 与 Google 为 Google LLC 注册商标，本项目与 Google 无官方隶属关系）。
- 完整声明与第三方依赖登记模板请见 [ACKNOWLEDGMENTS.md](./ACKNOWLEDGMENTS.md)，本仓库自身文档与模板采用 [MIT License](./LICENSE)。
