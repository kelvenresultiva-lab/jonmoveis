// v3: design original do modelo (todas as imagens e elementos), trocando só textos, logo e contatos.
const cheerio = require('cheerio'), fs = require('fs'), path = require('path');
const root = process.argv[2];
const $ = cheerio.load(fs.readFileSync(path.join(root, 'index.faiol.html'), 'utf8'), { decodeEntities: false });

// ---------- dados da Jon Móveis (perfil do Google, cartão taggo.one/jonmoveis e catálogo do WhatsApp, lidos em 01/12/2026) ----------
const WA_NUM = '5531988811564';
const wa = (msg = 'Olá! Vim pelo site e gostaria de um orçamento.') => `https://wa.me/${WA_NUM}?text=${encodeURIComponent(msg)}`;
const MAPS = 'https://www.google.com/maps/place/Jon+M%C3%B3veis+e+Projetos+de+Marcenaria+sob+medida+em+Contagem/@-19.8857868,-44.1041763,17z/data=!4m6!3m5!1s0xa694d9cb886e6f:0xa6290ee9d0ea44fe!8m2!3d-19.8857868!4d-44.1041763!16s%2Fg%2F11c2nc5sng';
const IG = 'https://www.instagram.com/jonmoveise/';
const NOME = 'Jon Móveis e Projetos';
const END1 = 'Alameda das Amaziles, 157 – Granja Ouro Branco', END2 = 'Contagem/MG – CEP 32060-230';
const TEL_WA = '(31) 98881-1564';
// logotipo: ícone de quadrados vazados (como o da marca) + nome em Royal Castle. Em HTML para usar a fonte do site.
const ICONE_JON = '<svg class="jm-ico" viewBox="0 0 40 40" aria-hidden="true"><path d="M3 3h28v6H9v22H3z" fill="currentColor"/><rect x="12" y="12" width="25" height="25" fill="none" stroke="currentColor" stroke-width="3"/><rect x="17" y="17" width="15" height="15" fill="currentColor" opacity=".55"/></svg>';
const LOGO_JON = `<span class="jm-logo">${ICONE_JON}<span class="jm-logo-txt"><b>Jon Móveis</b><small>Móveis e Projetos</small></span></span>`;

const W = id => { const w = $(`[data-id="${id}"]`); if (!w.length) throw new Error('não achei ' + id); return w; };
const D = s => `<span class="degrade">${s}</span>`;
const heading = (id, html) => W(id).find('.elementor-heading-title').html(html);
const list = (id, items) => {
  const lis = W(id).find('.elementor-icon-list-item');
  if (items.length > lis.length) throw new Error('lista curta ' + id);
  lis.each((i, li) => { if (i < items.length) $(li).find('.elementor-icon-list-text').text(items[i]); else $(li).remove(); });
};
const text = (id, html) => { const w = W(id); const c = w.find('.elementor-widget-container'); (c.length ? c : w).html(html); };
const button = (id, label, href = wa()) => {
  const a = W(id).find('a.elementor-button');
  a.attr('href', href).attr('target', '_blank').attr('rel', 'noopener');
  a.find('.elementor-button-text').text(label);
};
const remove = id => W(id).remove();

// imagens do modelo que não tinham vindo no download (baixadas depois do faiol.com)
$('img').each((i, im) => {
  const s = $(im).attr('src') || '';
  for (const f of ['2026/01/Rectangle-409301.webp', '2025/10/Frame-39-3.png'])
    if (s === 'https://faiol.com/wp-content/uploads/' + f) $(im).attr('src', 'assets/faiol.com/wp-content/uploads/' + f).removeAttr('srcset');
});

// ---------- meta ----------
const desc = 'Jon Móveis e Projetos: marcenaria sob medida com fábrica própria em Contagem/MG. Cozinhas, quartos, closets, painéis e móveis planejados com projeto, qualidade e entrega rápida.';
$('title').text('Jon Móveis | Marcenaria sob medida em Contagem/MG');
$('meta[name="description"]').attr('content', desc);
$('meta[property="og:title"]').attr('content', 'Jon Móveis | Marcenaria sob medida em Contagem/MG');
$('meta[property="og:description"]').attr('content', desc);
$('meta[property="og:site_name"]').attr('content', NOME);
$('meta[property="og:url"], meta[property^="og:image"], meta[name^="twitter:"], meta[property^="article:"]').remove();
// (01/12) prévia do link (WhatsApp, redes): a hero mobile dentro de um celular, 1200x630
{
  // (01/12) domínio provisório: confirmar quando o projeto na Vercel for criado
  const SITE = 'https://jonmoveis.vercel.app/', OG = SITE + 'img/og-hero-mobile.jpg?v=1';
  $('head').append(`
<meta property="og:url" content="${SITE}">
<meta property="og:image" content="${OG}">
<meta property="og:image:secure_url" content="${OG}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Página inicial da Jon Móveis no celular">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${OG}">
`);
}
$('script[type="application/ld+json"]').remove();
$('link[rel="icon"], link[rel="apple-touch-icon"], meta[name="msapplication-TileImage"]').remove();
$('head').append('\n<link rel="icon" href="img/jon/icone.svg" type="image/svg+xml">\n');
$('input[name="referer_title"]').attr('value', NOME);

// ---------- logo (os dois widgets de logo do modelo ficam escondidos mais abaixo; aqui só tiramos a imagem antiga) ----------
for (const id of ['d9ff268', '1fee3ffa']) W(id).find('img, picture').remove();

// ---------- 0. hero ----------
list('2d38c11f', ['Marcenaria sob medida em Contagem/MG']);
heading('786dd502', `Móveis planejados sob medida com ${D('qualidade')} e ${D('design')}`);
text('6b6e1b3e', '<p>Projeto e <strong>fabricação própria</strong> de cozinhas, quartos, closets e painéis para a sua casa.</p>');
button('44e06da8', 'Falar no WhatsApp');

// hero em faixa cheia (sem card), como a referência enviada: foto da mesa à direita esmaecendo
// para o creme à esquerda, texto alinhado à esquerda. Selos, faixa "Indústria..." e a imagem da direita saem.
W('1d2abbb4').prepend('<div class="sl-hero-fundo" aria-hidden="true"></div>');
$('head').append(`<style id="sl-hero-fundo">
.elementor-element.elementor-element-71ee35da{padding:0!important;margin:0!important;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px}
.elementor-element.elementor-element-71ee35da > .e-con-inner{padding:0!important;margin:0!important;max-width:none!important;width:100%!important}
.elementor-element.elementor-element-1d2abbb4{
  margin:0!important;border-radius:0!important;border:0!important;box-shadow:none!important;
  width:100%!important;max-width:none!important;background:#f9f6f3!important;
  position:relative;overflow:hidden;min-height:min(88vh,52vw);justify-content:flex-start!important;padding:0!important}
.sl-hero-fundo{position:absolute;top:0;right:0;bottom:0;width:64%;z-index:0;pointer-events:none;
  background:url("img/jon/hero-quarto.webp") 72% center/cover no-repeat;
  -webkit-mask-image:linear-gradient(90deg,transparent 0%,rgba(0,0,0,.55) 22%,#000 45%);
          mask-image:linear-gradient(90deg,transparent 0%,rgba(0,0,0,.55) 22%,#000 45%)}
.elementor-element.elementor-element-1d2abbb4 > .elementor-element{position:relative;z-index:1}
.elementor-element.elementor-element-2d38c11f,
.elementor-element.elementor-element-547bad85,
.elementor-element.elementor-element-2f9f242a,
.elementor-element.elementor-element-2e8fbd70{display:none!important}
@media (min-width:1025px){
  .elementor-element.elementor-element-618f448f{display:none!important}
  .elementor-element.elementor-element-1e0a8afb{width:min(52vw,860px)!important;max-width:none!important;padding:6vh 0 6vh 7.5vw!important}
  .elementor-element.elementor-element-1e0a8afb > .elementor-element{max-width:100%!important}
  .elementor-element.elementor-element-786dd502{width:100%!important}
}
/* tablet/celular: a foto fica no alto, esmaecendo para o creme onde começa o texto */
@media (max-width:1024px){
  .elementor-element.elementor-element-1d2abbb4{min-height:0}
  .sl-hero-fundo{width:100%;bottom:auto;height:max(400px,min(78vw,520px));background:linear-gradient(180deg,rgba(249,246,243,.92) 0,rgba(249,246,243,0) 110px),url("img/jon/hero-quarto.webp") 68% center/cover no-repeat;
    -webkit-mask-image:linear-gradient(180deg,#000 42%,transparent 78%);
            mask-image:linear-gradient(180deg,#000 42%,transparent 78%)}
  .elementor-element.elementor-element-618f448f{min-height:max(300px,min(62vw,420px));justify-content:flex-start}
  .elementor-element.elementor-element-1e0a8afb{padding:0 22px 44px!important}
}
</style>
`);

// ---------- hero em tela cheia (layout no estilo do modelo dalmina.net) ----------
// Foto ocupando a tela toda, sombreada à esquerda, texto branco à esquerda, linha com losango,
// dois botões em pílula e um selo redondo à direita. O hero antigo do Elementor fica escondido.
W('71ee35da').removeAttr('id').attr('style', 'display:none!important');
{
  const icoWa = '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-3.9-.5-5.6-1.5l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.6 3.6 0 0 0-1.1 2.7 6.3 6.3 0 0 0 1.3 3.3 14.4 14.4 0 0 0 5.5 4.9c2 .9 2.8 1 3.9.8a3.3 3.3 0 0 0 2.2-1.5 2.7 2.7 0 0 0 .2-1.5c-.1-.2-.3-.3-.6-.4z"/></svg>';
  const icoSeta = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M9 6l6 6-6 6"/></svg>';
  const selo = `<svg class="sl-selo" viewBox="0 0 240 240" role="img" aria-label="Jon Móveis - Contagem/MG">
    <defs>
      <path id="sl-selo-cima" d="M38 120a82 82 0 0 1 164 0"/>
      <path id="sl-selo-baixo" d="M30 120a90 90 0 0 0 180 0"/>
    </defs>
    <circle cx="120" cy="120" r="114" fill="none" stroke="currentColor" stroke-width="2"/>
    <circle cx="120" cy="120" r="104" fill="none" stroke="currentColor" stroke-width=".8" opacity=".7"/>
    <circle cx="120" cy="120" r="66" fill="none" stroke="currentColor" stroke-width=".8" opacity=".7"/>
    <text font-family="Montserrat,sans-serif" font-size="12.5" font-weight="600" letter-spacing="3.2" fill="currentColor"><textPath href="#sl-selo-cima" startOffset="50%" text-anchor="middle">JON MÓVEIS</textPath></text>
    <text font-family="Montserrat,sans-serif" font-size="12.5" font-weight="600" letter-spacing="3.2" fill="currentColor"><textPath href="#sl-selo-baixo" startOffset="50%" text-anchor="middle">CONTAGEM • MG</textPath></text>
    <text x="120" y="88" text-anchor="middle" font-family="Montserrat,sans-serif" font-size="9" letter-spacing="2.5" fill="#e2c08f">HÁ MAIS DE</text>
    <text x="120" y="138" text-anchor="middle" font-family="'Royal Castle',Georgia,serif" font-size="54" fill="currentColor">25</text>
    <text x="120" y="160" text-anchor="middle" font-family="Montserrat,sans-serif" font-size="10" font-weight="600" letter-spacing="2.6" fill="currentColor">ANOS DE</text>
    <text x="120" y="174" text-anchor="middle" font-family="Montserrat,sans-serif" font-size="10" font-weight="600" letter-spacing="2.6" fill="currentColor">TRADIÇÃO</text>
    <circle cx="26" cy="120" r="3" fill="#e2c08f"/><circle cx="214" cy="120" r="3" fill="#e2c08f"/>
  </svg>`;
  W('71ee35da').before(`
<section class="sl-hero" id="inicio" aria-label="Apresentação">
  <div class="sl-hero-in">
    <div class="sl-hero-txt">
      <h1>Móveis planejados sob medida com <span>qualidade</span> e <span>design</span></h1>
      <div class="sl-hero-linha" aria-hidden="true"><i></i></div>
      <p>Projeto e <strong>fabricação própria</strong> de cozinhas, quartos, closets e painéis para a sua casa.</p>
      <div class="sl-hero-btns">
        <a class="sl-hbtn sl-hbtn-cheio" href="${wa()}" target="_blank" rel="noopener">Falar no WhatsApp ${icoWa}</a>
        <a class="sl-hbtn sl-hbtn-contorno" href="#ambientes">Ver ambientes ${icoSeta}</a>
      </div>
    </div>
    ${selo}
  </div>
</section>`);
}
$('head').append(`<style id="sl-hero-tela-cheia">
/* o cabeçalho fica transparente por cima da foto e ganha o fundo escuro ao rolar */
html body{padding-top:0!important}
/* vidro fosco escuro (como o cabeçalho do modelo): translúcido com desfoque do que está atrás */
/* no topo: transparente sobre a foto; o vidro escuro aparece só depois de rolar */
html body .sl-header{background:transparent}
html body .sl-header.sl-rolou{background:radial-gradient(ellipse 45% 260% at 0% 0%,rgba(201,164,106,.16),transparent 70%),rgba(14,13,12,.94);-webkit-backdrop-filter:blur(14px) saturate(140%);backdrop-filter:blur(14px) saturate(140%)}
html body .sl-header:has(.sl-nav.sl-aberto){background:#1f1c19}
.sl-hero{position:relative;min-height:100vh;min-height:100svh;display:flex;align-items:center;overflow:hidden;color:#fff;
  background:#0d0c0b url("img/jon/hero-quarto.webp") 62% center/cover no-repeat}
.sl-hero::before{content:"";position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(90deg,rgba(10,9,8,.88) 0%,rgba(10,9,8,.66) 34%,rgba(10,9,8,.18) 66%,rgba(10,9,8,0) 100%),
             linear-gradient(0deg,rgba(10,9,8,.55) 0%,rgba(10,9,8,0) 32%)}
.sl-hero-in{position:relative;z-index:1;width:100%;max-width:1320px;margin:0 auto;padding:130px 4vw 120px;
  display:flex;align-items:center;justify-content:space-between;gap:48px}
.sl-hero-txt{max-width:640px}
.sl-hero h1{margin:0;font-family:"Royal Castle",Georgia,serif;font-weight:400;text-transform:uppercase;color:#fff;
  font-size:clamp(28px,3vw,44px);line-height:1.15;letter-spacing:.01em;text-shadow:0 2px 24px rgba(0,0,0,.35)}
.sl-hero h1 span{color:#e2c08f}
.sl-hero-linha{position:relative;width:190px;height:1px;margin:28px 0;background:linear-gradient(90deg,rgba(255,255,255,.75),rgba(255,255,255,.15))}
.sl-hero-linha i{position:absolute;left:50%;top:50%;width:9px;height:9px;background:#c9a46a;transform:translate(-50%,-50%) rotate(45deg)}
.sl-hero p{margin:0;max-width:540px;font-family:Montserrat,sans-serif;font-size:17px;line-height:1.65;color:rgba(255,255,255,.88)}
.sl-hero p strong{color:#fff;font-weight:700}
.sl-hero-btns{display:flex;flex-wrap:wrap;gap:14px;margin-top:34px}
.sl-hbtn{display:inline-flex;align-items:center;gap:10px;padding:15px 28px;border-radius:999px;text-decoration:none;
  font-family:Montserrat,sans-serif;font-size:14px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;transition:transform .2s,background .2s,color .2s,box-shadow .2s}
.sl-hbtn svg{width:19px;height:19px;flex-shrink:0}
.sl-hbtn-cheio{background:linear-gradient(180deg,#b8925a,#8a6a3c);color:#fff;box-shadow:0 10px 26px rgba(0,0,0,.45);border:1px solid rgba(226,192,143,.35)}
.sl-hbtn-cheio:hover{transform:translateY(-2px);box-shadow:0 14px 30px rgba(0,0,0,.55)}
.sl-hbtn-contorno{color:#fff;border:1.5px solid rgba(255,255,255,.85);background:rgba(255,255,255,.04)}
.sl-hbtn-contorno:hover{background:#fff;color:#2b2723}
.sl-selo{width:230px;height:auto;flex-shrink:0;color:#fff;align-self:flex-end;margin:0 2vw -10px 0;filter:drop-shadow(0 4px 18px rgba(0,0,0,.35))}
@media (max-width:1024px){
  .sl-selo{width:170px}
  .sl-hero-in{padding:120px 5vw 110px}
}
@media (max-width:767px){
  .sl-hero{align-items:flex-end;background-position:64% center}
  .sl-hero::before{background:linear-gradient(180deg,rgba(10,9,8,.45) 0%,rgba(10,9,8,.35) 28%,rgba(10,9,8,.82) 58%,rgba(10,9,8,.94) 100%)}
  .sl-hero-in{flex-direction:column;align-items:stretch;gap:0;padding:110px 22px 96px}
  .sl-hero h1{font-size:clamp(25px,7vw,30px)}
  .sl-hero-linha{margin:22px 0}
  .sl-hero p{font-size:15.5px}
  .sl-hero-btns{flex-direction:column;align-items:stretch;margin-top:28px}
  .sl-hbtn{justify-content:center}
  .sl-selo{order:-1;align-self:flex-start;width:104px;margin:0 0 22px}
}
</style>
`);

