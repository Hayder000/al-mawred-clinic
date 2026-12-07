# Al-Mawred Specialty Clinics (عيادات المورد التخصصية) — Project Plan

> **Phase 1 Plan Document.** No source files, packages, or scaffolding are created until this plan is approved.

---

## 1. Goal and Client Persona

- **Client Persona:** **Al-Mawred Specialty Clinics (عيادات المورد التخصصية)** — an invented, calm, modern multi-specialty outpatient clinic located in **Shmeisani, Amman, Jordan** (5 doctors across 4 specialties: Internal Medicine, Pediatrics, Dermatology, and ENT).
- **Goal:** Deliver a bilingual (Arabic default, English) clinic appointment booking portal and synchronized front-desk secretary dashboard in a single static-exportable Next.js application, demonstrating high-craft Jordanian healthcare UX, strict scheduling domain logic, real-time cross-tab state sync, and mobile-first ergonomics at $0 hosting cost.
- **Target Audiences:**
  1. **Patients in Amman** (predominantly mobile Safari on iPhone and Chrome on Android, Arabic-first or bilingual) seeking a fast, reassuring, friction-free way to pick a doctor, check real slot availability, book, receive a reference code / `.ics` calendar invite / WhatsApp confirmation, and manage or reschedule an existing visit.
  2. **Clinic Secretary / Receptionist** (desktop-first with tablet and phone responsiveness) managing today's multi-doctor timeline, triaging incoming patient booking requests, handling walk-ins and phone bookings, updating doctor schedules/time off, sending bilingual WhatsApp reminders, and printing daily doctor sheets.

---

## 2. Applicable Installed Skills & How Each Will Be Used

