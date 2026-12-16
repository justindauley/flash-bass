# Decisions log

Owner decisions. Newest first. Add a line when the owner decides something; don't re-ask settled questions.

## 2026-12-15 (project start)

| Decision | Choice | Notes |
|---|---|---|
| Purpose | **Personal learning tool only** | Owner chose "Personal only". AGENTS.md's money rule is noted: Flash Bass is not an income project. Don't add monetization, accounts, ads or store listings unless the owner changes this. |
| Visuals and sound | **Drawn + synthesized** | SVG diagrams drawn in code; bass notes synthesized with Web Audio (Karplus-Strong). No downloaded images or samples, so no licensing issues. Real recorded samples were declined for v1. True 3D models were declined (heavier on phones, about double the work). |
| Mic listening (play your real bass, app checks the note) | **Phase 2** | Build after v1 is solid and the owner can test with a real bass. See `docs/ROADMAP.md`. |
| Player | **Right-handed, brand new** | Diagrams are right-handed (G string on top, nut on the left, tab orientation). Left-handed mirroring is a Later item. Level 1 starts from zero. |
| Platform | Phone-friendly web app (PWA) | Plain HTML/CSS/JS, no build step. Node.js is not installed and not needed. Runs from a local Python server or straight from `index.html`. |
| Hosting on the phone | **Not decided yet** | See "Needs your decision" in `docs/HANDOFF.md`. Publishing needs the owner's OK (AGENTS.md section 5). |