// ---------- 1. ambientes (seção antiga do Elementor; escondida e removida no fim) ----------
list('6ef798d8', ['Ambientes planejados']);
heading('8ae7292', `Inspire-se para ${D('planejar sua casa')}`);
['4c1da37', '60da10a', '93048a5', '6835447', '2aa385e', 'cd11dac', '66e1672', '8da7a64']
  .forEach((id, i) => list(id, [`Ambiente ${String(i + 1).padStart(2, '0')}`]));

// ---------- 2. compromisso (removida mais abaixo) ----------
list('3bbbb11b', ['Compromisso Jon Móveis']);
heading('7f5ddd2c', `${D('Qualidade e design ')} para você e sua família`);
heading('4bcbd447', `Para ${D('você ')}`);
list('61dd36bb', ['Projeto sob medida', 'Fabricação própria', 'Entrega rápida', 'Atendimento direto com quem projeta', 'Transparência do início ao fim']);
heading('3bde9df5', `Para seu ${D('arquiteto ')}`);
list('51d2e3b2', ['Fábrica própria em Contagem/MG', 'Leitura técnica do projeto', 'Acabamento de alto padrão', 'Prazos cumpridos']);

// ---------- 3. escolha (seção antiga; escondida e removida no fim) ----------
list('7c87a8ba', ['A escolha certa para você!']);
heading('2724b11e', `Escolha a ${D('Jon Móveis ')} e você terá…`);
heading('15eef23f', `Fábrica ${D('própria')}`);
text('55de13d8', '<p>Projetamos e fabricamos os seus móveis na nossa própria fábrica.</p>');
heading('350fe13f', `${D('Projeto ')} sob medida`);
text('3b660fe3', '<p>Cada móvel é desenhado para o seu espaço.</p>');
heading('3fbc53e4', `${D('Entrega ')} rápida`);
text('587ddda1', '<p>Agilidade do projeto à instalação.</p>');
heading('34878a70', `${D('Design ')} de interiores`);
text('6400fc02', '<p>Consultoria com designer de interiores.</p>');
heading('1a070a93', `Atendimento ${D('transparente')}`);
text('54138a9f', '<p>Uma relação franca com cada cliente.</p>');
button('7ac22c42', 'Quero um orçamento');

// ---------- 4. faixa "Veja por que escolher" (48c5f8e7) ----------
list('4a619f50', ['Veja por que escolher a Jon Móveis']);
heading('5515ecaf', `Móveis planejados com projeto, ${D('fábrica própria e agilidade')}`);
button('9ca2f20', 'Quero um orçamento');
// tabela comparativa no mesmo desenho da do modelo (Frame-48-1), com o conteúdo da Jon: ferramentas/tabela-jon.html -> img/jon/tabela-comparativa.webp
W('33e1a146').find('picture source').remove();
W('33e1a146').find('img').attr('src', 'img/jon/tabela-comparativa.webp').removeAttr('srcset').removeAttr('sizes')
  .attr('alt', 'Comparativo: móveis prontos, marcenaria comum e Jon Móveis');

// ---------- 5. formulário -> WhatsApp (seção removida mais abaixo) ----------
list('73ca378d', ['Tenha seu orçamento agora mesmo!']);
heading('50950ef1', `Solicite seu ${D('orçamento')} sem compromisso`);
text('2a9a5151', '<p>Conte para a gente qual ambiente você quer planejar e receba o atendimento <strong>direto no WhatsApp</strong>.</p>');
remove('9681c5d');
const form = W('60e87fe').find('form');
form.attr('data-sl-whatsapp', WA_NUM).removeAttr('action');
const sel = form.find('select');
form.find(`label[for="${sel.attr('id')}"]`).text('O que você quer planejar?');
sel.html(['Selecione sua resposta', 'Cozinha', 'Quarto / roupeiro', 'Closet', 'Painel de TV / sala', 'Banheiro', 'Outro ambiente'].map(o => `<option value="${o}">${o}</option>`).join(''));
form.find('button[type="submit"]').removeAttr('disabled').removeAttr('id');

// ---------- 6/7 (seções removidas mais abaixo) ----------
list('675004dc', ['Avaliação dos clientes']);
heading('73e7c77', `Nota ${D('5,0')} no Google`);
text('4d09c8db', '<p>Nota máxima nas avaliações do Google.</p>');
list('146430ca', ['Venha nos visitar']);
heading('429722a9', `Fale com a ${D('Jon Móveis')}`);
text('7575e185', `<p>${END1}, ${END2}</p>`);
button('3232dfff', 'Como chegar', MAPS);

// ---------- 8. depoimentos ----------
list('75accf5', ['Depoimentos de clientes']);
heading('6bbf1770', `Quem planeja com a Jon, ${D('recomenda')}`);
button('4cad72be', 'Quero um orçamento');

// ---------- 9. localização (o card 648d144f é trocado pelo bloco .sl-loc mais abaixo) ----------
heading('3ecf18ff', 'Estamos em <span class="degrade2">Contagem/MG</span>');
text('22e7d159', `<p>${END1}<br>${END2}</p>`);
button('d5026b', 'Como chegar', MAPS);
list('52def9cc', ['Granja Ouro Branco, Contagem/MG']);

// ---------- 10. FAQ (as 7 perguntas do modelo) ----------
list('5ff71d13', ['Tire suas dúvidas agora mesmo!']);
const faq = [
  ['69bf16dd', '3aba3eee', 'Vocês fabricam os próprios móveis?', '<p>Sim! A Jon Móveis tem <strong>fábrica própria em Contagem/MG</strong>, equipada com tecnologia de ponta e uma equipe capacitada. Projetamos e produzimos cada móvel sob medida.</p>'],
  ['66e85e35', '28a14fba', 'Que tipos de móveis vocês fazem?', `<p>Móveis planejados para residências e comércios: cozinhas, quartos, roupeiros, closets, painéis de TV, cristaleiras, banheiros e muito mais. Também oferecemos projeto de interiores e soluções em iluminação, espelhos e vidros. Veja os trabalhos no Instagram <a href="${IG}" target="_blank" rel="noopener">@jonmoveise</a>.</p>`],
  ['1b2b91d5', '1f75fbcb', 'Vocês fazem o projeto do ambiente?', '<p>Sim! Fazemos o estudo do espaço, o desenvolvimento do layout e o desenho dos móveis, com consultoria de designer de interiores, para que tudo fique funcional e do seu jeito.</p>'],
  ['1c519767', 'f3ebc47', 'Como faço um orçamento?', '<p>É só chamar a gente no WhatsApp e contar qual ambiente você quer planejar. Se tiver medidas, fotos ou um projeto, pode mandar também.</p>'],
  ['4c43fbbd', '6b9b373a', 'Vocês atendem na minha cidade?', '<p>Estamos em Contagem/MG. Fale com a gente pelo WhatsApp e informe o seu endereço para conversarmos sobre o atendimento na sua região.</p>'],
  ['5700b792', '326acd94', 'Vocês atendem arquitetos e designers?', '<p>Sim! Recebemos projetos de arquitetos e designers e cuidamos da fabricação e da instalação dos móveis. Fale com a gente pelo WhatsApp.</p>'],
  ['37665ab1', '2c7d20af', 'Qual é o horário de atendimento?', `<p>De segunda a quinta, das 7h às 17h, e na sexta, das 7h às 16h. Pelo WhatsApp <a href="${wa()}" target="_blank" rel="noopener">${TEL_WA}</a> você fala direto com a nossa equipe.</p>`],
];
faq.forEach(([aid, tid, q, a], i) => { W(aid).find('.e-n-accordion-item-title-text').first().text(`0${i + 1} | ${q}`); text(tid, a); });

// ---------- 11/12 (trocados pelo rodapé novo) ----------
list('46678153', ['Não fique com dúvidas']);
heading('686203af', `Ainda tem dúvidas de que a ${D('Jon Móveis ')}é a melhor escolha?`);
text('32c65cb', '<p>Fale agora com a nossa equipe pelo WhatsApp.</p>');
button('20d4eb94', 'Falar no WhatsApp');
text('202016a8', `<p>© 2026 ${NOME}. Todos os direitos reservados.</p>`);
remove('c5a9c6c');

// ---------- cabeçalho ----------
const ancoras = { '5acfb064': 'ambientes', '621dcdd': 'diferenciais', '4a93f1af': 'orcamento', '3855ae2f': 'depoimentos', '3d9f8460': 'localizacao', '7c6c04db': 'duvidas' };
for (const [id, nome] of Object.entries(ancoras)) W(id).attr('id', nome);
// o id "inicio" agora fica na seção .sl-hero nova
// a logo sai do hero: agora ela fica no cabeçalho
W('d9ff268').attr('style', 'display:none!important');
// faixa de logos de condomínios/prefeituras da Faiol: removida a pedido do usuário
remove('3cf7dd6f');
// seção "A escolha certa para você": fundo escuro no lugar do azul do modelo
$('head').append('<style id="sl-escolha-escuro">.elementor-element.elementor-element-621dcdd:not(.elementor-motion-effects-element-type-background), .elementor-element.elementor-element-621dcdd > .elementor-motion-effects-container > .elementor-motion-effects-layer{background-image:linear-gradient(180deg,#161412 0%,#2b2723 100%)!important;background-color:#161412!important}</style>');
// caixa do formulário "Fale com um consultor": escuro no lugar do azul do modelo
$('head').append('<style id="sl-form-escuro">.elementor-element.elementor-element-5ef8ee9:not(.elementor-motion-effects-element-type-background){background-color:#161412!important;background-image:linear-gradient(180deg,#161412 0%,#2b2723 100%)!important}.elementor-element-5ef8ee9 [type=submit],.elementor-element-5ef8ee9 button{color:#161412!important}</style>');
// card do orçamento todo branco (o original sumia em transparência no canto direito) - pedido em 01/12
$("head").append("<style id=\"sl-orc-card-branco\">.elementor-element.elementor-element-51553620:not(.elementor-motion-effects-element-type-background){background-color:#fff!important;background-image:none!important}</style>");
// "Tenha seu orçamento agora mesmo": degradê escuro por cima da foto de fundo, igual ao do hero (pedido em 01/12)
$("head").append("<style id=\"sl-orc-foto-escuro\">.elementor-element.elementor-element-4a93f1af:not(.elementor-motion-effects-element-type-background){background-image:linear-gradient(90deg,rgba(12,11,10,.9) 0%,rgba(12,11,10,.78) 35%,rgba(12,11,10,.55) 70%,rgba(12,11,10,.4) 100%),linear-gradient(0deg,rgba(12,11,10,.45) 0%,rgba(12,11,10,0) 35%),url(\"assets/faiol.com/wp-content/uploads/2026/01/Frame-22-2-scaled-1.webp\")!important}@media (max-width:767px){.elementor-element.elementor-element-4a93f1af:not(.elementor-motion-effects-element-type-background){background-image:linear-gradient(180deg,rgba(12,11,10,.75) 0%,rgba(12,11,10,.5) 45%,rgba(12,11,10,.2) 75%,rgba(12,11,10,.45) 100%),url(\"assets/faiol.com/wp-content/uploads/2026/01/Frame-22-2-scaled-1.webp\")!important}}</style>");
// card "Estamos em Contagem/MG": escuro translúcido no lugar do azul do modelo
$('head').append('<style id="sl-contagem-escuro">.elementor-element.elementor-element-648d144f:not(.elementor-motion-effects-element-type-background){background-color:transparent!important;background-image:linear-gradient(180deg,rgba(22,20,18,.92) 0%,rgba(43,39,35,.92) 100%)!important}.elementor-element-648d144f a[href^="tel:"]{color:#e2c08f;text-decoration:none;font-weight:600}.elementor-element-648d144f a[href^="tel:"]:hover{text-decoration:underline}</style>');
$('head').append('<style id="sl-sem-logos">/* sem a faixa de logos, sobrava um vão entre os ambientes e o "Compromisso" */.elementor-element-4536a33c{margin-top:-45px}@media (max-width:767px){.elementor-element-4536a33c{margin-top:-60px}}</style>');
W('1fee3ffa').attr('style', 'display:none!important');
const menu = [['#ambientes', 'Ambientes'], ['#diferenciais', 'Diferenciais'], ['#depoimentos', 'Depoimentos'], ['#localizacao', 'Localização'], ['#duvidas', 'Dúvidas']];
$('body').prepend(`
<header class="sl-header" id="sl-header">
  <div class="sl-header-in">
    <a class="sl-header-logo" href="#inicio" aria-label="Jon Móveis - início">${LOGO_JON}</a>
    <nav class="sl-nav" id="sl-nav" aria-label="Menu principal">
      ${menu.map(([h, t]) => `<a href="${h}">${t}</a>`).join('\n      ')}
      <a class="sl-nav-orc" href="${wa()}" target="_blank" rel="noopener">Orçamento</a>
    </nav>
    <a class="sl-header-cta" href="${wa()}" target="_blank" rel="noopener">
      <svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-3.9-.5-5.6-1.5l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7 0a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.6 3.6 0 0 0-1.1 2.7 6.3 6.3 0 0 0 1.3 3.3 14.4 14.4 0 0 0 5.5 4.9c2 .9 2.8.9 3.9.8a3.3 3.3 0 0 0 2.2-1.5 2.7 2.7 0 0 0 .2-1.5c-.1-.2-.3-.3-.8-.5z"/></svg>
      <span>Fale conosco</span>
    </a>
    <button class="sl-burger" id="sl-burger" type="button" aria-label="Abrir menu" aria-expanded="false" aria-controls="sl-nav"><span></span><span></span><span></span></button>
  </div>
</header>
<style id="sl-header-css">
html{scroll-behavior:smooth}
[id="inicio"],[id="ambientes"],[id="diferenciais"],[id="orcamento"],[id="depoimentos"],[id="localizacao"],[id="duvidas"]{scroll-margin-top:84px}
body{padding-top:84px!important}
.sl-header{position:fixed;top:0;left:0;right:0;z-index:1000;background:#161412 linear-gradient(180deg,#161412 0%,#2b2723 100%);
  border-bottom:0;transition:background .25s;font-family:Montserrat,sans-serif}
.sl-header.sl-rolou{box-shadow:none}
.sl-header-in{max-width:1320px;margin:0 auto;height:84px;padding:0 4vw;display:flex;align-items:center;gap:32px}
.sl-header-logo{display:flex;align-items:center;flex-shrink:0}
/* logotipo Jon Móveis (HTML): ícone dourado + nome em Royal Castle */
.jm-logo{display:inline-flex;align-items:center;gap:12px;color:#e2c08f;text-decoration:none;line-height:1}
.jm-ico{width:38px;height:38px;flex-shrink:0;color:#d9b27c}
.jm-logo-txt{display:flex;flex-direction:column;gap:5px}
.jm-logo-txt b{font-family:"Royal Castle",Georgia,serif;font-weight:400;font-size:24px;letter-spacing:.04em;text-transform:uppercase;color:#fff}
.jm-logo-txt small{font-family:Montserrat,sans-serif;font-size:9.5px;font-weight:600;letter-spacing:.32em;text-transform:uppercase;color:#d9b27c}
.sl-nav{display:flex;align-items:center;gap:30px;margin-left:auto}
.sl-nav a{color:#f5efe6;text-decoration:none;font-size:14px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;position:relative;padding:6px 0}
.sl-nav a::after{content:"";position:absolute;left:0;right:0;bottom:0;height:1.5px;background:#c9a46a;transform:scaleX(0);transform-origin:left;transition:transform .25s}
.sl-nav a:hover::after,.sl-nav a.sl-ativo::after{transform:scaleX(1)}
.sl-nav .sl-nav-orc{display:none}
.sl-header-cta{display:inline-flex;align-items:center;gap:10px;flex-shrink:0;padding:12px 22px;border-radius:999px;text-decoration:none;
  background:linear-gradient(90deg,#d9b27c,#f3dcb8);color:#161412;font-weight:700;font-size:13px;letter-spacing:.08em;text-transform:uppercase;
  box-shadow:0 6px 18px rgba(201,164,106,.35);transition:transform .2s,box-shadow .2s}
.sl-header-cta:hover{transform:translateY(-1px);box-shadow:0 10px 24px rgba(201,164,106,.45)}
.sl-header-cta svg{width:20px;height:20px}
.sl-burger{display:none;margin-left:8px;width:44px;height:44px;border:0;background:transparent;cursor:pointer;padding:10px;flex-direction:column;justify-content:space-between}
.sl-burger span{display:block;height:2px;background:#f5efe6;border-radius:2px;transition:transform .25s,opacity .25s}
.sl-burger[aria-expanded="true"] span:nth-child(1){transform:translateY(10px) rotate(45deg)}
.sl-burger[aria-expanded="true"] span:nth-child(2){opacity:0}
.sl-burger[aria-expanded="true"] span:nth-child(3){transform:translateY(-10px) rotate(-45deg)}
@media (max-width:1100px){ .sl-nav{gap:20px} .sl-nav a{font-size:13px} }
@media (max-width:1024px){
  body{padding-top:72px!important}
  .sl-header-in{height:72px;gap:12px}
  .jm-ico{width:32px;height:32px}
  .jm-logo-txt b{font-size:20px}
  .jm-logo-txt small{font-size:8.5px;letter-spacing:.26em}
  .sl-burger{display:flex}
  .sl-header-cta{margin-left:auto;padding:10px 14px}
  .sl-nav{position:absolute;top:100%;left:0;right:0;margin:0;flex-direction:column;align-items:stretch;gap:0;padding:8px 6vw 20px;
    background:#161412 linear-gradient(180deg,#161412 0%,#2b2723 100%);box-shadow:0 18px 30px rgba(0,0,0,.35);display:none}
  .sl-nav.sl-aberto{display:flex}
  .sl-nav a{padding:16px 0;border-bottom:1px solid rgba(245,239,230,.1);font-size:15px}
  .sl-nav a::after{display:none}
  .sl-nav .sl-nav-orc{display:block;color:#e2c08f;border-bottom:0}
  [id="inicio"],[id="ambientes"],[id="diferenciais"],[id="orcamento"],[id="depoimentos"],[id="localizacao"],[id="duvidas"]{scroll-margin-top:72px}
}
@media (max-width:520px){
  .sl-header-cta span{display:none}
  .sl-header-cta{width:44px;height:44px;padding:0;justify-content:center}
  .jm-logo{gap:10px}
  .jm-ico{width:30px;height:30px}
  .jm-logo-txt b{font-size:18px}
}
</style>
`);