1. **`build-demo`**: Governs the two-phase workflow (plan & approval first, then milestone-by-milestone build, verification, mobile pass, audit, and README).
2. **`frontend-design`**: Guides our custom **Levantine Architectural Limestone & Botanical Pine** visual identity—distinct from generic hospital-blue templates and earlier portfolio demos—enforcing restrained motion, intentional typography, crisp alignment, and non-cliché microcopy.
3. **`arabic-rtl-jordan`**: Enforces Arabic (`ar`) as default locale with `next-intl` `[locale]` routing, full `dir="rtl"` mirroring (stepper, calendar, timeline, chevrons, forms), logical CSS properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`), `IBM Plex Sans Arabic` typography with raised Arabic line-height, `Asia/Amman` date formatting via `Intl`, `JOD` pricing, `+962` phone validation, and WhatsApp (`wa.me/962...`) primary contact conventions.
4. **`mobile-ios-android`**: Enforces `svh`/`dvh` sizing (no `100vh`), `viewport-fit=cover`, `interactive-widget=resizes-content`, `>=16px` form controls to prevent iOS zoom, `>=44x44px` tap targets, safe-area padding on the mobile sticky bottom booking bar & bottom-sheet summary, `overscroll-behavior: contain` on drawers/dialogs, and Playwright verification on Mobile Safari (WebKit) and Mobile Chrome at 320–430 px widths.
5. **`web-design-guidelines`**: Enforces semantic HTML, visible `:focus-visible` rings, form accessibility (`label`, `inputmode`, `autocomplete`, `aria-live`), `tabular-nums` for times/prices, explicit image/SVG sizing, and reduced-motion support.
6. **`accessibility`**, **`seo`**, and **`web-quality-audit`**: Used in Milestone 6 to audit contrast (WCAG 2.2 AA), landmarks/ARIA, `hreflang`/JSON-LD/metadata (`noindex` on `/staff`), Core Web Vitals, and Lighthouse 95+ targets on public pages.

---

## 3. Pages and User Flows

### A. Patient Portal (Public, Indexable)

1. **Home (`/[locale]`)**
   - Calm, confident hero with immediate **"Book an appointment"** primary CTA and secondary **"Manage existing booking"** link.
   - Visible demo notice banner (`"Demo only — please do not enter real personal or medical information"`).
   - **4 Specialties** overview with consultation duration & JOD fee range, linking directly to pre-filtered booking.
   - **5 Doctors** showcase cards with bespoke geometric monogram/emblem avatars (no stock photos), languages spoken, next available slot preview, and direct profile/booking links.
   - **How it works** in 3 clear steps (Choose specialty & doctor → Pick real-time slot → Confirm & receive code).
   - **Clinic hours & location**: Sun–Thu `09:00–17:00`, Sat `09:30–13:30`, Fri closed; bespoke static illustrated vector map of Shmeisani, Amman (zero external tile requests), parking & accessibility note.
   - **Insurance & fees note**: Clear self-pay JOD fees + accepted local insurance networks note (offline verification at reception).
   - **FAQ accordion** & **Contact via WhatsApp** section (fake clinic number `+962 7 9000 0100`).
2. **Doctors Directory (`/[locale]/doctors`) & Doctor Profile (`/[locale]/doctors/[slug]`)**
   - Filterable by specialty; profile displays credentials, languages, consultation duration & fee in JOD, weekly schedule summary, live next-7-day availability preview from the scheduling engine, and **"Book with Dr. X"** CTA.
3. **Booking Flow (`/[locale]/book`) — Centerpiece**
   - Multi-step wizard with persistent progress indicator (RTL-aware) and persistent booking summary (sticky side rail on desktop; thumb-reachable bottom action bar + expandable bottom sheet on mobile with `safe-area-inset-bottom`).
   - State preserved in Zustand across Back/Forward steps and page reloads:
     - **Step 1 — Specialty / Service:** Pick one of 4 specialties + consultation type (Initial Visit / Follow-up).
     - **Step 2 — Doctor:** Choose a specific doctor in that specialty OR **"First available doctor"** (dynamically merges earliest slots across qualifying doctors).
     - **Step 3 — Date & Time:** Accessible month/day calendar respecting Sun–Thu / short Sat / closed Fri + real-time slot grid (`Morning` / `Afternoon`). Empty/full day state explicitly shows: _"No available slots on this day — Next available is [Day, Date at Time]"_ with a one-click **"Jump to next available"** button.
     - **Step 4 — Patient Details:** `react-hook-form` + `zod` validation for Full Name, `+962` Mobile Phone (accepting `07X...` or `+962 7X...`, formatted cleanly), New vs. Returning patient toggle, Visit Reason, Optional Notes.
     - **Step 5 — Review & Confirm:** Full summary review → submits to repository → creates `pending` appointment → transitions to Confirmation state with unique reference code (e.g., `MW-4821`), **Download `.ics` Calendar File**, **Send / Copy WhatsApp Confirmation**, and link to **Manage Booking**.
4. **Manage Booking (`/[locale]/manage`)**
   - Look up by **Reference Code** + **`+962` Phone Number** (with quick-fill demo sample buttons for evaluators).
   - Displays live appointment status, doctor, date/time, and clinic policy rules.
   - **Reschedule:** Opens real slot picker enforcing reschedule rules (disallowed if cancelled, completed, no-show, or within 2 hours of start time) and updates store live.
   - **Cancel:** Confirmation dialog with optional reason; frees the slot immediately across tabs.

### B. Secretary Dashboard (`/[locale]/staff`, `noindex, nofollow`)

1. **Mock PIN Sign-In Gate**
   - Clean staff gate showing the demo PIN (`2468`) clearly on screen plus a one-click **"Use Demo PIN"** button.
2. **Today View (`/staff` default tab)**
   - Chronological per-doctor timeline for today in `Asia/Amman`.
   - Status workflow badges & one-click progression: `Pending` → `Confirmed` → `Arrived` → `In Consultation` → `Completed`, plus `No-show` and `Cancelled`.
   - **Print-friendly day sheet** trigger (`@media print` stylesheet optimized for clean A4 reception printout).
3. **Incoming Requests Inbox**
   - Lists `pending` patient bookings (with live unread count badge + toast alert when a patient submits a booking from another browser tab/window, plus a **"Simulate incoming booking"** button for single-tab testing).
   - Actions per request: **Approve** (moves to `confirmed`), **Decline** (with reason), or **Propose another time** (opens slot selector & generates bilingual WhatsApp message).
4. **Calendar View**
   - Day and Week views, filterable by doctor, showing occupied slots, blocked time off, and open gaps.
   - **Create Walk-in / Phone Booking** dialog using the exact same domain conflict checker.
   - **Reschedule Dialog** (keyboard and touch accessible; avoids fragile drag-and-drop).
5. **Patients Directory**
   - Searchable fictional patient list (name, `+962` phone, total visits) with detail drawer showing visit history and editable staff notes.
6. **Doctors & Schedules**
   - Configure each doctor's working hours per weekday (Sun–Thu, Sat, Fri closed/open), slot length (`20` / `30` / `45` min), and add/remove **Time Off blocks** (vacation, conference, half-day). Changes immediately reflect in the patient booking calendar.
7. **WhatsApp Reminder Helper & Global Utilities**
   - One-click bilingual (AR / EN) WhatsApp templates for confirmation, 24-hour reminder, and time-change proposal (`Copy` + `Open WhatsApp`).
   - **Command Palette (`Ctrl/Cmd + K`)** and keyboard shortcuts (`?` cheat-sheet, `N` new walk-in, `1–5` switch staff tabs).
   - **"Reset demo data"** button (with confirmation) that restores deterministic seed data and broadcasts the reset across open tabs.

---

## 4. Features: Must-Have vs. Nice-to-Have

### Must-Have

- Full bilingual (`ar` default, `en`) routing under `[locale]` with `dir="rtl"` / `dir="ltr"` and identical `messages/ar.json` & `messages/en.json` keys.
- Pure, deterministic, unit-tested scheduling domain engine (Vitest): `Asia/Amman` date/time handling, Sun–Thu + short Sat + Fri closed rules, doctor working hours, time-off blocks, slot generation, "first available doctor" aggregation, conflict/double-booking prevention, and reschedule/cancel policy validation.
- Repository interface (`ClinicRepository`) with `localStorage` implementation + cross-tab synchronization via `BroadcastChannel` (with `window.storage` fallback) + deterministic seed & Reset Demo Data.
- Complete Patient Portal: Home, Doctors directory & 5 individual doctor profiles, 5-step Booking Wizard with persistent summary (desktop rail + mobile bottom sheet), `.ics` export, WhatsApp message generator, and Manage Booking lookup/reschedule/cancel.
- Complete Staff Dashboard (`/staff`, `noindex`): PIN gate (`2468` shown), Today timeline with full status workflow, Incoming Requests inbox with live toast/badge + "Simulate incoming booking", Day/Week calendar with filter + walk-in booking + reschedule dialog, Patients directory with visit history & notes, Doctors schedule/time-off editor, WhatsApp reminder templates, Print day sheet, and Command Palette (`Ctrl/Cmd + K`).
- Playwright E2E suite (4 required flows + Mobile Safari / Mobile Chrome checks at 320, 360, 390, 430 px).

### Nice-to-Have

- Quick-fill demo booking lookup buttons on `/manage` (one-click fill of a seeded `confirmed` or `pending` booking so portfolio reviewers can test reschedule/cancel in seconds without copying codes).
- Keyboard shortcut help popover (`?`) in `/staff`.
- Print preview toggle / clean print header with clinic address & date on the staff day sheet.

---

## 5. Design Direction

- **Mood & Identity:** **Levantine Architectural Limestone & Botanical Pine** — calm, editorial, trustworthy outpatient care. Inspired by Amman's warm cut-stone architecture and high-trust private medical stationery. Explicitly avoids generic hospital blue (`#0070F3`), terracotta-cream AI defaults (`#F4F1EA` / `#D97757`), dark-mode neon, stock-photo smiles, decorative gradients, and repetitive SaaS card chrome.
- **Color Palette:**
  - `--bg-canvas`: `#FAF9F6` (Warm Limestone)
  - `--bg-surface`: `#FFFFFF` (Crisp Card / Sheet Surface)
  - `--bg-subtle`: `#F2F4EF` (Soft Mineral Surface)
  - `--border-hairline`: `#E2E6DF` (Limestone Rule)
  - `--ink-primary`: `#14231E` (Deep Cypress Ink — >13:1 on canvas)
  - `--ink-secondary`: `#4A5953` (Olive Slate — >6.5:1 on canvas)
  - `--accent-primary`: `#1B5E4A` (Botanical Pine — >7:1 contrast with white text)
  - `--accent-hover`: `#144838`
  - `--accent-soft`: `#E7F1EC`
  - Semantic statuses (WCAG AA checked):
    - Confirmed: `#1B5E4A` on `#E7F1EC`
    - Pending: `#8F510D` on `#FDF3E3`
    - Arrived / In Consultation: `#1D4E6E` on `#EAF2F7`
    - Completed: `#3D5248` on `#EEF2F0`
    - Cancelled / No-Show: `#9B2C2C` on `#FBECEC`
