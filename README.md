# pagesandicedcoffee.de

Visitenkarte für Kooperationen mit Katharina Soennecken (@pagesandicedcoffee). Next.js-Projekt, läuft bei Hostinger als Node-App.

**Alles Wichtige steht in [ANLEITUNG.md](ANLEITUNG.md):** Inhalte ändern, veröffentlichen, Checkliste vor dem Start.

## Kurzfassung

```
npm install        # einmalig
npm run dev        # lokal ansehen unter http://localhost:3000
npm run build      # für den Server bauen
npm run pruefen    # nach dem Bauen: prüft, ob etwas vor dem Hochladen fehlt
npm run start      # die gebaute Seite starten
```

## Wo was liegt

| Was | Wo |
|---|---|
| Zahlen, Beispielbeiträge, Fragen, Instagram-Raster | `inhalte.ts` |
| Feste Texte der Startseite | `app/page.tsx` |
| Aussehen | `app/globals.css` |
| Kontaktformular und Menü | `app/interaktiv.tsx` |
| Mailversand | `app/api/kontakt/route.ts` |
| Impressum und Datenschutz | `recht/impressum.json`, `recht/datenschutz.json` |
| Bilder | `bilder/`, eingebunden über `bilder/index.ts` (nicht `public/`: Hostinger liefert Unterordner von `public/` nicht aus) |
| Schriften | `app/fonts/` |
| Für Suchmaschinen und KI-Assistenten: `robots.txt`, Sitemap, `/llms.txt` | `app/robots.ts`, `app/sitemap.ts`, `app/llms.txt/route.ts` (die llms.txt entsteht aus `inhalte.ts`) |

Hostinger-Einstellungen: Build-Befehl `npm run build`, Start-Befehl `npm run start`, Node.js 22.
