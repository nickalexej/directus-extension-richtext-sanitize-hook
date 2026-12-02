# Changelog

Alle relevanten Änderungen an diesem Projekt. Format nach [Keep a Changelog](https://keepachangelog.com/de/1.1.0/), Versionierung nach [SemVer](https://semver.org/lang/de/).

## [1.0.1] – 2026-12-02

### Geändert
- Lizenz auf MIT umgestellt, Repository öffentlich.
- Projektneutrale Formulierungen in README und Changelog.

## [1.0.0] – 2026-12-02

Erstes eigenständiges Release (vorher als `0.1.0` Teil eines Kundenprojekts).

### Hinzugefügt
- Konfiguration über `RICHTEXT_SANITIZE_FIELDS` (`collection:feld[|feld…]`) statt hart codierter Collections.
- Start-Log mit aktiven Collections, Warnungen bei fehlender oder ungültiger Konfiguration.
- Unit-Tests (`node --test`), CI- und Release-Workflow.

### Geändert
- **Breaking:** Ohne `RICHTEXT_SANITIZE_FIELDS` ist der Hook inaktiv.
- Bundle ohne SDK-Laufzeit (~1,4 KB statt ~88 KB).
