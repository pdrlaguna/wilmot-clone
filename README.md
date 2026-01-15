# Wilmot Clone

A Wilmot's Warehouse inspired organization game for portfolio hero section.

## Concept

A little character (Buddy) organizes colored pieces into silhouette patterns. Players can help by clicking pieces and dropping them, or hover over the research station to generate more pieces.

**Metaphor**: Research reveals requirements → gather pieces → deliver to needs → repeat forever (Sisyphus joy)

## Tech Stack

- **Phaser 3** - Game framework
- **Vite** - Build tool
- **Vanilla JS** - No framework

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Output goes to `dist/` - can be embedded via iframe or static hosting.

## Features

- [x] Buddy character with eyes that follow cursor
- [x] Colored pieces scattered in scene
- [x] Silhouettes that need specific colors
- [x] Click pieces to pick up (follow cursor)
- [x] Drop pieces on silhouettes
- [x] Buddy AI: walks to pieces, carries to silhouettes
- [x] Research station: hover to generate pieces
- [ ] Sisyphus progress bar (drains over time)
- [ ] Sound effects
- [ ] More personality animations

## Embedding in WordPress

Build the project, then either:
1. Host on GitHub Pages / Netlify and iframe
2. Upload dist/ to WordPress media and use Custom HTML block
