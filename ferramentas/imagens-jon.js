// Gera as imagens do site (img/jon/) a partir das fotos do catálogo do WhatsApp da Jon Móveis (fotos-catalogo/).
// Uso: node ferramentas/imagens-jon.js   (na raiz do site)
const sharp = require('sharp'), fs = require('fs'), path = require('path');
const raiz = path.resolve(__dirname, '..');
const F = n => path.join(raiz, 'fotos-catalogo', `jon_${n}.jpg`);
const OUT = path.join(raiz, 'img', 'jon');
fs.mkdirSync(OUT, { recursive: true });
const salva = (img, nome, q = 80) => img.webp({ quality: q }).toFile(path.join(OUT, nome)).then(i => console.log(nome, i.width + 'x' + i.height, Math.round(i.size / 1024) + 'KB'));
const FUNDO = '#11100e';

(async () => {
  // hero do celular: quarto à meia-luz (retrato)
  await salva(sharp(F('quarto-casal_01')), 'hero-quarto.webp', 78);
  // hero do computador: díptico (quarto + cozinha do Apto Lourdes) para a metade direita da tela
  {
    const H = 1200, Wf = 560, G = 14;
    const a = await sharp(F('quarto-casal_01')).resize(Wf, H, { fit: 'cover', position: 'centre' }).toBuffer();
    const mb = await sharp(F('lourdes_02')).metadata(); // corta a parte de baixo (caixas no chão)
    const b = await sharp(F('lourdes_02')).extract({ left: 0, top: 0, width: mb.width, height: Math.round(mb.height * .78) }).resize(Wf, H, { fit: 'cover', position: 'top' }).toBuffer();
    await salva(sharp({ create: { width: Wf * 2 + G, height: H, channels: 3, background: FUNDO } })
      .composite([{ input: a, left: 0, top: 0 }, { input: b, left: Wf + G, top: 0 }]), 'hero-quarto-desktop.webp', 78);
  }
  // (01/12) hero do computador passou a usar a foto da cozinha enviada pelo usuário (fotos-catalogo/hero-cozinha-desktop.webp)
  await salva(sharp(path.join(raiz, 'fotos-catalogo', 'hero-cozinha-desktop.webp')), 'hero-cozinha-desktop.webp', 82);
  await salva(sharp(path.join(raiz, 'fotos-catalogo', 'hero-cozinha-mobile.webp')), 'hero-cozinha-mobile.webp', 80);
  // mosaico de ambientes
  // (01/12) fotos novas enviadas pelo usuário (mesmos ambientes, versões melhores)
  const N = n => path.join(raiz, 'fotos-catalogo', n + '-novo.webp');
  await salva(sharp(N('amb-painel')).resize(760), 'amb-painel.webp');
  await salva(sharp(N('amb-cozinha')).resize(1152), 'amb-cozinha.webp');
  await salva(sharp(N('amb-closet')).resize(700), 'amb-closet.webp');
  await salva(sharp(N('amb-quarto')).resize(1000), 'amb-quarto.webp');
  // carrossel de projetos (cards em retrato)
  const dq = { 'dq-quarto-casal': 'quarto-casal_03', 'dq-cozinha-tv': 'lourdes_02', 'dq-painel': 'paineis_02', 'dq-adega': 'closet_02',
    'dq-cozinha': 'eldorado_08', 'dq-quarto-rock': 'quarto-rock_02', 'dq-closet': 'closet_05', 'dq-banheiro': 'eldorado_04' };
  // (01/12) fotos novas enviadas pelo usuário (fotos-catalogo/dq-*-novo.webp); as horizontais ficam com 960px de altura para o card em retrato
  for (const nome of Object.keys(dq)) {
    const arq = path.join(raiz, 'fotos-catalogo', nome + '-novo.webp');
    const m = await sharp(arq).metadata();
    await salva(sharp(arq).resize(m.width > m.height ? { height: 960 } : { width: 680 }), nome + '.webp');
  }
  // tabela comparativa da seção "Veja por que escolher": gerada à parte por ferramentas/tabela.mjs
  // favicon
  fs.writeFileSync(path.join(OUT, 'icone.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="10" fill="#161412"/><g transform="translate(4 4)" fill="#d9b27c"><path d="M3 3h28v6H9v22H3z"/><rect x="12" y="12" width="25" height="25" fill="none" stroke="#d9b27c" stroke-width="3"/><rect x="17" y="17" width="15" height="15" opacity=".55"/></g></svg>');
  console.log('icone.svg');
})();

// (01/12) carrossel "Nossa estrutura" (abaixo da Localização): fotos novas da fábrica enviadas pelo usuário, em retrato 3:4
(async () => {
  for (let i = 1; i <= 6; i++)
    await sharp(path.join(raiz, 'fotos-catalogo', `est-0${i}-novo.webp`)).resize(720, 960, { fit: 'cover' }).webp({ quality: 80 }).toFile(path.join(OUT, `est-0${i}.webp`));
  console.log('est-01..06.webp');
})();
