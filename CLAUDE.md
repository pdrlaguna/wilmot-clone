# CLAUDE.md

Instructions for Claude working on this repository.

## Project Overview

This is a Wilmot's Warehouse-inspired organization game built with Phaser 3. It's designed to be embedded in a portfolio website as an interactive hero section element.

**Read `SPECS.md` first** — it contains the full game specification, mechanics, and implementation checklist.

## Tech Stack

- **Phaser 3** — Game framework
- **Vite** — Build tool and dev server
- **Vanilla JavaScript** — No framework, ES modules

## Project Structure

```
wilmot-clone/
├── CLAUDE.md         # You're reading this
├── SPECS.md          # Game specification (READ THIS)
├── README.md         # Project overview
├── package.json      # Dependencies
├── vite.config.js    # Build configuration
├── index.html        # Entry point
└── src/
    ├── main.js           # Phaser game config
    └── scenes/
        └── GameScene.js  # Main game logic
```

## Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Development Guidelines

### Code Style
- Use ES modules (import/export)
- Keep scenes in `src/scenes/`
- Use Phaser's built-in methods where possible
- Comment complex game logic

### Game Architecture

The game uses a single scene (`GameScene`) with:
- **Buddy**: The AI character that organizes pieces
- **Pieces**: Colored squares that need to be delivered
- **Silhouettes**: Target areas that need specific colors
- **Research Station**: Area that generates new pieces

### Buddy AI States
```
thinking → movingToPiece → findingSilhouette → movingToSilhouette → thinking
                ↓
        movingToResearch (if no pieces)
```

### Key Methods in GameScene

| Method | Purpose |
|--------|---------|
| `create()` | Initialize game objects |
| `update()` | Main game loop, runs every frame |
| `updateBuddyAI()` | Buddy's state machine |
| `createPiece()` | Spawn a new colored piece |
| `createSilhouettes()` | Initialize target areas |
| `handleClick()` | Player piece pickup/drop |
| `handleMouseMove()` | Cursor tracking, research hover |
| `dropPiecesOnSilhouette()` | Player drops pieces |
| `completeSilhouette()` | Handle completion, reset |

## Current Implementation Status

**Working:**
- Buddy character with eyes that follow cursor
- Three piece colors (red, teal, yellow)
- Multiple silhouettes with color requirements
- Click pieces to collect on cursor
- Drop pieces on silhouettes
- Buddy AI: wanders, picks up, delivers
- Research station: hover to generate pieces
- Shapes reset when complete

**Needs Work (see SPECS.md checklist):**
- Wilmot-style piece carrying (rotation around Buddy)
- Buddy personality/reactions
- Drop zone highlighting
- Visual polish on silhouettes
- Smooth piece following physics
- Sisyphus progress bar
- Sound effects
- Mobile support

## Design Intentions

### The Metaphor
This game represents a design process:
- **Silhouettes** = Client needs (known shape, unknown contents)
- **Research station** = Discovery phase
- **Pieces** = Research findings, constraints, requirements
- **Buddy gathering** = Methodical design work
- **Player helping** = Collaboration

### Buddy's Personality
- Always smiling, content
- Eyes track mouse (aware of player)
- Gets happy when shapes complete
- Focused, doesn't stop working
- Finds joy in the process

### The Sisyphus Loop
Work is never "done." As progress bar fills, it also drains. The goal isn't to win — it's to maintain order. This represents the ongoing nature of design work.

## Testing

Run the dev server and verify:
1. Buddy walks around and picks up pieces
2. Buddy delivers pieces to matching silhouettes
3. Hovering research station generates pieces
4. Clicking pieces adds them to cursor
5. Dropping on silhouettes fills them
6. Completed silhouettes reset
7. Eyes follow mouse cursor

## Building for Production

```bash
npm run build
```

Output goes to `dist/`. This can be:
- Hosted on GitHub Pages
- Uploaded to any static host
- Embedded via iframe in WordPress

## Performance Notes

- Target 60fps on modest hardware
- Keep piece count reasonable (<50)
- Use Phaser's object pooling if needed
- Minimize DOM operations

## Future Considerations

- Configurable theme/colors for different portfolios
- Embeddable with URL parameters
- Optional sound (muted by default)
- Accessibility: reduce motion option
- Mobile: touch controls

---

When working on this project, always check `SPECS.md` for the intended behavior before implementing features.
