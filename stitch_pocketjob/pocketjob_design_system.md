---
name: "PocketJob — Clean Hiring System"
description: "Crisp, high-clarity light-mode design system for PocketJob, a part-time job board connecting recruiters and job finders."
---

## Overview

PocketJob is a focused, trustworthy part-time job marketplace built for speed and clarity. Recruiters need to post shifts and review applicants without administrative friction; job finders need to scan openings, inspect hours and wages, and apply in seconds.

The visual language is **Clean Modern Utility**: cool alabaster surfaces, crisp 1px hairline borders, high-contrast cobalt primary actions, and generous whitespace. Nothing competes with the job details—no decorative gradients, no clutter, and no unnecessary chrome.

## Colors

The palette pairs a confident **Royal Blue** primary (`#08439C`) and **Azure** accent (`#0866CE`) with **Partner Gold** highlights (`#D4AE58` / `#92620A` on `#FEF3C7`), grounded on cool ice-blue surfaces (`#F4F7FB` / `#FFFFFF`) with deep navy ink (`#10213D`) and soft slate borders (`#DFE7F1`). Status tokens (`success`, `warning`, `error`) communicate recruiting, pending, and closed/rejected states consistently alongside text labels.

- **Primary:** Royal Blue (`#08439C`) for primary calls to action (Apply, Post Job, Sign In), wages, and brand headers, paired with deep-to-azure gradients (`#08265E` → `#0866CE`) on hero banners.
- **Secondary:** Azure (`#0866CE`) for selected card borders, unread dots, and interactive highlights on `#EAF2FF` tints.
- **Tertiary:** Partner Gold (`#D4AE58`) for partner card borders and `★ Partner` badges (`#92620A` on `#FEF3C7`).
- **Surface tiers:** Pure white (`surface-container-lowest` `#FFFFFF`) for job cards and detail panes resting on a cool ice-blue canvas (`surface` `#F4F7FB`), separated by `outline-variant` (`#DFE7F1`) hairlines.

```yaml
colors:
  success: "#047857"
  on-success: "#FFFFFF"
  success-container: "#D1FAE5"
  on-success-container: "#065F46"
  warning: "#A16207"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#92620A"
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