- **Typography:**
  - Latin: **`Plus Jakarta Sans`** (weights 400, 500, 600, 700) via `next/font/google`.
  - Arabic: **`IBM Plex Sans Arabic`** (weights 400, 500, 600, 700) via `next/font/google`.
  - Type scale (mobile → desktop): Display `32px→48px`, H2 `24px→32px`, H3 `18px→22px`, Body `16px` (`1.6` line-height in EN, `1.78` line-height in AR, zero letter-spacing or uppercase transforms in AR).
  - Tabular numbers (`font-variant-numeric: tabular-nums`) on all appointment times, dates, and `JOD` fees.
- **Spacing & Radius Scale:**
  - Spacing rhythm: `4, 8, 12, 16, 24, 32, 48, 64, 96` px.
  - Radii: `6px` (status badges), `10px` (buttons, inputs, slot chips), `14px` (cards, panels, dialogs), `9999px` (monogram avatars, step pills).
- **Elevation & Avatars:**
  - Hairline borders (`1px solid #E2E6DF`) as default structure; soft elevation (`0 6px 20px -6px rgba(20, 35, 30, 0.08)`) reserved strictly for sticky bars, popovers, and the desktop booking summary rail.
  - **Doctor Avatars:** Custom geometric SVG portraits/monograms combining doctor initials (AR & EN) with subtle specialty botanical/architectural motifs — zero real-person photos.
