# Three possible looks for the fight screen

Each page is the same frozen moment of a raid, drawn three ways, so the looks can be compared like for like. They are pictures, not the game: nothing here touches `src/`.

| Look | Feel | Files |
| --- | --- | --- |
| Paper Cut | Bright and friendly. Layers of cut paper, with the tunnels cut out of the earth | `paper-cut.html`, `paper-cut.png` |
| Old Map | A hand-inked dungeon map on parchment, with a few washes of colour | `old-map.html`, `old-map.png` |
| Glow Cave | A dark cave where everything is drawn in glowing light. Heroes bring warm torchlight in | `glow-cave.html`, `glow-cave.png` |

`side-by-side.png` shows all three together.

## What is and isn't new

- The monsters, heroes and traps are the drawings from `src/art.js`, repainted for each look. None of them has been redrawn yet.
- New in all three: the Core has an eye, heroes carry a visible circle of torchlight, and each kind of room has its own colour.
- The words, buttons and layout match the current fight screen.

## Remaking them

```
node docs/looks/make.js     # writes the three pages
node docs/looks/shoot.js    # screenshots them at phone size (needs Playwright)
```

## Not tested

- Only seen in desktop Chrome at phone size (390 by 760), not on a real iPhone.
- Nothing moves. How each look holds up at 4x speed with many heroes on screen is unknown.
- Only the fight screen. The home, after-raid and new-ground screens have not been tried in any of the looks.
