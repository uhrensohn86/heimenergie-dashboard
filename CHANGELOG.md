# Änderungsprotokoll

## v0.4.0-alpha.11


Haushaltsbilanz, Geräteliste, Gerätedetails und Kosten übernehmen die kompakten petrolfarbenen Kopfbereiche der Übersicht. Mint hebt den ersten Kennwert hervor. Die Navigation folgt der Startseite: Übersicht, Haushaltsbilanz, Geräte, Kosten. Bestehende Ansichtslinks bleiben gültig.

Das Dashboard erscheint als GitHub-Vorabversion mit JavaScript-Asset. Bei fehlendem Updatehinweis die Update-Entität des Dashboards und die angebotene Version prüfen.

## v0.4.0-alpha.10


Die Live-Leistung steht oben. Haushaltsbilanz, aktive Geräte und Kosten führen in eigene Ansichten. Einzelne Verbraucher öffnen direkt ihre Gerätedetails.

Die Bilanz zeigt den Monat der jüngsten Ablesung bis zu deren Zeitpunkt. Liegt die Monatsgrenze zwischen zwei Messungen, wird der Anfangswert interpoliert und gekennzeichnet. Fehlt die Abdeckung, erscheint ein Hinweis.

Die Kostenkarte zeigt Gerätekosten des laufenden Kalendermonats und den verfügbaren Grundpreis. Die Detailansicht enthält Zeitraumauswahl, Geräteaufschlüsselung und verfügbare Kostenstatistiken der letzten zwölf abgeschlossenen Monate. Historische Summen benötigen Kostenstatistiken für alle zugeordneten Geräte.

## v0.4.0-alpha.9 – Neue Übersicht

Mobile Übersicht mit petrolfarbener Live-Leistung, TermuMeter-Bilanz für das aktuelle Ableseintervall und aktiven Geräten nach Watt. Der Anteilsbalken erscheint bei vollständiger, plausibler Abdeckung.


## 0.4.0-alpha.8 – Stabile Geräteliste

Die Haushaltsbilanz zeigt zuerst Zeitraum und Verbrauchswerte, danach die Herkunft der Zählerstände. Die aufklappbare Geräteliste zeigt die Zahl der Geräte mit vollständigen Vergleichsdaten und behält ihren Zustand bei Live-Updates.

- Geöffneten und geschlossenen Zustand der Vergleichsliste bei HA-Updates, Zeitraumwechseln und vorübergehenden Ladeansichten erhalten.
- Keine Änderung der Verbrauchsberechnung oder TermuMeter-Synchronisation.

## 0.4.0-alpha.7 – Stichtage und Verlauf

Die Haushaltsbilanz kennzeichnet Auslesungen, Monatsvorwerte und interpolierte Grenzen. Leistungsdiagramme zeichnen bestätigte Zustände als Stufen und berücksichtigen den Beginn des aktuellen Zustands. Unbekannte Zeiträume bleiben offen.

## 0.4.0-alpha.6 – Haushaltsbilanz

Die Auswertung zeigt eine Haushaltsbilanz für frühere Ableseintervalle, Kalenderwochen und Monate. Geräte werden für denselben Zeitraum aus den Home-Assistant-Stundenstatistiken ausgewertet. Schätzungen und Datenlücken sind gekennzeichnet. Die Energieübersicht zeigt nur Leistungs- und Verbrauchswerte.

## 0.4.0-alpha.5 – TermuMeter

Die Übersicht zeigt den gekoppelten TermuMeter-Haushaltszähler mit Ablesezeit und Verbrauch zwischen den letzten beiden gültigen Auslesungen.

## 0.4.0-alpha.4 – Diagrammfarbe korrigiert

- Gemeinsame Linienfarbe und transparente Füllung für Geräte- und Detailkurven.
- Außenabstand des Detaildiagramms korrigiert.

## 0.4.0-alpha.3 – Leistung im Gerätedetail

- Größerer 12-Stunden-Verlauf mit Watt-Skala und Uhrzeiten in der HA-Zeitzone.
- Bestehender gemeinsamer Recorder-Abruf wird für die Detailansicht verwendet.

## 0.4.0-alpha.2 – Zwölf Stunden je Gerätekurve

- Der Recorder-Abruf und die Zeitachse der Gerätekarten umfassen jetzt die letzten zwölf Stunden. Die Zeitraumwahl für Energie und Kosten bleibt unabhängig davon.

## 0.4.0-alpha.1 – Geräteübersicht mit Verlauf und nativer Navigation

- Individuelle 24-h-Leistungsverläufe direkt in jeder Gerätekarte (SVG, Recorder/WS, gemeinsam abgefragt, mobil optimiert)
- Bestehende Leistung, kWh und Verbrauchskosten unverändert
- Separates Symbol für die native HA-Geräteseite über die Entitätsregistrierung; Sensordetails als Rückfall
- Automatische Theme-Farben einschließlich `--accent-color` und Hell-/Dunkelmodus
- Caching, fehlende Daten, Fehlerfälle und Android-Tests
- Keine Backend-Änderung, kein manuelles YAML, keine privaten IDs im Repository

## 0.3.1-alpha – Release- und HACS-Pflege

- Nachvollziehbare GitHub-Releases, CI-Tests und HACS-Versionskennung; keine Änderung der Dashboard-Funktionen

## 0.3.0-alpha – automatischer Integrationskatalog

- Erstmals dynamische Geräteübernahme über den HeimEnergie-Katalog
- Tarif-/Grundpreisübersicht, Grundpreis nur einmal pro Zeitraum
- Überwachungsgrad und fehlende Zeitraumwerte kenntlich gemacht
- Automatischer und manueller Legacy-Modus; v0.1.x-Konfiguration bleibt nutzbar
- Android-Fokusregression für Eingabefelder weiter getestet
- Tests ohne persönliche Gerätezuordnungen

Keine Änderung am Python-Backend oder an vorhandenen HA-Zählern.