- **Motion Rules (`motion/react`):**
  - Wrapped in `<MotionConfig reducedMotion="user">`.
  - Purposeful, response-driven motion only: wizard step transitions (`opacity` + subtle `12px` directional `x` matching LTR/RTL), bottom-sheet drawer open/close, and live inbox toast slide-in.
  - Duration `180ms–240ms`, easing `[0.22, 1, 0.36, 1]`. Zero decorative scroll-triggered fade-ups on every card; animate only `transform` and `opacity`.

---

## 6. Tech Stack (with Reasoning)

| Choice                                                        | Reasoning                                                                                                                                                                      |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Next.js (App Router, `output: 'export'`)**                  | Static-exportable React framework with static `[locale]` pages, clean SEO metadata, and zero server cost.                                                                      |
| **TypeScript (strict)**                                       | Catches scheduling, timezone, and repository contract bugs at compile time.                                                                                                    |
| **Tailwind CSS v4 + shadcn/ui**                               | Logical RTL utility support (`ms-*`, `pe-*`, `start-*`), accessible Radix primitives for dialogs/sheets/selects/accordions, and clean token theming.                           |
| **`next-intl`**                                               | Industry-standard Next.js i18n with static `[locale]` rendering (`setRequestLocale` + `generateStaticParams`), `ar`/`en` message validation, and locale-preserving navigation. |
| **`react-hook-form` + `zod`**                                 | Performant uncontrolled-friendly form state with strict schema validation for `+962` phones, names, and staff schedule edits.                                                  |
| **`date-fns` (`ar`, `enUS`) + explicit `Asia/Amman` helpers** | Reliable calendar math and localized Arabic/English date formatting anchored strictly to `Asia/Amman` (UTC+3).                                                                 |
| **`motion` (`motion/react`)**                                 | Lightweight, accessible animations for wizard steps, drawers, and live staff notifications with automatic `prefers-reduced-motion` support.                                    |
| **Zustand (`persist`) + `BroadcastChannel`**                  | Persistent booking wizard draft and synchronized client store that updates live across open tabs (`Patient` ↔ `Staff`).                                                        |
| **Vitest**                                                    | Fast unit testing for pure scheduling domain rules, slot generation, conflict prevention, and reschedule constraints.                                                          |
| **Playwright**                                                | End-to-end verification across Desktop Chrome, Mobile Safari (WebKit), and Mobile Chrome.                                                                                      |

---

## 7. Hosting and Data Plan ($0 Free Tier)

- **Hosting:** Static export (`output: 'export'`, `images: { unoptimized: true }`, `trailingSlash: true`) built into `out/` and deployed to **Cloudflare Pages** (free static tier, no server runtime, no paid add-ons).
- **No Backend / No Database / No Auth Service:**
  - All data is accessed through a clean TypeScript `ClinicRepository` interface (`appointments`, `patients`, `doctors`, `schedules`, `timeOff`).
  - The active implementation (`LocalStorageClinicRepository`) persists JSON state in `localStorage` under a versioned namespace and broadcasts mutations via `BroadcastChannel` (`al-mawred-clinic-sync`) + `storage` events so the patient portal and `/staff` dashboard stay synchronized across tabs in the same browser.
  - A real REST/GraphQL/Postgres repository can swap in behind the exact same `ClinicRepository` interface with zero UI refactoring.
  - Seed data is deterministic (relative to the current `Asia/Amman` day at first seed or reset) and can be restored anytime via **"Reset demo data"**.