// ---------- faixas cruzadas (letreiro) logo abaixo do hero ----------
const ICONE = '<svg class="sl-fx-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10v7H7zM6 10h12v3H6zM7 13v8M17 13v8M7 17h10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/></svg>';
const frases = [['Móveis ', 'planejados'], ['', 'Fábrica', ' própria'], ['Projeto ', 'sob medida'], ['Entrega ', 'rápida'], ['Nota ', '5,0', ' no Google'], ['Design de ', 'interiores']];
const item = ([a, b, c = '']) => `<span class="sl-fx-item">${a}<b>${b}</b>${c}</span>${ICONE}`;
const trilha = (lista) => { const um = lista.map(item).join(''); return `<div class="sl-fx-trilha">${um}${um}${um}${um}</div>`; };
W('71ee35da').after(`
<div class="sl-faixas" aria-label="Móveis planejados, fábrica própria, projeto sob medida, entrega rápida, nota 5,0 no Google, design de interiores">
  <div class="sl-faixa sl-faixa-tras" aria-hidden="true">${trilha([...frases].reverse())}</div>
  <div class="sl-faixa sl-faixa-frente" aria-hidden="true">${trilha(frases)}</div>
</div>
<style id="sl-faixas-css">
/* altura zero: as faixas ficam sobre a divisa entre o hero e a seção seguinte, sem ocupar espaço */
.sl-faixas{position:relative;height:0;overflow:visible;margin:0;z-index:20;pointer-events:none}
.sl-faixa{position:absolute;left:-5%;width:110%;top:0;padding:15px 0;overflow:hidden;white-space:nowrap;
  font-family:Montserrat,sans-serif;font-size:15px;letter-spacing:.06em;text-transform:uppercase;line-height:1}
.sl-faixa-tras{background:#161412;color:rgba(255,255,255,.55);transform:translateY(-50%) rotate(2.2deg)}
.sl-faixa-frente{background:#2b2723;color:#f5efe6;transform:translateY(-50%) rotate(-2deg);box-shadow:0 10px 30px rgba(0,0,0,.3)}
.sl-fx-trilha{display:inline-flex;align-items:center;animation:sl-fx 45s linear infinite;will-change:transform}
.sl-faixa-tras .sl-fx-trilha{animation-direction:reverse;animation-duration:55s}
.sl-fx-item{padding:0 22px}
.sl-fx-item b{font-weight:700}
.sl-faixa-frente .sl-fx-item b{color:#e2c08f}
.sl-fx-ico{width:18px;height:18px;flex-shrink:0;color:#c9a46a}
@keyframes sl-fx{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@media (max-width:767px){
  .sl-faixa-tras{transform:translateY(-50%) rotate(5deg)}
  .sl-faixa-frente{transform:translateY(-50%) rotate(-4.5deg)}
  .sl-faixa{font-size:12px;padding:11px 0}
  .sl-fx-item{padding:0 14px}
  .sl-fx-ico{width:15px;height:15px}
}
@media (prefers-reduced-motion:reduce){.sl-fx-trilha{animation:none}}
</style>
`);

// ---------- seção abaixo do hero: mosaico de categorias (formato da referência enviada) ----------
// Título à esquerda + texto à direita, e um mosaico: card alto à esquerda, card largo em cima
// e dois menores embaixo, cada um com etiqueta em pílula e seta redonda. A seção antiga fica escondida.
W('5acfb064').removeAttr('id').attr('style', 'display:none!important');
{
  const seta = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M7 17L17 7M9 7h8v8"/></svg>';
  const card = (cls, img, alt, rotulo, pos = 'center') =>
    `<a class="sl-amb-card ${cls}" href="${wa(`Olá! Vim pelo site e quero um orçamento de ${rotulo.toLowerCase()}.`)}" target="_blank" rel="noopener" aria-label="${rotulo} - falar no WhatsApp">
      <img src="${img}" alt="${alt}" loading="lazy" style="object-position:${pos}">
      <span class="sl-amb-seta">${seta}</span>
      <span class="sl-amb-rotulo">${rotulo}</span>
    </a>`;
  W('5acfb064').before(`
<section class="sl-amb" id="ambientes" aria-labelledby="sl-amb-titulo">
  <div class="sl-amb-in">
    <div class="sl-amb-topo">
      <div>
        <p class="sl-amb-olho"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5 3h3v14h11v3H5z" opacity=".35"/><path fill="currentColor" d="M9 3h3v11h7v3H9z"/></svg>Nossos ambientes</p>
        <h2 id="sl-amb-titulo">Ambientes planejados que ${D('combinam')} com você</h2>
      </div>
      <p class="sl-amb-desc">Da cozinha ao closet, cada móvel é desenhado para o seu espaço e fabricado na nossa fábrica em Contagem.</p>
    </div>
    <div class="sl-amb-grade">
      ${card('sl-amb-alto', 'img/jon/amb-painel.webp', 'Painel de TV ripado em madeira com rack suspenso', 'Salas e painéis', '50% 45%')}
      ${card('sl-amb-largo', 'img/jon/amb-cozinha.webp', 'Cozinha planejada em L com bancada de granito preto', 'Cozinhas', '50% 55%')}
      ${card('sl-amb-a', 'img/jon/amb-closet.webp', 'Closet com portas de vidro e perfis pretos', 'Closets', '50% 50%')}
      ${card('sl-amb-b', 'img/jon/amb-quarto.webp', 'Quarto com painel, escrivaninha e nichos em grafite', 'Quartos', '50% 50%')}
    </div>
  </div>
</section>`);
}
$('head').append(`<style id="sl-amb-css">
.sl-amb{background:#f4f2ef;padding:120px 0 40px;font-family:Montserrat,sans-serif}
.sl-amb-in{max-width:1360px;margin:0 auto;padding:0 4vw}
.sl-amb-topo{display:flex;align-items:flex-end;justify-content:space-between;gap:56px;margin-bottom:52px}
.sl-amb-olho{display:flex;align-items:center;gap:9px;margin:0 0 18px;font-size:15px;font-weight:500;color:#1f1c19;letter-spacing:.02em}
.sl-amb-olho svg{width:19px;height:19px;color:#8a6a3c}
/* títulos na tipografia do site: Royal Castle em maiúsculas, destaque em degradê dourado (.degrade) */
.sl-amb h2,.sl-dq h2{margin:0;font-family:"Royal Castle",sans-serif;font-weight:400;text-transform:uppercase;color:#161412;
  font-size:clamp(32px,3.6vw,54px);line-height:1.1;letter-spacing:normal}
.sl-amb-desc{max-width:430px;margin:0 0 8px;font-size:17px;line-height:1.65;color:#6b5f5a}
.sl-amb-grade{display:grid;grid-template-columns:1.12fr 1fr 1fr;grid-template-rows:310px 310px;gap:18px}
.sl-amb-alto{grid-column:1;grid-row:1 / span 2}
.sl-amb-largo{grid-column:2 / span 2;grid-row:1}
.sl-amb-card{position:relative;display:block;overflow:hidden;border-radius:26px;background:#d9d2cb;text-decoration:none;isolation:isolate}
.sl-amb-card img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .6s cubic-bezier(.2,.7,.2,1)}
.sl-amb-card::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(10,9,8,.28),rgba(10,9,8,0) 40%);pointer-events:none}
.sl-amb-card:hover img{transform:scale(1.05)}
.sl-amb-seta{position:absolute;top:18px;right:18px;z-index:1;width:44px;height:44px;border-radius:50%;background:#fff;color:#1f1c19;
  display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(0,0,0,.12);transition:background .25s,color .25s}
.sl-amb-seta svg{width:19px;height:19px}
.sl-amb-card:hover .sl-amb-seta{background:#8a6a3c;color:#fff}
.sl-amb-rotulo{position:absolute;left:18px;bottom:18px;z-index:1;padding:11px 20px;border-radius:999px;background:#fff;color:#161412;
  font-size:15.5px;font-weight:600;box-shadow:0 4px 14px rgba(0,0,0,.12)}
.sl-amb-card:focus-visible{outline:3px solid #c9a46a;outline-offset:3px}
@media (max-width:1024px){
  .sl-amb{padding:110px 0 30px}
  .sl-amb-grade{grid-template-rows:250px 250px}
}
@media (max-width:767px){
  .sl-amb{padding:100px 0 24px}
  .sl-amb-in{padding:0 18px}
  .sl-amb-topo{flex-direction:column;align-items:flex-start;gap:16px;margin-bottom:26px}
  .sl-amb-desc{max-width:none;margin:0}
  .sl-amb-grade{grid-template-columns:1fr 1fr;grid-template-rows:380px 230px 210px;gap:12px}
  .sl-amb-alto{grid-column:1 / span 2;grid-row:1}
  .sl-amb-largo{grid-column:1 / span 2;grid-row:2}
  .sl-amb-a{grid-column:1;grid-row:3}
  .sl-amb-b{grid-column:2;grid-row:3}
  .sl-amb-card{border-radius:18px}
  .sl-amb-rotulo{font-size:13.5px;padding:8px 14px;left:12px;bottom:12px}
  .sl-amb-seta{width:38px;height:38px;top:12px;right:12px}
  .sl-amb-desc{font-size:16px}
}
/* a seção seguinte tinha sido puxada para cima por causa da faixa de logos; com o mosaico não precisa */
html body .elementor-element.elementor-element-4536a33c{margin-top:0!important}
</style>
`);

