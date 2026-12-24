# What could come next

Suggestions, not decisions. The owner picks. Roughly in order of how much they'd teach us.

## Questions to answer first

1. **Is watching fun?** Play test 11, then compare time at 1x, 2x and 4x.
2. **Does a stranger get it?** Watch two or three people who have never seen it play one run.
3. **Does hold-to-move feel right on a real iPhone?**

## Work that could run side by side

| Piece | Touches | Can start |
| --- | --- | --- |
| Choose how to build the iPhone app: compare SwiftUI with SpriteKit, Unity and Godot for this game, with a tiny maze-and-one-hero sample of the best one | New folder | Now |
| More reasons to play again: what carries over between runs, and what unlocks | `docs/`, then the engine | Now, as a proposal |
| Balance: wins by play style within reach of each other, without flattening the choices | Number tables in `src/engine.js` | After test 11 is played |
| Monster character: more of what makes players tell stories afterwards | `src/engine.js`, then the page | After test 11 is played |
| Art direction: two or three looks on the same screen | `src/art.js`, page colors | Now, as pictures only |
| Market check: names, prices and how similar games earn | `docs/` | Now |

`src/engine.js` and `src/page.html` are each one file with long lines, so two pieces of work editing the same one at once will clash. Run those one after another, or split the engine into smaller files first.
