# Continuous G2 Corners (`Kyant0/Shapes`) & Concentric Corner Radius Guide

> Every rounded surface in the App MUST use curvature-continuous (G2 / smooth squircle) corners AND obey concentric corner math relative to the hardware display or parent container.

## 1. Why G2 Continuous Corners Everywhere?
Ordinary `border-radius` / `RoundedCornerShape` only achieves **G1 tangent continuity**: curvature jumps abruptly from `0` (straight edge) to `1/R` (circular arc), creating a visibly harsh seam. **G2 curvature continuity** transitions curvature smoothly along a cubic Bézier + arc profile (squircle / iOS-style smooth corners), making cards, sheets, pills, buttons, inputs, and badges feel cohesive and physically crafted.

## 2. Jetpack Compose / Compose Multiplatform (`Kyant0/Shapes`)
Reference repository: `https://github.com/Kyant0/Shapes` (Maven Central: `io.github.kyant0:shapes`; legacy artifact: `io.github.kyant0:capsule`).

### Dependency (`build.gradle.kts`)
```kotlin
implementation("io.github.kyant0:shapes:<latest-version>")
```

### Mandatory Usage Rule
Replace **all** standard `RoundedCornerShape(...)` / `CircleShape` (for capsules/pills) with `ContinuousRoundedRectangle` and `ContinuousCapsule` using `G2Continuity`:

```kotlin
val appG2 = G2Continuity(
    profile = G2ContinuityProfile.RoundedRectangle.copy(
        extendedFraction = 0.5,
        arcFraction = 0.5,
        bezierCurvatureScale = 1.1,
        arcCurvatureScale = 1.1 // Keep equal to bezierCurvatureScale for exact G2 continuity
    ),
    capsuleProfile = G2ContinuityProfile.Capsule.copy(
        extendedFraction = 0.5,
        arcFraction = 0.25
    )
)

// Apply to cards, buttons, sheets, chips, inputs, FABs, badges:
val cardShape = ContinuousRoundedRectangle(22.dp, continuity = appG2)
val pillShape = ContinuousCapsule(continuity = appG2)
```

### Animation Performance Fallback
If a shape's bounds or corner radii animate intensively every frame and profiling shows path tessellation overhead, temporarily switch to `G1Continuity` during flight and restore `G2Continuity` on settle:
```kotlin
val activeShape = if (isMorphingBounds) cardShape.copy(continuity = G1Continuity) else cardShape
```

## 3. Concentric Corner Radius Rule (`actualRadius = deviceCornerRadius - padding`)

### Rule A: Hardware Display Corners (Readable-Corner Devices)
Whenever running on a device/platform that exposes physical screen corner radii (Android API 31+, iOS), any edge-hugging container (bottom sheet, floating bar, full-width top/bottom card, drawer, dialog near screen edge) MUST derive its radius from the device corner:

```text
actualRadius = max(minFallbackRadius, deviceCornerRadius - outerPadding)
```

#### Android / Compose Helper (API 31+ `WindowInsets.getRoundedCorner`)
```kotlin
@Composable
fun rememberConcentricDeviceRadius(
    position: Int = RoundedCorner.POSITION_BOTTOM_LEFT,
    padding: Dp,
    fallback: Dp = 24.dp,
    minRadius: Dp = 8.dp,
): Dp {
    val view = LocalView.current
    val density = LocalDensity.current
    return remember(view, padding, position) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val px = view.rootWindowInsets?.getRoundedCorner(position)?.radius ?: 0
            if (px > 0) {
                val deviceDp = with(density) { px.toDp() }
                return@remember (deviceDp - padding).coerceAtLeast(minRadius)
            }
        }
        (fallback - padding).coerceAtLeast(minRadius)
    }
}
```
- Apply per-corner (`POSITION_TOP_LEFT`, `POSITION_TOP_RIGHT`, `POSITION_BOTTOM_LEFT`, `POSITION_BOTTOM_RIGHT`) when asymmetric screen corners exist.
- On square-corner displays (desktop monitors, older phones returning `0` or `null`), fall back gracefully to the design token radius (`fallback`).

### Rule B: Universal Nested Concentricity (All Platforms, Including Web)
For every nested rounded element inside another rounded container (e.g., Button inside Card, Input inside AI Bar, Media inside Card, Card inside Sheet):

```text
innerRadius = max(minRadius, outerRadius - padding)
```

#### Web / CSS Concentric + Continuous Squircle Pattern
```css
:root {
  /* Override --device-r from native bridge/platform env when available */
  --device-r: 36px;
  --screen-pad: 12px;
  --r-edge: max(12px, calc(var(--device-r) - var(--screen-pad)));
}

.continuous-surface {
  border-radius: var(--r-surface, 22px);
  corner-shape: squircle; /* Progressive G2-like superellipse in supporting browsers */
}

.nested-child {
  border-radius: max(8px, calc(var(--r-surface, 22px) - var(--pad, 8px)));
  corner-shape: squircle;
}
```

## 4. Cross-Platform Quick Matrix

