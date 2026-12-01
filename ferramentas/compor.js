const sharp = require(process.argv[2]); sharp.cache(false);
const [, , , src, out] = process.argv;
(async () => {
  const W = 1200, H = 630, ph = 580, pw = Math.round(ph * 1170 / 2420), R = 34;
  const fundo = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs><radialGradient id="g" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(0 0) scale(${W*0.6} ${H*1.1})">
      <stop offset="0" stop-color="#c9a46a" stop-opacity=".16"/><stop offset=".7" stop-color="#c9a46a" stop-opacity="0"/></radialGradient>
      <radialGradient id="g2" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(${W} ${H}) scale(${W*0.5} ${H*0.9})">
      <stop offset="0" stop-color="#c9a46a" stop-opacity=".10"/><stop offset=".7" stop-color="#c9a46a" stop-opacity="0"/></radialGradient></defs>
    <rect width="100%" height="100%" fill="#0d0c0b"/><rect width="100%" height="100%" fill="url(#g)"/><rect width="100%" height="100%" fill="url(#g2)"/></svg>`);
  const mascara = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}"><rect width="${pw}" height="${ph}" rx="${R}" ry="${R}"/></svg>`);
  const tela = await sharp(src).extract({ left: 0, top: 0, width: 1170, height: 2420 }).resize(pw, ph).composite([{ input: mascara, blend: 'dest-in' }]).png().toBuffer();
  const borda = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${pw + 12}" height="${ph + 12}"><rect x="1.5" y="1.5" width="${pw + 9}" height="${ph + 9}" rx="${R + 5}" fill="#050505" stroke="#c9a46a" stroke-width="2"/></svg>`);
  const sombra = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect x="${(W - pw) / 2 - 6}" y="${(H - ph) / 2 + 4}" width="${pw + 12}" height="${ph + 12}" rx="${R + 6}" fill="#000" fill-opacity=".55"/></svg>`)).blur(18).png().toBuffer();
  const x = Math.round((W - pw) / 2), y = Math.round((H - ph) / 2);
  await sharp(fundo).composite([
    { input: sombra, left: 0, top: 0 },
    { input: borda, left: x - 6, top: y - 6 },
    { input: tela, left: x, top: y }
  ]).jpeg({ quality: 84, mozjpeg: true }).toFile(out);
  console.log('ok');
})();
