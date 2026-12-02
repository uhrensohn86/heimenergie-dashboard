# Datenquellen und Berechnungsgrenzen

[Zur Übersicht](../README.md)

Das Dashboard liest `sensor.heimenergie_katalog` bzw. den konfigurierten Katalog. Dessen Attribute `devices` und `fixed` verweisen auf die HA-Sensoren. Es verwaltet die Messgeräte nicht selbst. Die Integration ist für Zuordnung und Zeitraumzähler verantwortlich.

Leistungshistorien kommen aus dem HA-Recorder. Historische Verbrauchs- und Kostenvergleiche benötigen geeignete Statistiken. Fehlende Messwerte sind nicht gleich null. Interpolierte Zählergrenzen sind Schätzungen und müssen erkennbar bleiben. Ein rechnerischer Restwert ist nur bei plausiblen, zeitlich vergleichbaren Daten sinnvoll.

Der Grundpreis wird auf Haushaltsebene separat berücksichtigt; er wird nicht pro Gerät addiert. Liegt kein passender Kostensensor vor, kann die Anzeige auf Energie und aktuellem Preis basieren und damit von einer historischen Tarifabrechnung abweichen.

Ohne Haushaltszähler bezieht sich die Summe nur auf überwachte Verbraucher. Die TermuMeter-Kopplung ist nicht Voraussetzung für die Nutzung der Geräte- und Kostenansichten.

## Technische Datenverarbeitung

- Gemeinsamer Abruf der Leistungshistorien über die Home-Assistant-WebSocket-API.
- Historienabruf höchstens alle fünf Minuten.
- Reduzierung der Diagrammpunkte unter Berücksichtigung von Spitzenwerten.
- Historische Verbrauchsvergleiche basieren auf den Stundenstatistiken von Home Assistant.
- Das Dashboard besitzt keine eigenen Backend-Schreibzugriffe.
