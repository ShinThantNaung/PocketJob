---
name: "PocketJob — Clean Hiring System"
description: "Crisp, high-clarity light-mode design system for PocketJob, a part-time job board connecting recruiters and job finders."
---

## Overview

PocketJob is a focused, trustworthy part-time job marketplace built for speed and clarity. Recruiters need to post shifts and review applicants without administrative friction; job finders need to scan openings, inspect hours and wages, and apply in seconds.

The visual language is **Clean Modern Utility**: cool alabaster surfaces, crisp 1px hairline borders, high-contrast cobalt primary actions, and generous whitespace. Nothing competes with the job details—no decorative gradients, no clutter, and no unnecessary chrome.

## Colors

The palette pairs a confident **Cobalt Blue** primary (`#0037B0` / `#1D4ED8`) with a crisp **Coral Crimson** secondary accent (`#BA0035`) for urgent or closed-state highlights, grounded on cool neutral surfaces (`#FAF8FF` / `#FFFFFF`). Status tokens (`success`, `warning`, `info`) communicate recruiting, pending, and filled stages consistently alongside text labels.

- **Primary:** Cobalt blue for primary calls to action (Apply, Post Job, Sign In) and active navigation states.
- **Secondary:** Coral crimson used sparingly for high-priority alerts and destructive actions.
- **Surface tiers:** Pure white (`surface-container-lowest`) for job cards and detail panes resting on a cool alabaster canvas (`surface`), separated by subtle `outline-variant` hairlines.

```yaml
colors:
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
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

PocketJob pairs **Outfit** for crisp, geometric headings with **Hanken Grotesk** for highly legible body copy, metadata, and form labels, and **Geist Mono** for tabular wages, shift times, and vacancy counts.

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

Desktop screens use a **Fixed-Max-Width Grid** (`max-w-7xl`, 1280px container) with `24px` outer page margins and a strict `4px`/`8px` spacing scale. Newsfeed split views allocate 5 columns to the scrollable job list and 7 columns to the sticky job detail pane, with `24px` gutters. On narrow viewports (`< 768px`), multi-column grids collapse to a single column.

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

Hierarchy relies on **tonal surface steps and 1px hairline borders** (`border-light-outline-variant`) rather than heavy drop shadows. Primary cards sit on `bg-light-surface-container-lowest` against `bg-light-surface`. Active or selected list cards use a crisp `2px` `border-light-primary` outline and a subtle `bg-light-surface-container-low` tint. No backdrop blur or glassmorphism is used.

## Shapes

Corners are clean and approachable without feeling overly bubbly: `8px` (`DEFAULT`) for inputs, buttons, and small badges; `12px` (`md`) for job cards and detail panels; `9999px` (`full`) for status pills and user avatars.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are immediate and mechanical. Button hovers, card selections, and tab switches settle in `120ms` using `ease-out`. Modals and detail pane transitions enter in `200ms`. Nothing loops, bounces, or animates purely for decoration.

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

- **Tone of voice:** Direct, practical, and encouraging—written for busy students, part-time workers, and local business owners. Avoid corporate jargon ("synergy", "elevate", "seamless").
- **Capitalisation:** Sentence case for headings, labels, and buttons (`Apply for this job`, `New hiring post`).
- **Terminology:** Use **Finder** (not "Candidate" or "Seeker"), **Recruiter** (not "Employer"), **Job post** (not "Listing" or "Requisition"), and **Vacancies** (not "Headcount").
- **Numbers & units:** Wages use currency + unit (`$18/hr` or `Negotiable` when omitted); working hours use explicit ranges (`Mon–Fri, 2:00 PM – 6:00 PM`); vacancies use exact integers (`2 vacancies`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
