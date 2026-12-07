# 跨端 App 开发方法论总纲（MD3 + AI 新视觉 × G2 连续同心圆角 × 全量物理动效）

> **核心定位**：一套面向**跨端通吃**（单文件 Web 工具 / PWA / 移动端 Compose & Flutter & SwiftUI / 桌面壳）且**AI 深度协作**的现代 App 开发准则。  
> **底层哲学**：**认知减负于用户，结构清晰于工程，圆角与物理连续于直觉，约束克制于上下文。**

```mermaid
flowchart TD
    subgraph P1["一、产品与认知层（做对的事）"]
        A1["1. 用户不知道自己要什么"] --> A8A["8A. 最小验证闭环（用脚投票）"]
        A2["2. 情境渐进引导 + 可见兜底 + 去 AI 味文案"]
        A3["3. UX 主导 / 功能准入闸门"]
        A8A --> A3
        A2 --> A3
    end

    subgraph P2["二、视觉、几何与物理交互层（做成手感）"]
        B6["6. 默认视觉：MD3 + Google AI 时代新视觉"]
        B6S["6S. 全量 G2 连续圆角 (Kyant0/Shapes) + 同心圆角法则"]
        B7["7. 全量化可中断弹簧物理动效"]
        B8D["8D. 60/120Hz 性能红线 + 无障碍兜底"]
        B8B["8B. 可反悔设计（Snackbar Undo + 自动保存）"]
        B6 --> B6S
        B6S --> B7
        B7 --> B8D
        B6 --> B8B
    end

    subgraph P3["三、工程与架构层（改得动、查得清）"]
        C4["4. 前后端绝对解耦（含单文件内部分层）"]
        C4E["4E. 语义唯一短报错码 + 诊断包"]
        C8C["8C. 显式状态机（FSM）统管状态"]
        C4 --> C4E
        C8C --> C4
        C8C --> B7
    end

    subgraph P4["四、AI 协作治理层（管住 Agent）"]
        D5["5. Context Doctor 上下文瘦身 + Harness 硬守卫"]
    end

    P1 --> P2
    P2 --> P3
    P4 -.治理约束.-> P1
    P4 -.治理约束.-> P2
    P4 -.治理约束.-> P3
```

---

## 一、产品与认知层（第 1、2、3 点）

### 1. 「用户不知道自己到底想要什么」——从“问需求”转向“造假设”
* **给强观点默认值**：不弹开屏 5 步配置向导，直接用 80% 人最顺手的默认态开箱即用。
* **需求降维为场景**：只记可复现的触发场景，不记抽象许愿词，配合「8A 最小验证闭环」用真实行为验证功能价值。

### 2. 「不说用户真的不懂」×「去 AI 味文案红线」
* **反模式红线**：
  * **严禁开屏多步遮罩弹窗教程**；
  * **严禁在 App 里塞一堆解释“原理/架构/特性”的小标题和科普段落**——用户根本不关心底层原理，这些文字只会让产品显得极其廉价、像 AI 糊出来的。
* **核心区分**：**动作提示（How to act，≤6 字）≠ 原理科普（How it works，0 字）**。
* **4 条落地铁律**：
  1. **隐式手势必有可见兜底**：双指缩放旁保留 `- / 100% / +`；左滑删除旁保留可见按钮。
  2. **情境首次触发**：提示仅在用户首次进入该场景时轻量浮现。
  3. **用过即消退**：完成 1 次对应操作即永久转入 `learned` 状态。
  4. **空状态即引导**：1 句极短动作提示 + 1 个主操作按钮。

### 3. 「一切以 UX 为主，UI 为辅，功能慢慢加」
* **优先级**：`不丢数据 > 响应跟手/零卡顿 > 一眼看懂下一步 > 报错可恢复 > 视觉精致度`。
* **功能准入闸门**：每个新功能都必须评估主链路是否变重、按频次分层归位（高频一级、中频抽屉、低频设置）。

---

## 二、视觉、连续几何与物理交互层（第 6、7 点 + Kyant0/Shapes）

