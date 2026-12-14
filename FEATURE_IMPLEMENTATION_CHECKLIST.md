# Feature Implementation Checklist

This checklist maps each requirement in `Prostuti_Website_Feature_Scope.pdf` to where it appears in the demo.

**Status key:**

| Status | Meaning |
|---|---|
| ✅ **Implemented** | Works interactively in the demo |
| 🟡 **Demo UI** | Represented with a realistic, labelled simulation; needs backend or third-party integration in production |
| ⏸ **Approval needed** | Marked "if approved" / "subject to approval" in the PDF. Not built; at most shown as a labelled placeholder |
| ⛔ **Excluded** | Out of core scope per the PDF. Intentionally not built |

---

## 01 Frontend: Included Features

### Public Website

| PDF requirement | Route / component | Status | Notes |
|---|---|---|---|
| Home | `/` | ✅ | Hero, product preview, Demo access strip, features, how it works, exam/AI/analytics showcases, pricing, sample testimonials, FAQ, CTA |
| Features | `/features` | ✅ | Every included module |
| Pricing (monthly/yearly) | `/pricing`, `components/pricing-cards.tsx` | ✅ | Free / Standard / Premium, monthly/yearly toggle, comparison table. Prices are illustrative |
| About | `/about` | ✅ | |
| Contact | `/contact` | ✅ | Validated form; submission is simulated |
| FAQ | `/faq` | ✅ | Searchable accordion by category |
| Privacy Policy | `/privacy-policy` | ✅ | Sample text for legal review |
| Terms | `/terms` | ✅ | Sample text for legal review |
| Responsive Bangla UI | All routes | ✅ | Bangla-first with an English switch; Bangla digits; checked at 1440 / 1280 / 768 / 390 / 360 px |
| Dark mode | `ThemeToggle` (`components/brand.tsx`), `globals.css` | ✅ | Separate dark token set |
| Installable PWA (supported browsers) | `app/manifest.ts`, `public/sw.js`, `/dashboard/settings` | ✅ | Manifest, icons and service worker (production build); install button and help |

### Login & Profile

| PDF requirement | Route / component | Status | Notes |
|---|---|---|---|
| Google login | `/login`, `/register`, `components/auth/google-button.tsx` | 🟡 | UI only; production uses Supabase Auth |
| Email login | `/login`, `/register` | 🟡 | Validated forms; any credentials accepted in the demo |
| Recovery | `/forgot-password` | 🟡 | Request → "email sent" → reset steps, simulated |
| SMS OTP if approved | — | ⏸ | Not built. Listed as "subject to approval" in Settings |
| Onboarding: class, group/board, exam date, target, daily study time | `/onboarding` | ✅ | Multi-step with validation; values feed the profile and dashboard countdown |
| Profile settings | `/dashboard/profile`, `/dashboard/settings` | ✅ | Validated profile (BD phone format), academic goals, reminders, theme/language, change password (demo), reset demo |

### Student Dashboard

| PDF requirement | Route / component | Status | Notes |
|---|---|---|---|
| Daily study mission | `/dashboard` | ✅ | Tick tasks off; progress bar updates |
| Editable schedule | `/dashboard/study-plan`, `components/student/task-modal.tsx` | ✅ | Day / week views; add / edit / delete / complete |
| Missed-task rescheduling | `/dashboard/study-plan`, `/dashboard` | ✅ | Missed tasks flagged; reschedule to today, tomorrow or a chosen date |
| Subjects, chapters, topics | `/dashboard/subjects/...` | ✅ | |
| Streaks | `/dashboard` streak card and calendar, header chip | ✅ | |
| Reminders | `/dashboard` widget, `/dashboard/settings`, `/dashboard/notifications` | 🟡 | Reminder settings plus an in-app notification centre. Email/push delivery needs the backend |
| Learning progress | `/dashboard`, `/dashboard/subjects`, `/dashboard/progress` | ✅ | |

### Learning Content

| PDF requirement | Route / component | Status | Notes |
|---|---|---|---|
| Client-provided lessons | `/dashboard/lessons/[lesson]`, `components/student/learning.tsx` | ✅ | Original sample lessons stand in for client content. Includes reading progress and prev/next |
| Examples | Chapter "Examples" tab, lesson example blocks | ✅ | |
| One Shot content | Chapter "One Shot" tab | ✅ | |
| Books | Chapter "Book" tab | ✅ | Book-section lessons. A PDF reader or bookstore is *additional*, so not built |
| Stored chapter audio | `AudioPlayer` on chapter and lesson pages | 🟡 | Player UI with simulated playback; locked on the Free plan |
| Personal notes | Lesson sidebar, `/dashboard/notes` | ✅ | CRUD, colours, search, subject filter |
| Bookmarks | Lessons and exam questions, `/dashboard/bookmarks` | ✅ | |

### Exams & Results

