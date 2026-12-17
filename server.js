// Phone MIDI: Webseite fürs Handy -> WebSocket -> virtueller MIDI-Port (loopMIDI)
const http = require('http'), fs = require('fs'), path = require('path');
const { execFile } = require('child_process');
const { WebSocketServer } = require('ws');

const PORT = +process.env.PORT || 8787;
const HOST = process.env.HOST || '127.0.0.1'; // nur lokal; adb reverse leitet das Handy hierher
const WANT = (process.env.MIDI_PORT || 'loopMIDI').toLowerCase();

let out = null;
async function openMidi() {
  const m = await import('@julusian/midi');
  const Output = m.Output || m.default.Output;
  const o = new Output();
  const names = [...Array(o.getPortCount()).keys()].map(i => o.getPortName(i));
  console.log('MIDI-Ausgänge:', names.join(' | ') || '(keine)');
  const i = names.findIndex(n => n.toLowerCase().includes(WANT));
  if (i < 0) return console.log(`! Kein Port mit "${WANT}" im Namen gefunden. Lege in loopMIDI einen Port an und starte neu (oder setze MIDI_PORT).`);
  o.openPort(i); out = o;
  console.log('MIDI-Port geöffnet:', names[i]);
}
const send = msg => { try { out && out.sendMessage(msg); } catch (e) { console.log('MIDI-Fehler:', e.message); } };

const page = path.join(__dirname, 'public', 'index.html');
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  fs.createReadStream(page).pipe(res);
});

const activeNotes = new Map(); // Kanal/Note -> Anzahl verbundener Handys
new WebSocketServer({ server }).on('connection', ws => {
  ws.send(JSON.stringify({ midi: !!out }));
  const held = new Set(); // Noten dieses Handys, damit bei Trennung nur sie beendet werden
  ws.on('message', data => {
    let m; try { m = JSON.parse(data); } catch { return; }
    const c = (m.ch | 0) & 15, n = (m.n | 0) & 127, v = m.v | 0;
    if (m.t === 'cc') send([0xB0 | c, n, v & 127]);
    else if (m.t === 'on') {
      const key = c + ':' + n;
      if (!held.has(key)) {
        held.add(key);
        activeNotes.set(key, (activeNotes.get(key) || 0) + 1);
      }
      send([0x90 | c, n, v & 127]);
    }
    else if (m.t === 'off') {
      const key = c + ':' + n;
      if (held.delete(key)) {
        const count = activeNotes.get(key) - 1;
        if (count > 0) activeNotes.set(key, count);
        else {
          activeNotes.delete(key);
          send([0x80 | c, n, 0]);
        }
      }
    }
    else if (m.t === 'pb') send([0xE0 | c, v & 127, (v >> 7) & 127]);
  });
  ws.on('close', () => held.forEach(key => {
    const count = activeNotes.get(key) - 1;
    if (count > 0) activeNotes.set(key, count);
    else {
      activeNotes.delete(key);
      const [c, n] = key.split(':');
      send([0x80 | +c, +n, 0]);
    }
  })); // hängende Noten verhindern
});

// Handy per USB anbinden: Port des PCs auf dem Handy als localhost verfügbar machen
let known = null;
function reverse() {
  execFile('adb', ['devices'], (err, stdout) => {
    let ids = [];
    if (!err) ids = stdout.split('\n').map(l => l.trim().split(/\s+/)).filter(a => a[1] === 'device').map(a => a[0]);
    ids.forEach(id => execFile('adb', ['-s', id, 'reverse', `tcp:${PORT}`, `tcp:${PORT}`], () => {}));
    const key = err ? 'noadb' : ids.join(',');
    if (key === known) return;
    known = key;
    if (err) console.log('adb nicht gefunden (installieren: winget install Google.PlatformTools)');
    else if (!ids.length) console.log('Kein Handy per USB erkannt (USB-Debugging an? Datenkabel? "Zulassen" getippt?)');
    else console.log(`${ids.length} Handy(s) verbunden: ${ids.join(', ')}. Öffne auf jedem Chrome: http://localhost:${PORT}`);
  });
}

openMidi().catch(e => console.log('MIDI konnte nicht gestartet werden:', e.message));
server.listen(PORT, HOST, () => { console.log(`Server läuft auf http://${HOST}:${PORT}`); reverse(); setInterval(reverse, 3000); });
