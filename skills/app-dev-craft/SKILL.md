---
name: app-dev-craft
description: >-
  Default standard for interactive Apps & tools (Web/single-file, PWA, Mobile, Desktop):
  MD3 + Google AI Era visual, Kyant0/Shapes G2 continuous & concentric corners, action-only hints,
  strict Backend/Frontend split, unique 1-to-1 ErrorCatalog codes, Undo-first FSM, and spring physics.
---

# App Dev Craft Standard

## 0. Routing Boundary (When to Use vs. Other Design Skills)
- **Use `app-dev-craft` (MD3 + Google AI Era default)** for any interactive **App, utility, dashboard, or single-file tool** unless the user specifies another style.
- **Do NOT override** when building a **brand marketing website / landing page** (use `design-taste-frontend` or `gemini-frontend-design`) or when the user explicitly requests **Apple / Liquid Glass** style (use `apple-design`).
- **Self-Contained Specs for Third-Party Agents**: Read [references/spring-motion.md](references/spring-motion.md) for complete interruptible spring physics and [references/shapes-and-corners.md](references/shapes-and-corners.md) for `Kyant0/Shapes` G2 continuous corners & concentric radius math.
- Run `context-doctor` on project init, framework changes, or when agent compliance drifts.

## 1. UX, Guidance & Anti-AI-Slop Copy
- **Priority**: `Data safety > instant tactile response > obvious next action > recoverable errors > visual polish`.
- **Opinionated Defaults**: Start ready-to-use on first launch; no setup wizards, no blocking multi-step onboarding modals.
- **Discoverability (Action-Only)**: Every implicit gesture (pinch-zoom, swipe, drag, long-press) MUST have:
  1. A visible control fallback (e.g., `- / 100% / +` pill next to pinch-zoom; visible action button alongside swipe).
  2. A contextual action-only hint (≤6 Chinese chars / short imperative, e.g. `双指缩放 · 双击复原`) shown only on first entry to that context, permanently dismissed (`unseen -> hint_visible -> learned`) after 1 completed action.
  3. An actionable Empty State (1 short action cue + 1 primary CTA).
- **Anti-AI-Slop Copy Ban**: NEVER insert explanatory subheadings, "how it works" / technical-principle blurbs, architecture bragging, or feature-intro paragraphs inside app UI. If a text element does not directly name an object or guide the immediate next action, delete it.
- **Demand Validation**: Validate speculative features with clickable prototypes / fake-door entries and lightweight local event signals (top errors, undo hotspots, drop-off points) before building heavy modules.

## 2. Default Visual System: MD3 + Google AI Era Visual Identity
Apply whenever the user has not requested another style:
- **MD3 Tonal Hierarchy**: Use clean tonal surface containers (`surface` / `surface-container-low` / `mid` / `high` + `primary-container` / `secondary-container`) with minimal, soft elevation rather than heavy drop-shadows.
- **One Hue Per Tool**: Pick ONE distinct primary hue per app/tool, paired with its hand-selected luminous neighbor (`hue-a -> hue-b`, e.g., Cobalt → Electric Cyan, Emerald → Mint, Coral → Warm Pink, Amber → Solar Gold).
- **Restrained Hue-Shifted Gradients & Multisensory Presence**: Reserve luminous hue-shifted gradients strictly for the app/tool badge, AI spark icon, and active AI command ring/glow—never coat content backgrounds in rainbow gradients. Pair key AI or completion states with subtle, mutable audio/haptic cues.
- **Platform Mapping**:
  - Single-file / lightweight Web: inline lightweight MD3 + AI-Era CSS tokens (see [assets/single-file-md3-ai-starter.html](assets/single-file-md3-ai-starter.html)).
  - Android / Compose Multiplatform: Compose Material 3 + `io.github.kyant0:shapes`.
  - Flutter: `ThemeData(useMaterial3: true)` + `ContinuousRectangleBorder`.

## 3. Continuous G2 Corners (`Kyant0/Shapes`) & Concentric Radius Rule
Read [references/shapes-and-corners.md](references/shapes-and-corners.md) for full code templates. Hard rules:
- **Every Rounded Corner Must Be Continuous (G2)**: Never settle for stiff raw G1 circular corners when continuous corners are available.
  - **Compose / KMP**: Use `Kyant0/Shapes` (`io.github.kyant0:shapes`) — `ContinuousRoundedRectangle` and `ContinuousCapsule` with `G2Continuity` across every card, button, chip, sheet, dialog, FAB, and input. Downgrade to `G1Continuity` only during heavy dynamic bound animations if profiling demands it.
  - **iOS / SwiftUI**: Always pass `style: .continuous` (`RoundedRectangle(..., style: .continuous)` / `Capsule(style: .continuous)` / `ContainerRelativeShape`).
  - **Flutter**: Use `ContinuousRectangleBorder` instead of `RoundedRectangleBorder`.
  - **Web / CSS**: Always pair `border-radius` with `corner-shape: squircle` (progressive enhancement) and concentric CSS custom properties (or SVG continuous path for hero masks).
