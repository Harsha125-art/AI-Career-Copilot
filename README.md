# AI Career Copilot — ATS Resume Analyzer

**Live Demo:** [ai-career-copilot-rosy-three.vercel.app](https://ai-career-copilot-rosy-three.vercel.app)  
**Repository:** [github.com/Harsha125-art/AI-Career-Copilot](https://github.com/Harsha125-art/AI-Career-Copilot)  
**Author:** D Harsha Vardhani

An AI-powered resume analyzer built with vanilla HTML/CSS/JS, a secure Vercel Serverless Function (`api/analyze.js`), and the Google Gemini API (`v1/interactions`, structured JSON output, `gemini-helium` default with automatic model fallback).

---

## Features

- **Custom Botanical Obsidian Theme (Dark & Light Mode)**: Styled with `#0A0C09`, `#1B1F1A`, `#2D3F0E`, and `#8CB31D` (dark mode default, matching warm-stone olive light mode, persisted in `localStorage`).
- **4-Part Prompt Engineering Lab**: Collapsible live editor right above the Analyze button — inspect, edit, copy, or reset the `ROLE`, `TASK`, `OUTPUT FORMAT`, and `RULES` pillars.
- **4 Career Coach Personas**: *General Coach*, *Tech Recruiter*, *Fresh Grad Advisor*, and *Career Changer*.
- **5 Built-In Sample Resumes & JDs**: Instant test cases for *Software Engineer*, *Fresh CS Grad*, *Data Analyst*, *Career Changer → PM*, and *Marketing Lead*.
- **PDF & TXT Upload (Drag & Drop)**: Client-side PDF text extraction via `pdf.js` plus native `.txt`/`.md` support.
- **Expanded Analysis Dashboard**:
  - Animated ATS Match Score gauge (`0–100`) + 4-category breakdown (*Keywords Match*, *Role Skills*, *Experience & Impact*, *Clarity & ATS Format*)
  - Matched vs. click-to-copy Missing Keywords with coverage progress bar
  - Strengths & prioritized Skill Gap Analysis (`High` / `Medium` / `Low`)
  - Actionable Improvements & Before/After Bullet Rewrites (with one-click copy)
  - AI-estimated Market Salary Range (with confidence level & assumption note)
  - Role-specific Interview Prep Questions + answer tips
  - Self-Evaluation Scorecard (3-point checklist + 1–5 star rating saved to history)
- **Saved History (`localStorage`)**: Keeps up to 30 analyses locally with search/filter, reload, delete, and **score delta** comparison for repeat runs.
- **Multi-Language Toggle (`EN` / `हिंदी`)**: Translates both UI labels and Gemini's feedback into Hindi (keeping technical/ATS keywords in English).
- **Export Results**: **Export PDF** (dedicated print stylesheet), **Copy Markdown Report**, and **Download JSON**.
- **Automatic Model Fallback & Reliability**: Uses `thinking_level: "low"` (no truncating `max_output_tokens` cap), strips markdown fences, safely parses structured JSON, handles `0` scores cleanly, and automatically retries on `429`/`500`/`503`/`504`, `high demand`, or incomplete/invalid JSON responses across:
  `selected model → gemini-4-hydrogen → gemini-3.5-flash-lite → gemini-3.1-flash-lite → gemini-helium`
- **Dual Secure API Mode**:
  - **Vercel Server Mode (recommended)**: Calls `POST /api/analyze`, reading `GEMINI_API_KEY` from Vercel Environment Variables so the key is never exposed to browsers or GitHub.
  - **Local / Browser Mode**: Click **Setup API Key** in the top navigation bar to use your own key locally (`localStorage` or `sessionStorage`).
- **XSS-Safe Rendering**: All AI-generated text is HTML-escaped before being injected into the DOM.

---

## Project Structure

```text
AI-Career-Copilot/
├── index.html          # Complete frontend UI, styles, Prompt Lab, PDF upload, history & i18n
├── api/
│   └── analyze.js      # Vercel Serverless Function (GET status + POST Gemini proxy with fallback)
├── vercel.json         # Function timeout (30s) & security headers
├── .env.example        # Environment variable template (never commit real keys)
├── .gitignore          # Excludes .env*, .vercel, node_modules
└── README.md           # Project documentation
```

---

## Quick Start (Local Testing)

1. Get a free Gemini API key from [aistudio.google.com](https://aistudio.google.com).
2. Open `index.html` in Chrome/Edge (right-click → **Open with → Google Chrome / Edge** from File Explorer).
3. Click **Setup API Key** in the top bar, paste your key, and click **Save Settings**.
4. Pick one of the **5 sample buttons** (or upload your own PDF/TXT resume + paste a job description) and click **Analyze Resume** (`Ctrl+Enter`).

*(Optional local serverless mode: copy `.env.example` to `.env`, set `GEMINI_API_KEY`, and run `npx vercel dev`.)*

---

## Environment Variables & Vercel Configuration

> **Why `api/analyze.js` instead of `process.env.GEMINI_API_KEY` in `index.html`?**  
> Plain HTML files execute in the browser where `process.env` does not exist (`ReferenceError: process is not defined`). Routing requests through `api/analyze.js` keeps your key strictly on the server.

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | Yes (for server mode) | — | Your Google Gemini API key from AI Studio |
| `GEMINI_MODEL` | No | `gemini-helium` | Preferred starting model (`gemini-helium`, `gemini-4-hydrogen`, `gemini-4-neon`, `gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`) |

To enable server mode on Vercel:
1. Go to **Vercel Project → Settings → Environment Variables**.
2. Add `GEMINI_API_KEY` (for **Production** and **Preview**) → **Save**.
3. Go to **Deployments → `...` → Redeploy**.
4. Open the live URL in **Incognito mode** and confirm the green **Server Key Ready** badge appears.
5. *(For public/Showcase access)* Ensure **Vercel Authentication** is turned **Off** under **Settings → Deployment Protection**.

---

## Submission Summary

- **Live URL:** https://ai-career-copilot-rosy-three.vercel.app
- **GitHub Repo:** https://github.com/Harsha125-art/AI-Career-Copilot
- **Prompt Style:** 4-Part Prompt Engineering Framework (`ROLE`, `TASK`, `OUTPUT FORMAT`, `RULES`) with 4 switchable personas (*General Coach*, *Tech Recruiter*, *Fresh Grad Advisor*, *Career Changer*) and a live editable Prompt Lab.
- **Description:** *AI Career Copilot — ATS resume analyzer with PDF upload, English/Hindi toggle, custom dark/olive theme, saved history with score delta, skill gap analysis, bullet rewrites, salary estimate, interview prep, PDF export, and a secure Vercel serverless proxy powered by Google Gemini API with automatic model fallback.*