| Platform | Continuous Corner API | Device Corner Readout |
| :--- | :--- | :--- |
| **Compose / KMP** | `Kyant0/Shapes`: `ContinuousRoundedRectangle`, `ContinuousCapsule` (`G2Continuity`) | Android API 31+: `WindowInsets.getRoundedCorner(pos)?.radius` |
| **SwiftUI / iOS** | `RoundedRectangle(cornerRadius:, style: .continuous)`, `Capsule(style: .continuous)` | `ContainerRelativeShape` / display corner radius minus padding |
| **Flutter** | `ContinuousRectangleBorder` (or custom G2 superellipse `ShapeBorder`) | Platform channel to `WindowInsets.getRoundedCorner` on Android / `UIScreen` on iOS |
| **Web / Single-File** | `border-radius` + `corner-shape: squircle` (+ SVG continuous path when pixel-exact G2 mask is needed) | Native WebView bridge injecting `--device-r`, plus strict `calc(var(--outer-r) - var(--pad))` nesting |

---

## 5. Floating Inset Rounded Drawer Blueprint (Native & Web/Safari)

For bottom drawers / half-sheets, prefer a **floating inset drawer** over a square-bottom sheet glued to the viewport edge:

### 5.1 Geometry & Concentric Fit
- **Uniform Inset**: Float the drawer with `inset = 8px` (6–10px) from the left, right, and bottom edges of the screen.
- **All 4 Corners Continuous G2**:
  - Top corners: clean continuous corner (e.g. `28–38px`, or matched to bottom concentric radius on compact sheets).
  - Bottom corners: strictly concentric to the physical screen corner:
    `bottomRadius = max(16px, deviceCornerRadius - inset)`
- **Header Controls**: Concise title + visible close (`×`) button in top-right (visible fallback alongside drag-to-dismiss), keeping interactive content padded safely above bottom browser toolbars / gesture bars.

### 5.2 Web / iOS Safari Implementation Details
Because Safari hides the exact iPhone model for privacy AND does not yet support CSS `corner-shape: squircle` universally:

1. **Infer iPhone Physical Screen Radius from `screen.width × screen.height` + `devicePixelRatio`**:
   ```js
   // Key CSS portrait dimensions -> physical display corner radius (CSS px)
   const IPHONE_RADIUS_TABLE = {
     '375x812@3': 39,    // iPhone X / XS / 11 Pro / 12 mini / 13 mini
     '414x896@2': 41.5,  // iPhone XR / 11
     '414x896@3': 41.5,  // iPhone XS Max / 11 Pro Max
     '390x844@3': 47.33, // iPhone 12 / 12 Pro / 13 / 13 Pro / 14
     '428x926@3': 53.33, // iPhone 12 Pro Max / 13 Pro Max / 14 Plus
     '393x852@3': 55,    // iPhone 14 Pro / 15 / 15 Pro / 16
     '430x932@3': 55,    // iPhone 14 Pro Max / 15 Plus / 15 Pro Max / 16 Plus
     '402x874@3': 62,    // iPhone 16 Pro / 17 / 17 Pro
     '440x956@3': 62,    // iPhone 16 Pro Max / 17 Pro Max
   };
   ```
   - Normalize `w = Math.min(screen.width, screen.height)`, `h = Math.max(screen.width, screen.height)`, `dpr = Math.round(window.devicePixelRatio || 1)`.
   - On Android native / WebView bridge: read `WindowInsets.getRoundedCorner(POSITION_BOTTOM_LEFT)?.radius` directly and inject `--device-r` instead of guessing.
   - Fallback when unknown (desktop / non-rounded display): `28px` (so with `8px` inset → `20px` crisp continuous corners).

2. **Continuous Corner SVG `clip-path` Fallback (Safari-Compatible)**:
   - When `CSS.supports('corner-shape', 'squircle')` is false (e.g., Safari), generate an exact continuous superellipse/smooth-corner SVG path for the drawer's `(width, height, topRadius, bottomRadius)` and apply via `clip-path: path("...")` (recomputed on `ResizeObserver`, never every animation frame).

3. **Extend Behind Safari Bottom Toolbar & Support All 3 Safari Toolbar Modes**:
   - Set `<meta name="viewport" content="..., viewport-fit=cover">`.
   - Anchor the drawer backdrop/shell to `100lvh` / visual-viewport bottom (`bottom: var(--drawer-inset)`) so the rounded card visually sits cleanly behind Safari's translucent floating toolbar instead of hovering awkwardly above a gap, while adding `padding-bottom: calc(16px + env(safe-area-inset-bottom))` to inner content so buttons remain tap-safe across Safari's **bottom bar**, **compact bar**, and **top address bar** modes.

### 5.3 Native-Matched Drawer Spring & Haptic Feedback
- **Spring Curve**: Frame-fitted to iOS native drawer motion:
  - Raw physics equivalent: **`stiffness = 400`, `damping = 42`** (mass = 1, `omega = 20 rad/s`, `zeta = 1.05`).
  - In `interruptible-spring-motion` normalized params: **`duration = 0.314s`, `bounce = 0`** (crisp, zero-wobble critically damped settle; preserves drag release velocity on flick-to-dismiss!).
- **Tactile / Haptic Feedback**:
  - Native Android/Compose: `LocalHapticFeedback.current.performHapticFeedback(...)` on drawer open, snap, and primary button taps.
  - Native iOS: `UIImpactFeedbackGenerator(style: .light)`.
  - Web: `navigator.vibrate?.(8)` on Android Chrome; on iOS Safari 17.4+, optionally trigger via hidden `<input type="checkbox" switch>` label click on user gesture (fail silently when unsupported).