// ---------- destaques: carrossel de produtos logo abaixo do mosaico (formato da referência enviada) ----------
// Sem preços (o cliente não informou): no lugar do preço vai o tipo de peça; o botão pede orçamento no WhatsApp.
{
  // (01/12) projetos reais do catálogo do WhatsApp da Jon Móveis
  const produtos = [
    ['img/jon/dq-quarto-casal.webp', 'Quarto com painel canaletado', 'Quarto de casal', '', '50% 60%'],
    ['img/jon/dq-cozinha-tv.webp', 'Cozinha e painel de TV integrados', 'Apartamento Lourdes', '', '50% 50%'],
    ['img/jon/dq-painel.webp', 'Painel de TV com rack suspenso', 'Sala de estar', '', '50% 50%'],
    ['img/jon/dq-adega.webp', 'Adega e estante com ripado', 'Sala', '', '50% 55%'],
    ['img/jon/dq-cozinha.webp', 'Cozinha planejada com ilha', 'Apartamento Eldorado', '', '55% 55%'],
    ['img/jon/dq-quarto-rock.webp', 'Quarto com tema rock', 'Quarto de adolescente', '', '50% 50%'],
    ['img/jon/dq-closet.webp', 'Closet com portas de vidro', 'Closet', '', '50% 55%'],
    ['img/jon/dq-banheiro.webp', 'Gabinete com cuba de apoio', 'Banheiro', '', '50% 55%'],
  ];
  const coracao = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  const cards = produtos.map(([img, nome, tipo, desc, pos]) => `
      <article class="sl-dq-card">
        <img src="${img}" alt="${nome}" loading="lazy" style="object-position:${pos}">
        <div class="sl-dq-info">
          <div class="sl-dq-txt">
            <p class="sl-dq-tipo">${tipo}</p>
            <h3>${nome}</h3>
          </div>
          <a class="sl-dq-btn" href="${wa(`Olá! Vim pelo site e quero um orçamento de um projeto parecido com: ${nome}.`)}" target="_blank" rel="noopener" aria-label="Pedir orçamento: ${nome}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
        </div>
      </article>`).join('');
  $('.sl-amb').after(`
<section class="sl-dq" id="destaques" aria-labelledby="sl-dq-titulo">
  <div class="sl-dq-topo">
    <div>
      <p class="sl-amb-olho"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5 3h3v14h11v3H5z" opacity=".35"/><path fill="currentColor" d="M9 3h3v11h7v3H9z"/></svg>Projetos realizados</p>
      <h2 id="sl-dq-titulo">Projetos ${D('entregues')},<br>feitos na nossa fábrica</h2>
    </div>
    <div class="sl-dq-ctrl">
      <a class="sl-dq-todos" href="${IG}" target="_blank" rel="noopener">Ver todos <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
      <button class="sl-dq-nav" type="button" data-dir="-1" aria-label="Anteriores"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <button class="sl-dq-nav" type="button" data-dir="1" aria-label="Próximos"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    </div>
  </div>
  <div class="sl-dq-trilha" tabindex="0" aria-label="Projetos realizados (role para os lados)">${cards}
  </div>
</section>`);
}
$('head').append(`<style id="sl-dq-css">
.sl-dq{background:#f4f2ef;padding:70px 0 90px;font-family:Montserrat,sans-serif;overflow:hidden}
.sl-dq-topo{max-width:1360px;margin:0 auto 52px;padding:0 4vw;display:flex;align-items:flex-end;justify-content:space-between;gap:32px}
.sl-dq-ctrl{display:flex;align-items:center;gap:10px;flex-shrink:0;margin-bottom:6px}
.sl-dq-todos{display:inline-flex;align-items:center;gap:9px;padding:14px 26px;border:1.5px solid #1f1c19;border-radius:999px;color:#161412;text-decoration:none;font-size:15px;font-weight:600;transition:background .2s,color .2s}
.sl-dq-todos svg{width:17px;height:17px}
.sl-dq-todos:hover{background:#1f1c19;color:#fff}
.sl-dq-nav{width:52px;height:52px;border-radius:50%;border:1px solid rgba(22,20,18,.18);background:#fff;color:#161412;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:background .2s,color .2s,opacity .2s}
.sl-dq-nav svg{width:21px;height:21px}
.sl-dq-nav:hover{background:#1f1c19;color:#fff}
.sl-dq-nav:disabled{opacity:.35;cursor:default;background:#fff;color:#161412}
.sl-dq-trilha{--lado:max(4vw,calc((100vw - 1360px) / 2 + 4vw));display:flex;gap:18px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;
  padding:4px var(--lado) 10px;scroll-padding:0 var(--lado);scrollbar-width:none;-webkit-overflow-scrolling:touch}
.sl-dq-trilha::-webkit-scrollbar{display:none}
.sl-dq-trilha:focus-visible{outline:2px solid #c9a46a;outline-offset:-2px}
.sl-dq-card{position:relative;flex:0 0 340px;height:480px;border-radius:26px;overflow:hidden;scroll-snap-align:start;background:#161412;isolation:isolate}
.sl-dq-card img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;transition:transform .6s cubic-bezier(.2,.7,.2,1)}
.sl-dq-card:hover img{transform:scale(1.05)}
.sl-dq-card::after{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(0deg,rgba(10,9,8,.92) 0%,rgba(10,9,8,.55) 38%,rgba(10,9,8,0) 62%)}
.sl-dq-fav{position:absolute;z-index:2;top:16px;right:16px;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.55);background:rgba(255,255,255,.18);
  -webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}
.sl-dq-fav svg{width:18px;height:18px}
.sl-dq-fav[aria-pressed="true"]{background:#fff;color:#b8925a}
.sl-dq-fav[aria-pressed="true"] path{fill:currentColor}
.sl-dq-info{position:absolute;z-index:2;left:0;right:0;bottom:0;padding:22px;color:#fff}
.sl-dq-info h3{margin:0 0 12px;font-family:Montserrat,sans-serif;font-size:20px;font-weight:600;line-height:1.25;color:#fff;text-transform:none}
.sl-dq-linha{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:0 0 8px}.sl-dq-linha > *{white-space:nowrap}
.sl-dq-pill{padding:5px 12px;border:1px solid rgba(255,255,255,.5);border-radius:999px;font-size:13px;color:rgba(255,255,255,.9)}
.sl-dq-linha strong{font-size:15.5px;font-weight:700;color:#e2c08f}
.sl-dq-desc{margin:0 0 18px;font-size:14px;line-height:1.45;color:rgba(255,255,255,.72)}
.sl-dq-btn{display:block;text-align:center;padding:14px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.45);background:rgba(255,255,255,.12);
  -webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);color:#fff;text-decoration:none;font-size:15px;font-weight:600;transition:background .2s,color .2s}
.sl-dq-btn:hover{background:#fff;color:#161412}
/* (01/12) card mais limpo: sem coração, sem descrição e sem linha de preço; tipo pequeno + nome + botão redondo */
html body .sl-dq-card::after{background:linear-gradient(0deg,rgba(10,9,8,.82) 0%,rgba(10,9,8,.35) 26%,rgba(10,9,8,0) 46%)}
html body .sl-dq-info{display:flex;align-items:flex-end;justify-content:space-between;gap:14px;padding:22px 22px 24px}
.sl-dq-txt{min-width:0}
.sl-dq-tipo{margin:0 0 6px;font-size:11.5px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#e2c08f}
html body .sl-dq-info h3{margin:0;font-size:19px;font-weight:600;line-height:1.25}
html body .sl-dq-btn{flex:0 0 46px;width:46px;height:46px;padding:0;display:flex;align-items:center;justify-content:center;border-radius:50%;border:0;
  background:#fff;color:#161412;-webkit-backdrop-filter:none;backdrop-filter:none;box-shadow:0 6px 18px rgba(0,0,0,.25)}
html body .sl-dq-btn svg{width:19px;height:19px;transition:transform .25s}
html body .sl-dq-btn:hover{background:#c9a46a;color:#161412}
html body .sl-dq-btn:hover svg{transform:translate(2px,-2px)}
html body .sl-dq-btn:focus-visible{outline:2px solid #e2c08f;outline-offset:3px}
@media (max-width:767px){
  html body .sl-dq-info{padding:18px 18px 20px}
  html body .sl-dq-info h3{font-size:17px}
  html body .sl-dq-btn{flex-basis:42px;width:42px;height:42px}
}
@media (max-width:767px){
  .sl-dq{padding:50px 0 64px}
  .sl-dq-topo{flex-direction:column;align-items:flex-start;gap:20px;padding:0 18px;margin-bottom:26px}
  .sl-dq-trilha{--lado:18px;gap:10px}
  .sl-dq-card{flex-basis:290px;height:430px}
  .sl-dq-info{padding:18px}
  .sl-dq-info h3{font-size:18px}
}
</style>
`);

// seção "Compromisso" do modelo: removida a pedido do usuário (01/12)
remove('4536a33c');
// ---------- acabamento da base do hero (no lugar das faixas, pedido do usuário em 01/12) ----------
// Uma "aba" da cor da seção seguinte sobe no meio da base do hero, com um ícone de mouse que leva aos ambientes.
$('.sl-faixas').remove();
// (01/12) a aba central foi trocada por uma onda: base quase reta à esquerda que sobe numa curva suave à direita
$('.sl-hero').append(`
  <svg class="sl-hero-onda" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 80V66H960C1060 66 1092 18 1196 16H1440V80Z"/></svg>`);
$('head').append(`<style id="sl-hero-onda-css">
.sl-hero-onda{position:absolute;left:0;right:0;bottom:-1px;z-index:2;display:block;width:100%;height:80px;fill:#f4f2ef;pointer-events:none}
.sl-amb{padding-top:80px}
@media (max-width:1024px){.sl-amb{padding-top:72px}.sl-hero-onda{height:60px}}
@media (max-width:767px){.sl-amb{padding-top:52px}.sl-hero-onda{height:40px}}
</style>
`);

// ---------- "A escolha certa para você" no formato da referência de 01/12 (grade de cards brancos) ----------
// Selo + título à esquerda, selo "Nota 5,0 no Google" com foto à direita, e 6 cards em grade 3x2 com ícone escuro,
// título, texto e linhas decorativas embaixo. Fundo branco (regra do site). A seção antiga (621dcdd) fica escondida.
W('621dcdd').removeAttr('id').attr('style', 'display:none!important');
{
  const escudo = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5.5c0 4.4-3 8.3-7 9.5-4-1.2-7-5.1-7-9.5V6z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M8.8 12.2l2.2 2.2 4.3-4.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  // (01/12) diferenciais tirados do "Quem somos", da missão e das avaliações reais da Jon Móveis no Google
  const itens = [
    ['Fábrica própria <br>em Contagem', 'Uma estrutura ampla, com <strong>tecnologia de ponta</strong> e uma equipe capacitada, para produzir cada móvel com precisão.'],
    ['Projeto <br>sob medida', 'Estudo do espaço, layout e desenho dos móveis para que <strong>cada centímetro</strong> seja bem aproveitado, com estética e funcionalidade.'],
    ['Design de <br>interiores', 'Consultoria com <strong>designer de interiores</strong> e formação em arquitetura para transformar as suas ideias em um projeto completo.'],
    ['Entrega <br>rápida', 'Agilidade do projeto à instalação, com <strong>pontualidade</strong>, um ponto que os nossos clientes fazem questão de destacar.'],
    ['Transparência <br>e sinceridade', 'Uma relação <strong>franca</strong> com cada cliente, com soluções que atendem ao que você precisa sem prejudicar o seu espaço.'],
    ['Iluminação, <br>espelhos e vidros', 'Soluções completas para o ambiente: <strong>iluminação</strong>, espelhos e vidros integrados aos móveis planejados.'],
  ];
  W('621dcdd').before(`
<section class="sl-dif" id="diferenciais" aria-labelledby="sl-dif-titulo">
  <div class="sl-dif-in">
    <div class="sl-dif-topo">
      <div>
        <p class="sl-dif-selo">A escolha certa para você</p>
        <h2 id="sl-dif-titulo">Escolha a ${D('Jon Móveis')} e tenha o projeto completo</h2>
        <p class="sl-dif-desc">Do desenho à instalação, móveis planejados que transformam ambientes em espaços únicos e acolhedores.</p>
      </div>
      <div class="sl-dif-destaque" aria-hidden="true">
        <span class="sl-dif-pilula"><b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.5 5.2 5.7.8-4.1 4 1 5.6L12 16.5l-5.1 2.7 1-5.6-4.1-4 5.7-.8z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg></b>Nota 5,0 no Google</span>
        <span class="sl-dif-foto"><span class="sl-dif-foto-corte"><img src="img/jon/dif-recorte.webp" alt="" width="480" height="665" loading="lazy"></span><em class="sl-dif-marca">JM</em><i>${escudo}</i></span>
      </div>
    </div>
    <ul class="sl-dif-grade">${itens.map(([t, d]) => `
      <li class="sl-dif-card">
        <span class="sl-dif-ico">${escudo}</span>
        <h3>${t}</h3>
        <p>${d}</p>
        <span class="sl-dif-linhas" aria-hidden="true"><i></i><i></i></span>
      </li>`).join('')}
    </ul>
  </div>
</section>`);
}
$('head').append(`<style id="sl-dif-css">
.sl-dif{position:relative;padding:100px 4vw 110px;background:#fff;font-family:Montserrat,sans-serif;color:#161412}
.sl-dif-in{max-width:1180px;margin:0 auto}
.sl-dif-topo{display:flex;align-items:flex-end;justify-content:space-between;gap:40px;margin-bottom:44px}
.sl-dif-selo{display:inline-block;margin:0 0 20px;padding:7px 14px;border-radius:8px;background:#fff;border:1px solid rgba(22,20,18,.12);
  box-shadow:0 4px 14px rgba(22,20,18,.06);font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#161412}
.sl-dif h2{margin:0 0 16px;max-width:760px;text-wrap:balance;font-family:"Royal Castle",sans-serif;font-weight:400;text-transform:uppercase;color:#161412;font-size:clamp(30px,3.2vw,46px);line-height:1.12}
.sl-dif-desc{margin:0;max-width:460px;font-size:15.5px;line-height:1.65;color:#6b5f5a}
.sl-dif-destaque{position:relative;display:flex;align-items:center;flex-shrink:0;padding:0 8px 10px 0}
.sl-dif-destaque::before{content:"";position:absolute;inset:-30px -40px -10px -60px;z-index:0;pointer-events:none;
  background-image:linear-gradient(rgba(22,20,18,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(22,20,18,.05) 1px,transparent 1px);background-size:88px 88px;
  -webkit-mask-image:radial-gradient(ellipse at center,#000 30%,transparent 75%);mask-image:radial-gradient(ellipse at center,#000 30%,transparent 75%)}
.sl-dif-pilula{position:relative;z-index:3;display:inline-flex;align-items:center;gap:16px;margin:70px -40px 0 0;padding:16px 30px 16px 18px;border-radius:18px;background:#fff;
  border:1px solid rgba(22,20,18,.08);box-shadow:0 18px 40px rgba(22,20,18,.10);font-size:19px;font-weight:500;color:#161412;white-space:nowrap}
.sl-dif-pilula b{display:flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:10px;border:1px solid rgba(201,164,106,.55);color:#b58a4c}
.sl-dif-pilula svg{width:20px;height:20px}
.sl-dif-foto{position:relative;z-index:2;display:block;width:290px;height:280px}
.sl-dif-foto::before{content:"";position:absolute;left:0;right:0;bottom:0;height:180px;border-radius:20px;background:linear-gradient(135deg,#b8925a 0%,#2b2723 60%,#161412 100%);box-shadow:0 22px 44px rgba(22,20,18,.22)}
.sl-dif-foto-corte{position:absolute;inset:0;clip-path:inset(-80px 0 0 0 round 0 0 20px 20px)}
.sl-dif-foto img{position:absolute;bottom:0;left:50%;transform:translateX(-50%);height:282px;width:auto;max-width:none;display:block}
.sl-dif-marca{position:absolute;z-index:3;left:18px;top:78px;width:44px;height:44px;border-radius:50%;background:#2b2723;border:3px solid #fff;box-shadow:0 8px 18px rgba(22,20,18,.2);
  display:flex;align-items:center;justify-content:center;font-family:"Royal Castle",serif;font-style:normal;font-size:15px;letter-spacing:.02em;color:#e2c08f}
.sl-dif-foto i{position:absolute;z-index:3;right:-12px;bottom:-12px;width:42px;height:42px;border-radius:50%;background:#2b2723;color:#e2c08f;border:3px solid #fff;box-shadow:0 8px 18px rgba(22,20,18,.2);display:flex;align-items:center;justify-content:center}
.sl-dif-foto i svg{width:18px;height:18px}
.sl-dif-grade{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
.sl-dif-card{position:relative;display:flex;flex-direction:column;padding:32px 30px 28px;border-radius:18px;background:linear-gradient(180deg,#fff 0%,#fbf9f8 100%);
  border:1px solid rgba(22,20,18,.07);box-shadow:0 14px 34px rgba(22,20,18,.07);transition:transform .25s,box-shadow .25s}
.sl-dif-card:hover{transform:translateY(-4px);box-shadow:0 20px 44px rgba(22,20,18,.12)}
.sl-dif-ico{width:44px;height:44px;border-radius:50%;background:linear-gradient(180deg,#b8925a,#8a6a3c);color:#fff;display:flex;align-items:center;justify-content:center;margin-bottom:34px;box-shadow:0 6px 16px rgba(138,106,60,.3)}
.sl-dif-ico svg{width:22px;height:22px}
.sl-dif-card h3{margin:0 0 14px;font-family:Montserrat,sans-serif;font-size:21px;font-weight:500;line-height:1.25;color:#161412;text-transform:none}
.sl-dif-card p{margin:0 0 30px;font-size:14px;line-height:1.65;color:#4a3f3b;flex:1}
.sl-dif-card p strong{color:#161412;font-weight:600}
.sl-dif-linhas{display:flex;justify-content:space-between;gap:20px}
.sl-dif-linhas i{height:2px;border-radius:2px;background:#b8925a;opacity:.75}
.sl-dif-linhas i:first-child{flex:0 0 62%}
.sl-dif-linhas i:last-child{flex:0 0 18%}
@media (max-width:1024px){.sl-dif-grade{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:767px){
  .sl-dif{padding:70px 18px 80px}
  .sl-dif-topo{flex-direction:column;align-items:flex-start;gap:26px;margin-bottom:30px}
  .sl-dif-destaque{align-self:center;padding:0 12px 10px 0;max-width:100%}
  .sl-dif-foto{width:168px;height:196px}
  .sl-dif-foto::before{height:128px;border-radius:16px}
  .sl-dif-foto-corte{clip-path:inset(-60px 0 0 0 round 0 0 16px 16px)}
  .sl-dif-foto img{height:198px}
  .sl-dif-marca{left:12px;top:56px;width:36px;height:36px;font-size:12px}
  .sl-dif-foto i{width:36px;height:36px;right:-10px;bottom:-10px}
  .sl-dif-foto i svg{width:15px;height:15px}
  .sl-dif-pilula{font-size:13px;gap:9px;padding:9px 14px 9px 9px;margin:56px -30px 0 0;border-radius:14px}
  .sl-dif-pilula b{width:32px;height:32px;border-radius:8px}
  .sl-dif-pilula svg{width:16px;height:16px}
  .sl-dif-grade{grid-template-columns:1fr;gap:14px}
  .sl-dif-card{padding:26px 22px 22px}
  .sl-dif-ico{margin-bottom:22px}
  .sl-dif-card h3 br{display:none}
}
</style>
`);