### 6A. 默认视觉：Material Design 3 + Google AI 时代新视觉
> 路由边界：普通 App / 交互工具 / 单文件工具默认走此视觉；品牌官网/营销落地页走 `design-taste-frontend`/`gemini-frontend-design`；明确指定苹果玻璃风走 `apple-design`。

* **MD3 色调层级（Tonal Surface Hierarchy）**：以干净的浅色调表面阶梯（`surface` / `surface-low` / `mid` / `high`、`primary-container`、`secondary-container`）建立层次，替代笨重的旧式大面积投影。
* **一工具一主色（One Hue Per Tool）**：每个独立 App/工具只选 **1 个高辨识度主色**，并搭配手调的相邻通透渐变色（如电青蓝 `#1A73E8 → #00B8D9`、翡翠青 `#0F9D58 → #00BFA5`、暖珊瑚 `#EA4335 → #FF5C8A`、暖琥珀 `#E37400 → #FBBC04`）。
* **克制的色相偏移柔光渐变 & 多感官反馈**：把发光渐变严格留给**工具徽标、AI 星芒图标与 AI 激活光环**，绝不用彩虹渐变铺满内容底板；关键 AI 生成或操作完成可配极轻、可静音的微音效/触感反馈。

### 6B. 全量 G2 连续平滑圆角（`Kyant0/Shapes`）+ 同心圆角法则
> **核心铁律**：App 里**每一个带圆角的地方**都要用曲率连续（G2 / 平滑超椭圆）圆角，告别生硬的普通圆形切角（G1）；且所有贴边与嵌套圆角必须满足**同心公式**。

