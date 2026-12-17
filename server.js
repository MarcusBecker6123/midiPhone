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

new WebSocketServer({ server }).on('connection', ws => {
  ws.send(JSON.stringify({ midi: !!out }));
  ws.on('message', data => {
    let m; try { m = JSON.parse(data); } catch { return; }
    const c = (m.ch | 0) & 15, n = (m.n | 0) & 127, v = m.v | 0;
    if (m.t === 'cc') send([0xB0 | c, n, v & 127]);
    else if (m.t === 'on') send([0x90 | c, n, v & 127]);
    else if (m.t === 'off') send([0x80 | c, n, 0]);
    else if (m.t === 'pb') send([0xE0 | c, v & 127, (v >> 7) & 127]);
  });
  ws.on('close', () => { for (let c = 0; c < 16; c++) send([0xB0 | c, 123, 0]); }); // hängende Noten verhindern
});

// Handy per USB anbinden: Port des PCs auf dem Handy als localhost verfügbar machen
let phone = null;
function reverse() {
  execFile('adb', ['reverse', `tcp:${PORT}`, `tcp:${PORT}`], err => {
    if (!err === phone) return;
    phone = !err;
    console.log(phone ? `Handy verbunden. Öffne dort Chrome: http://localhost:${PORT}`
      : 'Kein Handy per USB erkannt (USB-Debugging an? Kabel mit Datenleitung? adb installiert?)');
  });
}

openMidi().catch(e => console.log('MIDI konnte nicht gestartet werden:', e.message));
server.listen(PORT, HOST, () => { console.log(`Server läuft auf http://${HOST}:${PORT}`); reverse(); setInterval(reverse, 3000); });
