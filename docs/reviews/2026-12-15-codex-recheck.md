# Flash Bass v1.1.0 quick recheck | Codex | 2026-12-15
**Done** · One pass against Claude’s 16 fixes at `167874f`. No app changes.  
**Checked** · [Certain] Local Chrome at 375 × 667 showed `PASS: all 103843 checks passed`. I used a disposable browser profile and simulated storage failures in memory.  
**Checked** · [Certain] The older tab kept 85 XP after muting. Pressing 2 at results left 100% and 85 XP unchanged. Muted ear practice hid answers until sound was enabled. All 200 muted or zero-volume test and mix samples kept their length and skipped audio questions.  
**Checked** · [Certain] The card and diagram changes matched the review. All 39 listed fills graded exact. The spelling, slash-name, mastery migration and cache checks passed. Chrome audio ran after a tap. I did not test phone speakers or live offline use.  
**Fix now** · [Certain] Items 1 and 15 overlap. Starting at 100 XP, tab A failed to save +10. Tab B saved +50. A’s retry replaced 150 with 110 instead of keeping 160. Replay pending changes against the latest save. A failed backup also allowed the damaged original to be overwritten. Preserve it until backup succeeds (`js/core/storage.js:65,95–123`).  
**Fix now** · [Certain] Item 7 rejects `1.2` and `-12`, but `th-octave` still accepts `.12` and `1,2` as 12. Match whole numeric answers before stripping punctuation (`js/core/util.js:120–132`).  
**Fix now** · [Certain] `tests/tests.js:257–305` resets and restores the app’s real save key. [Likely] An interrupted run could leave test data behind. Isolate test storage before adding more save tests.  
**Money impact** · None. Personal learning tool.  
**Needs your decision** · Approve the v1.2 plan before implementation.  
**Later** · Explain that triads skip letters in `js/modes/fill-blank.js:103–104`. Include the outstanding v1.0 Later items in v1.2.  
**Next** · Fix save recovery and numeric grading first after approval.