- **Concentric Corner Formula (Hardware & Nested)**:
  - **Screen-hugging containers on readable-corner devices** (e.g., Android API 31+ `WindowInsets.getRoundedCorner(...)`, iOS display radius, or Web iOS model-inferred radius):
    `actualRadius = max(0, deviceCornerRadius - padding)`
  - **Floating Inset Drawers / Half-Sheets**: Float with uniform inset (e.g. `8px` from left/right/bottom) with all 4 corners continuous G2 (`bottomRadius = deviceCornerRadius - inset`); on Web/Safari infer iPhone corner radius via `screen × dpr`, render continuous corners via SVG `clip-path` fallback, extend smoothly behind Safari's floating bottom toolbar, drive open/close with native-fitted spring (`stiffness ≈ 400, damping ≈ 42` ↔ `duration ≈ 0.314s, bounce = 0`), and trigger subtle haptic feedback (details in [references/shapes-and-corners.md](references/shapes-and-corners.md)).
  - **All nested containers** (Sheet → Card → Input → Button):
    `innerRadius = max(minRadius, outerRadius - padding)`

## 4. Universal Interruptible Spring Motion & Performance
Read [references/spring-motion.md](references/spring-motion.md) for complete equations, substeps, drag velocity estimation, and acceptance tests:
- **Targeted Motion** (cards, sheets, dialogs, FAB press/lift, tabs, switches, list reorder, snap): damped spring (`duration: 0.25–0.5s`, `bounce: 0.05–0.16`). Never reset `velocity` or `position` on interruption; animate from displayed state on first input.
- **Free Glide** (canvas pan, slider release): friction-only inertia (`friction: ~10/s`), clamp at bounds with zero pullback.
- **60/120Hz & A11y Redlines**: Animate ONLY `transform` and `opacity`; zero CSS `transition`/`@keyframes` on spring-driven properties; stop `requestAnimationFrame` on `idle`; respect `prefers-reduced-motion`.

## 5. Strict Frontend/Backend Separation (Even Single-File)
Enforce three strict boundaries in multi-file repos AND single-file outputs:
1. **LAYER 1 (`Core / Backend`)**: Domain logic, validation, storage/network adapters, error throwing. Zero DOM, `window`, or UI framework dependencies.
2. **LAYER 2 (`Contract / ErrorCatalog`)**: Typed DTOs, service interface, FSM state enums, centralized `ErrorCatalog`.
3. **LAYER 3 (`UI / View & Motion`)**: MD3 + AI-Era rendering, contextual hints, spring core. Talks to Core ONLY through Layer 2 Contract—never touches raw `localStorage`, `indexedDB`, `fetch`, or DB drivers directly.

## 6. Unique Short User-Facing Errors (`ErrorCatalog`)
- **Format**: Short human message + unique code: `保存失败 (E-STOR-014)` (remote calls append 4-char trace suffix: `E-SYNC-023·9a4c`), paired with silent one-click "复制诊断码".
- **1-to-1 Invariant**: Every `E-<MOD>-<NNN>` code MUST have **exactly one** throw/origin site in the entire codebase (use a single `normalizeError()` helper for unknown fallbacks). Keep `userMessage <= 20` Chinese chars with zero stack traces or jargon.

## 7. Reversible UX, Data Safety, FSM, Credits & Verification
- **Undo > Confirm**: Execute reversible destructive actions immediately with a 5s Undo Snackbar; reserve confirm dialogs for irreversible high-risk actions.
- **Data Safety & FSM**: Auto-save drafts, optimistic UI with rollback, `schemaVersion` + migration, one-click export; model async, motion, and hint flows as explicit FSMs.
- **Reserved Credits & License Attribution**: Every app MUST reserve a lightweight "关于与致谢 / Credits & Open-Source Licenses" view/drawer (tucked in settings/appbar, never cluttering the main canvas) crediting **Kyant ([Kyant0/Shapes](https://github.com/Kyant0/Shapes), Apache-2.0)** and all third-party libraries/fonts/icons used, mirrored in the Git repo's `README.md` and `ACKNOWLEDGMENTS.md` to ensure full license compliance.
- **Verify before shipping**:
```bash
node "<skill_dir>/scripts/check_app_invariants.mjs" <path-to-single-file-or-src-dir>
```
