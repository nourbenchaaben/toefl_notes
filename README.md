# TOEFL Smart Notebook

A local-first personal notebook for practicing alongside FluentPrep. Built with Next.js, TypeScript, Tailwind CSS, and Lucide icons.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. The development server is configured to bind to `0.0.0.0`.

## Notebook features

- Dedicated Reading, Listening, Speaking, and Writing notebooks with section-specific topics.
- Vocabulary with English definitions, optional French and Arabic translations, synonyms, and examples.
- Flashcards generated automatically from saved vocabulary, with section filters, shuffle, previous/next, and click-to-flip cards.
- Tips, methods, templates, expressions, mistakes, and personal notes with Markdown-style formatting.
- Search, section/category filters, favorites, editing, deletion, and copy-to-clipboard.
- Automatic localStorage persistence and JSON export/import under **Data & Backup**.

No account, backend, paid API, mock test, timer, score tracker, or study schedule is required. Data stays in the browser's localStorage; export a JSON backup to move it to another browser or device.

## Checks

```bash
npm run lint
npm run typecheck
npm run build
```
