# Phone MIDI – Android als MIDI-Controller über USB

## Einmalig einrichten (Windows)
1. **Node.js (LTS)** installieren: https://nodejs.org
2. **loopMIDI** installieren (Tobias Erichsen) und dort einen Port anlegen (Name egal, Standard "loopMIDI Port" passt).
   Anderer Name? Vor dem Start `set MIDI_PORT=Teil-des-Namens` setzen.
3. **adb**: `winget install Google.PlatformTools` (neues Fenster öffnen).
4. Handy: Entwickleroptionen (7x auf Build-Nummer tippen) -> **USB-Debugging** an, per Datenkabel anstecken, "Zulassen" tippen.
5. `install.bat` doppelklicken.

## Benutzen
1. loopMIDI läuft, `start.bat` doppelklicken.
2. Handy: Chrome -> `http://localhost:8787` (Menü -> "Zum Startbildschirm hinzufügen" für ein Icon).
3. FL Studio: Options -> MIDI settings -> Input: loopMIDI-Port aktivieren (Enabled).
4. Serum: Rechtsklick auf Regler -> MIDI Learn, dann Fader am Handy bewegen.
   Oder in FL: Plugin-Wrapper -> Parameter -> "Link to controller".

## Belegung
- Regler A: CC 20-27, Regler B: CC 28-35
- Pads: 16 Pads, Noten ab 36 (Oktave +/- verschiebt um 12)
- Pitch-Wheel (federt zurück), Mod-Wheel = CC 1
- XY-Pad: X = CC 74 (Cutoff), Y = CC 71 (Resonanz)
- Kanal oben rechts wählbar.

## Anpassen
Layout/Farben: `public/index.html` (CSS oben, Seiten im Objekt `pages`). Nach Änderung Seite am Handy neu laden.