---

## 8. Data Model

- **Specialty (`SpecialtyId`: `'internal' | 'pediatrics' | 'dermatology' | 'ent'`)**
  - `id`, `nameAr`, `nameEn`, `descriptionAr`, `descriptionEn`, `defaultFeeJod`, `defaultDurationMin`, `iconKey`
- **Doctor**
  - `id`, `slug`, `nameAr`, `nameEn`, `titleAr`, `titleEn`, `specialtyId`, `languages` (`('ar' | 'en' | 'fr')[]`), `bioAr`, `bioEn`, `feeJod`, `slotDurationMin` (`20 | 30 | 45`), `accentTone`, `initialsAr`, `initialsEn`
- **DoctorSchedule**
  - `doctorId`, `weeklyHours`: map of weekday `0..6` (Sun=0 .. Sat=6) → `{ enabled: boolean; start: string; end: string; breakStart?: string; breakEnd?: string }`
  - Business week defaults: Sun–Thu `09:00–17:00` (lunch `13:00–13:30`), Sat `09:30–13:30`, Fri `enabled: false`.
- **TimeOffBlock**
  - `id`, `doctorId`, `date` (`YYYY-MM-DD`), `startTime` (`HH:mm`, optional full-day flag), `endTime`, `reasonAr`, `reasonEn`
- **Patient**
  - `id`, `fullName`, `phone` (normalized `+9627XXXXXXXX`), `isReturning`, `notes`, `createdAt`
- **Appointment**
  - `id`, `referenceCode` (e.g. `MW-4821`), `specialtyId`, `doctorId`, `patientId`, `patientName`, `patientPhone`, `isNewPatient`, `visitType` (`'initial' | 'follow_up'`), `date` (`YYYY-MM-DD` in `Asia/Amman`), `startTime` (`HH:mm`), `endTime` (`HH:mm`), `status` (`'pending' | 'confirmed' | 'arrived' | 'in_consultation' | 'completed' | 'no_show' | 'cancelled'`), `source` (`'online' | 'walk_in' | 'phone'`), `reason`, `notes`, `proposedSlot?: { date: string; startTime: string; endTime: string }`, `declineReason?`, `createdAt`, `updatedAt`

---

## 9. Folder Structure

```text
Project6/
├── docs/
│   └── PLAN.md
├── messages/
│   ├── ar.json
│   └── en.json
├── public/
│   └── images/
│       └── shmeisani-map.svg        # Static illustrated neighborhood map (or inline SVG component)
├── src/
│   ├── app/
│   │   ├── page.tsx                 # Static redirect to /ar/
│   │   ├── globals.css              # Tailwind v4 tokens, print styles, safe-area utilities
│   │   ├── sitemap.ts               # Static sitemap for public routes
│   │   ├── robots.ts                # Allow public routes, disallow /staff
│   │   └── [locale]/
│   │       ├── layout.tsx           # Fonts, next-intl provider, html lang/dir, MotionConfig
│   │       ├── page.tsx             # Home page
│   │       ├── doctors/
│   │       │   ├── page.tsx         # Doctors directory
│   │       │   └── [slug]/page.tsx  # Doctor profile
│   │       ├── book/page.tsx        # 5-step booking wizard
│   │       ├── manage/page.tsx      # Lookup, reschedule & cancel
│   │       └── staff/page.tsx       # Secretary dashboard (noindex)
│   ├── components/
│   │   ├── ui/                      # shadcn/ui primitives (RTL-safe)
│   │   ├── layout/                  # Header, Footer (Hayderov credit), DemoBanner, LanguageSwitcher
│   │   ├── shared/                  # DoctorAvatar, StatusBadge, ShmeisaniMap, WhatsAppButton
│   │   ├── booking/                 # Stepper, SummaryRail, MobileSummarySheet, SlotCalendar, BookingForm
│   │   └── staff/                   # PinGate, TodayTimeline, RequestsInbox, StaffCalendar, PatientsPanel, SchedulesPanel, CommandPalette, PrintDaySheet
│   ├── domain/
│   │   ├── types.ts                 # Core domain types
│   │   ├── amman-time.ts            # Asia/Amman pure date/time & formatting helpers
│   │   ├── phone.ts                 # +962 Jordanian phone validation & formatting
│   │   ├── scheduling.ts            # Pure slot generation, first-available, conflict & reschedule rules
│   │   ├── ics.ts                   # .ics calendar file generator
│   │   └── whatsapp.ts              # Bilingual WhatsApp deep-link builders
│   ├── data/
│   │   ├── repository.ts            # ClinicRepository interface
│   │   ├── local-repository.ts      # localStorage + BroadcastChannel implementation
│   │   ├── seed.ts                  # Deterministic 5-doctor, 4-specialty, patient & appointment seed
│   │   └── store.ts                 # Zustand store (clinic state + persisted booking draft + cross-tab sync)
│   └── i18n/
│       ├── routing.ts               # Locales ['ar', 'en'], defaultLocale 'ar'
│       └── request.ts               # next-intl static config
├── tests/
│   ├── unit/
│   │   └── scheduling.test.ts       # Vitest scheduling, conflict, phone & policy tests
│   └── e2e/
│       ├── booking-flow.spec.ts     # 4 core bilingual & cross-portal E2E tests
│       └── mobile.spec.ts           # Mobile Safari & Mobile Chrome checks (320-430px)
├── next.config.ts
├── playwright.config.ts
├── vitest.config.ts
├── package.json
└── README.md
```

