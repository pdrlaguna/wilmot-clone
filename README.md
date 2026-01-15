# Wilmot Clone

A Wilmot's Warehouse-inspired organization game for portfolio hero sections.

## What Is This?

A little character named **Buddy** organizes colored pieces into silhouette patterns. Visitors can watch passively or help by clicking pieces and dropping them in the right places. Either way, the work gets done.

**It's a visual metaphor for design work**: research reveals requirements, you gather the pieces, deliver solutions, and then do it again. Sisyphus, but happy.

## Screenshots

*Coming soon*

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Documentation

- **[SPECS.md](./SPECS.md)** — Full game specification, mechanics, checklist
- **[CLAUDE.md](./CLAUDE.md)** — Instructions for AI-assisted development

## Tech Stack

- [Phaser 3](https://phaser.io/) — Game framework
- [Vite](https://vitejs.dev/) — Build tool
- Vanilla JavaScript

## Features

### Implemented
- ✅ Buddy character with expressive eyes
- ✅ Three piece colors (red, teal, yellow)
- ✅ Multiple silhouettes with color requirements
- ✅ Click pieces to collect on cursor
- ✅ Drop pieces on silhouettes
- ✅ Buddy AI: wanders, picks up, delivers
- ✅ Research station: hover to generate pieces

### Planned
- ⬜ Wilmot-style piece carrying (rotation)
- ⬜ Buddy reactions (happy on completion)
- ⬜ Sisyphus progress bar
- ⬜ Sound effects
- ⬜ Mobile touch support
- ⬜ Piece tooltips (hidden meaning)

## Embedding

Build and host the `dist/` folder:

```bash
npm run build
```

Then embed via iframe:

```html
<iframe
  src="https://your-host.com/wilmot-clone/"
  width="800"
  height="600"
  frameborder="0">
</iframe>
```

## The Metaphor

| Game | Meaning |
|------|---------|
| Silhouettes | Client/product needs |
| Research station | Discovery phase |
| Scattered pieces | Research findings, constraints |
| Buddy gathering | Methodical design process |
| Player helping | Collaboration |
| Completed shapes | Delivered solutions |
| Sisyphus drain | Work never ends; you maintain order |

## License

MIT

## Credits

- Inspired by [Wilmot's Warehouse](https://store.steampowered.com/app/839870/Wilmots_Warehouse/)
- Built with [Phaser 3](https://phaser.io/)
