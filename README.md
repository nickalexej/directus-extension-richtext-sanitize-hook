# directus-extension-richtext-sanitize-hook

Directus-Hook, der ChatGPT-Copy/Paste-Attribute (`data-start`, `data-end`, `data-section-id`, `data-is-last-node`, `data-is-only-node`, `data-pm-slice`) beim Speichern aus Rich-Text-Feldern entfernt.
Welche Felder geprüft werden, steuert die Umgebungsvariable `RICHTEXT_SANITIZE_FIELDS` – der Code selbst ist projektneutral.

- Host: Directus `^12.0.0` · Node 22 · Typ `hook` (`items.create`, `items.update`)
- Lizenz: [MIT](LICENSE)
- Versionierung: [SemVer](https://semver.org/lang/de/), Änderungen in [CHANGELOG.md](CHANGELOG.md)

## Hintergrund

Seit Directus 12.2 nutzt der WYSIWYG-Editor Tiptap und speichert nur Markup, das er kennt. Felder mit unbekannten Attributen öffnen schreibgeschützt mit dem Hinweis „This field includes formatting the new editor doesn't support …“. Aus ChatGPT kopierter Text bringt genau solche `data-*`-Attribute mit.

Der Hook verändert nur öffnende HTML-Tags, nie Fließtext. Andere `data-*`-Attribute bleiben erhalten.

## Konfiguration

```env
RICHTEXT_SANITIZE_FIELDS=news:inhalt,events:beschreibung,marken:kurzbeschreibung|beschreibung
```

Format pro Eintrag: `collection:feld[|feld…]`. Mehrfach genannte Collections werden zusammengeführt.

Beim Start loggt der Hook `[richtext-sanitize] active for: …`. Fehlt die Variable oder ist sie leer, loggt er eine Warnung und bleibt inaktiv. Ungültige Einträge werden mit Warnung übersprungen.

> Directus castet kommagetrennte ENV-Werte zu Arrays – das ist berücksichtigt. Collection-Namen wie `string`, `json`, `number`, `boolean`, `array` oder `regex` funktionieren nicht, weil Directus sie als Cast-Präfix liest.

### Bestand bereinigen

Der Hook greift nur beim Speichern. Bereits gespeicherte Inhalte müssen einmalig per Skript über die REST-API bereinigt werden (Skript, das alle betroffenen Items liest, `stripChatGptAttributes()` anwendet und nur geänderte Felder zurückschreibt). `stripChatGptAttributes()` aus `src/lib.js` ist die Referenz-Implementierung – Kopien synchron halten.

## Entwicklung

```bash
fnm use            # Node 22 laut .nvmrc
npm ci
npm test           # node:test, ohne Directus
npm run build      # → dist/index.js
npm run dev        # Watch-Build
```

## Deployment

Directus lädt Extensions aus `/directus/extensions/<name>/` (benötigt: `package.json` + `dist/`).

### Aus einem Release

```bash
gh release download v1.0.0 -R nickalexej/directus-extension-richtext-sanitize-hook -p '*.tgz'
mkdir -p <extensions>/directus-extension-richtext-sanitize-hook
tar -xzf directus-extension-richtext-sanitize-hook-1.0.0.tgz --strip-components=1 -C <extensions>/directus-extension-richtext-sanitize-hook
```

### Aus dem lokalen Build

```bash
rsync -av --delete package.json dist <host>:<extensions>/directus-extension-richtext-sanitize-hook/
```

Danach ENV-Variable im `docker-compose.yml` der Instanz setzen und den Container neu erstellen (`docker compose up -d`, ein reiner `restart` übernimmt keine neuen ENV-Werte). Prüfen: `docker logs <container> | grep -E "Loaded extensions|richtext-sanitize"`.

## Release

1. `CHANGELOG.md` ergänzen, `npm version <patch|minor|major>` (erstellt Commit + Tag `vX.Y.Z`)
2. `git push --follow-tags`
3. GitHub Action baut, testet und hängt das `.tgz` an das Release.