---

## 10. Localization Plan (Arabic Default & English, Full RTL)

1. **Routing & Locale Attribute:** Default locale `ar`; supported `['ar', 'en']`. Root `/[locale]/layout.tsx` sets `<html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'}>` and generates static params for both locales. Root `app/page.tsx` cleanly routes `/` → `/ar/` for static hosting.
2. **String Isolation:** 100% of visible UI text, doctor bios, specialty names, statuses, error messages, FAQs, and WhatsApp templates live in `messages/ar.json` and `messages/en.json` with identical key structures (validated via script/test).
3. **RTL Mirroring:** All layout spacing uses Tailwind logical utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`). Directional icons (arrows, chevrons, back buttons) flip cleanly in RTL; calendar day headers flow Sunday→Saturday from right-to-left in Arabic; steppers and horizontal timelines mirror properly; phone numbers (`+962...`), reference codes (`MW-...`), and time strings render inside `<bdi dir="ltr">` when embedded in Arabic prose.
4. **Formatting:** All dates and weekday labels use `Asia/Amman` with `date-fns` (`ar` / `enUS`) and `Intl.DateTimeFormat` (`numberingSystem: 'latn'` for predictable clean digits across iOS/Android/Desktop). Currency uses `Intl.NumberFormat` with `JOD`.
5. **SEO Alternates:** Public pages emit `alternates.languages` (`ar`, `en`) and OpenGraph metadata; `/staff` emits `robots: { index: false, follow: false }`.

---

## 11. Milestones, Acceptance Criteria & Verification

- [x] **Milestone 1: Project Scaffold, Design Tokens, i18n & Static Export Baseline**
  - _Scope:_ Initialize Next.js (App Router, `output: 'export'`), TypeScript strict, Tailwind v4, shadcn/ui, `next-intl` (`ar`/`en` static routing), fonts (`Plus Jakarta Sans`, `IBM Plex Sans Arabic`), design tokens, header/footer/language switcher/demo banner, and Playwright + Vitest configs.
  - _Acceptance:_ `/ar` and `/en` render with proper `lang`/`dir`, fonts, design tokens, and static `out/` export succeeds.
  - _Verify:_ `pnpm lint && pnpm typecheck && pnpm build`

- [x] **Milestone 2: Pure Domain Engine, Seed Data, Repository & Vitest Suite**
  - _Scope:_ Implement `types.ts`, `amman-time.ts`, `phone.ts`, `scheduling.ts`, `ics.ts`, `whatsapp.ts`, `seed.ts`, `repository.ts`, `local-repository.ts`, and Zustand store with `BroadcastChannel` + `storage` cross-tab sync and Reset Demo Data.
  - _Acceptance:_ Pure scheduling functions handle Sun–Thu, short Sat, closed Fri, time off, slot duration changes, "first available doctor", double-booking conflict guard, and 2-hour reschedule cutoff; all unit tests pass.
  - _Verify:_ `pnpm test:unit && pnpm lint && pnpm typecheck && pnpm build`

- [x] **Milestone 3: Patient Portal — Home, Doctors & Profiles**
  - _Scope:_ Build Home (`/[locale]`), Doctors Directory (`/[locale]/doctors`), Doctor Profiles (`/[locale]/doctors/[slug]`), bespoke monogram/emblem `DoctorAvatar` SVGs, bespoke static `ShmeisaniMap` SVG, FAQ, insurance note, and WhatsApp contact CTA.
  - _Acceptance:_ All public pages render cleanly in AR/RTL and EN/LTR, meet contrast & 44px tap targets, with zero external map/image requests.
  - _Verify:_ `pnpm lint && pnpm typecheck && pnpm build`

- [x] **Milestone 4: Patient Booking Wizard & Manage Booking**
  - _Scope:_ Build `/[locale]/book` (5-step wizard, "First available", real slot calendar + empty-day "next available" jump, RHF+Zod `+962` form, persistent desktop rail + mobile bottom bar/sheet, confirmation with `.ics` download & WhatsApp) and `/[locale]/manage` (lookup by code + phone, reschedule & cancel with rules).
  - _Acceptance:_ Booking creates a `pending` appointment in `localStorage` and broadcasts live; reschedule/cancel enforce policy and immediately update slots; wizard preserves draft across Back/Forward and reloads.
  - _Verify:_ `pnpm test:unit && pnpm lint && pnpm typecheck && pnpm build`

- [x] **Milestone 5: Secretary Dashboard (`/staff`) & Cross-Tab Sync**
  - _Scope:_ Build `/[locale]/staff` (`noindex`): mock PIN gate (`2468` displayed), Today multi-doctor timeline with full status workflow, Incoming Requests inbox with live toast/badge + "Simulate incoming booking" + Approve/Decline/Propose time, Day/Week calendar with filter/walk-in/reschedule dialog, Patients directory with notes, Doctors schedule & time-off editor, WhatsApp reminder templates, Print Day Sheet (`@media print`), Command Palette (`Ctrl/Cmd + K`), and Reset Demo Data.
  - _Acceptance:_ Booking on patient tab triggers live badge/toast on staff tab; approving on staff tab updates `/manage` on patient tab; schedule/time-off changes immediately change patient slot availability.
  - _Verify:_ `pnpm lint && pnpm typecheck && pnpm build`

- [x] **Milestone 6: E2E Tests, Mobile Pass (320–430px), Audits & README**
  - _Scope:_ Write Playwright E2E tests for all 4 core flows + `mobile.spec.ts` (Mobile Safari & Mobile Chrome at 320, 360, 390, 430 px in `ar` and `en`). Review full-page screenshots, run `web-quality-audit`, `accessibility`, and `seo` checks, fix any high-severity issues, verify `out/` static serve, and write `README.md`.
  - _Acceptance:_ All Vitest unit tests, Playwright E2E + Mobile Safari/Chrome tests, lint, typecheck, and static `out/` build pass cleanly; Lighthouse public targets >= 90/95 verified where measurable.
  - _Verify:_ `pnpm test:unit && pnpm lint && pnpm typecheck && pnpm build && pnpm exec playwright test`

---

## 12. Risks and Out-of-Scope Items

- **Risks & Mitigations:**
  1. _`next-intl` with `output: 'export'`:_ Next.js middleware cannot run in static exports; mitigated by using `setRequestLocale` + `generateStaticParams` for `['ar', 'en']` and a clean static root redirect page at `/`.
  2. _Cross-tab timezone consistency:_ Client clocks outside Jordan could skew "today"; mitigated by deriving all dates/times explicitly in `Asia/Amman` (`Intl.DateTimeFormat` with `timeZone: 'Asia/Amman'`).
  3. _iOS Safari zoom & safe-area clipping:_ Mitigated by `>=16px` form controls, `viewport-fit=cover`, `interactive-widget=resizes-content`, `svh`/`dvh`, and WebKit Playwright verification at 320px/390px.
- **Explicitly Out of Scope:**
  - Real backend server, real database, real authentication/JWT, or SMS OTP delivery.
  - Real medical advice, EMR/clinical charting, or real insurance claim processing.
  - Real patient/doctor data or real phone numbers (all data is fictional and browser-local).
  - Drag-and-drop calendar rescheduling (replaced by an accessible, touch- & keyboard-safe Reschedule Dialog).
