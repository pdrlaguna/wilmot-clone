# Game Specification

## Overview

A Wilmot's Warehouse-inspired idle/collaborative organization game. A little character named Buddy organizes colored pieces into silhouette patterns while the player can optionally help speed things up.

**Purpose**: Portfolio hero section game that visually represents the design process — research reveals requirements, methodical gathering, and delivery.

---

## The Metaphor

This isn't just a game — it's a visual representation of design work.

| Game Element | What It Represents |
|--------------|-------------------|
| Silhouette shapes (needs) | Client/product needs — known shape, unknown contents |
| Research station | Discovery phase — understanding what's actually required |
| Scattered pieces | Research findings, constraints, data, requirements |
| Buddy gathering | The methodical design process |
| Player helping | Collaboration — speeds things up |
| Filled shapes | Delivered solutions |
| Sisyphus drain | Complexity never ends; you maintain order |

**The message**: There's pleasure in finding order — and in helping others find it too.

---

## Scene Layout

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│   RESEARCH STATION              │         SILHOUETTES (needs)   │
│   ┌─────────┐                   │         ╭─ ─ ─╮  ╭─ ─ ─ ─╮   │
│   │         │                   │         ┊     ┊  ┊       ┊   │
│   │   📚    │  ← hover here     │         ┊     ┊  ┊       ┊   │
│   │         │    to research    │         ╰─ ─ ─╯  ╰─ ─ ─ ─╯   │
│   └─────────┘                   │                               │
│                                 │                               │
│          ⬜ Buddy               │                               │
│                                 │                               │
│   PIECES AREA                   │                               │
│   (opposite corner from needs)  │                               │
│                                 │                               │
│      🔺  ⬜  🌙                 │                               │
│         ☀️     ⬜               │                               │
│                                 │                               │
└─────────────────────────────────────────────────────────────────┘
```

**Spatial logic:**
- Research station: top-left area
- Silhouettes/needs: right side
- Pieces scatter: center-left, opposite corner from silhouettes
- Buddy: roams between all areas

---

## Core Game Loop

### 1. Needs Exist (always multiple)
- Multiple silhouette shapes on screen at once (2-3)
- Each silhouette = a need waiting to be filled
- Silhouettes show outline with required piece colors indicated
- When one completes, it resets with new requirements

### 2. Research Generates Pieces

**Buddy researching:**
- Buddy walks to research station
- Sits there briefly
- Pieces scatter into the scene

**Player researching:**
- Player hovers mouse on research station area
- Pieces emerge and scatter into scene
- Player can research while Buddy gathers (parallel workflow)

### 3. Gathering

**Buddy gathers:**
- Walks toward a piece
- Gets adjacent to it
- Piece attaches to Buddy (Wilmot-style: adjacent square)
- Buddy carries it toward matching silhouette
- Drops it in place

**Player gathers:**
- Click a piece → it follows cursor
- Can click multiple pieces → they all follow
- Hover over silhouette → drop zone highlights
- Click to drop → pieces snap into place

### 4. Completion
- When silhouette is fully filled → flash/celebration
- Shape resets with new color requirements
- Completed work contributes to progress bar (v2)

### 5. Sisyphus Loop (v2)
- Progress bar at bottom fills as shapes complete
- Progress bar slowly drains over time
- Player/Buddy must keep working to maintain level
- Never fully empties, never fully fills — eternal balance

---

## Buddy Character

### Appearance
- Simple square (Wilmot-style)
- Has a face: two eyes, simple smile
- Yellow/golden color with darker stroke

### Movement
- Walks between research station, pieces, and silhouettes
- Smooth movement, not instant teleportation
- When carrying: piece attached to adjacent square

### AI Behavior
Simple state machine:
1. **Thinking**: Look for available piece or go to research
2. **Moving to piece**: Walk toward target piece
3. **Finding silhouette**: Determine which silhouette needs this color
4. **Moving to silhouette**: Carry piece to destination
5. **Moving to research**: If no pieces, go generate more

### Personality & Expression

**Default state:**
- Always smiling
- Content, steady, working away

**Eye direction (awareness):**
- Looks toward where it's walking
- Glances at where things happen (new pieces, completions)
- Tracks the mouse cursor — looks toward it, then back to destination
- Creates sense of awareness without direct interaction

**Reactions:**
- **Piece placed:** Little satisfied look
- **Shape completed:** Gets very happy/excited (brief celebration)
- **New pieces scatter:** Perks up, looks toward them

**The vibe:**
- Buddy notices the player exists (tracks mouse)
- Doesn't stop to acknowledge — stays focused on work
- Finds genuine joy in completing things
- Quiet contentment in the process

---

## Player Interaction

| Action | Result |
|--------|--------|
| Hover on research station | Pieces generate and scatter |
| Click a piece | Piece follows cursor |
| Click another piece | It also follows (stack up) |
| Hover over silhouette | Drop zone highlights |
| Click on silhouette | Pieces drop and snap into place |
| Do nothing | Buddy handles everything (slower) |

**Cannot:**
- Control Buddy directly
- Pause the game
- "Win" or "lose"

---

## Visual Style

- **Wilmot's Warehouse inspired**: Simple, geometric, clean
- **Color palette**: Dark background (#2d2d44), colored pieces (red, teal, yellow)
- **Buddy**: Yellow square with face
- **Pieces**: Small colored squares (24x24 pixels)
- **Silhouettes**: Dashed/stroked outlines showing required colors
- **Overall**: Minimal, not noisy, satisfying to watch

---

## Hidden Depth (v2)

Each piece type could have hidden meaning (tooltips on hover):
- 🔴 Red = User research
- 🔵 Teal = Technical constraint
- 🟡 Yellow = Business requirement

**Surface level:** Just a satisfying organization animation
**On interaction:** Reveals the metaphor for curious visitors

---

## Technical Requirements

- **Platform:** Phaser 3 + Vite
- **Target size:** 800x600 (embeddable)
- **Performance:** Lightweight, 60fps
- **Embedding:** Build to static files, iframe into WordPress
- **Mobile:** Touch support (tap = click)

---

## Implementation Checklist

### MVP (v1)
- [x] Buddy character with face
- [x] Eyes follow mouse cursor
- [x] Colored pieces (3 colors)
- [x] Multiple silhouettes on screen
- [x] Click pieces to collect on cursor
- [x] Drop pieces on silhouettes
- [x] Buddy AI: walks, picks up, delivers
- [x] Research station: hover to generate pieces
- [x] Shapes reset when complete
- [ ] Buddy piece carrying (Wilmot-style adjacent rotation)
- [ ] Buddy personality reactions (happy on completion)
- [ ] Drop zone highlight on hover
- [ ] Silhouette visual polish (dashed lines, better feedback)
- [ ] Smooth piece following (slight lag/spring)

### v2
- [ ] Sisyphus progress bar (fills and drains)
- [ ] Tooltips on piece hover
- [ ] Sound effects (subtle clicks, dings)
- [ ] Buddy celebration animation
- [ ] Better visual feedback throughout
- [ ] Mobile touch support
- [ ] Piece variety (shapes, not just squares)

### v3
- [ ] Configurable colors/theming
- [ ] Embed configuration (size, colors)
- [ ] Save state (optional)
- [ ] Accessibility considerations

---

## Reference Games

- **Wilmot's Warehouse** — Core inspiration for movement, carrying, organizational satisfaction
- **I Love Hue** — Color organization satisfaction, calming aesthetic
- **Automata/idle games** — Sisyphus loop, always more work arriving, satisfying to watch

---

## Embedding in Portfolio

The game sits in the right half of the hero section:

```
┌─────────────────────────────┬─────────────────────────────┐
│                             │                             │
│   Hi, I'm Pedro.            │   ┌─────────────────────┐   │
│                             │   │                     │   │
│   I design for how people   │   │   [GAME CANVAS]     │   │
│   actually think.           │   │                     │   │
│                             │   │                     │   │
│   [Read more about me →]    │   └─────────────────────┘   │
│                             │                             │
└─────────────────────────────┴─────────────────────────────┘
```

The game runs continuously. Visitors can watch or participate. Either way, they see the work being done.

---

*Specification created: 2026-01-15*
