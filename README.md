# pagesandicedcoffee

Deploybare Next.js-Quelle fuer Hostinger.

## Lokale Entwicklung

```bash
npm install
npm run dev
```

## Produktion

```bash
npm run build
npm run start
```

## Hostinger

Dieses Repository ist absichtlich so aufgebaut, dass die App direkt im Repository-Root liegt:

- `package.json` im Root
- `app/`, `public/` und `src/` im Root
- `package-lock.json` vorhanden
- Node-Version per `engines` auf `22.x` festgelegt

Hostinger sollte das Projekt damit als Node.js-/Next.js-App erkennen.

Empfohlene Deploy-Einstellungen:

- Framework: `Next.js`
- Node.js-Version: `22.x`
- Build Command: `npm run build`
- Start Command: `npm run start`

## Inhalte

Die wichtigsten Inhalte liegen in:

- `src/content.json`
- `variant.json`

## Rechtliches

Die rechtlichen Seiten liegen unter:

- `app/impressum/page.tsx`
- `app/datenschutz/page.tsx`
