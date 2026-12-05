# DevShelf

A lightweight, local-first workspace for collecting and reusing code snippets.

DevShelf is an early-stage open-source project. The first milestone focuses on a fast, searchable snippet library that works entirely in your browser. No account or backend is required for this prototype.

## Current features

- Create, edit, and delete code snippets
- Search titles, descriptions, tags, and code
- Filter snippets by language
- Copy code to the clipboard
- Persist data in browser `localStorage`
- Export your library as JSON

## Tech stack

- TypeScript
- Vite
- Vanilla HTML, CSS, and TypeScript
- Browser localStorage API

## Getting started

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Scripts

```bash
npm run dev       # Start the development server
npm run build     # Type-check and build for production
npm run preview   # Preview the production build
```

## Project structure

```text
devshelf/
├── index.html
├── src/
│   ├── main.ts
│   └── style.css
├── .gitignore
├── LICENSE
├── package.json
├── tsconfig.json
└── README.md
```

## Roadmap

- [x] Local snippet creation and editing
- [x] Search and language filtering
- [x] Copy snippets
- [x] JSON export
- [ ] Collections and pinned snippets
- [x] Import and validate JSON backups
- [ ] Optional account sync
- [ ] AI-assisted explanations and documentation (planned; not implemented)

## Data and privacy

This prototype stores snippets in the current browser's local storage. Data is not uploaded to a server. Clearing browser storage will remove locally saved snippets, so use the JSON export to keep a backup.

## Contributing

Issues and pull requests are welcome. For substantial changes, open an issue first to discuss the proposed approach.

## License

MIT. See [LICENSE](LICENSE).