| PDF requirement | Route / component | Status | Notes |
|---|---|---|---|
| Question bank MCQ | `/dashboard/exams` (custom test) | ✅ | Uses published questions only |
| Model tests | `/dashboard/exams` "Model tests" tab | ✅ | Live / scheduled / closed |
| By topic/chapter | Exam setup | ✅ | Also "test this chapter" links and weak-topic practice |
| Difficulty | Exam setup | ✅ | |
| Timer | `/dashboard/exams/[exam]` | ✅ | Countdown with auto-submit at 0 |
| Daily limits | Exam setup meter and limit modal | ✅ | Per plan (Free / Standard / Premium) |
| Autosave / reconnect | Exam page | ✅ | Every answer persists; offline banner; resume banner after reload |
| Results | `/dashboard/results/[attempt]` | ✅ | Score, correct/wrong/skipped, accuracy, time, topic breakdown |
| Explanations | Result review | ✅ | Filter: all / wrong / skipped / marked. Answers stay hidden until release for model tests |
| Exam history | `/dashboard/results`, Exams "History" tab | ✅ | Search, filter, accuracy trend |

### Mistakes & Progress

| PDF requirement | Route / component | Status | Notes |
|---|---|---|---|
| Mistake book | `/dashboard/mistakes` | ✅ | Wrong answers added automatically; subject/chapter/topic filters |
| Rule-based error types | `/dashboard/mistakes` | ✅ | Conceptual / calculation / memory / careless; auto-suggested and editable |
| Weak topics | `/dashboard`, `/dashboard/progress` | ✅ | With "practise" links |
| Revision | Mistake retry, "understood" status, practise mistakes as an exam | ✅ | |
| Progress reports | `/dashboard/progress` | ✅ | Preparation score, weekly hours, accuracy trend, subject/chapter performance, CSV export |

### AI Tutor / Chatbot

| PDF requirement | Route / component | Status | Notes |
|---|---|---|---|
| Text chat | `/dashboard/ai-tutor` | 🟡 | Simulated responses, clearly labelled "Simulated" |
| Approved-content answers first | `lib/ai.ts` | 🟡 | Matches the approved lesson/FAQ set first, with source cards |
| Live AI fallback | `lib/ai.ts` | 🟡 | Fallback answers are labelled; no live model connected |
| Chat history | Conversation sidebar | ✅ | New / switch / delete conversations |
| Feedback | 👍 / 👎 and copy on replies | ✅ | Feedback is summarised in Admin → AI usage |
| Usage limits | Quota meter and limit modal | ✅ | Daily quota per plan; never unlimited |

### Student Community

| PDF requirement | Route / component | Status | Notes |
|---|---|---|---|
| Student study posts and feed | `/dashboard/community` | ✅ | Type filters |
| Progress / achievement sharing | Composer post types, "attach my stats" | ✅ | |
| Reactions | Like / insightful / celebrate | ✅ | |
| Comments | Inline comments | ✅ | Links blocked |
| Reporting | Report modal with reasons | ✅ | |
| Admin moderation | `/admin/community` | ✅ | Approve / remove / restore; the author sees the status |

### Plans & Access

| PDF requirement | Route / component | Status | Notes |
|---|---|---|---|
| Free, Standard, Premium plans | `/pricing`, `/dashboard/membership` | ✅ | |
| Monthly/yearly validity | `/dashboard/membership` | ✅ | Validity bar and expiry warning |
| Access status | Content locks, exam/AI limits, chapter analytics lock | ✅ | Free plan: first 2 chapters per subject, no audio, lower limits |
| Renewal status | Auto-renew switch, renewal date | ✅ | |
| Online payments only with an approved gateway | Membership "apply in demo mode" | ⏸ | No payment processing. The gateway is listed as "needs approval" in Admin → Settings |

### Admin Panel

| PDF requirement | Route / component | Status | Notes |
|---|---|---|---|
| Manage students | `/admin/students` | ✅ | Search and filters, details drawer, suspend / activate / approve, CSV export |
| Manage content | `/admin/subjects`, `/admin/chapters`, `/admin/topics`, `/admin/content` | ✅ | CRUD, publish/unpublish, lesson editor with preview, audio toggle |
| Question bank | `/admin/questions` | ✅ | See backend section below |
| Exams | `/admin/exams` | ✅ | Create/edit, assign questions (manual or auto-pick), schedule / publish / close, answer-release rule |
| Plans | `/admin/plans` | ✅ | Edit prices and limits; manual access; expiring members |
| AI usage | `/admin/ai-usage` | ✅ | Daily requests, approved vs fallback, tokens, estimated cost, budget alert, per-student usage |
| Community reports | `/admin/community` | ✅ | |
| Support | `/admin/support` | ✅ | Ticket list and filters, thread, replies, resolve/reopen |

---

