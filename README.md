# Portfolio

Persönliches Entwickler-Portfolio, das Recruiter und Kunden auf mich aufmerksam machen soll. Live unter [matthias-tausch.com](https://matthias-tausch.com).

## Features

- Einseitige Home-Seite mit horizontal scrollenden Panels: Hero, Why me, Tech Stack, Projekte, Reviews, Kontakt
- Zweisprachig (DE/EN), Auswahl wird im `localStorage` gespeichert
- Drei Farbthemen (grün, türkis, gelb) über CSS-Custom-Properties
- Impressum, Datenschutz und 404-Seite
- Kontaktformular über ein PHP-Skript auf dem Hosting (`public/contact_form_mail.php`)

## Tech Stack

- Angular 22 (Standalone Components, Signals, Router)
- TypeScript, SCSS
- pnpm 11
- Tests mit Vitest (`ng test`)
- Formatierung mit Prettier

## Voraussetzungen

- Node.js 24
- pnpm 11 (siehe `packageManager` in `package.json`)

## Entwicklung

```bash
pnpm install
pnpm start      # Dev-Server (ng serve), http://localhost:4200
pnpm build      # Production-Build nach dist/Portfolio/browser/
pnpm watch      # Development-Build im Watch-Modus
pnpm test       # Unit-Tests (Vitest)
```

## Projektstruktur

```text
src/app/
  layout/     Header, Navbar, Footer, Theme-Menü, Social-Links
  pages/      home (Panels), imprint, privacy, page-404
  shared/     Services (Übersetzung, Theme, Dictionaries), wiederverwendbare Komponenten
src/styles/   Globale Styles (themes, abstract, base, components, layout, vendor)
public/       Statische Dateien (Bilder, Schriften, Kontaktformular-Skript)
docs/         Design-Vorlagen und Notizen
```

Alle Texte (DE/EN) liegen zentral in `src/app/shared/services/dictionaries.ts`. Die Projekt-Daten stehen in `src/app/pages/home/projects/projects.ts`.

## Deployment

Ein Push auf `master` startet den GitHub-Actions-Workflow (`.github/workflows/main.yml`): Dependencies installieren, bauen und `dist/Portfolio/browser/` per FTPS auf das Hosting übertragen. Die Zugangsdaten liegen als Repository-Secrets (`FTPS_SERVER`, `FTPS_USERNAME`, `FTPS_PASSWORD`).
