# Phone MIDI – Android als MIDI-Controller über USB

## Einmalig einrichten (Windows)
1. **Node.js (LTS)** installieren: https://nodejs.org
2. **loopMIDI** installieren (Tobias Erichsen) und dort einen Port anlegen (Name egal, Standard "loopMIDI Port" passt).
   Anderer Name? Vor dem Start `set MIDI_PORT=Teil-des-Namens` setzen.
3. **adb**: `winget install Google.PlatformTools` (neues Fenster öffnen).
4. Handy: Entwickleroptionen (7x auf Build-Nummer tippen) -> **USB-Debugging** an, per Datenkabel anstecken, "Zulassen" tippen.
5. `install.bat` doppelklicken.

<p align="center"><img width="3509" height="2479" alt="Phone MIDI 2" src="https://github.com/user-attachments/assets/017bbbff-b59c-4573-8132-16fee22b9695" />
<img width="3509" height="2479" alt="Phone MIDI 3" src="https://github.com/user-attachments/assets/824e7038-7950-40a1-b840-af16adaee499" />
<img width="842" height="595" alt="Phone MIDI 4" src="https://github.com/user-attachments/assets/a3d7e118-6adf-4093-a79a-9efd1ad2c029" />
<img width="842" height="595" alt="Phone MIDI" src="https://github.com/user-attachments/assets/e3a2b4cc-0f39-4576-8986-e2981a48b817" /></p>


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
