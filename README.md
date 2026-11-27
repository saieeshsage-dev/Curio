# Curio — AI Learning Universe

An adaptive, community-powered self-learning platform for K–12 students that transforms study materials, textbook diagrams, and notes into structured, interactive, grade-tailored learning courses.

Powered by **OpenRouter** through a **Supabase** backend.

---

## 🚀 Quick Start

### How it fits together
- **Backend:** the Supabase Edge Function `curio-api` (`supabase/functions/curio-api/`) handles AI course generation, learning paths, the AI tutor and account sync. Accounts live in the Postgres table `curio_sync_accounts` (see `supabase/migrations/`). The OpenRouter key is the Supabase project secret `OPENROUTER_API_KEY`, so it never reaches the browser or the phone.
- **Website and Android app:** the same React app. Both call the Supabase function by default, so no local server has to be running. PDFs and Word files are read on the device itself.

### 1. Run the website
```bash
pnpm install
pnpm dev
```
Open [http://localhost:5173](http://localhost:5173). For production, run `pnpm build` and host the `dist/` folder on any static host.

### 2. Backend on Supabase
- Logic shared by both hosts lives in `supabase/functions/curio-api/lib/`; `index.ts` is the Supabase entry point.
- Deploy changes with the Supabase CLI (after `npx supabase login`): `npx supabase functions deploy curio-api --project-ref rlbncjvtovriadyagwqs --no-verify-jwt`
- Optional secret `CURIO_AI_MODEL` overrides the default OpenRouter model.
- The free plan stops a request after 150 seconds, so course generation runs as one outline call plus one call per lesson (written in parallel), each well inside the limit.

### 3. Optional: local backend
To work offline or try backend changes before deploying: put `OPENROUTER_API_KEY=sk-or-v1-...` in `.env`, add an empty `VITE_API_BASE=` line to `.env.local`, and run `pnpm dev`. The dev server then runs the same router locally and stores sync accounts in `data/sync-accounts.json` (git-ignored).

### 4. Android Companion App
The Android app (`android/`, built with Capacitor) bundles the full Curio app, so it opens and works offline, and uses the Supabase backend for AI and sync. To point it at another backend, set `VITE_API_BASE` in `.env.android` (see `.env.android.example`), or change the server address in the app under **Sync & Devices**.

1. Build the debug APK. Gradle 8.14 needs **JDK 17–21** (it does not run on JDK 25), so point `JAVA_HOME` at one for the build:
   ```powershell
   $env:JAVA_HOME = 'C:\Program Files\Microsoft\jdk-21.0.13.21-hotspot'; pnpm android:apk
   ```
2. Install `android/app/build/outputs/apk/debug/app-debug.apk` on the phone (or `pnpm android:open` to run it from Android Studio).

### 5. iOS App (iPhone & iPad)
The iOS app (`ios/`, Capacitor, Swift Package Manager — no CocoaPods) is the same app with the same Supabase backend and account sync. Bundle ID `app.curio.learninguniverse`, minimum iOS 15.

**Build without a Mac (GitHub Actions):** the workflow `.github/workflows/ios.yml` builds the app on a GitHub-hosted Mac whenever app code is pushed to `main` (or on demand from the repository's **Actions → iOS build → Run workflow**). Download the `curio-ios-…` artifact from the run:
- `Curio-unsigned.ipa` — the iPhone build. iPhones only install signed apps, so sign it on Windows with a sideloading tool and your Apple ID (a free Apple ID works; installs expire after 7 days and need re-signing), or set up signing in CI with a paid Apple Developer account for TestFlight.
- `Curio-simulator.zip` — `App.app` for the iOS Simulator on a Mac.

macOS runner minutes count extra against the GitHub Actions allowance on private repositories.

**Build on a Mac with Xcode:**
1. On the Mac: `pnpm install`, then `pnpm build:ios` (builds the web app and copies it into `ios/`).
2. `pnpm ios:open` opens the project in Xcode.
3. In Xcode, select the **App** target → **Signing & Capabilities** → choose your Team (a free Apple ID can run it on your own iPhone for 7 days; an Apple Developer Program membership is needed for TestFlight and the App Store).
4. Pick your iPhone or a simulator and press **Run**.

After changing web code on Windows, `pnpm build:ios` there too keeps `ios/` in sync; only the final build must happen on the Mac. App icons and the splash screen are still Capacitor's placeholders.

### 6. Account Sync (website ↔ Android & iOS apps)
On the website, open **Sync & Devices** (cloud button in the top bar) → **Turn on sync**. You get a **Sync Key**; on the phone, choose **Link this device** (also offered on the welcome screen) and enter your Learner ID and Sync Key. No email or password is involved.

- Each device works from its own local copy and syncs automatically a few seconds after changes, every minute, and when the app returns to the foreground.
- Progress, XP and flashcard reviews only move forward; courses, notes and learning paths from both devices are combined (deletions are remembered); the enrolled list and profile follow the most recent edit.
- Sync Keys are stored only as salted PBKDF2 hashes, repeated wrong guesses are throttled, and pushes from two devices at the same moment are merged rather than lost.

---

## ✨ Features

- **🧭 AI Learning Paths (Curio Pathfinder):** Describe any learning goal in one sentence and the AI designs a complete, sequenced multi-course curriculum (3–6 courses from foundations to mastery) with milestones and skills. Each course in the path is auto-generated in full the moment you unlock it.
- **🧠 Smart Review (Adaptive Remediation):** The platform tracks every quiz question you miss, identifies your weak concepts, and auto-generates a personalized AI review course that re-teaches each tricky concept from a fresh angle with brand-new questions.
- **🃏 Auto-Generated Flashcards with Spaced Repetition:** Every enrolled course instantly produces a flashcard deck (vocabulary, concepts, quiz knowledge). An SM-2-style scheduler brings each card back right before you'd forget it — "Again / Got it / Easy" grading, due counts, and XP rewards.
- **⚡ Daily Challenge:** Three questions picked fresh each day from your enrolled courses, with bonus XP for perfect scores.
- **Anonymous, Private Learner Identity:** 5-character uppercase public ID (e.g., `K9W4X`) with custom companion avatar, grade-level selector (Kindergarten through Grade 12), and streak tracking.
- **Multimodal AI Course Creation Studio:**
  - Ingests **PDF, Word DOCX, TXT, and Markdown** files with automated text extraction.
  - Supports **images (PNG, JPG, WEBP)** leveraging the vision capabilities of `nvidia/nemotron-3.5-super-vl:free`.
  - Supports direct study notes & topic entry.
  - Generates structured courses with grade-adapted vocabulary, multi-part slides, real-world examples, and fun facts.
- **Interactive Course Player:**
  - Multi-slide interactive reader with key takeaways and real-life analogies.
  - **Knowledge Check Quizzes:** Multiple-choice questions with instant correct/wrong visual feedback, explanations, and celebratory confetti.
  - **Curiosity Challenges:** Thought-provoking reflection prompts.
  - **Ask Curio (AI Learning Companion):** Integrated sidecar AI tutor answering student questions about the current lesson in real time using `nvidia/nemotron-3.5-super-vl:free`.
- **Community Library & Discovery:**
  - Search and filter by subject, grade band (Elementary, Middle, High), and category.
  - One-click enrollment and personalized progress tracking.
- **Gamification Engine:**
  - Experience Points (XP) earned on lesson completion, quiz answers, and course creation.
  - Milestone badges (e.g. *First Spark*, *Curious Mind*, *Quiz Champion*, *Star Scholar*, *Streak Legend*).
  - Daily streak tracking.
