# Smart Presenter

Smart Presenter is a local, desktop-first PDF presentation tool. The presenter sees the current and next pages; the audience window receives only the current page.

## Run locally

```sh
npm install
npm run dev
```

Build the static application with `npm run build`.

For GitHub Pages, choose **GitHub Actions** under Settings → Pages → Build and deployment. The workflow builds and publishes `dist` when changes reach `main`. The Vite base path is `/Smart-PDF-Presenter/`, matching this repository's Pages URL.

## Technical notes

- PDFs are read and rendered entirely in the browser with PDF.js. No file content is uploaded or persisted.
- The audience window connects through a session-specific `BroadcastChannel`. The presenter is the single source of truth and replays its current page whenever the audience reconnects.
- Rendering keeps only a small three-page image cache. PDF canvases are released after conversion to an image so memory remains bounded.
- Starting a slideshow stays in the current tab. Use **Open Audience Window** when ready to send the current slide to a projector; browsers can block it or choose a tab instead of a popup.
- Controls: Arrow keys/Page Up/Page Down/Space navigate, Home/End jump to the first/last page, S swaps preview sizes, N toggles private notes, and F requests fullscreen.
- Interface icons are loaded from the Lucide CDN. They require an internet connection; their text labels remain available if icons cannot load. The CDN receives ordinary image requests, but no PDF or speaker-note content.

## Browser limits

This implementation targets current desktop Chrome, Edge, Firefox, and Safari. PDF.js rendering fidelity depends on the browser and the PDF features used. Password-protected PDFs must be unlocked before import. A refresh in the presenter window clears the in-memory presentation; import the PDF again to restart.

External display arrangement and OS mirroring are controlled by the operating system, not this web app. Escape leaves fullscreen without ending the presentation.
