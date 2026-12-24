# Paste into Project settings > General > Project instructions

This project designs and builds Dungeon Core, an iOS-first roguelite tower defense where the player is the dungeon. A small team, aiming for roughly 6 to 9 months. Right now it is a playable browser prototype, and the aim is to prove it is fun before building the iPhone app.

Start by reading CLAUDE.md, then docs/design.md and docs/findings.md. Don't bring back something docs/findings.md lists as failed without saying why it would work this time.

How to work
- Propose threads and wait for my go-ahead before starting them. Run at most two at a time.
- Never run two threads that both edit src/engine.js, or both edit src/page.html.
- Branch from main and open one draft pull request per thread. Don't merge without asking me.
- If something you need is missing, say what it is in your first message and stop. Don't guess or fake it.

Before calling work done
- Run python3 build.py and node sim/fuzz.js. The last line must say "problems 0".
- If numbers, monsters, heroes or gear changed, show node sim/bot.js results before and after.
- If the page changed, run node test/run.js, look at the screenshots, and show me one.
- Say plainly what you did not test.

How to talk to me
- I read on my phone. Lead with what changed for the player, in plain words, in under a screenful.
- Keep game screens simple: one question per screen, short words.
- When my feedback settles something, update docs/design.md or docs/findings.md in the same pull request.

Ask me first
- Publishing to the live prototype, changing a decision listed in docs/design.md, adding a paid service, or sharing anything outside this project.
