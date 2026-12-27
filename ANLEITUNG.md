# Anleitung für pagesandicedcoffee.de

Für alles hier reicht ein Browser und ein GitHub-Zugang zu diesem Projekt. Jede gespeicherte Änderung auf `main` geht von selbst live.

## 1. Zahlen und Texte ändern

1. Auf GitHub die Datei `inhalte.ts` öffnen und oben rechts auf den Stift klicken.
2. Nur den Text zwischen den Anführungszeichen ändern. Kommas, Klammern und die Wörter vor dem Doppelpunkt stehen lassen.
3. Auf „Commit changes" klicken.

In `inhalte.ts` stehen die drei großen Zahlen, das Datum „Stand", die vier Beispielbeiträge, die Fragen und Antworten und der Instagram-Streifen.

Einmal im Monat prüfen:

- **Engagement Rate:** Interaktionen geteilt durch Reichweite.
- **Frauen:** Anteil an allen Followern, deren Geschlecht Instagram kennt.
- **Stand:** erst ändern, wenn beide Zahlen geprüft sind.

Die Follower-Zahl holt sich die Seite selbst. Die Zahl in der Datei erscheint nur, wenn Instagram nicht antwortet.

Alle anderen Texte der Startseite stehen in `app/page.tsx`. Die Auswahl „Worum geht es?" steht an zwei Stellen, die immer gleich sein müssen: `app/interaktiv.tsx` und `app/api/kontakt/route.ts`.

## 2. Titelbild eines Beispielbeitrags tauschen

Das neue Bild im Format 4:5 (zum Beispiel 480 × 600 Pixel) mit demselben Dateinamen in den Ordner `bilder` hochladen, zum Beispiel `klartext.jpg`. Mehr ist nicht nötig. Für einen neuen Dateinamen steht der Weg in `bilder/index.ts`.

## 3. Impressum und Datenschutz

Die Texte liegen in `recht/impressum.json` und `recht/datenschutz.json`. Ein Absatz ist dort `\n\n`, ein Zeilenumbruch `\n`. Nach einer Änderung den neuen Tag in `app/sitemap.ts` eintragen.

## 4. Einen Beitrag aus dem Instagram-Streifen nehmen

In `inhalte.ts` ganz unten bei `ausgeblendet` die Adresse des Beitrags eintragen.

## 5. Nach jeder Änderung prüfen

1. Einige Minuten warten, dann die Startseite neu laden.
2. Einmal am Handy ansehen.
3. Wurde am Formular etwas geändert, eine Testnachricht schicken.

Wer das Projekt lokal eingerichtet hat, prüft vorher mit `npm run build` und `npm run pruefen`.

## 6. Wenn etwas nicht stimmt

- **Die Änderung erscheint nicht:** Im Hostinger-Panel bei der Website nachsehen, ob der letzte Bau fehlgeschlagen ist. Die Fehlermeldung steht im Protokoll.
- **Die Seite zeigt einen Fehler:** Auf GitHub unter „Commits" die letzte Änderung öffnen und rückgängig machen. Im Hostinger-Panel lässt sich die Seite auch neu bauen.
- **Der Instagram-Streifen fehlt:** Beim Dienst Behold nachsehen, ob die Verbindung zu Instagram noch steht. Die Kennung des Feeds steht in `inhalte.ts`.
- **Formular-Nachrichten kommen nicht an:** Im Hostinger-Panel prüfen, ob die Umgebungsvariable `SMTP_PASS` das aktuelle Passwort des Postfachs enthält. Das Passwort gehört nie in eine Datei auf GitHub.

In `next.config.ts` steht die Zeile `reactMaxHeadersLength: 0`. Sie verhindert den Fehler 500 vom Dezember 2026 und darf erst weg, wenn Next.js mindestens Version 16.5 hat.

## 7. Offen: Training von KI-Modellen

Suchmaschinen und KI-Assistenten dürfen die Seite lesen und als Quelle nennen. Ob die Texte auch zum Training von KI-Modellen genutzt werden dürfen, ist noch nicht entschieden. Deshalb steht dazu nichts in `app/robots.ts`. Nach der Entscheidung kommt dort bei `Content-Signal` entweder `ai-train=no` oder `ai-train=yes` dazu.
