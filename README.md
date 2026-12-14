# PROSTUTI (প্রস্তুতি): Frontend Demo

A clickable, interactive frontend demo of **Prostuti**, the mobile-first learning and exam-preparation platform for Bangladeshi students, prepared by **BISWAS IT FIRM**.
The demo follows `Prostuti_Website_Feature_Scope.pdf`. It shows the public website, the student app and the admin panel with realistic Bangla sample data.

> **This is a frontend demo.** There is no backend, database, real login, payment gateway, SMS/email service or live AI connected. All data is sample data kept in the browser (`localStorage`). See [What is simulated](#what-is-simulated--not-connected).

---

## Quick start

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev            # development: http://localhost:3000
```

For a client presentation, use the production build. It is faster and enables the PWA service worker:

```bash
npm run build
npm start              # http://localhost:3000
```

| Command | Purpose |
|---|---|
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build (type-checks all routes) |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |

## Demo entry

No account is needed.

- **Landing page:** the **Demo access** strip lets you choose between *Explore as Student* (`/dashboard`) and *Explore as Admin* (`/admin`).
- **Login page (`/login`):** any email and password works. Emails that start with `admin` (e.g. `admin@prostuti.demo`) open the admin panel. All others open the student dashboard. The "Google" button is a UI demo.
- **Reset:** Student → Settings → *Reset demo data*, or Admin → Settings → *Reset demo data*, restores the original sample data.

The sample student is **কামরুল হাসান**, HSC Science, on the Standard plan. The sample admin is **শামীম রেজা**, Super Admin.

### Suggested presentation flow

1. `/` landing page: hero, features, how it works, pricing toggle, FAQ.
2. *Explore as Student*, then the dashboard: tick off a **Daily Study Mission** task and reschedule missed tasks.
3. **Subjects** → পদার্থবিজ্ঞান → a chapter → a lesson: reading progress, bookmark, personal note, stored audio player.
4. **Exams**: choose a subject, 5 questions → **Start**. Show the timer, palette, mark-for-review and autosave. Reload the page to show resume. Then **Submit**.
5. **Result**: score, topic analysis, explanations, review wrong answers, retry.
6. **Mistake Book** and **Progress report**.
7. **AI Tutor**: pick a suggested question and see the approved-content answer with sources. Then ask something unrelated to see the fallback, or something unsafe to see the safety reply. Point out the quota meter.
8. **Community**: create a post (try a link, which is blocked), react, comment, report.
9. **Membership**: plan comparison and plan switch in demo mode.
10. `/admin` overview → **Students** (filters, details drawer, manual access) → **Question Bank** (add/edit, CSV import with validation, bulk publish) → Exams, Plans, AI Usage, Moderation, Support.

Useful shortcuts: **Ctrl/⌘ + K** opens search. In an exam, **1–4** select an answer, **← / →** move between questions and **M** marks for review.

## Technology

- **Next.js 16** (App Router, Turbopack), **React 19**, **TypeScript**
- **Tailwind CSS v4**, with design tokens as CSS variables in `src/app/globals.css` and a light/dark theme
- **Zustand** (persisted to `localStorage`) for demo state
- **Recharts** for charts, **Framer Motion** for motion, **Lucide** for icons
- Fonts: **Hind Siliguri** (Bangla) and **Inter** (Latin)
- PWA: `src/app/manifest.ts`, `public/sw.js` (registered in production builds), icons in `public/icons/`

## Folder structure

```
src/
  app/
    (public)/          Home, features, pricing, about, contact, faq, privacy-policy, terms
    (auth)/            login, register, forgot-password, onboarding
    dashboard/         Student app (layout + one folder per module)
    admin/             Admin panel (layout + one folder per module)
    manifest.ts        PWA manifest
    globals.css        Design tokens (colours, radii, shadows, chart palette, dark theme)
  components/
    ui/                Primitives (Button, Card, Badge, inputs, Tabs, Progress…), overlays (Modal, Drawer, Confirm, Menu), toast
    public/            Site header/footer, hero preview, legal page layout
    student/           Student shell & navigation, learning blocks, audio player, task modal
    admin/             Admin shell, table helpers, catalog (subjects/chapters/topics) managers
    charts.tsx         Shared chart components
    brand.tsx          Logo, theme toggle, language switch, subject icons
    command-palette.tsx
  lib/
    types.ts           Domain types
    data/              Mock data: subjects/chapters/topics/lessons, question bank, seed (student, exams, posts, admin data), marketing copy
    store.ts           App state and actions (tasks, exams, notes, AI, community, plans, admin CRUD, audit log)
    selectors.ts       Derived metrics (accuracy, weak topics, preparation score, access rules)
    ai.ts              Simulated hybrid AI tutor (approved content → fallback → safety)
    i18n.ts            Bangla/English helpers (text, digits, dates)
    utils.ts           Formatting & helpers
```

Each route has a thin server `page.tsx` that re-exports a client `view.tsx`. All demo state lives in the browser.

## Routes

**Public:** `/`, `/features`, `/pricing`, `/about`, `/contact`, `/faq`, `/privacy-policy`, `/terms`

**Auth:** `/login`, `/register`, `/forgot-password`, `/onboarding`

**Student:** `/dashboard`, `/dashboard/study-plan`, `/dashboard/subjects`, `/dashboard/subjects/[subject]`, `/dashboard/subjects/[subject]/[chapter]`, `/dashboard/lessons/[lesson]`, `/dashboard/exams`, `/dashboard/exams/[exam]`, `/dashboard/results`, `/dashboard/results/[attempt]`, `/dashboard/progress`, `/dashboard/mistakes`, `/dashboard/ai-tutor`, `/dashboard/community`, `/dashboard/notes`, `/dashboard/bookmarks`, `/dashboard/notifications`, `/dashboard/membership`, `/dashboard/profile`, `/dashboard/settings`

**Admin:** `/admin`, `/admin/students`, `/admin/subjects`, `/admin/chapters`, `/admin/topics`, `/admin/content`, `/admin/questions`, `/admin/exams`, `/admin/plans`, `/admin/ai-usage`, `/admin/community`, `/admin/support`, `/admin/reports`, `/admin/settings`

Example dynamic IDs: subject `physics`, chapter `p3`, lesson `p3-t2-lesson`, result `a-01`.

## What works in the browser

Everything below runs on local state and persists across reloads:

- **Study:** study plan task add/edit/delete/complete, missed-task detection and rescheduling, streaks, lesson completion, notes, bookmarks.
- **Exams:**
  - Exam setup by subject/chapter/topic/difficulty, with a daily exam limit per plan and a warning when the question pool is too small.
  - Countdown timer with auto-submit, autosave, resume after reload, and an offline banner.
  - Scoring, explanations, review filters and retry.
  - Answers stay hidden for model tests until their release time.
- **Mistakes:** the Mistake Book saves wrong answers automatically, with error types, retry and an understood status.
- **Progress:** progress analytics and CSV export.
- **AI Tutor:**
  - Answers come from approved content first, then a fallback, then a safety reply. Answers show source cards.
  - Chat history, feedback and a daily quota per plan.
- **Community:** posts, reactions, comments, reporting, and spam controls (link block, word filter, rate limit).
- **Plans:** plan switch in demo mode, auto-renew toggle, usage limits and content locks for the Free plan.
- **Admin:**
  - CRUD for subjects, chapters, topics, lessons, questions, model tests and plans.
  - CSV question import with row-level validation.
  - Bulk publish, student suspend/activate/approve, manual plan access, and moderation (approve, remove, restore).
  - Ticket replies, CSV exports and an audit log.
- **General:** light/dark theme, Bangla/English UI, responsive layouts (360 px → 1440 px+), command palette.

## What is simulated / not connected

| Area | Demo behaviour | Production plan (per scope PDF) |
|---|---|---|
| Authentication | Any credentials accepted; Google button is UI only | Supabase Auth (Google/email), sessions, roles, RLS |
| Data | Sample data in `localStorage` | Supabase PostgreSQL with server-side APIs |
| Exam scoring | Computed in the browser | Server-side scoring, answer release, seen-question tracking |
| AI Tutor | Pre-written responses (labelled **Simulated**) | Approved content/FAQ retrieval + quota-limited live AI fallback, token/cost logs |
| Audio | Simulated player (no audio file) | Stored chapter audio from Supabase Storage |
| Payments | Plan change applied in demo mode only | Only with a client-approved gateway (subject to approval) |
| Notifications | In-app list; browser permission prompt only | Email/push reminders; SMS/OTP only if approved |
| CSV import | Parsed & validated in the browser | Server-side validated CSV/Excel import |

Features in the PDF's **Additional, subject to approval** list (flashcards, board archives, CQ review, bookstore/PDF reader, parent dashboard, mentor booking, live tests and leaderboards, batch groups, friends/chat, media uploads, AI image/voice/translator/counselor, weekly AI summaries) are **not implemented**. The PDF's **excluded** items are also left out. See `FEATURE_IMPLEMENTATION_CHECKLIST.md` for the item-by-item mapping.

## Notes

- Prices on the pricing and membership pages are **illustrative only**, not confirmed client pricing.
- Testimonials are marked as sample content. All lesson text and questions are original sample material written for this demo.
