# Curio — AI Learning Universe

An adaptive, community-powered self-learning platform for K–12 students that transforms study materials, textbook diagrams, and notes into structured, interactive, grade-tailored learning courses.

Powered by **OpenRouter** and the default multimodal model:  
`nvidia/nemotron-3.5-super-vl:free`

---

## 🚀 Quick Start

### 1. Configure Your OpenRouter API Key
Open the `.env` file in the project root and add your OpenRouter API key:

```ini
OPENROUTER_API_KEY=sk-or-v1-your-key-here
OPENROUTER_MODEL=nvidia/nemotron-3.5-super-vl:free
```

> **Security Note:** The API key is stored only on the backend server and is **never** sent or exposed to the client browser or application users. The `.env` file is included in `.gitignore`.

### 2. Install & Start Development Server
```bash
pnpm install
pnpm dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Production Build & Standalone Server
```bash
pnpm build
pnpm start
```

### 4. Android Companion App
The Android app (`android/`, built with Capacitor) bundles the full Curio app, so it opens and works offline. Creating courses, the AI tutor and sync go through the Curio server.

1. Copy `.env.android.example` to `.env.android` and set `VITE_API_BASE` to an address your phone can reach, e.g. your computer's Wi-Fi IP (`http://192.168.1.20:5173`) while `pnpm dev` is running, or a deployed `https://` URL. Users can change it later in the app under **Sync & Devices**.
2. Build the debug APK. Gradle 8.14 needs **JDK 17–21** (it does not run on JDK 25), so point `JAVA_HOME` at one for the build:
   ```powershell
   $env:JAVA_HOME = 'C:\Program Files\Microsoft\jdk-21.0.13.21-hotspot'; pnpm android:apk
   ```
3. Install `android/app/build/outputs/apk/debug/app-debug.apk` on the phone (or `pnpm android:open` to run it from Android Studio).

Plain `http://` server addresses are allowed for local development; use `https://` for a real deployment.

### 5. Account Sync (website ↔ Android app)
On the website, open **Sync & Devices** (cloud button in the top bar) → **Turn on sync**. You get a **Sync Key**; on the phone, choose **Link this device** (also offered on the welcome screen) and enter your Learner ID and Sync Key. No email or password is involved.

- Each device works from its own local copy and syncs automatically a few seconds after changes, every minute, and when the app returns to the foreground.
- Progress, XP and flashcard reviews only move forward; courses, notes and learning paths from both devices are combined (deletions are remembered); the enrolled list and profile follow the most recent edit.
- Accounts are stored on the server in `data/sync-accounts.json` (git-ignored). Sync Keys are stored only as salted scrypt hashes, and repeated wrong guesses are throttled.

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
