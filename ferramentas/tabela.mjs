// Captura ferramentas/tabela-jon.html (2386x914) e salva img/jon/tabela-comparativa.webp, via Chrome headless (CDP).
// Uso (na raiz, com o servidor local ligado na 8990): node ferramentas/tabela.mjs
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const sharp = createRequire(import.meta.url)('./node_modules/sharp');
const perfil = mkdtempSync(join(tmpdir(), 'jmtab-'));
const ch = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',
  ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=9334', '--user-data-dir=' + perfil, 'about:blank'], { stdio: 'ignore' });
const espera = ms => new Promise(r => setTimeout(r, ms));
let alvo;
for (let i = 0; i < 40 && !alvo; i++) { await espera(250); try { alvo = (await (await fetch('http://127.0.0.1:9334/json')).json()).find(t => t.type === 'page'); } catch {} }
const ws = new WebSocket(alvo.webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result); pend.delete(m.id); } };
const cmd = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await cmd('Emulation.setDeviceMetricsOverride', { width: 2386, height: 914, deviceScaleFactor: 1, mobile: false });
await cmd('Page.enable');
await cmd('Page.navigate', { url: 'http://localhost:8990/ferramentas/tabela-jon.html' });
await espera(2500);
const r = await cmd('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 2386, height: 914, scale: 1 } });
ws.close(); ch.kill();
await sharp(Buffer.from(r.data, 'base64')).webp({ quality: 90 }).toFile('img/jon/tabela-comparativa.webp');
console.log('ok');
process.exit(0);
