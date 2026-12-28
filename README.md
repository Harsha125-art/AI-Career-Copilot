# AI Career Copilot — ATS Resume Analyzer

An AI-powered resume analyzer built with vanilla HTML/CSS/JS, a secure Vercel Serverless Function (`api/analyze.js`), and the Google Gemini API (`gemini-helium` by default via the `v1/interactions` API with strict structured JSON output).

## Features Included

- **4-Part Prompt Engineering Lab**: Inspect and live-edit the `ROLE`, `TASK`, `OUTPUT FORMAT`, and `RULES` pillars directly in the app.
- **4 Career Coach Personas**: Switch between *General Coach*, *Tech Recruiter*, *Fresh Grad Advisor*, and *Career Changer*.
- **5 Built-In Sample Resumes & JDs**: Test and evaluate outputs instantly (Software Engineer, Fresh CS Grad, Data Analyst, Career Changer → PM, Marketing Lead).
- **PDF & TXT Upload (Drag & Drop)**: Extract text from PDF resumes client-side via `pdf.js` (or `.txt`/`.md` directly).
- **Expanded Analysis Dashboard**:
  - Animated ATS Match Score gauge (`0–100`) + 4-category breakdown (`Keywords`, `Skills`, `Experience`, `Formatting`)
  - Matched vs. click-to-copy Missing Keywords with coverage bar
  - Prioritized Skill Gap Analysis (`High` / `Medium` / `Low`)
  - Before & After Bullet Rewrites with copy buttons
  - AI-estimated Market Salary Range (with confidence & caveat)
  - Role-specific Interview Prep Questions + answer tips
  - Self-Evaluation Scorecard (checklist + 1–5 star rating saved to history)
- **Saved History (`localStorage`)**: Store up to 30 analyses, filter by role/persona, track score delta vs. previous runs, reload, or delete.
- **Multi-Language Toggle (`EN` / `हिंदी`)**: Translates both UI labels and Gemini's feedback output into Hindi (keeping technical/ATS keywords in English).
- **Export Results**: Print / **Save as PDF** (dedicated print stylesheet), **Copy Markdown Report**, and **Download JSON**.
- **Dark Mode**: Respects system preference and persists choice in `localStorage`.
- **Secure API Key Handling**: Works both locally (`file://`) and deployed on Vercel with your key hidden on the server.

---

## Quick Start (Local Testing)

1. Get a free Gemini API key from [aistudio.google.com](https://aistudio.google.com).
2. Double-click `index.html` to open it in your browser.
3. Click **Setup API Key** in the top navigation bar, paste your key, and click **Save Settings**.
   - Your key stays only in your browser (`localStorage` or `sessionStorage`) — never hardcoded in source code or pushed to GitHub.
4. Click any of the **5 sample buttons** (or upload your own PDF/TXT resume + paste a job description) and click **Analyze Resume** (`Ctrl+Enter`).

*(Optional local server mode: copy `.env.example` to `.env`, add your key, and run `npx vercel dev`.)*

---

## Deploy on Vercel & Hide Your API Key (Securely)

> **Why not put `process.env.GEMINI_API_KEY` inside `index.html`?**
> Plain HTML files run in the browser, where `process.env` does not exist (it throws `ReferenceError: process is not defined`).
> Instead, this project includes `api/analyze.js` — a Vercel Serverless Function that reads `process.env.GEMINI_API_KEY` securely on the server so your key is never exposed to visitors or GitHub.

### Step 1: Push to GitHub
1. Create a new **Public** repository on GitHub (e.g. `ai-career-copilot-yourname`). Do **not** add a README.
2. Upload these files (do **not** upload `.env` or any file with your API key):
   - `index.html`
   - `api/analyze.js`
   - `vercel.json`
   - `.gitignore`
   - `.env.example`
   - `README.md`

### Step 2: Deploy on Vercel
1. Go to [vercel.com](https://vercel.com) → Sign in with GitHub.
2. Click **Add New → Project** → Import your repository.
3. Framework Preset: **Other** → click **Deploy**.

### Step 3: Add Your Hidden API Key
1. In your Vercel project dashboard, go to **Settings → Environment Variables**.
2. Add:
   - **Name**: `GEMINI_API_KEY`
   - **Value**: your real Gemini API key from AI Studio
   - *(Optional)* **Name**: `GEMINI_MODEL` / **Value**: `gemini-helium`
3. Trigger a **Redeploy** (Deployments → `...` → Redeploy).
4. Open your live Vercel URL in an **Incognito** window — the top bar will show a green **Server Key Ready** badge, and you can analyze resumes with zero API key exposed in the browser!

---

## Before Submitting

- Replace `[Your Name]` in the `<footer>` of `index.html` with your own name.
- Test your live Vercel URL in **Incognito mode** with a sample resume or PDF.
- Take screenshots of your best results for submission.
- Submission notes template:
  - **Live URL**: `https://your-project.vercel.app`
  - **GitHub Repo**: `https://github.com/your-username/ai-career-copilot-yourname`
  - **Prompt Style**: e.g. *4-Part Framework with Tech Recruiter / General / Fresh Grad / Career Changer personas*
  - **Description**: *AI Career Copilot — ATS resume analyzer with PDF upload, Hindi/English toggle, skill gap roadmap, bullet rewrites, history tracking, and secure Vercel proxy powered by Gemini API.*