// ---------- hero no formato da imagem enviada em 01/12 (sala de jantar à noite, teto escuro) ----------
// Texto e botões centralizados no alto, sobre o escuro escuro da foto; a mesa fica embaixo, à vista.
{
  const ico = $('.sl-hero .sl-hbtn-cheio svg').toString();
  const seta = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 5v14M6 13l6 6 6-6"/></svg>';
  $('.sl-hero').addClass('sl-hero-noite');
  $('.sl-hero .sl-selo').remove();
  $('.sl-hero .sl-hero-txt').html(`
      <p class="sl-hero-olho">Marcenaria sob medida em Contagem</p>
      <h1>Móveis planejados <br class="sl-br-mob">com <span>design</span>, qualidade <br class="sl-br-mob">e <span class="jm-nowrap">entrega rápida</span></h1>
      <div class="sl-hero-linha" aria-hidden="true"><i></i></div>
      <p class="sl-hero-sub"><span class="sl-sub-longo">Cozinhas, quartos, closets e painéis projetados para o seu espaço e produzidos na nossa </span><span class="sl-sub-curto">Projeto e </span><strong>fábrica própria</strong><span class="sl-sub-curto">, do desenho à instalação</span>.</p>
      <div class="sl-hero-btns">
        <a class="sl-hbtn sl-hbtn-cheio" href="${wa('Olá! Vim pelo site e quero um orçamento.')}" target="_blank" rel="noopener">Pedir orçamento ${ico}</a>
        <a class="sl-hbtn sl-hbtn-contorno sl-so-desk" href="#destaques">Ver projetos ${seta}</a>
      </div>`);
}
$('head').append(`<style id="sl-hero-noite-css">
.sl-hero.sl-hero-noite{align-items:flex-start;background:#11100e url("img/jon/hero-quarto.webp") 30% 70%/cover no-repeat}
.sl-hero.sl-hero-noite::before{background:linear-gradient(180deg,rgba(12,11,10,.9) 0%,rgba(12,11,10,.78) 40%,rgba(12,11,10,.25) 62%,rgba(12,11,10,0) 76%)}
.sl-hero-noite .sl-hero-in{justify-content:center;padding:150px 4vw 120px}
.sl-hero-noite .sl-hero-txt{max-width:860px;margin:0 auto;text-align:center;display:flex;flex-direction:column;align-items:center}
.sl-hero-noite .sl-br-mob{display:none}
.sl-hero-noite .sl-sub-curto{display:none}
.sl-hero-noite .sl-hero-olho{display:inline-flex;align-items:center;gap:10px;margin:0 0 22px;font-size:12.5px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:#e2c08f}
.sl-hero-noite .sl-hero-olho i{width:5px;height:5px;background:#e2c08f;transform:rotate(45deg)}
.sl-hero-noite h1{font-size:clamp(30px,3.4vw,52px);max-width:840px}
.sl-hero-noite .sl-hero-linha{margin:26px auto;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.75),rgba(255,255,255,0))}
.sl-hero-noite .sl-hero-sub{max-width:600px;margin:0 auto;font-size:17px}
.sl-hero-noite .sl-hero-btns{justify-content:center;margin-top:32px}
@media (max-width:767px){
  .sl-hero.sl-hero-noite{align-items:flex-start;background-position:center top}
  .sl-hero.sl-hero-noite::before{background:linear-gradient(180deg,rgba(12,11,10,.75) 0%,rgba(12,11,10,.5) 45%,rgba(12,11,10,0) 62%)}
  .sl-hero-noite .sl-hero-in{padding:108px 22px 96px}
  .sl-hero-noite .sl-olho-local{display:none}
  .sl-hero-noite .sl-br-mob{display:inline}
  .sl-hero-noite .sl-br-desk{display:none}
  /* harmonia no celular: 4 linhas fixas, espaçamentos iguais e botões da mesma largura */
  .sl-hero-noite .sl-sub-longo{display:none}
  html body .sl-hero-noite .sl-so-desk{display:none}
  .sl-hero-noite .sl-sub-curto{display:inline}
  html body .sl-hero-noite h1{font-size:min(23.5px,6.1vw);line-height:1.2;letter-spacing:.01em}
  html body .sl-hero-noite .sl-hero-olho{margin-bottom:18px}
  html body .sl-hero-noite .sl-hero-linha{width:150px;margin:20px auto}
  html body .sl-hero-noite .sl-hero-sub{max-width:330px;font-size:14.5px;line-height:1.6;text-wrap:balance;color:rgba(255,255,255,.85)}
  html body .sl-hero-noite .sl-hero-btns{flex-direction:row;flex-wrap:nowrap;justify-content:center;gap:8px;margin-top:24px;width:100%}
  html body .sl-hero-noite .sl-hbtn{width:260px;justify-content:center;gap:10px;padding:15px 20px;font-size:13px;white-space:nowrap}
  html body .sl-hero-noite .sl-hbtn svg{width:16px;height:16px}
  .sl-hero-noite .sl-hero-olho{font-size:11.5px;letter-spacing:.14em;margin-bottom:16px;flex-wrap:wrap;justify-content:center}
  .sl-hero-noite h1{font-size:clamp(25px,7vw,30px)}
  .sl-hero-noite .sl-hero-linha{margin:18px auto}
  .sl-hero-noite .sl-hero-sub{font-size:14.5px}
  .sl-hero-noite .sl-hero-btns{flex-direction:row;flex-wrap:wrap;align-items:center;gap:10px;margin-top:22px}
  .sl-hero-noite .sl-hbtn{padding:13px 20px;font-size:12.5px}
}
/* computador/tablet: foto horizontal (pedido em 01/12) e texto à esquerda, sobre a parede escuro */
@media (min-width:768px){
  html body .sl-hero.sl-hero-noite{align-items:center;background:#11100e url("img/jon/hero-quarto-desktop.webp") right center/auto 100% no-repeat}
  html body .sl-hero.sl-hero-noite::before{background:linear-gradient(90deg,rgba(12,11,10,.9) 0%,rgba(12,11,10,.72) 30%,rgba(12,11,10,.25) 55%,rgba(12,11,10,0) 72%),linear-gradient(0deg,rgba(12,11,10,.45) 0%,rgba(12,11,10,0) 30%)}
  html body .sl-hero-noite .sl-hero-in{justify-content:flex-start;max-width:1320px;padding:130px 4vw 120px}
  html body .sl-hero-noite .sl-hero-txt{max-width:600px;margin:0;text-align:left;align-items:flex-start}
  html body .sl-hero-noite h1{font-size:clamp(30px,3.2vw,48px)}
  html body .sl-hero-noite .sl-hero-linha{margin:26px 0;background:linear-gradient(90deg,rgba(255,255,255,.75),rgba(255,255,255,.15))}
  html body .sl-hero-noite .sl-hero-sub{margin:0;max-width:520px}
  html body .sl-hero-noite .sl-hero-btns{justify-content:flex-start}
}
</style>
`);
// ---------- base do hero no formato da referência de 01/12 ----------
// A seção seguinte "sobe" com cantos arredondados e um recorte no meio, onde fica uma pílula dourada com seta.
$('.sl-hero-onda').remove();
$('.sl-hero').append(`
  <div class="sl-hero-base" aria-hidden="true">
    <span class="sl-hb-lado sl-hb-esq"></span>
    <svg class="sl-hb-meio" viewBox="0 0 170 70" preserveAspectRatio="none"><path d="M-6 0H0C40 0 50 4 62 22C74 42 78 52 85 52C92 52 96 42 108 22C120 4 130 0 170 0H176V72H-6Z"/></svg>
    <span class="sl-hb-lado sl-hb-dir"></span>
  </div>
  <a class="sl-hero-rolar" href="#ambientes" aria-label="Rolar para os ambientes"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M7 13l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`);
$('head').append(`<style id="sl-hero-base-css">
.sl-hero-base{position:absolute;left:0;right:0;bottom:-1px;z-index:2;height:34px;display:flex;pointer-events:none}
.sl-hb-lado{flex:1;background:#f4f2ef}
.sl-hb-esq{border-top-left-radius:32px}
.sl-hb-dir{border-top-right-radius:32px}
.sl-hb-meio{position:relative;z-index:1;flex:0 0 170px;width:170px;height:100%;fill:#f4f2ef;display:block;overflow:visible}
/* sem emenda entre o hero e a seção de baixo */
html body .sl-amb{margin-top:-2px;position:relative;z-index:3}
.sl-hero-rolar{position:absolute;z-index:3;left:50%;bottom:16px;transform:translateX(-50%);width:28px;height:50px;border:1.5px solid #c9a46a;border-radius:999px;
  display:flex;align-items:center;justify-content:center;color:#c9a46a;text-decoration:none;transition:background .25s,color .25s}
.sl-hero-rolar svg{width:16px;height:16px;transition:transform .25s}
.sl-hero-rolar:hover{background:#c9a46a;color:#161412}
.sl-hero-rolar:hover svg{transform:translateY(2px)}
.sl-hero-rolar:focus-visible{outline:2px solid #e2c08f;outline-offset:3px}
@media (max-width:767px){
  .sl-hero-base{height:26px}
  .sl-hb-esq{border-top-left-radius:22px}
  .sl-hb-dir{border-top-right-radius:22px}
  .sl-hb-meio{flex-basis:130px;width:130px}
  .sl-hero-rolar{width:24px;height:40px;bottom:12px}
  .sl-hero-rolar svg{width:14px;height:14px}
}
</style>
`);
// ---------- cards de depoimentos escondidos (eram avaliações da Faiol, do modelo) substituídos pelas avaliações reais do Google (01/12) ----------
remove("c7f2a06");
// ---------- seção "Nota no Google" do modelo removida a pedido do usuário (01/12) ----------
remove("27a62982");
// ---------- seção "Venha nos visitar" removida a pedido do usuário (01/12) ----------
remove("395f8507");
// ---------- rodapé completo no lugar do "Não fique com dúvidas" + copyright (pedido em 01/12) ----------
remove('2ff4ef67');
remove('e9c07e3'); // bloco vazio depois do rodapé (sobrava uma faixa clara)
remove('4a93f1af'); // seção 'Tenha seu orçamento agora mesmo!' (formulário) excluída a pedido
{
  const icoIg = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.3" cy="6.7" r="1.2" fill="currentColor"/></svg>';
  const icoWa = '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-3.9-.5-5.6-1.5l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.6 3.6 0 0 0-1.1 2.7 6.3 6.3 0 0 0 1.3 3.3 14.4 14.4 0 0 0 5.5 4.9c2 .9 2.8 1 3.9.8a3.3 3.3 0 0 0 2.2-1.5 2.7 2.7 0 0 0 .2-1.5c-.1-.2-.3-.3-.6-.4z"/></svg>';
  const icoPin = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>';
  const icoTel = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>';
  const icoHora = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const nav = [['#inicio', 'Início'], ['#ambientes', 'Ambientes'], ['#destaques', 'Projetos realizados'], ['#diferenciais', 'Diferenciais'], ['#depoimentos', 'Depoimentos'], ['#localizacao', 'Localização'], ['#duvidas', 'Dúvidas frequentes']];
  const moveis = ['Cozinhas', 'Quartos e roupeiros', 'Closets', 'Painéis de TV', 'Cristaleiras', 'Banheiros'];
  W('8294e5').replaceWith(`
<footer class="sl-rod" aria-label="Rodapé">
  <div class="sl-rod-in">
    <div class="sl-rod-marca">
      ${LOGO_JON}
      <p>Marcenaria sob medida com <strong>fábrica própria</strong> em Contagem/MG. Móveis planejados para residências e comércios, com qualidade, design e transparência.</p>
      <div class="sl-rod-redes">
        <a href="${IG}" target="_blank" rel="noopener" aria-label="Instagram da Jon Móveis">${icoIg}</a>
        <a href="${wa()}" target="_blank" rel="noopener" aria-label="WhatsApp da Jon Móveis">${icoWa}</a>
      </div>
    </div>
    <nav class="sl-rod-col" aria-label="Navegue pelo site">
      <h3>Navegue</h3>
      <ul>${nav.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul>
    </nav>
    <div class="sl-rod-col">
      <h3>Planejados</h3>
      <ul>${moveis.map(m => `<li><a href="${wa(`Olá! Vim pelo site e quero um orçamento de ${m.toLowerCase()}.`)}" target="_blank" rel="noopener">${m}</a></li>`).join('')}</ul>
    </div>
    <div class="sl-rod-col sl-rod-contato">
      <h3>Fale com a gente</h3>
      <ul>
        <li>${icoPin}<a href="${MAPS}" target="_blank" rel="noopener">${END1}<br>${END2}</a></li>
        <li>${icoWa}<a href="${wa()}" target="_blank" rel="noopener">${TEL_WA}</a></li>
        <li>${icoHora}<span>Seg. a qui. 7h às 17h<br>Sex. 7h às 16h</span></li>
        <li>${icoIg}<a href="${IG}" target="_blank" rel="noopener">@jonmoveise</a></li>
      </ul>
    </div>
  </div>
  <div class="sl-rod-base">
    <p>© 2026 ${NOME}. Todos os direitos reservados.</p>
    <a href="#inicio" class="sl-rod-topo">Voltar ao topo <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
  </div>
</footer>`);
}
$('head').append(`<style id="sl-rod-css">
.sl-rod{font-family:Montserrat,sans-serif;color:rgba(255,255,255,.72);
  background:radial-gradient(ellipse 50% 70% at 0% 0%,rgba(201,164,106,.12),transparent 70%),#0d0c0b;padding:72px 4vw 0}
.sl-rod-in{max-width:1180px;margin:0 auto;display:grid;grid-template-columns:1.5fr 1fr 1fr 1.3fr;gap:48px;padding-bottom:56px}
.sl-rod-marca .jm-logo{margin-bottom:24px}
.sl-rod-marca p{margin:0 0 22px;font-size:14px;line-height:1.7;max-width:320px}
.sl-rod-marca strong{color:#e2c08f;font-weight:600}
.sl-rod-redes{display:flex;gap:10px}
.sl-rod-redes a{width:40px;height:40px;border-radius:50%;border:1px solid rgba(226,192,143,.4);color:#e2c08f;display:flex;align-items:center;justify-content:center;transition:background .2s,color .2s}
.sl-rod-redes a:hover{background:#e2c08f;color:#161412}
.sl-rod-redes svg{width:18px;height:18px}
.sl-rod h3{margin:6px 0 20px;font-family:"Royal Castle",sans-serif;font-weight:400;font-size:18px;letter-spacing:.04em;text-transform:uppercase;color:#fff}
.sl-rod ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:11px}
.sl-rod-col a{color:rgba(255,255,255,.72);text-decoration:none;font-size:14px;line-height:1.5;transition:color .2s}
.sl-rod-col a:hover{color:#e2c08f}
.sl-rod-contato li{display:flex;align-items:flex-start;gap:10px}
.sl-rod-contato svg{width:16px;height:16px;flex-shrink:0;margin-top:2px;color:#e2c08f}
.sl-rod-base{max-width:1180px;margin:0 auto;border-top:1px solid rgba(255,255,255,.1);padding:22px 0 26px;display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap}
.sl-rod-base p{margin:0;font-size:12.5px;color:rgba(255,255,255,.5)}
.sl-rod-topo{display:inline-flex;align-items:center;gap:8px;font-size:12.5px;font-weight:600;color:#e2c08f;text-decoration:none}
.sl-rod-topo svg{width:15px;height:15px}
/* texto interno do Elementor ("desktop"/"mobile") que deve ficar invisível */
.elementor-screen-only{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;margin:-1px!important;padding:0!important;border:0!important}
@media (max-width:1024px){.sl-rod-in{grid-template-columns:1fr 1fr;gap:40px}}
@media (max-width:767px){
  .sl-rod{padding:56px 22px 0}
  .sl-rod-in{grid-template-columns:1fr 1fr;gap:34px 20px;padding-bottom:40px}
  .sl-rod-marca,.sl-rod-contato{grid-column:1 / -1}
  .sl-rod-base{flex-direction:column;align-items:flex-start;gap:12px}
}
</style>
`);
// ---------- depoimentos reais do Google (perfil da Jon Móveis, lidos em 01/12/2026) ----------
// Mesmo desenho dos cards do modelo (branco, nome + estrelas, texto entre aspas, rodapé em itálico, aspas grandes)
// em carrossel contínuo como o original. Só avaliações de 5 estrelas, com o texto como o cliente escreveu.
{
  const est = '<span class="sl-dep-est" aria-label="5 de 5 estrelas">★★★★★</span>';
  // as 5 avaliações que o Google mostra (todas de 5 estrelas), com o texto como o cliente escreveu; a do Marcel foi resumida com (…)
  const deps = [
    ['Luana M.', 'Foi uma experiência incrível, meu sonho sendo realizado pelas mãos dos melhores profissionais de móveis planejados Jon Móveis. Minha cozinha e meu roupeiro ficou simplesmente MARAVILHOSO. Muito obrigada ao Jon e sua equipe nota mil.', 'há 1 ano'],
    ['Rafaella A.', 'Fazemos projetos de marcenaria com o Jhon desde 2018, e sempre tivemos um serviço entregue com pontualidade, eficiência, honestidade, organização, qualidade e excelência. (…) Nós e nossa família indicamos de olhos fechados.', 'há 2 anos'],
    ['Rinaldo G.', 'Fizemos um painel da sala com a Jon Móveis, o atendimento é de primeira qualidade (…) Obs. Que mais me impressionou é velocidade que entregou meus móveis !', 'há 2 anos'],
    ['Júnior M.', 'Quem disse que não é possível ter preço e qualidade no mesmo serviço? A Jon Móveis entrega tudo isso e muito mais. Preço, qualidade, atendimento rápido e exclusivo. O proprietário tem amor pelo que faz e isso reflete na qualidade do serviço prestado.', 'há 2 anos'],
    ['Marcel C.', 'Gostaria de expressar minha sincera gratidão pelo excepcional serviço de planejamento de móveis que recebi. Desde o início, a equipe demonstrou um profissionalismo admirável e uma atenção meticulosa aos detalhes. (…)', 'há 2 anos'],
  ];
  const card = ([n, t, q], oculto) => `
    <figure class="sl-dep-card"${oculto ? ' aria-hidden="true"' : ''}>
      <div class="sl-dep-topo"><strong>${n}</strong>${est}</div>
      <blockquote>"${t}"</blockquote>
      <figcaption>Avaliação no Google, ${q}</figcaption>
    </figure>`;
  W('4cad72be').before(`
<div class="sl-dep" aria-label="Avaliações de clientes no Google">
  <div class="sl-dep-trilha">${deps.map(d => card(d)).join('')}${deps.map(d => card(d, true)).join('')}
  </div>
</div>
<a class="sl-dep-google" href="${MAPS}" target="_blank" rel="noopener"><b>5,0</b> ★★★★★ · 14 avaliações no Google · <u>ver todas</u></a>`);
}
$('head').append(`<style id="sl-dep-css">
.sl-dep{width:100vw;margin:34px 0 26px calc(50% - 50vw);overflow:hidden;font-family:Montserrat,sans-serif;text-align:left;
  -webkit-mask-image:linear-gradient(90deg,transparent 0,#000 4%,#000 96%,transparent 100%);mask-image:linear-gradient(90deg,transparent 0,#000 4%,#000 96%,transparent 100%)}
.sl-dep-trilha{display:flex;gap:20px;width:max-content;padding:4px 0;animation:sl-dep-rola 70s linear infinite}
.sl-dep:hover .sl-dep-trilha{animation-play-state:paused}
@keyframes sl-dep-rola{to{transform:translateX(calc(-50% - 10px))}}
@media (prefers-reduced-motion:reduce){.sl-dep{overflow-x:auto}.sl-dep-trilha{animation:none}}
.sl-dep-card{position:relative;flex:0 0 320px;margin:0;padding:28px 26px 26px;border-radius:18px;background:#fff;border:1px solid #e4e4e4;display:flex;flex-direction:column;overflow:hidden}
.sl-dep-card::after{content:"”";position:absolute;right:20px;bottom:-34px;font-family:Georgia,serif;font-size:120px;line-height:1;color:#ececec;pointer-events:none}
.sl-dep-topo{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px}
.sl-dep-topo strong{font-size:18px;font-weight:600;color:#161412;letter-spacing:.01em}
.sl-dep-est{color:#d9b47c;font-size:15px;letter-spacing:1px;white-space:nowrap}
.sl-dep-card blockquote{margin:0 0 24px;padding:0;border:0;font-size:15px;line-height:1.6;color:#161412;font-style:normal;letter-spacing:.01em;flex:1}
.sl-dep-card figcaption{position:relative;z-index:1;font-size:14px;font-weight:600;font-style:italic;color:#161412}
.sl-dep-google{display:inline-block;margin:0 auto 26px;font-family:Montserrat,sans-serif;font-size:13.5px;color:#5e524d;text-decoration:none}
.sl-dep-google b{font-size:15px;color:#161412}
.sl-dep-google u{color:#b8925a;font-weight:600}
@media (max-width:767px){
  .sl-dep{margin:26px 0 20px calc(50% - 50vw)}
  .sl-dep-trilha{gap:14px;animation-duration:55s}
  @keyframes sl-dep-rola{to{transform:translateX(calc(-50% - 7px))}}
  .sl-dep-card{flex-basis:270px;padding:24px 22px}
}
</style>
`);
// ---------- seções que não são escuro ficam com fundo BRANCO puro (pedido em 01/12) ----------
$('head').append(`<style id="sl-fundos-brancos">
html body .sl-amb,html body .sl-dq{background:#fff}
html body .sl-hb-lado{background:#fff}
html body .sl-hb-meio{fill:#fff}
html body .elementor-element.elementor-element-7c6c04db:not(.elementor-motion-effects-element-type-background){background-color:#fff!important;background-image:none!important}
</style>`);
// ---------- rodapé igual ao da hero abaixo de "A escolha certa para você" (01/12) ----------
// Faixa escuro (tom da hero) entre duas seções brancas: a de cima "desce" com cantos arredondados
// e a de baixo "sobe" com cantos arredondados + recorte no meio, onde fica a pílula dourada com seta.
W('48c5f8e7').attr('id', 'por-que-escolher');
remove('891d5aa'); // seta cinza do modelo: ficava repetida logo abaixo da aba com a seta dourada
// (01/12) depoimentos com o mesmo cinza da seção "Veja por que escolher" (#f2f2f2) e o card dessa seção em branco
$('head').append(`<style id="sl-dep-cinza">
html body .elementor-element.elementor-element-3855ae2f:not(.elementor-motion-effects-element-type-background){background-color:#f2f2f2!important}
html body .elementor-element.elementor-element-42f5b9a8:not(.elementor-motion-effects-element-type-background){background-color:#fff!important;background-image:none!important}
</style>`);
// (01/12) faixa escuro com recorte abaixo da sl-dif removida a pedido do usuário
// (01/12) rodapé no formato da hero entre "A escolha certa" (branca) e "Veja por que escolher" (cinza #f2f2f2):
// a seção cinza "sobe" com cantos arredondados e o recorte no meio, com a pílula dourada e a seta.
// formato da referência de 01/12: a seção branca de cima desce uma "aba" curva sobre a cinza, com a pílula dentro.
$('.sl-dif').append(`
  <svg class="sl-dif-aba" viewBox="0 0 220 46" preserveAspectRatio="none" aria-hidden="true"><path d="M-2 -2H0C52 0 64 4 80 22C94 38 100 44 110 44C120 44 126 38 140 22C156 4 168 0 220 0H222V-2Z"/><path d="M0 0C52 0 64 4 80 22C94 38 100 44 110 44C120 44 126 38 140 22C156 4 168 0 220 0Z"/></svg>
  <a class="sl-db-rolar" href="#por-que-escolher" aria-label="Rolar para a próxima seção"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M7 13l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`);
