# obsidian-page-ripper

An Obsidian plugin that captures quotes from physical books with your camera, runs local OCR with Tesseract.js, and inserts the cleaned text into the active note.

## Development

```bash
npm install
npm run check
npm run build
```

## Core files

- `main.ts` – plugin entry point and command registration
- `src/CameraModal.ts` – camera preview, capture flow, and insertion
- `src/OcrEngine.ts` – cached Tesseract worker
- `src/TextCleaner.ts` – OCR text cleanup
- `src/SettingsTab.ts` – plugin settings UI
- `styles.css` – modal styling
