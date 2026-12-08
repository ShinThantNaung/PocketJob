---
name: "PocketJob Dark Mode — Clean Hiring System"
description: "High-contrast dark-mode design system for PocketJob, pairing deep slate-navy surfaces with luminous periwinkle cobalt actions and crisp hairline borders."
---

## Overview

PocketJob Dark Mode adapts the **Clean Modern Utility** language for low-light browsing and evening shift discovery. Job finders checking new openings at night and recruiters reviewing applicants after hours get reduced glare without sacrificing scan speed or tabular legibility.

Deep midnight-slate surfaces (`#11131B` / `#1A1B23`) replace bright alabaster, paired with luminous periwinkle-cobalt primary actions (`#B7C4FF`), soft coral-rose alerts (`#FFB3B6`), and crisp `1px` slate hairline borders (`#434655`).

## Colors

Dark Mode is the primary theme polarity for this system; use `dark-*` surface, text, border, and action tokens across all components and screens.

- **Primary:** Luminous Periwinkle Cobalt (`#B7C4FF`) on deep cobalt (`#002682`) for primary calls to action (Apply, Publish post, Sign in) and active navigation highlights.
- **Secondary:** Soft Coral Rose (`#FFB3B6`) used sparingly for unread notification badges and high-priority alerts, paired with `dark-error` (`#FFB4AB`) for destructive logout and reject actions.
- **Surface tiers:** Deep midnight canvas (`dark-surface` `#11131B`), recessed lowest cards (`dark-surface-container-lowest` `#0C0E16`), elevated panels (`dark-surface-container-low` `#1A1B23` and `dark-surface-container` `#1E1F27`), and `dark-outline-variant` (`#434655`) hairlines.
- **Status pills:** Dark-mode-tuned `success-container` (`#14532D`) with `#DCFCE7` text for Recruiting / Accepted, and `warning-container` (`#78350F`) with `#FEF3C7` text for Full / Pending.

```yaml
colors:
  success: "#4ADE80"
  on-success: "#052E16"
  success-container: "#14532D"
  on-success-container: "#DCFCE7"
  warning: "#FBBF24"
  on-warning: "#451A03"
  warning-container: "#78350F"
  on-warning-container: "#FEF3C7"
  light:
    primary: "#0037B0"
    on-primary: "#FFFFFF"
    primary-container: "#1D4ED8"
    on-primary-container: "#FFFFFF"
    secondary: "#BA0035"
    on-secondary: "#FFFFFF"
    secondary-container: "#FFDADA"
    on-secondary-container: "#68001A"
    tertiary: "#7F2500"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFDBCF"
    on-tertiary-container: "#5C1900"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FAF8FF"
    on-background: "#1A1B23"
    surface: "#FAF8FF"
    surface-dim: "#D9D9E5"
    surface-bright: "#FAF8FF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F3F2FE"
    surface-container: "#EDEDF9"
    surface-container-high: "#E8E7F3"
    surface-container-highest: "#E2E1ED"
    on-surface: "#1A1B23"
    surface-variant: "#E0E1F4"
    on-surface-variant: "#434655"
    outline: "#747686"
    outline-variant: "#C4C5D7"
    inverse-surface: "#2E3039"
    inverse-on-surface: "#F0F0FB"
    inverse-primary: "#B7C4FF"
  dark:
    primary: "#B7C4FF"
    on-primary: "#002682"
    primary-container: "#1D4ED8"
    on-primary-container: "#CAD3FF"
    secondary: "#FFB3B6"
    on-secondary: "#68001A"
    secondary-container: "#CC003C"
    on-secondary-container: "#FFDCDC"
    tertiary: "#FFB59C"
    on-tertiary: "#5C1900"
    tertiary-container: "#A73400"
    on-tertiary-container: "#FFC9B7"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#11131B"
    on-background: "#E2E1ED"
    surface: "#11131B"
    surface-dim: "#11131B"
    surface-bright: "#373942"
    surface-container-lowest: "#0C0E16"
    surface-container-low: "#1A1B23"
    surface-container: "#1E1F27"
    surface-container-high: "#282932"
    surface-container-highest: "#33343D"
    on-surface: "#E2E1ED"
    surface-variant: "#434655"
    on-surface-variant: "#C4C5D7"
    outline: "#8E90A0"
    outline-variant: "#434655"
    inverse-surface: "#E2E1ED"
    inverse-on-surface: "#2E3039"
    inverse-primary: "#2151DA"
```

## Typography

PocketJob Dark Mode shares the exact typographic hierarchy: **Outfit** for geometric headings, **Hanken Grotesk** for legible body copy and form labels, and **Geist Mono** for tabular wages, shift times, and vacancy counts.

```yaml
typography:
  display-lg:
    fontFamily: "Outfit"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Outfit"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Outfit"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Outfit"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.15px
  title-lg:
    fontFamily: "Outfit"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Hanken Grotesk"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Hanken Grotesk"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Hanken Grotesk"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Hanken Grotesk"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Hanken Grotesk"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Hanken Grotesk"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Hanken Grotesk"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Geist Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop screens use a **Fixed-Max-Width Grid** (`max-w-7xl`, 1280px container) with `24px` outer page margins and a strict `4px`/`8px` spacing scale. Job newsfeed cards use a spacious two-column grid (`grid-cols-1 md:grid-cols-2`) with full descriptions presented in an elevated pop-out modal.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

In dark mode, hierarchy relies on **tonal surface steps and 1px hairline borders** (`border-dark-outline-variant`) rather than drop shadows. Cards sit on `bg-dark-surface-container-low` against `bg-dark-surface`, and pop-out modals sit on `bg-dark-surface-container` with crisp `border-dark-outline-variant` borders.

## Shapes

Corners stay consistent across light and dark modes: `8px` (`DEFAULT`) for inputs, buttons, and small badges; `12px` (`md`) for job cards and detail modals; `9999px` (`full`) for status pills and avatars.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Interactions settle in `120ms` (`ease-out`) for button hovers and card states, and `200ms` for modal enter transitions.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Direct, practical, and encouraging—written for busy students, part-time workers, and local business owners.
- **Capitalisation:** Sentence case for headings, labels, and buttons (`Apply for this job`, `New hiring post`).
- **Terminology:** Use **Finder**, **Recruiter**, **Job post**, and **Vacancies**.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