$('head').append(`<style id="sl-dif-base-css">
html body .sl-dif{position:relative;z-index:4}
.sl-dif-aba{position:absolute;left:50%;bottom:-45px;transform:translateX(-50%);width:220px;height:46px;fill:#fff;display:block;overflow:visible;pointer-events:none}
.sl-db-rolar{position:absolute;z-index:3;left:50%;bottom:-32px;transform:translateX(-50%);width:28px;height:50px;border:1.5px solid #c9a46a;border-radius:999px;background:#fff;
  display:flex;align-items:center;justify-content:center;color:#b58a4c;text-decoration:none;transition:background .25s,color .25s}
.sl-db-rolar svg{width:16px;height:16px;transition:transform .25s}
.sl-db-rolar:hover{background:#c9a46a;color:#161412}
.sl-db-rolar:hover svg{transform:translateY(2px)}
.sl-db-rolar:focus-visible{outline:2px solid #e2c08f;outline-offset:3px}
@media (max-width:767px){
  .sl-dif-aba{width:170px;height:36px;bottom:-35px}
  .sl-db-rolar{width:24px;height:40px;bottom:-24px}
  .sl-db-rolar svg{width:14px;height:14px}
}
</style>`);
// ---------- CTA padrão do site (01/12): pílula dourada "QUERO UM ORÇAMENTO" + círculo branco com seta, em tamanho menor ----------
{
  const setaCirc = '<span class="sl-cta-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8.5 15.5l7-7M10 8.5h5.5V14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
  $('.sl-hero .sl-hbtn-cheio').each((_, el) => {
    const a = $(el);
    a.find('svg').remove();
    a.addClass('sl-cta').html(`<span class="sl-cta-txt">${a.text().trim()}</span>${setaCirc}`);
  });
}
$('head').append(`<style id="sl-cta-css">
html body .sl-cta,
html body .elementor-element-9ca2f20 .elementor-button,
html body .elementor-element-4cad72be .elementor-button{
  display:inline-flex;align-items:center;justify-content:space-between;gap:14px;min-height:0;
  padding:8px 8px 8px 26px!important;border:0!important;border-radius:999px!important;
  background:linear-gradient(90deg,#f0cd97,#feede0,#f3daa5)!important;color:#1e1e1e!important;
  font-family:Montserrat,sans-serif!important;font-size:14px!important;font-weight:700!important;line-height:1!important;letter-spacing:.05em!important;text-transform:uppercase;
  box-shadow:0 10px 26px rgba(22,20,18,.16)!important;text-decoration:none;transition:transform .25s,box-shadow .25s}
html body .sl-cta:hover,
html body .elementor-element-9ca2f20 .elementor-button:hover,
html body .elementor-element-4cad72be .elementor-button:hover{transform:translateY(-2px);box-shadow:0 14px 30px rgba(22,20,18,.22)!important}
html body .sl-cta:focus-visible,
html body .elementor-element-9ca2f20 .elementor-button:focus-visible,
html body .elementor-element-4cad72be .elementor-button:focus-visible{outline:2px solid #b8925a;outline-offset:3px}
/* círculo branco com a seta */
.sl-cta-ico{flex:0 0 38px;width:38px;height:38px;border-radius:50%;background:#f7f7f7;color:#090f15;display:flex;align-items:center;justify-content:center}
.sl-cta-ico svg{width:18px;height:18px;transition:transform .25s}
.sl-cta:hover .sl-cta-ico svg{transform:translate(2px,-2px)}
html body .elementor-element-9ca2f20 .elementor-button-content-wrapper,
html body .elementor-element-4cad72be .elementor-button-content-wrapper{gap:14px!important;align-items:center}
html body .elementor-4041 .elementor-element.elementor-element-9ca2f20 .elementor-button-icon svg,
html body .elementor-4041 .elementor-element.elementor-element-4cad72be .elementor-button-icon svg{width:38px!important;height:38px!important;display:block}
html body .elementor-element-9ca2f20 .elementor-button-text,
html body .elementor-element-4cad72be .elementor-button-text{font-size:14px!important;line-height:1!important}
/* na hero: mesmo CTA; o "Ver ambientes" acompanha a altura */
html body .sl-hero .sl-hbtn.sl-cta{width:auto;padding:8px 8px 8px 26px;font-size:14px}
html body .sl-hero .sl-hbtn-contorno{min-height:54px;padding-top:0;padding-bottom:0}
@media (max-width:767px){
  html body .sl-cta,
  html body .elementor-element-9ca2f20 .elementor-button,
  html body .elementor-element-4cad72be .elementor-button{padding:7px 7px 7px 22px!important;font-size:13px!important;gap:12px}
  html body .elementor-element-9ca2f20 .elementor-button-text,
  html body .elementor-element-4cad72be .elementor-button-text{font-size:13px!important}
  .sl-cta-ico{flex-basis:34px;width:34px;height:34px}
  html body .elementor-4041 .elementor-element.elementor-element-9ca2f20 .elementor-button-icon svg,
  html body .elementor-4041 .elementor-element.elementor-element-4cad72be .elementor-button-icon svg{width:34px!important;height:34px!important}
  html body .sl-hero .sl-hbtn.sl-cta{width:auto;padding:7px 7px 7px 22px;font-size:13px}
}
</style>`);
// ---------- "Como chegar" (3d9f8460) — 01/12: fundo escuro no lugar da foto, card escuro escuro (cor mantida) com contraste, CTA dourado padrão ----------
$('head').append(`<style id="sl-chegar-css">
/* (01/12) fundo igual ao do rodapé: quase preto com brilho vermelho no canto */
html body .elementor-element.elementor-element-3d9f8460:not(.elementor-motion-effects-element-type-background){
  background-color:#0d0c0b!important;background-image:radial-gradient(ellipse 50% 70% at 0% 0%,rgba(201,164,106,.12),transparent 70%)!important}
html body .elementor-4041 .elementor-element.elementor-element-648d144f{background:transparent!important;border:0!important;box-shadow:none!important}
/* CTA "Como chegar" no padrão dourado do site */
html body .elementor-element-d5026b .elementor-button{
  display:inline-flex;align-items:center;justify-content:space-between;gap:14px;min-height:0;
  padding:8px 8px 8px 26px!important;border:0!important;border-radius:999px!important;
  background:linear-gradient(90deg,#f0cd97,#feede0,#f3daa5)!important;color:#1e1e1e!important;
  font-family:Montserrat,sans-serif!important;font-size:14px!important;font-weight:700!important;line-height:1!important;letter-spacing:.05em!important;text-transform:uppercase;
  box-shadow:0 10px 26px rgba(0,0,0,.35)!important;text-decoration:none;transition:transform .25s,box-shadow .25s}
html body .elementor-element-d5026b .elementor-button:hover{transform:translateY(-2px)}
html body .elementor-element-d5026b .elementor-button:focus-visible{outline:2px solid #e2c08f;outline-offset:3px}
html body .elementor-element-d5026b .elementor-button-content-wrapper{gap:14px!important;align-items:center}
html body .elementor-4041 .elementor-element.elementor-element-d5026b .elementor-button-icon svg{width:38px!important;height:38px!important;display:block}
html body .elementor-element-d5026b .elementor-button-text{font-size:14px!important;line-height:1!important}
@media (max-width:767px){
  html body .elementor-element-d5026b .elementor-button{padding:7px 7px 7px 22px!important;font-size:13px!important;gap:12px}
  html body .elementor-element-d5026b .elementor-button-text{font-size:13px!important}
  html body .elementor-4041 .elementor-element.elementor-element-d5026b .elementor-button-icon svg{width:34px!important;height:34px!important}
}
</style>`);
$('body').append('\n<script src="site.js"></script>\n');
// ---------- Localização (3d9f8460) — 01/12: formato da referência: texto à esquerda, mapa dourado com linhas até o pino ----------
{
  const PX = 542, PY = 513; // pino no Frame-45-3.webp (1012x897)
  const pts = [[495,95],[690,205],[880,285],[975,430],[985,575],[905,715],[770,805],[560,850],[340,835],[190,715],[55,525],[175,420],[330,270],[585,255],[810,620],[300,585]];
  const curvas = pts.map(([x, y], i) => {
    const mx = (x + PX) / 2, my = (y + PY) / 2, dx = PX - x, dy = PY - y, k = (i % 2 ? 0.22 : -0.22);
    const cx = (mx - dy * k).toFixed(0), cy = (my + dx * k).toFixed(0);
    return `<path d="M${x} ${y}Q${cx} ${cy} ${PX} ${PY}"/><circle cx="${x}" cy="${y}" r="5"/>`;
  }).join('');
  const pin = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="10" r="2.3" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  const tel = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5h2.6l1.3 4-2 1.3a11 11 0 0 0 4.7 4.7l1.3-2 4 1.3v2.6A2 2 0 0 1 16.4 17.5 14 14 0 0 1 4.5 5.6 2 2 0 0 1 6.6 3.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  const estrela = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.5 5.2 5.7.8-4.1 4 1 5.7L12 16.5l-5.1 2.7 1-5.7-4.1-4 5.7-.8z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  const relogio = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  const fab = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 20.5v-9l5 3v-3l5 3v-3l5 3v6zM3.5 20.5h17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  const seta = '<span class="sl-cta-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8.5 15.5l7-7M10 8.5h5.5V14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
  W('648d144f').replaceWith(`
<div class="sl-loc">
  <div class="sl-loc-txt">
    <p class="sl-loc-selo">Localização</p>
    <h2>Estamos em <span>Contagem/MG</span></h2>
    <p class="sl-loc-forte">Fábrica e atendimento no bairro Granja Ouro Branco.</p>
    <p class="sl-loc-p">A Jon Móveis é especializada na fabricação de móveis personalizados e planejados para residências e comércios, sempre pensando em transformar ambientes em espaços únicos e acolhedores.</p>
    <ul class="sl-loc-dados">
      <li>${pin}<span>${END1}<br>${END2}</span></li>
      <li>${tel}<a href="${wa()}" target="_blank" rel="noopener">${TEL_WA}</a></li>
      <li>${relogio}<span>Segunda a quinta, 7h às 17h · Sexta, 7h às 16h</span></li>
    </ul>
    <a class="sl-cta sl-loc-cta" href="${MAPS}" target="_blank" rel="noopener"><span class="sl-cta-txt">Como chegar</span>${seta}</a>
    <ul class="sl-loc-tags"><li>${fab}Fabricação própria</li><li>${estrela}Nota 5,0 no Google</li></ul>
  </div>
  <div class="sl-loc-mapa">
    <img src="assets/faiol.com/wp-content/uploads/2025/10/Frame-45-3.webp" alt="Mapa de Contagem/MG com a localização da Jon Móveis" width="1012" height="897" loading="lazy">
    <svg class="sl-loc-linhas" viewBox="0 0 1012 897" aria-hidden="true">${curvas}</svg>
    <div class="sl-loc-etiq">${pin}<span>Alameda das Amaziles, 157<br>Granja Ouro Branco, Contagem/MG</span></div>
  </div>
</div>`);
  $('head').append(`<style id="sl-loc-css">
html body .elementor-element.elementor-element-3d9f8460{padding:110px 24px!important}
.sl-loc{width:100%;max-width:1180px;margin:0 auto;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:56px;align-items:center;font-family:Montserrat,sans-serif;color:#fff}
.sl-loc-selo{display:inline-block;margin:0 0 22px;padding:8px 16px;border-radius:8px;border:1px solid rgba(226,192,143,.35);background:rgba(255,255,255,.04);
  font-size:11px;font-weight:600;letter-spacing:.32em;text-transform:uppercase;color:#e2c08f}
.sl-loc h2{margin:0 0 20px;font-family:"Royal Castle",Georgia,serif;font-weight:400;text-transform:uppercase;color:#fff;font-size:clamp(32px,3.4vw,48px);line-height:1.08}
.sl-loc h2 span{display:block;background:linear-gradient(90deg,#f0cd97,#feede0,#f3daa5);-webkit-background-clip:text;background-clip:text;color:transparent}
.sl-loc-forte{margin:0 0 14px;font-size:16px;font-weight:700;color:#fff}
.sl-loc-p{margin:0 0 26px;max-width:470px;font-size:15px;line-height:1.65;color:rgba(255,255,255,.78)}
.sl-loc-dados{list-style:none;margin:0 0 30px;padding:0;display:grid;gap:14px}
.sl-loc-dados li{display:flex;gap:14px;align-items:center;font-size:14px;line-height:1.5;color:rgba(255,255,255,.82)}
.sl-loc-dados svg{flex:0 0 22px;width:22px;height:22px;color:#e2c08f}
.sl-loc-dados a{color:#e2c08f;font-weight:600;text-decoration:none}
.sl-loc-dados a:hover{text-decoration:underline}
.sl-loc-tags{list-style:none;margin:22px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:10px 22px}
.sl-loc-tags li{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:500;color:rgba(255,255,255,.72)}
.sl-loc-tags svg{width:16px;height:16px;color:#e2c08f}
.sl-loc-mapa{position:relative;width:100%;max-width:560px;justify-self:end}
.sl-loc-mapa img{display:block;width:100%;height:auto;filter:drop-shadow(0 26px 40px rgba(0,0,0,.35))}
.sl-loc-linhas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.sl-loc-linhas path{fill:none;stroke:#2b2723;stroke-opacity:.55;stroke-width:2.2;stroke-dasharray:7 7;animation:sl-loc-fluxo 1.6s linear infinite}
.sl-loc-linhas circle{fill:#2b2723;fill-opacity:.7}
@keyframes sl-loc-fluxo{to{stroke-dashoffset:-14}}
@media (prefers-reduced-motion:reduce){.sl-loc-linhas path{animation:none}}
.sl-loc-etiq{position:absolute;left:57%;top:57%;transform:translate(26px,-50%);display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:10px;
  background:rgba(22,20,18,.92);border:1px solid rgba(226,192,143,.35);box-shadow:0 12px 26px rgba(0,0,0,.3);font-size:11px;line-height:1.4;color:#fff;white-space:nowrap}
.sl-loc-etiq svg{flex:0 0 18px;width:18px;height:18px;color:#e2c08f}
@media (max-width:1024px){
  .sl-loc{grid-template-columns:1fr;gap:48px}
  .sl-loc-mapa{justify-self:center}
}
@media (max-width:767px){
  html body .elementor-element.elementor-element-3d9f8460{padding:70px 20px!important}
  .sl-loc{text-align:left}
  .sl-loc-p{font-size:14px}
  .sl-loc-etiq{left:auto;right:4%;top:auto;bottom:-14px;transform:none;font-size:10px;padding:8px 11px}
}
</style>`);
}