1. **全量 G2 连续圆角落地**：
   * **Compose / Compose Multiplatform（核心主推）**：接入 **[Kyant0/Shapes](https://github.com/Kyant0/Shapes)**（Maven Central：`io.github.kyant0:shapes`），全量用 `ContinuousRoundedRectangle` 和 `ContinuousCapsule` 搭配 `G2Continuity`（保持 `bezierCurvatureScale == arcCurvatureScale` 实现严格 G2 连续），替代所有普通 `RoundedCornerShape`。仅在高频动态形变动画遇到帧率瓶颈时临时降级为 `G1Continuity`。
   * **SwiftUI / iOS**：所有圆角强制 `style: .continuous`（`RoundedRectangle(..., style: .continuous)` / `Capsule(style: .continuous)` / `ContainerRelativeShape`）。
   * **Flutter**：用 `ContinuousRectangleBorder` 替代普通 `RoundedRectangleBorder`。
   * **Web / 单文件 HTML**：所有圆角元素统一配 `corner-shape: squircle` 渐进增强（必要时用连续路径 SVG Mask）。
2. **同心圆角法则（Concentric Corner Radius）**：
   * **可读设备屏幕圆角的终端（Android API 31+ `WindowInsets.getRoundedCorner` / iOS 屏幕圆角）**：凡贴近屏幕边缘的容器（底部抽屉、贴边卡片、底栏、Snackbar、FAB），按硬件圆角动态计算：
     $$\text{实际圆角} = \max(\text{下限},\; \text{设备屏幕圆角} - \text{外边距 padding})$$
   * **所有嵌套容器（跨全平台，含 Web）**：卡片内的按钮、输入框内的发送键、抽屉内的表单，统一遵守：
     $$\text{内层圆角} = \max(\text{下限},\; \text{外层圆角} - \text{内边距 padding})$$
3. **悬浮同心圆角半屏抽屉（Floating Inset Rounded Drawer）**：
   * 抽屉四周做统一悬浮缩进（如 `8px` inset），四角全走 G2 连续圆角，底部圆角严丝合缝贴合屏幕物理圆角（`drawerBottomRadius = deviceCornerRadius - inset`）。
   * **Web / iOS Safari 专属工程细节**：通过 `screen.width × screen.height @ DPR` 映射表推断 iPhone 物理圆角（如 `402×874@3x → 62px`、`393×852@3x → 55px`），在不支持 CSS `corner-shape` 的 Safari 上用 **SVG 连续圆角 `clip-path`** 兜底；配合 `viewport-fit=cover` 与 `safe-area-inset-bottom` 让抽屉自然延伸到 Safari 底部 Toolbar 下方并兼容三种工具栏模式。
   * **原生级抽屉弹簧曲线与触感**：拟合自 iOS 原生抽屉的 **`stiffness = 400, damping = 42`**（归一化参数约 `duration = 0.314s, bounce = 0`，干脆无多余晃动、保留拖拽甩手速度），叠加按钮/弹出轻震动反馈（Native Haptic / `navigator.vibrate`）。

### 7. 全量化可中断弹簧物理动效
* **有目标空间交互**（按钮/FAB 按压、卡片位移、抽屉展开/拖拽吸附、Tab 滑块、开关）：统一走质量归一化阻尼弹簧 + 半隐式欧拉子步（`duration: 0.25–0.5s`, `bounce: 0.05–0.16`），中断绝不清零速度，首次输入必从当前显示位置运动。
* **自由漫游交互**（画布平移、滑条松手）：严格走**无回弹速度阻尼惯性**（`friction ≈ 10/s`），撞边夹紧清零法向速度，绝不回拉旧目标。
* **性能与无障碍红线**：只驱动 `transform` / `opacity`；禁止 CSS `transition` 抢控物理属性；`idle` 立即停 `rAF`；尊重 `prefers-reduced-motion`。

---

## 三、工程与架构层（第 4 点 + 8A/8B/8C/8D 四大支柱）

### 4A. 前后端绝对解耦（哪怕只输出单文件）
* 严格三段物理边界：`LAYER 1: Core/Backend`（零 DOM/UI 引用）↔ `LAYER 2: Contract/ErrorCatalog/FSM` ↔ `LAYER 3: UI/View & Motion`（零直连 `localStorage`/`indexedDB`/`fetch`）。

### 4B. 语义唯一短报错码体系
* 用户只看：`保存失败 (E-STOR-014)`（远程附 4 位 Trace 尾号 `E-SYNC-023·9a4c`）+ 一键「复制诊断码」。
* **1-to-1 硬不变量**：全代码库每个错误码只能有唯一 1 个产生点，未知兜底收敛到唯一 `normalizeError()` 函数，并由 `check_app_invariants.mjs` 自动化拦截违规。

### 8A–8D 补齐的四大支柱
* **8A 最小验证闭环**：原型/假门测试 + 轻量本地事件环（错误码 Top、撤销热点、首触流失）反推真实需求。
* **8B 可反悔设计与数据安全**：Snackbar 撤销（5s）替代二次确认弹窗、自动草稿保存、乐观更新与失败回滚、`schemaVersion` 迁移 + 一键 JSON 导出兜底。
* **8C 显式状态机（FSM）**：异步态、动效态（`idle/spring/drag/inertia`）、引导态（`unseen/hint_visible/learned`）全部显式枚举，消灭布尔标志地狱。
* **8D 60/120Hz 性能与无障碍底线**：纯合成层动效、静止零空转、`prefers-reduced-motion` 即时定位例外。
* **8E 预留「开发致谢与开源许可」合规闭环**：每个 App 在设置/顶栏角落预留轻量的「开发致谢与开源许可」页面或悬浮抽屉（不干扰主界面），默认署名致谢 **Kyant（[Kyant0/Shapes](https://github.com/Kyant0/Shapes)，Apache-2.0）**、Google Design 以及后续接入的所有第三方库/字体/图标；同时在 Git 仓库的 `README.md` 与 `ACKNOWLEDGMENTS.md` 中同步写明许可证与版权边界，彻底避免侵权隐患。

---

## 四、AI 协作治理层（第 5 点：Context Doctor）
* **常驻规则极瘦**（`app-dev-invariants.md`，12 行、0 告警）+ **按需加载 Skill**（`app-dev-craft/SKILL.md` + 自包含 `references/spring-motion.md` & `references/shapes-and-corners.md`，本地低税且第三方 Agent 开箱完整可用）+ **Harness 确定性脚本**（`scripts/check_app_invariants.mjs`）。
* 在建项、引入新框架/规则、Agent 连续两次走样、版本收尾 4 个节点跑 `context-doctor` 体检。
