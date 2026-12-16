# Decisions log

Owner decisions. Newest first. Add a line when the owner decides something; don't re-ask settled questions.

## 2026-12-16 (after the v1.3 review)

| Decision | Choice | Notes |
|---|---|---|
| Publish v1.3 | Owner approved merging and publishing v1.3 | Approved after an independent review found nothing to fix now. The approval covers v1.3 only. |

## 2026-12-16 (after playing v1.2)

| Decision | Choice | Notes |
|---|---|---|
| Publish v1.2 | Owner approved merging and publishing v1.2 | The approval covers v1.2 only. |
| Transfer progress | Manual file through iCloud Drive | No new service or app login. Export before switching devices. |
| Unlock a test | Finish a full round in each of five question modes for that level | Any score counts. The Level Test needs at least 80% to pass. |
| Study | Separate Learning and Confident flash card piles | The player chooses a pile after flipping. Flash Cards are independent of quiz progress. |

## 2026-12-15 (after the first review)

| Decision | Choice | Notes |
|---|---|---|
| Next builder | **Codex builds v1.2** (UI and content upgrade) | Owner's choice after Claude fixed the review items. Builder and reviewer swap: a different AI (Claude, Gemini or Grok) reviews Codex's work. Codex quick-checks Claude's v1.1.0 fixes first. |

## 2026-12-15 (hosting)

| Decision | Choice | Notes |
|---|---|---|
| Hosting | **GitHub Pages** | Live at https://justindauley.github.io/flash-bass/ from the `main` branch, root folder. Repo: https://github.com/justindauley/flash-bass (public; free Pages needs public). |
| What's public | **App + docs + tests** | `AGENTS.md` is never uploaded (it's in `.gitignore`; it stays in the local folder). |
| Commit email | **GitHub no-reply address** | Set in this repo's local git config so the owner's personal email isn't published. The 5 pre-publish commits were rewritten to remove AGENTS.md and the personal email (owner approved; nothing had been pushed). |
| GitHub access | **GitHub CLI** (`gh`), installed with winget | Owner signed in once (`gh auth login`); git pushes use those credentials. |

## 2026-12-15 (project start)

| Decision | Choice | Notes |
|---|---|---|
| Purpose | **Personal learning tool only** | Owner chose "Personal only". AGENTS.md's money rule is noted: Flash Bass is not an income project. Don't add monetization, accounts, ads or store listings unless the owner changes this. |
| Visuals and sound | **Drawn + synthesized** | SVG diagrams drawn in code; bass notes synthesized with Web Audio (Karplus-Strong). No downloaded images or samples, so no licensing issues. Real recorded samples were declined for v1. True 3D models were declined (heavier on phones, about double the work). |
| Mic listening (play your real bass, app checks the note) | **Phase 2** | Build after v1 is solid and the owner can test with a real bass. See `docs/ROADMAP.md`. |
| Player | **Right-handed, brand new** | Diagrams are right-handed (G string on top, nut on the left, tab orientation). Left-handed mirroring is a Later item. Level 1 starts from zero. |
| Platform | Phone-friendly web app (PWA) | Plain HTML/CSS/JS, no build step. Node.js is not installed and not needed. Runs from a local Python server or straight from `index.html`. |
| Hosting on the phone | Decided later the same day: GitHub Pages (see above) | Publishing still needs the owner's OK for anything beyond normal Flash Bass updates (AGENTS.md section 5). |