// (01/12) rodapé no topo da Localização: a seção cinza de cima (depoimentos, #f2f2f2) desce uma "aba" curva sobre o fundo escuro, com a pílula dourada e a seta
W('3d9f8460').prepend(`
  <svg class="sl-loc-aba" viewBox="0 0 220 46" preserveAspectRatio="none" aria-hidden="true"><path d="M-2 -2H0C52 0 64 4 80 22C94 38 100 44 110 44C120 44 126 38 140 22C156 4 168 0 220 0H222V-2Z"/><path d="M0 0C52 0 64 4 80 22C94 38 100 44 110 44C120 44 126 38 140 22C156 4 168 0 220 0Z"/></svg>
  <a class="sl-db-rolar sl-loc-rolar" href="#localizacao" aria-label="Ir para a localização"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M7 13l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`);
$('head').append(`<style id="sl-loc-aba-css">
html body .elementor-element.elementor-element-3d9f8460{position:relative;z-index:4;overflow:visible!important}
.sl-loc-aba{position:absolute;left:50%;top:-1px;transform:translateX(-50%);width:220px;height:46px;fill:#f2f2f2;display:block;overflow:visible;pointer-events:none;z-index:2}
html body .sl-loc-rolar{top:-18px;bottom:auto;background:#f2f2f2}
html body .sl-loc-rolar:hover{background:#c9a46a}
@media (max-width:767px){
  .sl-loc-aba{width:170px;height:36px}
  html body .sl-loc-rolar{top:-16px;bottom:auto}
}
</style>`);

// (01/12) rodapé (aba) também no topo do rodapé final: a seção branca de dúvidas desce a aba curva sobre o fundo escuro, com a pílula e a seta
$('.sl-rod').attr('id', 'rodape').prepend(`
  <svg class="sl-rod-aba" viewBox="0 0 220 46" preserveAspectRatio="none" aria-hidden="true"><path d="M-2 -2H0C52 0 64 4 80 22C94 38 100 44 110 44C120 44 126 38 140 22C156 4 168 0 220 0H222V-2Z"/><path d="M0 0C52 0 64 4 80 22C94 38 100 44 110 44C120 44 126 38 140 22C156 4 168 0 220 0Z"/></svg>
  <a class="sl-db-rolar sl-rod-rolar" href="#rodape" aria-label="Ir para o rodapé"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M7 13l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`);
$('head').append(`<style id="sl-rod-aba-css">
html body .sl-rod{position:relative;z-index:4}
.sl-rod-aba{position:absolute;left:50%;top:-1px;transform:translateX(-50%);width:220px;height:46px;fill:#fff;display:block;overflow:visible;pointer-events:none;z-index:2}
html body .sl-rod-rolar{top:-18px;bottom:auto}
@media (max-width:767px){
  .sl-rod-aba{width:170px;height:36px}
  html body .sl-rod-rolar{top:-16px;bottom:auto}
}
</style>`);

// ---------- (01/12) site dinâmico, no estilo do modelo de referência: barra de progresso, entradas ao rolar com atraso em cascata,
// fotos reveladas com "cortina", frase que acende palavra por palavra, brilho e pulso nos CTAs, pino pulsando no mapa, parallax na hero ----------
$('head').append(`<script>document.documentElement.classList.add('sl-js')</script>`);
$('body').prepend('<div class="sl-progresso" aria-hidden="true"></div>');
$('.sl-loc-mapa').append('<span class="sl-loc-pulso" aria-hidden="true"></span>');
$('head').append(`<style id="sl-motion-css">
:root{--sl-ease:cubic-bezier(.2,.7,.2,1)}
.sl-progresso{position:fixed;inset:0 0 auto;height:3px;z-index:1001;background:linear-gradient(90deg,#c9a46a,#f3daa5,#feede0);transform-origin:0 50%;transform:scaleX(0);pointer-events:none}
/* entrada: sobe e aparece */
.sl-js [data-sl-rev]{opacity:0;transform:translateY(14px);transition:opacity .7s var(--sl-ease),transform .7s var(--sl-ease);transition-delay:var(--d,0s)}
.sl-js [data-sl-rev].sl-in{opacity:1;transform:none}
/* fotos: cortina que abre de baixo para cima + zoom saindo */
.sl-js [data-sl-clip]{clip-path:inset(35% 0 0 0 round var(--r,0px));opacity:0;transition:clip-path .9s var(--sl-ease),opacity .7s var(--sl-ease);transition-delay:var(--d,0s)}
.sl-js [data-sl-clip] img{transform:scale(1.05);transition:transform 1.2s var(--sl-ease)!important;transition-delay:var(--d,0s)!important}
.sl-js [data-sl-clip].sl-in{clip-path:inset(0 0 0 0 round var(--r,0px));opacity:1}
.sl-js [data-sl-clip].sl-in img{transform:scale(1)}
.sl-js [data-sl-clip].sl-in:hover img{transform:scale(1.03);transition-delay:0s!important}
/* hero: entrada em cascata ao abrir a página */
@keyframes sl-sobe{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.sl-hero-txt>*{animation:sl-sobe .8s var(--sl-ease) both}
.sl-hero-txt>:nth-child(1){animation-delay:.1s}.sl-hero-txt>:nth-child(2){animation-delay:.25s}.sl-hero-txt>:nth-child(3){animation-delay:.45s}
.sl-hero-txt>:nth-child(4){animation-delay:.6s}.sl-hero-txt>:nth-child(5){animation-delay:.75s}.sl-hero-txt>:nth-child(6){animation-delay:.9s}
html body .sl-hero.sl-hero-noite{background-position-y:calc(50% + var(--py,0px))}
/* CTAs: reflexo que atravessa o botão + pulso dourado no botão da hero */
@keyframes sl-brilho{0%,55%{left:-60%}100%{left:130%}}
@keyframes sl-pulso{0%{box-shadow:0 0 0 0 rgba(240,205,151,.55)}70%{box-shadow:0 0 0 10px rgba(240,205,151,0)}100%{box-shadow:0 0 0 0 rgba(240,205,151,0)}}
html body .sl-cta,html body .elementor-element-9ca2f20 .elementor-button,html body .elementor-element-4cad72be .elementor-button{position:relative;overflow:hidden;isolation:isolate}
html body .sl-cta::after,html body .elementor-element-9ca2f20 .elementor-button::after,html body .elementor-element-4cad72be .elementor-button::after{
  content:"";position:absolute;top:0;left:-60%;width:40%;height:100%;z-index:1;pointer-events:none;
  background:linear-gradient(100deg,transparent,rgba(255,255,255,.45),transparent);transform:skewX(-18deg);animation:sl-brilho 6s ease-in-out infinite}
html body .sl-hero .sl-cta{animation:sl-pulso 3.2s ease-out 2s infinite}
/* cards: levantam no hover */
.sl-dif-card{transition:opacity .9s var(--sl-ease),transform .6s var(--sl-ease),box-shadow .6s var(--sl-ease)}
html body .sl-dif-card:hover,.sl-js .sl-dif-card[data-sl-rev].sl-in:hover{transform:translateY(-3px);box-shadow:0 30px 60px -34px rgba(22,20,18,.45)}
/* frase que acende palavra por palavra conforme rola */
.sl-pal{opacity:.4;transition:opacity .35s}
.sl-pal.sl-on{opacity:1}
/* pino do mapa pulsando */
.sl-loc-pulso{position:absolute;left:53.6%;top:57.2%;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;pointer-events:none;
  border:2px solid rgba(255,255,255,.85);animation:sl-onda 2.2s ease-out infinite}
@keyframes sl-onda{0%{transform:scale(.6);opacity:.7}100%{transform:scale(2.2);opacity:0}}
@media (prefers-reduced-motion:reduce){
  .sl-js [data-sl-rev],.sl-js [data-sl-clip]{opacity:1;transform:none;clip-path:none;transition:none}
  .sl-js [data-sl-clip] img{transform:none}
  .sl-hero-txt>*,html body .sl-hero .sl-cta,.sl-loc-pulso{animation:none}
  html body .sl-cta::after,html body .elementor-element-9ca2f20 .elementor-button::after,html body .elementor-element-4cad72be .elementor-button::after{display:none}
  .sl-pal{opacity:1}
}
</style>`);
$('body').append(`<script id="sl-motion-js">
(() => {
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const marca = (sel, attr, passo = .09) => document.querySelectorAll(sel).forEach(el => {
    if (el.closest('.elementor-invisible') || el.hasAttribute('data-sl-rev') || el.hasAttribute('data-sl-clip')) return;
    const irmaos = [...el.parentElement.children].filter(c => c.matches(sel));
    el.setAttribute(attr, '');
    el.style.setProperty('--d', (Math.min(irmaos.indexOf(el), 4) * passo * .7).toFixed(2) + 's');
  });
  marca('.sl-amb-topo > *, .sl-dq-topo > *, .sl-dif-topo > *, .sl-dif-destaque, .sl-dif-card, .sl-loc-txt > *, .sl-loc-mapa, .sl-rod-in > *', 'data-sl-rev');
  marca('[data-id="7c6c04db"] .e-n-accordion-item', 'data-sl-rev', .07);
  marca('.sl-amb-card, .sl-dq-card', 'data-sl-clip', .12);
  document.querySelectorAll('[data-sl-clip]').forEach(el => el.style.setProperty('--r', getComputedStyle(el).borderTopLeftRadius));
  const alvos = document.querySelectorAll('[data-sl-rev], [data-sl-clip]');
  if (calmo || !('IntersectionObserver' in window)) alvos.forEach(el => el.classList.add('sl-in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('sl-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
    alvos.forEach(el => io.observe(el));
  }
  const frase = document.querySelector('.sl-dif-desc');
  let palavras = [];
  if (frase && !calmo) {
    const quebra = no => [...no.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\\s+)/).forEach(p => {
          if (!p) return;
          if (/^\\s+$/.test(p)) f.append(p);
          else { const s = document.createElement('span'); s.className = 'sl-pal'; s.textContent = p; f.append(s); }
        });
        n.replaceWith(f);
      } else if (n.nodeType === 1) quebra(n);
    });
    quebra(frase);
    palavras = [...frase.querySelectorAll('.sl-pal')];
  }
  const avanco = (el, ini = .9, fim = .45) => { const r = el.getBoundingClientRect(), h = innerHeight; return Math.min(1, Math.max(0, (h * ini - r.top) / (h * (ini - fim) + r.height))); };
  const barra = document.querySelector('.sl-progresso'), hero = document.querySelector('.sl-hero');
  let pedido = false;
  const aoRolar = () => {
    pedido = false;
    const doc = document.documentElement;
    barra.style.transform = 'scaleX(' + (scrollY / (doc.scrollHeight - innerHeight) || 0) + ')';
    if (calmo) return;
    if (hero && scrollY < innerHeight * 1.2) hero.style.setProperty('--py', (scrollY * .12).toFixed(1) + 'px');
    if (palavras.length) { const n = Math.round(avanco(frase) * palavras.length); palavras.forEach((p, i) => p.classList.toggle('sl-on', i < n)); }
  };
  const agenda = () => { if (!pedido) { pedido = true; requestAnimationFrame(aoRolar); } };
  addEventListener('scroll', agenda, { passive: true });
  addEventListener('resize', agenda);
  aoRolar();
})();
</script>`);

