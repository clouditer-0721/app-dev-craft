# Interruptible Spring Physics & Free Inertia Reference (Self-Contained)

> Complete physics & interaction specification for standalone or third-party agents (e.g., Codex, Claude Code, Cursor) when `interruptible-spring-motion` is not separately mounted.

Treat UI motion as continuously evolving physical state—NEVER fake springs with CSS `ease-out`, `cubic-bezier`, or fixed-duration keyframe replays.

## 1. Motion Mode Selection

| Interaction | Driver | On Release / Target Change |
| :--- | :--- | :--- |
| Pointer follow, card/FAB press & lift, sheet/dialog open, tab indicator, switch, snap | Targeted damped spring | Continue from current `position` & `velocity` toward new `target` |
| Direct object grab & drag | Direct `position` tracking | Release from current `position` & estimated `velocity` into `spring` |
| Canvas pan, slider drag | Direct `position` tracking | Friction-only inertia (`inertia`), decelerate along release direction, **zero pullback** |
| Canvas/slider click or keyboard jump | Targeted spring (`bounce = 0`) | Animate from current value to target (distinct from release inertia) |

## 2. Persistent State & Units
Each degree of freedom (2D positions tracked per axis) holds persistent state outside render cycles:
- `position`, `velocity`, `target`, `phase: 'idle' | 'spring' | 'drag' | 'inertia'`
- Time in **seconds** (convert ms timestamps via `/ 1000`).
- `position` and `target` share the same coordinate space; `velocity` in `units/s`, `acceleration` in `units/s²`.
- Initialize `position` from actual displayed/layout value—**never** snap `position = firstTarget` on first input.
- On target change, parameter change, or loop wake: **never clear `velocity` or reset `position`**.

## 3. Damped Spring Equations & Semi-Implicit Euler Substeps
Mass-normalized spring model:

```text
x'' + 2 * zeta * omega * x' + omega^2 * (x - target) = 0
omega = 2 * PI / duration
zeta  = 1 - bounce
```

- Defaults: `duration = 0.25–0.5s` (perceived speed parameter, NOT a strict stop time), `bounce = 0.05–0.16` (valid range `0 <= bounce < 1`, recommended `<= 0.9`).
  - `bounce = 0`: critically damped (no overshoot from rest; may still overshoot with large inherited velocity).
  - `bounce = 0.05–0.16`: subtle crisp spring for MD2 controls & sheets.
  - `bounce = 0.20–0.30`: noticeable bounce.

Conservative substep integration (reject non-finite or negative `deltaTime`):

```text
hMax  = min(1 / 120, 0.1 / omega)
dt    = min(frameDeltaTime, 0.1, hMax * 240)
steps = max(1, min(240, ceil(dt / hMax)))
h     = dt / steps

repeat steps times:
  acceleration = -2 * zeta * omega * velocity - omega * omega * (position - target)
  velocity    += acceleration * h      // MUST update velocity FIRST
  position    += velocity * h          // Semi-implicit Euler
```

Never hardcode `1/60s` per frame; always pass real elapsed seconds.

### Spring Stop Condition
Stop ONLY when **both** hold simultaneously:

```text
abs(position - target) <= positionEpsilon
abs(velocity)          <= velocityEpsilon
```

Then snap `position = target`, `velocity = 0`, `phase = 'idle'`.
- Pixel space baseline: `positionEpsilon = 0.1 px`, `velocityEpsilon = 0.5 px/s`.
- Normalized `0–1` / scale baseline: `positionEpsilon = 0.001`, `velocityEpsilon = 0.005 /s`.

## 4. Direct Drag & Velocity Estimation
1. `pointerdown`: capture pointer, record pointer start & element displayed `position`, switch to `drag` (never jump element center to pointer).
2. `pointermove`: set `position = startElementPos + pointerDelta` (converted to motion coordinate space), clamp to bounds, record `{ timeSec, position }` samples over a ~50–100ms sliding window. No spring update during drag.
3. `pointerup` / `pointercancel` / `lostpointercapture`: release capture. Estimate velocity `(last.p - first.p) / (last.t - first.t)` over recent valid samples. If the pointer stayed stationary before release (stale samples > ~80ms), decay release velocity to `0` so old flicks do not resurrect. Transition to `spring` or `inertia`.

## 5. Free Friction Inertia (Canvas Pan & Sliders)
No target attraction or elastic bounce-back:

```text
hMax = min(1 / 120, 0.1 / friction)   // friction default: 10 (range 8–14, unit 1/s)
acceleration = -friction * velocity
velocity    += acceleration * h
position    += velocity * h
```

- Stop when `abs(velocity) <= velocityEpsilon` (stay at current `position`).
- At bounds: clamp `position` and zero ONLY the outward normal velocity component (2D tangential velocity continues; never reflect).
- Sliders keep continuous internal values during inertia; quantize to product step only on display/commit.
- Never stack custom inertia on top of native browser scrolling.

## 6. Performance, Scheduling & Reduced Motion
- Single animation driver per component: animate ONLY `transform` and `opacity`. Never set CSS `transition` or `@keyframes` on physically driven properties.
- For MD2 elevation lift, crossfade a pseudo-element's shadow `opacity` instead of animating `box-shadow` each frame.
- Stop `requestAnimationFrame` as soon as all motion values are `idle`; clean up listeners & captures on unmount.
- When `prefers-reduced-motion: reduce` (or OS animation scale = 0) is active: snap immediately to target and zero inertia.

## 7. Acceptance Checklist
- [ ] First input from `idle`: position starts from displayed state and animates to target (no instant teleport).
- [ ] Mid-flight target reversal: `position` and `velocity` remain strictly continuous; acceleration smoothly bends trajectory.
- [ ] Rapid repeated retargeting: single loop evolves continuously, never restarts a fixed timer or zeroes velocity.
- [ ] 30 / 60 / 120 Hz & background resume (`deltaTime` spike): finite, stable, consistent trajectory.
- [ ] Fast flick vs. hold-then-release: flick glides smoothly; holding still before release produces zero ghost velocity.
- [ ] Pass-through at high speed & rebound peak far from target: neither stops prematurely.
- [ ] Canvas/slider inertia: monotonic deceleration, zero pullback to old target, clean clamp at bounds.
- [ ] Zero idle `rAF` wakeups; zero leaked listeners after unmount.
