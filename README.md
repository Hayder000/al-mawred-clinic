# Al-Mawred Specialty Clinics (عيادات المورد التخصصية)

A bilingual (Arabic default, English) outpatient clinic booking portal and synchronized reception dashboard for a fictional multi-specialty clinic in Shmeisani, Amman.

**Live Demo:** https://al-mawred-clinic.pages.dev

> **Demo & Data Storage Notice:** All clinic names, physicians, patients, and `+962` phone numbers are entirely fictional for demonstration purposes. **All data lives strictly in your browser (`localStorage`)** behind a repository interface and syncs live across open tabs via `BroadcastChannel` and `storage` events—there is no backend server, database, or real authentication service.  
> **Localization Note:** Arabic UI copy is Modern Standard Arabic authored for web UI and **needs native review** before production clinical use.

---

## Screenshots

| Arabic Patient Portal (RTL)                  | English Patient Portal (LTR)                  |
| -------------------------------------------- | --------------------------------------------- |
| ![Arabic Home](docs/screenshots/home-ar.png) | ![English Home](docs/screenshots/home-en.png) |

| 5-Step Booking Wizard                            | Reception Desk Dashboard (RTL)                    |
| ------------------------------------------------ | ------------------------------------------------- |
| ![Booking Flow](docs/screenshots/booking-en.png) | ![Staff Dashboard](docs/screenshots/staff-ar.png) |

---

## Key Features

### Patient Portal (Public, Indexable)

- **Arabic-First Bilingual Experience:** Full RTL/LTR mirroring (`next-intl` `[locale]` routing, `IBM Plex Sans Arabic` + `Plus Jakarta Sans`, `Asia/Amman` dates, `JOD` currency, `+962` phone formatting).
- **Home & Doctors Directory:** Calm hero with live earliest-slot preview per specialty, 4 specialties, 5 fictional doctors with bespoke SVG monogram avatars (no stock photos), 3-step guide, static illustrated Shmeisani map (zero external tile calls), insurance note, FAQ, and WhatsApp contact.
- **Doctor Profile Pages:** Credentials, spoken languages, consultation fees, weekly schedule, and live upcoming open slots.
- **5-Step Booking Wizard (`/book`):**
  - Specialty & visit type selection
  - Specific physician or **"First available doctor"** smart slot aggregation
  - Accessible calendar + Morning/Afternoon slot picker with empty-day **"Jump to next available"** recovery
  - `react-hook-form` + `zod` patient form (`+962` mobile validation, draft persistence via Zustand)
  - Confirmation screen with reference code (`MW-XXXX`), `.ics` calendar export, share/copy, and WhatsApp confirmation link
  - Sticky summary rail on desktop + thumb-reachable safe-area bottom bar & bottom sheet on mobile
- **Self-Service Booking Management (`/manage`):** Look up appointments by reference code and `+962` phone number, accept staff-proposed slots, reschedule (enforcing the 2-hour cutoff rule), or cancel.

### Secretary Dashboard (`/[locale]/staff`, `noindex`)

- **Mock PIN Sign-In:** Demo PIN `2468` displayed on screen with one-click fill.
- **Today Timeline:** Chronological per-doctor view with one-click status workflow (`Pending` → `Confirmed` → `Arrived` → `In Consultation` → `Completed`, plus `No-show` and `Cancelled`).
- **Incoming Requests Inbox:** Live badge and toast alert when a patient books in another tab (plus a single-tab **"Simulate incoming booking"** button), with Approve, Decline (with reason), and Propose Another Time.
- **Calendar (Day & Week):** Filter by physician, create walk-in or phone bookings, and reschedule via an accessible dialog.
- **Patients Directory:** Searchable fictional patient records with visit history and editable front-desk notes.
- **Doctors & Schedules Editor:** Update weekly working hours, slot duration (`20`/`30`/`45` min), and blocked time off—immediately reflected on the patient booking calendar.
- **WhatsApp Templates, Print & Shortcuts:** Bilingual WhatsApp reminder templates, `@media print` daily clinic sheet, Command Palette (`Ctrl/Cmd + K`), keyboard shortcuts (`1–5`, `N`, `?`), and **Reset demo data**.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router, `output: 'export'`, `images: { unoptimized: true }`)
- **Language & Validation:** TypeScript (strict), `react-hook-form`, `zod`
- **Styling & UI:** Tailwind CSS v4, Radix UI primitives (`Dialog`, `Accordion`, `Label`), `lucide-react`, `motion`
- **i18n & Dates:** `next-intl` (`ar` / `en`), `date-fns` + `Intl` (`Asia/Amman`)
- **State & Sync:** Zustand (`persist`) + `LocalStorageClinicRepository` + `BroadcastChannel`
- **Testing:** Vitest (scheduling domain unit tests) + Playwright (Desktop Chrome, Mobile Safari, Mobile Chrome)

---

## Visual Assets & Credits

- Custom editorial clinic interiors (`public/images/clinic-hero.webp`, `public/images/clinic-care.webp`) and fictional physician studio portraits (`public/images/doctors/*.webp`) generated specifically for this demonstration—zero stock photography or real individuals.
- Custom Al-Mawred architectural emblem ([ClinicLogo.tsx](src/components/shared/ClinicLogo.tsx)) and illustrated Shmeisani neighborhood map ([ShmeisaniMap.tsx](src/components/shared/ShmeisaniMap.tsx)) built as lightweight inline SVGs.

---

## Running Locally

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000/ar/` (Arabic) or `http://localhost:3000/en/` (English).

### Verification & Tests

```bash
pnpm test:unit       # Vitest scheduling & validation tests
pnpm lint            # ESLint + Prettier checks
pnpm typecheck       # TypeScript strict check
pnpm build           # Production static export into out/
pnpm test:e2e        # Playwright E2E + Mobile Safari / Mobile Chrome checks
```
