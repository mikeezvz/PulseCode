# PulseCode AI — README & Pitch
![PulseCode AI Pitch](./assets/images/Pitch_Card_PulseCodeAI.png)
## Die App-Idee

PulseCode AI ist ein innovatives, diskretes Kommunikationswerkzeug, das haptische Hardware-Sensoren nutzt, um lautlose Gesten in Text zu übersetzen. Durch leichtes „Lupfen“ oder Antippen des Smartphones in der Hosentasche erfasst das Gerät Morse-Signale. Die App konvertiert diesen Input in Echtzeit in deutschen Text und leitet ihn optional an eine integrierte KI-Schnittstelle weiter. Die Antwort der KI wird anschließend lautlos per Vibrations-Rhythmus (Haptic Feedback) an den Nutzer zurückgegeben. Entwickelt als spannendes Freizeit- und Unterrichtsprojekt, bietet die Technologie zudem spannende Ansätze für Barrierefreiheit (Accessibility) und lautlose Notfallmechaniken

## Zielgruppe

- **Primär:** Technologieaffine Schüler und Studierende, die nach unauffälligen, innovativen Hilfsmitteln in Stress- und Prüfungssituationen suchen.
- **Sekundär:** Personen in Notfallszenarien (z. B. im Outdoor-Bereich oder in Gefahrensituationen), die ohne Sichtkontakt oder Lautstärke sicher und versteckt kommunizieren müssen.

## Die wichtigsten Funktionen (MVP)

- **Sensor-gesteuerter Input:** Präzise Erkennung von Morse-Signalen über das Accelerometer (Beschleunigungssensor) und Bildschirm-Taps.
- **KI-Schnittstellen-Anbindung:** Automatische Übermittlung des übersetzten Textes als Prompt an ein Large Language Model (z. B. OpenAI API) und Empfang der Antwort.
- **Stealth- & Haptic-Output:** Ein optionaler Modus, bei dem der Bildschirm komplett schwarz bleibt und die KI-Antworten als Morse-Vibrationen an den Nutzer übermittelt werden.

## Projektdokumentation

Das vollständige, zweiseitige Go-to-Market-Konzept inklusive detaillierter Vertriebs- und Preisstrategie findest du hier:
**[Go-to-Market Konzept (PDF)](./docs/Go_to_Market_PulseCodeAI.pdf)**
Die technische Grundstruktur der App ist hier festgelegt:
**[Architektur (PDF)](./docs/architecture.md)**

## Geplanter Tech-Stack

### Frontend & App-Logik

- **Framework:** **React Native** oder **Flutter** (ermöglicht eine schnelle, plattformübergreifende Entwicklung für iOS und Android sowie den direkten Zugriff auf die nativen Hardware-Sensoren).
- **UI-Design:** **Figma** (für das Prototyping und den Komponenten-Export).

### Hardware- & System-APIs

- **Sensorik:** Nativen-Zugriff auf das **Accelerometer / Gyroskop** (`DeviceMotionEvent` API) zur Messung der "Lupf-Bewegungen".
- **Haptik:** **Vibration API** des jeweiligen Betriebssystems zur rhythmischen Ausgabe des Morsecodes.

### Backend & KI

- **KI-Integration:** **AI API Calls** über einen schlanken HTTP-Client für schnelle, kostengünstige und präzise Antworten in Textform.
- **Lokaler Speicher:** **AsyncStorage** (React Native) / **Hive** (Flutter) zur sicheren Speicherung von API-Keys, Sensor-Schwellenwerten und dem Chat-Verlauf.
