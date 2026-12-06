---
doc: motion
kind: rules
copy-to: docs/guidelines/libraries/motion.md
applies-to: apps/web
read-when: adding animation or transitions (app or marketing)
---

# Motion (formerly Framer Motion)

Motion makes the UI feel responsive and helps people follow changes. It never decorates for its own sake
and never slows anyone down. Timing and easing come **only** from DESIGN.md `motion` tokens.

## 1. Decisions

| Topic | Our choice |
|---|---|
| Library | `motion`, imported from `motion/react` |
| Bundle | `LazyMotion` with `domAnimation` at the root + the `m.*` components (`m.div`); `domMax` only if drag/layout animations are used |
| Tokens | `src/lib/motion.ts` mirrors DESIGN.md: `duration.{instant,fast,base,slow,slower}` (seconds), `ease.{standard,enter,exit}`, `spring` |
| Reduced motion | `<MotionConfig reducedMotion="user">` at the root: transforms are dropped, opacity stays |
| Overlays | shadcn/Radix overlays keep their CSS enter/exit animations (`tw-animate-css` classes with token durations). Don't wrap them in Motion too |
| CSS vs Motion | simple hover/focus/color changes → CSS transitions with the token values (`duration-150 ease-standard`; instant 100 · fast 150 · base 200 · slow 300). Motion for enter/exit, lists, layout and sequences |

## 2. Tokens

```ts
// lib/motion.ts (generated values mirror DESIGN.md)
export const duration = { instant: 0.1, fast: 0.15, base: 0.2, slow: 0.3, slower: 0.5 } as const;
export const ease = {
  standard: [0.2, 0, 0, 1],
  enter: [0, 0, 0.2, 1],
  exit: [0.4, 0, 1, 1],
} as const;
export const spring = { type: 'spring', stiffness: 400, damping: 30 } as const;

export const fadeInUp = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: duration.base, ease: ease.enter } },
  exit: { opacity: 0, y: 4, transition: { duration: duration.fast, ease: ease.exit } },
} as const;
```
Shared presets (`fadeInUp`, `fadeIn`, `scaleIn`, `listItem`) live here. Features use presets, not
hand-typed numbers.

## 3. Where we animate (app)

| Moment | Animation | Token |
|---|---|---|
| Item added/removed in a list | fade + small slide, `AnimatePresence` + `layout` on siblings | base / fast |
| Inline content appearing (validation alert, expanded row) | height auto + fade | base |
| Toast | sonner's own | — |
| Optimistic change settling (status changed) | brief background highlight | slow |
| Tab/segmented control indicator | `layoutId` shared element | spring |
| Skeleton → content | fade in | fast |
| Page changes inside the app | **none** (instant; skeletons handle loading) | — |

Never animate: data tables while sorting/paging, every row of a long list on first load, anything the
user repeats dozens of times a day beyond a fast fade.

## 4. Marketing pages

- Hero: one entrance sequence (stagger ≤ 4 items, total ≤ 800ms).
- Sections: reveal on scroll once (`whileInView`, `viewport={{ once: true, amount: 0.3 }}`), `fadeInUp`.
- No scroll-jacking, no parallax on text, no autoplaying motion that can't be paused.
- Heavy illustrations/Lottie: lazy-loaded, paused when off-screen.

## 5. Example

```tsx
<AnimatePresence initial={false}>
  {notes.map((note) => (
    <m.li key={note.id} layout {...fadeInUp}>
      <NoteItem note={note} />
    </m.li>
  ))}
</AnimatePresence>
```

## 6. Rules

- Durations/easings only from `lib/motion.ts` (lint flags numeric `duration:` literals in `.tsx`).
- App UI: ≤ `slow` (300ms) per transition. `slower` (500ms) only for marketing and large surfaces.
- Animate `transform` and `opacity`. Avoid animating `width`/`height`/`top`/`left` of large areas
  (use `layout` instead).
- Exit animations need `AnimatePresence` and stable `key`s.
- Every animation still works (or is skipped) with reduced motion; no information exists only in motion.
- Springs (`spring` token) only for draggable or playful elements DESIGN.md allows.

## 7. Testing

`src/test/setup.ts` sets `MotionGlobalConfig.skipAnimations = true`, so tests don't wait on animations.
Assert end states, not animation steps.

## 8. Gotchas

| Symptom | Cause | Fix |
|---|---|---|
| Exit animation doesn't run | element not a direct child of `AnimatePresence`, or key changes | wrap correctly; stable keys |
| `m.div` renders without animation | no `LazyMotion` provider above | add it at the root |
| Layout jump in lists | siblings not marked `layout` | `layout` on list items |
| Janky marketing scroll | animating layout properties / too many observers | transform+opacity, `once: true` |
| Double animation on dialogs | Motion wrapper + Radix CSS animation | keep only the CSS one |

## 9. Version notes

The package is `motion` (`framer-motion` is the old name); import from `motion/react`. `m` + `LazyMotion`
replace `motion.*` when bundle size matters (we always use them).
