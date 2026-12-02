<p align="center"><img src="docs/images/icon.png" width="112" alt="HeimEnergie"></p>

# HeimEnergie Dashboard

**Stromverbrauch, Haushaltsbilanz und Kosten auf einen Blick.**

![Status](https://img.shields.io/badge/Status-Alpha-orange) ![Lizenz](https://img.shields.io/badge/Lizenz-MIT-blue)

[![Im Marketplace öffnen](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=uhrensohn86&repository=heimenergie-dashboard&category=plugin)

[English](docs/README.en.md) · [Änderungen](CHANGELOG.md) · [Datenschutz](PRIVACY.md) · [Fehler melden](https://github.com/uhrensohn86/heimenergie-dashboard/issues)

Das HeimEnergie Dashboard ist eine auf Smartphones ausgerichtete Community-Dashboard-Strategie für Home Assistant. Zusammen mit der [HeimEnergie Integration](https://github.com/uhrensohn86/heimenergie-integration) übernimmt es die Geräte und Sensoren aus einem lokalen Katalog.

## Funktionen

| Ansicht | Inhalt |
| --- | --- |
| Übersicht | Momentane Leistung, Haushaltsbilanz, aktive Geräte und Kosten |
| Haushaltsbilanz | Haushaltszähler und überwachte Geräte im gleichen Zeitraum, wenn TermuMeter gekoppelt ist |
| Geräte | Gerätekarten, Leistungsdiagramme und Detailansichten |
| Kosten | Zeitraumbezogene Kosten pro Verbraucher, separater Grundpreis und verfügbare Monatsstatistiken |

Die Darstellung nutzt kompakte Kopfbereiche, unterstützt die HA-Theme-Farben und kennzeichnet unvollständige Messdaten. Die Energieansicht dient der Darstellung von Leistung und Verbrauch; Kosten werden separat ausgewertet.

## Voraussetzungen

- Home Assistant 2026.5 oder neuer für Community-Dashboard-Strategien.
- HeimEnergie Integration ab 0.2.5 für die automatische Datenübernahme; für den dokumentierten TermuMeter-Historienumfang 0.2.8-alpha oder kompatibler.
- HA-Recorder und passende Statistiken für historische Diagramme.
- Optional TermuMeter mit gekoppeltem Haushaltszähler.

## Installation

1. Zuerst die HeimEnergie Integration installieren und konfigurieren.
2. Das Dashboard über den Marketplace-Link oben installieren (Kategorie Dashboard, technisch `plugin`).
3. Home Assistant im Browser oder in der App neu laden.
4. Einstellungen → Dashboards → Dashboard hinzufügen → Community-Dashboards → HeimEnergie wählen.
5. Automatische Datenquelle auswählen und speichern.

<!-- heimenergie:screenshots:begin -->
## Einblicke

![HeimEnergie – Dashboard-Vorschau](docs/images/heimenergie-preview.webp)

[Alle Ansichten, historische Haushaltsbilanz und Light-Mode](docs/screenshots.md).
<!-- heimenergie:screenshots:end -->

## Dokumentation

| Thema | Inhalt |
| --- | --- |
| [Einrichtung](docs/setup.md) | Installation und Aktualisierung |
| [Ansichten](docs/views.md) | Übersicht, Geräte, Bilanz und Kosten |
| [Daten und Grenzen](docs/data.md) | Statistik, Datenabdeckung und Berechnungen |
| [Fehlerbehebung](docs/troubleshooting.md) | Fehlende Diagramme, Cache, Updates |
| [English guide](docs/README.en.md) | English quick start and limitations |

## Entwicklungsstatus

Die Dokumentation orientiert sich am im Hauptbranch beschriebenen Stand 0.4.0-alpha.11. Installierbare Releases können abweichen. Die Haushaltsbilanz und historische Kosten benötigen passende Messdaten; unvollständige Statistiken können Auswertungen begrenzen. Es handelt sich nicht um eine geeichte Stromabrechnung.

## Datenschutz und Lizenz

Das Dashboard liest die Daten aus Home Assistant und benötigt keine zusätzliche externe Analyseplattform. Keine persönlichen Dashboard-Exporte oder Zugangsdaten veröffentlichen. Siehe [Datenschutz](PRIVACY.md) und [MIT-Lizenz](LICENSE).

## Entwicklung und Tests

Das Dashboard benötigt keine npm-Abhängigkeiten und keinen zusätzlichen Build-Prozess.

\`\`\`bash
node --check dist/heimenergie-dashboard.js
node tests/smoke.cjs
node tests/device_sparklines.cjs
node tests/meter_balance.cjs
node tests/balance-details-state.test.cjs
\`\`\`

Weitere Informationen zur Entwicklung und Versionshistorie finden sich im [Changelog](CHANGELOG.md) und in den [GitHub-Releases](https://github.com/uhrensohn86/heimenergie-dashboard/releases).
