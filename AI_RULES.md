# Master Build Specification: AI Learning Universe

This file is the project’s authoritative product and engineering guidance. The Master Build Specification v1.0 supplied by the user is the source of truth. Preserve its frozen decisions; treat its open implementation questions as configurable choices, not settled requirements. Implement in phases, prioritising a working prototype of the Phase 1 foundation and the defined P0 MVP. Do not claim a phase or acceptance criterion is complete without working software and verification.

## Product direction
- Build an adaptive, community-powered self-learning platform for K–12 students, extensible to higher education—not an LMS, document converter, slide generator, or quiz app in isolation.
- The three core pillars are Create (transform learning material), Learn (personalised and gamified study), and Share (reuse eligible community courses).
- Learner-first, privacy-first, age-adaptive, source-aware, explainable, reusable by default, accessible, and portable operation are core principles.
- No conventional sign-in for normal learning. Give learners a unique five-character uppercase alphanumeric public ID, excluding confusing characters; use an internal UUID as the permanent identity. The public ID is never an authentication credential.
- Support local SQLite and cloud PostgreSQL with hybrid/local-first operation. Supabase is optional; domain code must not depend on Supabase-specific APIs.
- Publish courses automatically only after passing quality, safety, privacy, and rights checks. Ineligible material must be quarantined or restricted, never publicly discoverable.

