# Acknowledgments & Third-Party Attribution / 致谢与第三方声明

本仓库（`app-dev-craft`）是一套面向跨端 App 开发的工程规范、方法论文档与轻量单文件启动模板。为尊重原作者知识产权并确保开源协议合规，特在此明确列出所有引用与致谢项目：

## 1. Kyant (`Kyant0`) — Kyant0/Shapes
- **项目地址**：https://github.com/Kyant0/Shapes
- **许可证**：Apache License 2.0
- **致谢说明**：感谢 **Kyant** 打造的 Compose Multiplatform G2 曲率连续平滑圆角库（`io.github.kyant0:shapes` / 早期 `io.github.kyant0:capsule`）。本规范在 Compose / KMP 端推荐并默认集成该库以实现全量 G2 连续圆角，并要求基于本规范构建的所有 App 在应用内预留的「开发致谢与开源许可」页面中保留对 Kyant 的署名致谢。
- **版权边界**：本仓库**未拷贝或内嵌** `Kyant0/Shapes` 的任何源码或二进制产物，仅提供官方文档级 API 引用说明与 Maven 依赖指引；实际项目接入该库时，须完整遵守其 Apache License 2.0 许可证与 NOTICE 要求。

## 2. Google Design — Material Design 3 & Google AI Era Visual Identity
- **参考地址**：https://m3.material.io/ · https://design.google/library/google-ai-era-visual-identity
- **致谢说明**：本规范吸收并融合了 Material Design 3 的色调表面层级体系与 Google AI 时代视觉语言的“一工具一主色（One Hue Per Tool）”及克制多感官反馈理念。Material Design 与 Google 均为 Google LLC 的注册商标，本仓库为独立社区实践规范，与 Google 无官方隶属关系。

## 3. 衍生项目补充模板（给每个新 App 使用）
当你基于本仓库开发新的 App 时，请同步在 **App 内「开发致谢与开源许可」页面** 与 **项目 Git 仓库的 `ACKNOWLEDGMENTS.md` / `README.md`** 中追加你新引入的所有第三方库、字体与图标资源：

| 项目 / 资源 | 作者 / 组织 | 仓库 / 来源 | 许可证 | 用途 |
| :--- | :--- | :--- | :--- | :--- |
| `Kyant0/Shapes` | Kyant (`Kyant0`) | https://github.com/Kyant0/Shapes | Apache-2.0 | G2 连续曲率圆角几何 |
| *(在此追加新依赖)* | — | — | — | — |