## 02 Backend: Included Functionality (shown in the UI)

The demo has no backend. Each backend function below appears as frontend behaviour where that makes sense.

| PDF requirement | How the demo represents it | Status |
|---|---|---|
| Auth & database: real sessions, persistent data, role permissions, RLS, private records | Separate student and admin experiences; data persists in `localStorage`; notes marked "only you can see" | 🟡 |
| Validated CSV/Excel import | Admin → Question Bank → CSV import, with per-row validation and a downloadable sample file that includes an invalid row | ✅ (CSV) / 🟡 (Excel) |
| Level/subject/chapter/topic/difficulty tags | Question form and filters | ✅ |
| Question/answer/explanation review, add/edit/delete, publish | Draft → review → published workflow; bulk actions; delete confirmation | ✅ |
| Exam engine: approved questions only | Only published questions enter exams | ✅ |
| Track seen questions, reduce repeats | Unseen questions get priority; the setup shows the unseen count | ✅ |
| Enforce limits | Daily exam limit per plan | ✅ |
| Hide answers until release | Model-test answer release (instant / after close) | ✅ |
| Score server-side | Scored in the browser for the demo | 🟡 |
| Flag depleted pools | Pool-shortage warnings in exam setup; low-pool flags in admin | ✅ |
| Study & progress: schedule, streaks, completion history, notes/bookmarks, mistakes, weak topics, consistent calculations | Shared selectors (`lib/selectors.ts`) keep dashboard and progress figures consistent | ✅ |
| AI: approved retrieval, fallback, source references, quotas, token/cost logs, feedback, safety handling | `lib/ai.ts` plus Admin → AI usage | 🟡 |
| Community: storage, ownership, reporting, moderation, spam controls, privacy | Link block, word filter, rate limit (2 posts/min); no personal contact details shown | ✅ |
| Plans & admin: users, content, tests, plans/limits, expiry, manual access, reports, tickets | Admin panel (`/admin/*`), Reports page with CSV export | ✅ |
| Gateway webhook / payment verification if approved | — | ⏸ |
| Notifications: reminders, streak, expiry; email/push | In-app notifications and reminder settings; push permission prompt | 🟡 |
| SMS/OTP if approved | — | ⏸ |
| Server secrets, input validation, rate limits, private files, audit logs, backups, monitoring | Form validation and community rate limit in the UI; the admin audit log is functional. The rest is backend-only | 🟡 |

## 03 Excluded from the Core Scope (not built)

| Excluded item | Status |
|---|---|
| Live question generation during exams | ⛔ Exams use only the stored, approved question bank (stated on the Question Bank page) |
| AI training / fine-tuning | ⛔ |
| Unlimited AI / voice usage | ⛔ The admin AI limit is capped; every plan has a quota |
| Live AI CQ marking / OCR | ⛔ |
| Full social media or private messaging | ⛔ The community page states private messaging is out of scope |
| Native apps | ⛔ PWA only |
| Redesign beyond the approved UI | ⛔ |
| Content creation / verification | ⛔ All content in the demo is sample material |

## Additional Features: Subject to Approval (not built)

| Item | Status |
|---|---|
| Spaced-repetition flashcards | ⏸ |
| Board questions by year/board | ⏸ |
| CQ submission and manual teacher review | ⏸ |
| Bookstore, PDF reader, purchase access | ⏸ |
| Verified Parent Dashboard | ⏸ |
| Mentor booking / calls | ⏸ |
| Live model tests and leaderboards | ⏸ |
| Batch groups, friends/chat, media uploads | ⏸ (the community notes that media uploads are unavailable) |
| AI image input, voice tutor, translator, counselor, weekly AI summaries | ⏸ |

## 04 Deployment & Handover (for the production phase)

These items are outside a frontend demo. They are listed so they are tracked:

- Remove demo data
- Configure the production Supabase database, environment, DNS/HTTPS
- Test role isolation and quota enforcement, plus mobile performance and a 200-student load test
- Validate backup and restore
- Hand over source, migrations, admin access and a setup guide

Demo data is isolated in `src/lib/data/*` and the browser store, so removing it is straightforward.

---

## Design decisions where the PDF is unspecified

- **Plan limits** (illustrative):

  | Plan | Exams per day | AI questions per day | Content |
  |---|---|---|---|
  | Free | 2 | 10 | First 2 chapters per subject; no audio or One Shot |
  | Standard | 10 | 40 | Full content, including audio |
  | Premium | 25 | 100 | Full content, including audio |

- **Prices:** illustrative only and labelled as such.
- **Sample subjects:** পদার্থবিজ্ঞান, রসায়ন, উচ্চতর গণিত, জীববিজ্ঞান, বাংলা, ইংরেজি (HSC). The PDF says launch levels and subjects are agreed with the client.
- **Error-type rules:** inferred from the question type and time spent, then editable by the student.