## Tech stack (10 bullets)
- React and TypeScript for the existing frontend; retain the project’s configured routing and build setup unless a deliberate, user-approved architecture change is required. The specification recommends Next.js for the target frontend, but do not migrate this existing app implicitly.
- Tailwind CSS for styling and responsive layouts; shadcn/ui for accessible standard interface components, backed by Radix primitives.
- lucide-react for icons; use Framer Motion or Lottie for purposeful, age-appropriate animation when already available or explicitly added.
- Custom React components render structured, typed course content; never execute AI-generated HTML or JavaScript.
- The target backend may use FastAPI or NestJS; expose versioned REST APIs documented with OpenAPI. Keep backend and frontend boundaries explicit.
- Use a Python workflow/orchestration layer for multi-agent generation when implemented; define provider adapters rather than binding domain logic to a single AI vendor.
- SQLite is required for local operation; PostgreSQL is the cloud database. Use provider-independent schema migrations and a suitable ORM (SQLAlchemy or Prisma according to the chosen backend).
- Use IndexedDB and service workers for PWA/local caching and queued offline progress; use S3-compatible object storage for cloud assets.
- Process documents with appropriate format-specific extractors (PyMuPDF, python-docx, python-pptx); consider [Baidu Unlimited-OCR](https://github.com/baidu/Unlimited-OCR) as the OCR option, with integration subject to compatibility, licensing, privacy, security, and deployment review. Validate uploads and scan before processing.
- Use a background job queue (Redis/Celery or equivalent) for long-running work and OpenTelemetry-compatible traces, metrics, and structured logs for observability.

## Library and implementation rules
- Use shadcn/ui for buttons, inputs, dialogs, menus, cards, and other standard UI. Do not edit generated/prebuilt shadcn/ui files; compose or wrap them. Use Radix directly only when shadcn/ui does not provide the needed accessible primitive.
- Use Tailwind utility classes for layout and styling. Avoid adding styling systems or one-off global CSS when utilities suffice. Use lucide-react; do not add another icon library.
- Keep page views in `src/pages/`, reusable frontend components in `src/components/`, and route definitions in `src/App.tsx` according to the existing app structure. Use TypeScript for application code.
- Choose libraries according to the component responsibilities above. Do not add optional technologies, providers, or dependencies speculatively; check the existing project and use its established choices.
- Keep domain services and persistence provider-independent. Supabase may be used as infrastructure, but must not leak vendor-specific assumptions into domain or API contracts.
- Use structured, schema-validated data for courses, lessons, slides, activities, assessments, and agent outputs. The renderer interprets known component types; never render arbitrary generated executable code.
- Keep AI provider integrations behind replaceable adapters. Track model/provider, prompt and schema versions, retries, timeouts, cost, and execution history; validate every agent output before downstream use. Never silently change a prompt version used by an existing generation job.
- Maintain source references from generated lessons, explanations, diagrams, and questions to the originating document and page/section, plus generation, model, and prompt versions.
- Keep curriculum, grade adaptation, accessibility, and age-safety as product/domain behavior—not merely prompt text. Treat grade-based visuals as defaults that learner customisation cannot override where safety or accessibility is affected.
- Store XP as idempotent server-side transactions, not mutable client totals. Keep course completion, quiz performance, mastery, time, attempts, and improvement as separate measures. Preserve progress against course versions.
- Community enrolment references a canonical published course and creates independent learner progress; do not copy a course unless the learner explicitly duplicates/customises it.

## Child safety, privacy, rights, and security (release-blocking)
- Minimise personal data. Implement age-aware privacy controls and required parent/guardian consent before processing children’s personal data where applicable; obtain qualified legal review before production. Do not assume educational exemptions apply.
- Never expose individual learning histories publicly or use behavioural/targeted advertising for children. Support consent records, correction/deletion, retention controls, and auditability.
- Store recovery secrets only as secure hashes; a public learner ID alone must never grant access. Use secure session credentials, ownership checks, rate limits, encryption, secure secret management, and upload validation/scanning.
- Require source-rights declarations. Private learning and public redistribution are separate permissions; AI transformation does not remove copyright restrictions. Preserve attribution, rights evidence, takedown/reporting paths, and quarantine uncertain or ineligible content.
- Apply educational quality, child-safety, privacy, copyright/derivative-content, unsafe-link, and duplicate checks before publication. Never present generated content as curriculum-approved without authoritative verification.
- Restrict AI interactions for young learners to educational contexts. Screen for harmful/inappropriate content, personal data exposure, dangerous instructions, and fabricated academic sources; escalate uncertain cases to human review.
- For YouTube, use official APIs and the official embedded player; do not download/cache video or bypass playback controls. Treat licence verification separately, respect API policies, and never reward video playback.

## Delivery and quality rules
- Build in controlled phases, beginning with the learner identity, preferences, app shell, dashboard, upload experience, community catalogue, and course-player prototype using realistic sample content.
- Prioritise P0 flows: anonymous learner setup/restoration, supported document ingestion, grade-specific course and assessment generation, interactive rendering, progress, safe publishing eligibility, discovery, enrolment, and independent progress.
- Keep generation asynchronous with visible status. Make writes validated, rate-limited, ownership-checked, auditable, and idempotent where appropriate.
- Design responsive web first, accessible to WCAG 2.2 AA target, keyboard-operable, reduced-motion aware, and capable of local-first/offline progress synchronisation without blind snapshot overwrites.
- Test domain rules, APIs/databases, full learner journeys, extraction formats, AI accuracy/grade suitability/citations/safety, accessibility, security, copyright, privacy, performance, offline sync, and mobile layouts.
- Do not report completion based only on generated code. Verify acceptance scenarios, including first-time learner, course creation, community enrolment, cross-device recovery without duplicate rewards, rights failure, and unsafe-content quarantine.
- Measure understanding and retention, not just time in app. Preserve known limitations and phase status accurately; legal and compliance claims require qualified review.

## Source and conflict handling
- The user-provided Master Build Specification v1.0 is authoritative for product behavior and frozen decisions.
- The specification's recommended stack is a target architecture, not permission to replace the app's existing frontend/tooling silently. Keep the current React-based implementation unless the user directs a migration; choose backend/provider details only as implementation requirements arise.
- In case of conflict, follow the user's latest explicit instruction, then this specification, then existing implementation conventions. Treat legal references as engineering requirements to validate, not legal advice.
