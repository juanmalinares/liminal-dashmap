# Liminal Alchemy — Operating System Map

Interactive, editable, persistent map of the Liminal Alchemy Operating System.

## Features
- **Click** any node to see details in the side panel
- **Drag** nodes to reposition them
- **Double-click** a node to edit its label
- **Right-click** a node for context menu (edit, duplicate, change color, delete)
- **Add nodes** with the ＋ button
- **Edit panel content** inline (title, description, items)
- **Dark/Light theme** toggle
- **Persistent** — all changes saved to localStorage automatically

## Setup

```bash
npm install
npm start
```

## Deploy

```bash
npm run build
```

Then deploy the `build/` folder to any static hosting (Firebase Hosting, Netlify, Vercel, GitHub Pages, etc).

### Firebase Hosting (via Antigravity)
Tell the Antigravity agent:
> "Deploy this React app to Firebase Hosting"

### Netlify
Drag the `build/` folder to [Netlify Drop](https://app.netlify.com/drop).

## Project Structure

```
src/
  App.js            — Main component (drag, edit, theme, context menu)
  data.js           — Default nodes, connections, color maps
  usePersistedState.js — localStorage persistence hook
  DetailPanel.js    — Side panel with inline editing
  ContextMenu.js    — Right-click context menu
  styles.css        — All styles with CSS variables for theming
```

## Tech Stack
- React 18
- CSS Variables for theming
- localStorage for persistence
- Zero external dependencies beyond React
