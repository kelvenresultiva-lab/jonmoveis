// Gera a imagem de compartilhamento (WhatsApp, redes) a partir da hero do desktop: img/og-hero-desktop.jpg (1200x630).
// Uso (na raiz, com o servidor local ligado na 8990): node ferramentas/og-desktop.mjs
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const sharp = createRequire(import.meta.url)('./node_modules/sharp');
const perfil = mkdtempSync(join(tmpdir(), 'jmog-'));
const ch = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',
  ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=9335', '--user-data-dir=' + perfil, 'about:blank'], { stdio: 'ignore' });
const espera = ms => new Promise(r => setTimeout(r, ms));
let alvo;
for (let i = 0; i < 40 && !alvo; i++) { await espera(250); try { alvo = (await (await fetch('http://127.0.0.1:9335/json')).json()).find(t => t.type === 'page'); } catch {} }
const ws = new WebSocket(alvo.webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result); pend.delete(m.id); } };
const cmd = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
// 1440x756 tem a mesma proporção de 1200x630; captura em 2x e reduz para ficar nítido
await cmd('Emulation.setDeviceMetricsOverride', { width: 1440, height: 756, deviceScaleFactor: 2, mobile: false });
await cmd('Page.enable');
await cmd('Page.navigate', { url: 'http://localhost:8990/' });
await espera(8000); // espera as animações de entrada da hero
const r = await cmd('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 1440, height: 756, scale: 1 } });
ws.close(); ch.kill();
await sharp(Buffer.from(r.data, 'base64')).resize(1200, 630).jpeg({ quality: 86, mozjpeg: true }).toFile('img/og-hero-desktop.jpg');
console.log('ok');
process.exit(0);
