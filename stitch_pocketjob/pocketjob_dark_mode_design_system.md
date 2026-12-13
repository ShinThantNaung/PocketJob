---
name: "PocketJob Dark Mode — Clean Hiring System"
description: "High-contrast dark-mode design system for PocketJob, pairing deep slate-navy surfaces with luminous periwinkle cobalt actions and crisp hairline borders."
---

## Overview

PocketJob Dark Mode adapts the **Clean Modern Utility** language for low-light browsing and evening shift discovery. Job finders checking new openings at night and recruiters reviewing applicants after hours get reduced glare without sacrificing scan speed or tabular legibility.

Deep midnight-navy surfaces (`#0B1426` / `#142238`) replace bright ice-blue, paired with luminous sky-blue primary actions (`#8CC2FF`), crisp ice-white text (`#F1F5FF`), soft slate-blue muted labels (`#A8B8CE`), and `1px` muted-navy hairline borders (`#293B55`).

## Colors

Dark Mode is the primary theme polarity for this system; use `dark-*` surface, text, border, and action tokens across all components and screens.

- **Primary:** Luminous Sky Blue (`#8CC2FF`) on deep royal navy (`#002C6F`) for primary accents, active links, and wage highlights, paired with `#08439C` primary buttons.
- **Secondary:** Soft Periwinkle Azure (`#ABC7FF`) on `#0866CE` for selected states and unread highlights, paired with `dark-error` (`#FFB4AB`) for destructive actions.
- **Surface tiers:** Midnight navy canvas (`dark-surface` `#0B1426`), elevated job cards (`dark-surface-container-low` `#142238` and `dark-surface-container` `#142238`), and `dark-outline-variant` (`#293B55`) hairlines.
- **Status pills:** Dark-mode-tuned `success-container` (`#14532D`) with `#D1FAE5` text for Recruiting / Accepted, and `warning-container` (`#78350F`) with `#FEF3C7` text for Full / Pending / Partner tags.

```yaml
colors:
  success: "#4ADE80"
  on-success: "#052E16"
  success-container: "#14532D"
  on-success-container: "#D1FAE5"
  warning: "#FBBF24"
  on-warning: "#451A03"
  warning-container: "#78350F"
  on-warning-container: "#FEF3C7"
  light:
    primary: "#08439C"
    on-primary: "#FFFFFF"
    primary-container: "#08265E"
    on-primary-container: "#DBEAFE"
    secondary: "#0866CE"
    on-secondary: "#FFFFFF"
    secondary-container: "#EAF2FF"
    on-secondary-container: "#10213D"
    tertiary: "#775A06"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FEF3C7"
    on-tertiary-container: "#92620A"
    error: "#B91C1C"
    on-error: "#FFFFFF"
    error-container: "#FEE2E2"
    on-error-container: "#93000B"
    background: "#F4F7FB"
    on-background: "#10213D"
    surface: "#F4F7FB"
    surface-dim: "#DFE7F1"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#EFF4FF"
    surface-container: "#EAF2FF"
    surface-container-high: "#DCE9FF"
    surface-container-highest: "#D3E4FE"
    on-surface: "#10213D"
    surface-variant: "#DFE7F1"
    on-surface-variant: "#5A687D"
    outline: "#64748B"
    outline-variant: "#DFE7F1"
    inverse-surface: "#142238"
    inverse-on-surface: "#F1F5FF"
    inverse-primary: "#8CC2FF"
  dark:
    primary: "#8CC2FF"
    on-primary: "#002C6F"
    primary-container: "#08439C"
    on-primary-container: "#DBEAFE"
    secondary: "#ABC7FF"
    on-secondary: "#002F66"
    secondary-container: "#0866CE"
    on-secondary-container: "#EAF2FF"
    tertiary: "#E9C169"
    on-tertiary: "#3F2E00"
    tertiary-container: "#5C4400"
    on-tertiary-container: "#FEF3C7"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000B"
    on-error-container: "#FEE2E2"
    background: "#0B1426"
    on-background: "#F1F5FF"
    surface: "#0B1426"
    surface-dim: "#0B1426"
    surface-bright: "#293B55"
    surface-container-lowest: "#08101F"
    surface-container-low: "#142238"
    surface-container: "#142238"
    surface-container-high: "#1B2B3F"
    surface-container-highest: "#293B55"
    on-surface: "#F1F5FF"
    surface-variant: "#293B55"
    on-surface-variant: "#A8B8CE"
    outline: "#8D909D"
    outline-variant: "#293B55"
    inverse-surface: "#F1F5FF"
    inverse-on-surface: "#10213D"
    inverse-primary: "#08439C"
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