// (01/12) card do "Veja por que escolher" mais afastado da aba que desce da seção de cima
$('head').append('<style id="sl-porque-espaco">html body .elementor-element.elementor-element-48c5f8e7 > .e-con-inner{padding-top:130px!important}@media (max-width:767px){html body .elementor-element.elementor-element-48c5f8e7 > .e-con-inner{padding-top:76px!important}}</style>');

// ---------- (01/12) seção "Nossa estrutura" abaixo da Localização (formato da referência enviada) ----------
// Etiqueta, título em duas linhas com destaque, linha, texto, cartão de endereço, carrossel de fotos que encosta nas bordas,
// bolinhas e CTA dourado. A seção escura de cima desce uma "aba" curva com a seta, como nas outras divisas do site.
{
  const pinIco = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="10" r="2.3" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  const fotos = [
    ['est-01', 'Vista geral da fábrica da Jon Móveis, com as bancadas de produção'],
    ['est-02', 'Móveis brancos sendo montados na fábrica'],
    ['est-03', 'Bancada de montagem na fábrica'],
    ['est-04', 'Peças de móveis planejados em produção'],
    ['est-05', 'Painel ripado e chapas prontas para a montagem'],
    ['est-06', 'Fábrica da Jon Móveis vista do mezanino'],
    ['est-07', 'Painel estofado de cabeceira em produção'],
  ];
  W('3d9f8460').append(`
  <svg class="jm-loc-aba" viewBox="0 0 220 46" preserveAspectRatio="none" aria-hidden="true"><path d="M-2 -2H0C52 0 64 4 80 22C94 38 100 44 110 44C120 44 126 38 140 22C156 4 168 0 220 0H222V-2Z"/><path d="M0 0C52 0 64 4 80 22C94 38 100 44 110 44C120 44 126 38 140 22C156 4 168 0 220 0Z"/></svg>
  <a class="sl-db-rolar jm-loc-rolar" href="#estrutura" aria-label="Ir para a nossa estrutura"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M7 13l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`);
  W('3d9f8460').after(`
<section class="jm-est" id="estrutura" aria-labelledby="jm-est-titulo">
  <div class="jm-est-topo">
    <p class="jm-est-selo" data-sl-rev>Nossa estrutura</p>
    <h2 id="jm-est-titulo" data-sl-rev>Por dentro da<br>${D('Jon Móveis')}</h2>
    <span class="jm-est-linha" aria-hidden="true" data-sl-rev></span>
    <p class="jm-est-txt" data-sl-rev>Nossa produção é ampla e equipada com <strong>tecnologia de ponta</strong>, com uma equipe capacitada. Atendemos de <strong>segunda a quinta, das 7h às 17h</strong>, e na sexta, das 7h às 16h.</p>
    <a class="jm-est-end" href="${MAPS}" target="_blank" rel="noopener" data-sl-rev><span class="jm-est-end-ico">${pinIco}</span><span>${END1}<br>${END2}</span></a>
  </div>
  <div class="jm-est-trilha" tabindex="0" aria-label="Fotos da fábrica (role para os lados)">${fotos.map(([f, alt]) => `
    <figure class="jm-est-foto"><img src="img/jon/${f}.webp" alt="${alt}" width="720" height="960" loading="lazy"></figure>`).join('')}
  </div>
  <div class="jm-est-pontos" role="tablist" aria-label="Escolher fotos"></div>
  <div class="jm-est-cta" data-sl-rev><a class="sl-cta" href="${MAPS}" target="_blank" rel="noopener"><span class="sl-cta-txt">Ver a localização</span><span class="sl-cta-ico" aria-hidden="true">${pinIco}</span></a></div>
</section>`);
}
$('head').append(`<style id="jm-est-css">
/* aba escura que desce da Localização sobre a seção clara, com a seta dentro */
.jm-loc-aba{position:absolute;left:50%;bottom:-45px;transform:translateX(-50%);width:220px;height:46px;fill:#0d0c0b;display:block;overflow:visible;pointer-events:none;z-index:2}
html body .jm-loc-rolar{top:auto;bottom:-32px;background:#0d0c0b;color:#e2c08f}
html body .jm-loc-rolar:hover{background:#c9a46a;color:#161412}
.jm-est{position:relative;z-index:3;background:#fff;padding:120px 0 90px;font-family:Montserrat,sans-serif;color:#161412;overflow:hidden}
.jm-est-topo{max-width:760px;margin:0 auto;padding:0 24px;text-align:center;display:flex;flex-direction:column;align-items:center}
.jm-est-selo{display:inline-block;margin:0 0 22px;padding:8px 16px;border-radius:8px;background:#f4f2ef;border:1px solid rgba(22,20,18,.12);
  font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#161412}
.jm-est h2{margin:0;font-family:"Royal Castle",sans-serif;font-weight:400;text-transform:uppercase;color:#161412;font-size:clamp(30px,3.2vw,46px);line-height:1.12}
.jm-est-linha{display:block;width:220px;height:1px;margin:26px 0;background:linear-gradient(90deg,rgba(201,164,106,0),#c9a46a,rgba(201,164,106,0))}
.jm-est-txt{margin:0 0 26px;max-width:560px;font-size:15px;line-height:1.7;color:#4a3f3b}
.jm-est-txt strong{color:#161412;font-weight:600}
.jm-est-end{display:inline-flex;align-items:center;gap:16px;padding:14px 22px 14px 14px;border-radius:12px;text-align:left;text-decoration:none;
  background:linear-gradient(135deg,#f4f2ef,#e9e3da);border:1px solid rgba(22,20,18,.1);box-shadow:0 10px 26px rgba(22,20,18,.08);
  font-size:14px;line-height:1.55;color:#2b2723;transition:transform .25s,box-shadow .25s}
.jm-est-end:hover{transform:translateY(-2px);box-shadow:0 14px 30px rgba(22,20,18,.12)}
.jm-est-end-ico{flex:0 0 44px;width:44px;height:44px;border-radius:9px;background:linear-gradient(180deg,#2b2723,#161412);color:#e2c08f;display:flex;align-items:center;justify-content:center}
.jm-est-end-ico svg{width:22px;height:22px}
/* carrossel: fotos em retrato, encostando nas bordas da tela */
.jm-est-trilha{display:flex;gap:10px;margin-top:56px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.jm-est-trilha::-webkit-scrollbar{display:none}
.jm-est-trilha:focus-visible{outline:2px solid #c9a46a;outline-offset:-2px}
.jm-est-foto{flex:0 0 calc((100% - 30px) / 4.25);margin:0;aspect-ratio:3 / 4;max-height:560px;border-radius:10px;overflow:hidden;scroll-snap-align:start;background:#ece8e2}
.jm-est-foto:first-child{border-top-left-radius:0;border-bottom-left-radius:0}
.jm-est-foto img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .6s cubic-bezier(.2,.7,.2,1)}
.jm-est-foto:hover img{transform:scale(1.04)}
.jm-est-pontos{display:flex;justify-content:center;gap:7px;margin:26px 0 0}
.jm-est-pontos button{width:8px;height:8px;padding:0;border:0;border-radius:999px;background:rgba(22,20,18,.22);cursor:pointer;transition:width .3s,background .3s}
.jm-est-pontos button[aria-selected="true"]{width:22px;background:#b8925a}
.jm-est-cta{display:flex;justify-content:center;margin-top:34px}
@media (max-width:1024px){.jm-est-foto{flex-basis:calc((100% - 20px) / 2.6)}}
@media (max-width:767px){
  .jm-loc-aba{width:170px;height:36px;bottom:-35px}
  html body .jm-loc-rolar{bottom:-24px}
  .jm-est{padding:90px 0 70px}
  .jm-est-topo{padding:0 20px}
  .jm-est-txt{font-size:14px}
  .jm-est-end{padding:12px 16px 12px 12px;font-size:13px;gap:12px}
  .jm-est-end-ico{flex-basis:40px;width:40px;height:40px}
  .jm-est-trilha{margin-top:40px;gap:8px;scroll-padding:0 20px;padding:0 20px}
  .jm-est-foto{flex-basis:76%}
  .jm-est-foto:first-child{border-radius:10px}
}
</style>`);
$('body').append(`<script id="jm-est-js">
(() => {
  const trilha = document.querySelector('.jm-est-trilha'), pontos = document.querySelector('.jm-est-pontos');
  if (!trilha || !pontos) return;
  const fotos = [...trilha.children];
  let paginas = 1, atual = 0;
  const passo = () => fotos[1] ? fotos[1].offsetLeft - fotos[0].offsetLeft : trilha.clientWidth;
  const monta = () => {
    const porTela = Math.max(1, Math.floor(trilha.clientWidth / passo() + .15));
    paginas = Math.max(1, fotos.length - porTela + 1);
    pontos.innerHTML = Array.from({ length: paginas }, (_, i) => '<button type="button" role="tab" aria-label="Foto ' + (i + 1) + '"></button>').join('');
    pontos.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => { ir(i); pausa(); }));
    marca();
  };
  const marca = () => {
    atual = Math.min(paginas - 1, Math.round(trilha.scrollLeft / passo()));
    pontos.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-selected', String(i === atual)));
  };
  const ir = i => trilha.scrollTo({ left: i * passo() });
  let timer, parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gira = () => { clearInterval(timer); if (!parado) timer = setInterval(() => ir(atual + 1 >= paginas ? 0 : atual + 1), 4500); };
  const pausa = () => { parado = true; clearInterval(timer); };
  trilha.addEventListener('scroll', () => requestAnimationFrame(marca), { passive: true });
  trilha.addEventListener('pointerdown', pausa);
  trilha.addEventListener('mouseenter', () => clearInterval(timer));
  trilha.addEventListener('mouseleave', gira);
  addEventListener('resize', monta);
  monta(); gira();
})();
</script>`);

// ================= Jon Móveis (01/12): ajustes de layout e limpeza =================
// seções antigas do Elementor que ficavam só escondidas (hero, ambientes e "escolha"): saem do HTML
for (const id of ['71ee35da', '5acfb064', '621dcdd']) remove(id);
$('head').append(`<style id="jm-ajustes">
/* o degradê dourado é recortado no texto: sem folga em cima, o acento do "Ó" (Jon Móveis) sumia */
html body .degrade,html body .degrade2{padding-top:.22em}
.jm-nowrap{white-space:nowrap}
/* restos do azul do modelo (#001D2E) nas seções do Elementor: etiquetas, títulos e ícones do FAQ passam para preto/dourado */
html body .elementor-element.elementor-element-4a619f50,html body .elementor-element.elementor-element-75accf5,html body .elementor-element.elementor-element-5ff71d13{border-color:rgba(22,20,18,.13)!important}
html body .elementor-element.elementor-element-4a619f50 .elementor-icon-list-text,html body .elementor-element.elementor-element-75accf5 .elementor-icon-list-text,html body .elementor-element.elementor-element-5ff71d13 .elementor-icon-list-text{color:#161412!important}
html body .elementor-element.elementor-element-4a619f50 circle,html body .elementor-element.elementor-element-75accf5 circle,html body .elementor-element.elementor-element-5ff71d13 circle{fill:#b8925a!important}
html body .elementor-element.elementor-element-5515ecaf .elementor-heading-title,html body .elementor-element.elementor-element-6bbf1770 .elementor-heading-title,html body .elementor-element.elementor-element-41a93c3f .elementor-heading-title{color:#161412!important}
html body .elementor-element.elementor-element-5fc613da path,html body .elementor-element.elementor-element-7c6c04db .e-n-accordion-item rect{fill:#161412!important}
html body .elementor-element.elementor-element-5fc613da rect{stroke:#161412!important}
/* rodapé: horário com o mesmo estilo dos links */
.sl-rod-contato span{font-size:14px;line-height:1.5;color:rgba(255,255,255,.72)}
</style>`);
// ---------- (01/12) FAQ (7c6c04db): fundo preto com brilho dourado (igual à Localização) e todas as respostas abertas ----------
W('7c6c04db').find('details.e-n-accordion-item').attr('open', '');
W('7c6c04db').find('summary.e-n-accordion-item-title').attr('aria-expanded', 'true');
W('7c6c04db').find('.elementor-widget-n-accordion').each((_, el) => {
  const s = $(el).attr('data-settings');
  if (s) $(el).attr('data-settings', s.split('"default_state":"all_collapsed"').join('"default_state":"expanded"'));
});
$('head').append(`<style id="jm-faq-escuro">
html body .elementor-element.elementor-element-7c6c04db:not(.elementor-motion-effects-element-type-background){background-color:#0d0c0b!important;
  background-image:radial-gradient(ellipse 50% 60% at 100% 0%,rgba(201,164,106,.12),transparent 70%),radial-gradient(ellipse 45% 55% at 0% 100%,rgba(201,164,106,.08),transparent 70%)!important}
html body .elementor-element.elementor-element-41a93c3f .elementor-heading-title{color:#f4efe8!important}
html body .elementor-element.elementor-element-5ff71d13{border-color:rgba(201,164,106,.35)!important;background:rgba(201,164,106,.06)!important}
html body .elementor-element.elementor-element-5ff71d13 .elementor-icon-list-text{color:#f4efe8!important}
html body .elementor-element.elementor-element-5fc613da path{fill:#e2c08f!important}
html body .elementor-element.elementor-element-5fc613da rect{stroke:#c9a46a!important}
/* mesmo formato (pílula do título + bloco da resposta), só nas cores escuras com dourado */
html body .elementor-element.elementor-element-7c6c04db .elementor-widget-n-accordion{box-shadow:0 14px 34px rgba(0,0,0,.4)!important}
html body .elementor-element.elementor-element-7c6c04db .e-n-accordion-item-title{background-image:linear-gradient(90deg,#2b2723 0%,#1f1c19 100%)!important;border-color:rgba(201,164,106,.3)!important}
html body .elementor-element.elementor-element-7c6c04db .e-n-accordion-item [role=region]{background-image:linear-gradient(90deg,rgba(43,39,35,.55) 0%,#161412 100%)!important;border:1px solid rgba(201,164,106,.14)}
html body .elementor-element.elementor-element-7c6c04db .e-n-accordion-item-title-text{color:#f4efe8!important;font-weight:600}
html body .elementor-element.elementor-element-7c6c04db .elementor-widget-text-editor,html body .elementor-element.elementor-element-7c6c04db .elementor-widget-text-editor *{color:rgba(244,239,232,.74)!important}
html body .elementor-element.elementor-element-7c6c04db .e-n-accordion-item-title-icon circle{fill:rgba(201,164,106,.14)!important;fill-opacity:1!important}
html body .elementor-element.elementor-element-7c6c04db .e-n-accordion-item rect{fill:#e2c08f!important}
/* aberto: o "+" vira "−" (esconde a barra vertical) */
html body .elementor-element.elementor-element-7c6c04db details[open] .e-n-accordion-item-title-icon rect + rect{opacity:0}
</style>`);
let out = $.html().replace(/url\("https:\/\/faiol\.com[^"]*"\)/g, 'url("data:,")');
// título da página do modelo dentro da configuração do Elementor
out = out.split('"title":"Faiol%20-%20Faiol%20Construtora"').join('"title":"Jon%20M%C3%B3veis"');
fs.writeFileSync(path.join(root, 'index.html'), out);
console.log('ok');
