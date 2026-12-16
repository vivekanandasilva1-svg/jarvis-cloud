// Gera as paginas de venda por palavra-chave (SEO) em public/. Uso: node scripts/gerar-paginas-seo.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const SITE = 'https://lumia-marketing.com';
const ZAP = '5582993220377';
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const paginas = [
  {
    slug: 'crm-para-clinicas',
    titulo: 'CRM para clínicas com IA: atendimento e agenda no WhatsApp | Lumia',
    desc: 'CRM para clínicas com inteligência artificial: atende no WhatsApp e no Instagram 24h, agenda consultas, faz follow-up de orçamentos e mostra de qual anúncio vem cada paciente.',
    h1: 'CRM para clínicas que <span class="ouro">atende e agenda sozinho.</span>',
    sub: 'A Lumia responde seus pacientes no WhatsApp e no Instagram em segundos, marca consultas, cobra o retorno de orçamentos e organiza tudo num funil visual.',
    dores: [
      ['Perco paciente fora do horário', 'A IA responde de dia, de noite e no fim de semana, tira dúvidas e já oferece horários da agenda.'],
      ['Pacientes faltam à consulta', 'Lembretes automáticos antes da consulta e contato com quem faltou para remarcar.'],
      ['Orçamento fica sem retorno', 'O follow-up chama quem não fechou, nos dias que você definir, e para quando a pessoa responde.'],
      ['Não sei qual anúncio traz paciente', 'A origem de cada lead aparece por campanha, e o relatório mostra o que está dando resultado.']
    ],
    faq: [
      ['O que é um CRM para clínicas?', 'É um sistema que organiza o contato com pacientes e interessados: conversas, agendamentos, orçamentos e retornos, num funil que mostra em que etapa cada pessoa está.'],
      ['A Lumia integra com o Clinicorp?', 'Sim. Ela consulta os horários por profissional e marca direto na agenda do Clinicorp, e os orçamentos em aberto entram no follow-up.'],
      ['Preciso trocar meu número de WhatsApp?', 'Não. Você conecta o número que já usa lendo um QR code, como no WhatsApp Web.']
    ]
  },
  {
    slug: 'ia-para-whatsapp-de-clinicas',
    titulo: 'IA para WhatsApp de clínicas: atendimento automático 24h | Lumia',
    desc: 'Inteligência artificial para o WhatsApp da clínica: responde pacientes em segundos, agenda consultas, entende áudios e passa para a equipe só o que precisa de gente.',
    h1: 'IA para o WhatsApp da sua clínica, <span class="ouro">24 horas por dia.</span>',
    sub: 'A Lumia conversa como uma recepcionista: entende áudio, tira dúvidas, agenda e chama sua equipe quando a conversa precisa de uma pessoa.',
    dores: [
      ['Demoro para responder', 'Respostas em segundos, com “digitando…” como uma pessoa, a qualquer hora.'],
      ['Minha recepção está sobrecarregada', 'A IA cuida das perguntas repetidas e a equipe foca em quem está pronto para agendar.'],
      ['Chegam áudios e eu não consigo ouvir', 'Os áudios são transcritos e respondidos pela IA, sem ninguém parar para escutar.'],
      ['Quero assumir uma conversa', 'Você pausa a IA em qualquer conversa e assume na hora, e os leads são distribuídos entre a equipe.']
    ],
    faq: [
      ['A IA responde qualquer coisa aos pacientes?', 'Não. Ela segue as instruções que você escreve: o que pode falar, o que oferecer e as regras. Você pode pausá-la quando quiser.'],
      ['Ela agenda de verdade?', 'Sim, se você conectar o Clinicorp ela marca direto na agenda. Sem ele, usa a agenda interna da Lumia ou apenas pré-agenda para sua equipe confirmar.'],
      ['Funciona também no Instagram?', 'Sim. O atendimento vale para WhatsApp e Instagram, no mesmo painel.']
    ]
  },
  {
    slug: 'crm-para-empresas',
    titulo: 'CRM com IA para empresas: leads, WhatsApp e follow-up em um só lugar | Lumia',
    desc: 'CRM com inteligência artificial para empresas que vendem pelo WhatsApp: atendimento automático, funil visual, distribuição de leads para a equipe, disparos e origem de cada lead.',
    h1: 'CRM com IA para empresas que <span class="ouro">vendem pelo WhatsApp.</span>',
    sub: 'Atendimento automático, funil visual, follow-up e distribuição de leads para a equipe, tudo num painel e conectado aos seus anúncios.',
    dores: [
      ['Meus leads estão espalhados', 'Conversas, funil e contatos em um só painel, com histórico de cada cliente.'],
      ['Vendedor demora ou esquece de retornar', 'Follow-up automático por etapa do funil e distribuição em rodízio entre os vendedores.'],
      ['Não sei de onde vem o lead', 'Cada lead mostra a campanha de origem e você vê qual anúncio realmente vende.'],
      ['Tenho vários números de WhatsApp', 'Conecte todos e organize um funil por setor, cada equipe vendo só os seus leads.']
    ],
    faq: [
      ['A Lumia serve só para clínicas?', 'Ela nasceu dentro de uma clínica, mas o atendimento, o CRM, os disparos, o Instagram e os relatórios servem para qualquer negócio que atende cliente pelo WhatsApp.'],
      ['Posso usar com a minha equipe de vendas?', 'Sim. Cada pessoa tem login próprio, vê os leads que são dela e pode assumir qualquer conversa da IA.'],
      ['Como funciona o preço?', 'O valor é montado de acordo com os módulos e o tamanho da operação. Fale com a gente para receber a proposta.']
    ]
  }
];

const css = `:root{--fundo:#1c1d20;--fundo-2:#232428;--card:#2e3035;--borda:#44474e;--bo:rgba(212,175,55,.35);--ouro:#d4af37;--oc:#f0cf6b;--texto:#ecebe7;--dim:#a9abb0}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:var(--fundo);color:var(--texto);line-height:1.6}
a{color:inherit}.wrap{max-width:960px;margin:0 auto;padding:0 20px}.ouro{background:linear-gradient(90deg,var(--oc),var(--ouro));-webkit-background-clip:text;background-clip:text;color:transparent}
header{border-bottom:1px solid var(--borda)}header .wrap{display:flex;align-items:center;justify-content:space-between;height:60px}.marca{display:flex;align-items:center;gap:8px;font-weight:800;letter-spacing:.1em;text-decoration:none}.marca img{width:26px;height:26px}
.btn{display:inline-block;padding:13px 24px;border-radius:999px;font-weight:700;text-decoration:none;border:1px solid var(--bo)}.btn-ouro{background:linear-gradient(180deg,var(--oc),var(--ouro));color:#241c05;border-color:transparent}.btn-ouro:hover{filter:brightness(1.07)}
.hero{padding:64px 0 36px;text-align:center}.hero h1{font-size:clamp(30px,5vw,48px);line-height:1.12;margin:0 0 16px}.hero p{max-width:640px;margin:0 auto 24px;color:var(--dim);font-size:18px}
section{padding:40px 0}h2{font-size:clamp(22px,3.4vw,30px);margin:0 0 18px;text-align:center}
.chips{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}.chip{padding:10px 16px;border-radius:999px;border:1px solid var(--borda);background:var(--card);color:var(--texto);font:inherit;cursor:pointer}.chip[aria-pressed=true]{border-color:var(--ouro);background:linear-gradient(180deg,var(--oc),var(--ouro));color:#241c05;font-weight:700}
.resp{margin:18px auto 0;max-width:620px;padding:18px 20px;border:1px solid var(--bo);border-radius:16px;background:var(--fundo-2);text-align:center;min-height:84px}.resp b{color:var(--oc)}
.passos{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}.passo{background:var(--card);border:1px solid var(--borda);border-radius:16px;padding:18px}.passo i{font-style:normal;display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--ouro);color:#241c05;font-weight:800;margin-bottom:8px}.passo p{margin:0;color:var(--dim)}
.bonus{border:1px solid var(--bo);border-radius:18px;padding:22px;background:linear-gradient(180deg,rgba(212,175,55,.1),transparent);text-align:center}.bonus p{margin:8px auto 14px;max-width:560px;color:var(--dim)}
details{background:var(--card);border:1px solid var(--borda);border-radius:12px;padding:14px 18px;margin-bottom:10px}summary{cursor:pointer;font-weight:600}details p{margin:10px 0 0;color:var(--dim)}
.final{text-align:center}.mais{display:flex;gap:16px;flex-wrap:wrap;justify-content:center;margin-top:18px}.mais a{color:var(--oc)}
footer{border-top:1px solid var(--borda);padding:22px 0;color:var(--dim);font-size:14px;text-align:center}footer a{margin:0 8px}`;

for (const p of paginas) {
  const url = `${SITE}/${p.slug}`;
  const zap = (m) => `https://wa.me/${ZAP}?text=${encodeURIComponent(m)}`;
  const ld = [
    { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Lumia', applicationCategory: 'BusinessApplication', operatingSystem: 'Web', url, description: p.desc, inLanguage: 'pt-BR' },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
  ];
  const outras = paginas.filter((o) => o.slug !== p.slug).map((o) => `<a href="/${o.slug}">${esc(o.titulo.split('|')[0].trim())}</a>`).join('');
  const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(p.titulo)}</title>
<meta name="description" content="${esc(p.desc)}" />
<link rel="canonical" href="${url}" />
<meta name="robots" content="index,follow,max-image-preview:large" />
<meta property="og:type" content="website" /><meta property="og:site_name" content="Lumia" /><meta property="og:locale" content="pt_BR" />
<meta property="og:title" content="${esc(p.titulo)}" /><meta property="og:description" content="${esc(p.desc)}" />
<meta property="og:url" content="${url}" /><meta property="og:image" content="${SITE}/login-logo.png" />
<meta name="theme-color" content="#1c1d20" /><link rel="icon" href="/icon.svg" />
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<style>${css}</style>
</head>
<body>
<header><div class="wrap"><a class="marca" href="/conheca"><img src="/login-logo.png" alt="" />LUMIA</a><a class="btn btn-ouro" href="${zap('Olá! Quero conhecer a Lumia.')}" target="_blank" rel="noopener">Falar com a Lumia</a></div></header>
<main>
<section class="hero"><div class="wrap">
<h1>${p.h1}</h1>
<p>${esc(p.sub)}</p>
<a class="btn btn-ouro" href="${zap('Olá! Quero agendar uma apresentação da Lumia.')}" target="_blank" rel="noopener">Quero agendar uma apresentação</a>
<p style="margin-top:14px;font-size:14px">Apresentação com o seu caso, sem compromisso.</p>
</div></section>
<section><div class="wrap">
<h2>Qual é o seu maior problema hoje?</h2>
<div class="chips" id="chips">${p.dores.map((d, i) => `<button class="chip" type="button" data-i="${i}" aria-pressed="false">${esc(d[0])}</button>`).join('')}</div>
<div class="resp" id="resp" aria-live="polite">Toque em uma opção e veja como a Lumia resolve.</div>
</div></section>
<section><div class="wrap">
<h2>Como funciona</h2>
<div class="passos">
<div class="passo"><i>1</i><p><b>Conecte</b> seu WhatsApp e Instagram em poucos minutos.</p></div>
<div class="passo"><i>2</i><p><b>Ensine</b> a IA: o que falar, o que oferecer e as regras da sua empresa.</p></div>
<div class="passo"><i>3</i><p><b>Acompanhe</b> conversas, funil e resultados em um painel só.</p></div>
</div>
</div></section>
<section><div class="wrap"><div class="bonus"><h2 style="margin-bottom:6px">🎁 Bônus: acesso à Oca Digital</h2>
<p>Clientes da Lumia ganham a Oca Digital: roteiros de vídeo prontos, agenda anual de datas e eventos, IA para entender seus anúncios e tutoriais em vídeo.</p>
<a class="btn" href="/conheca#bonus">Ver o bônus</a></div></div></section>
<section><div class="wrap"><h2>Perguntas frequentes</h2>
${p.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
</div></section>
<section class="final"><div class="wrap">
<h2>Veja a Lumia funcionando <span class="ouro">no seu caso.</span></h2>
<a class="btn btn-ouro" href="${zap('Olá! Quero conhecer a Lumia.')}" target="_blank" rel="noopener">Falar com a gente no WhatsApp</a>
<div class="mais"><a href="/conheca">Conhecer a Lumia completa</a>${outras}</div>
</div></section>
</main>
<footer><div class="wrap"><a href="/conheca">Lumia</a><a href="/privacidade.html">Privacidade</a><a href="/">Entrar</a><div style="margin-top:8px">© ${new Date().getFullYear()} Lumia · lumia-marketing.com</div></div></footer>
<script>
(()=>{const d=${JSON.stringify(p.dores.map((x) => x[1]))};const r=document.getElementById('resp');const cs=[...document.querySelectorAll('.chip')];
cs.forEach((c)=>c.addEventListener('click',()=>{cs.forEach((x)=>x.setAttribute('aria-pressed',x===c?'true':'false'));r.innerHTML='';const b=document.createElement('b');b.textContent='Com a Lumia: ';r.append(b,document.createTextNode(d[Number(c.dataset.i)]));}));})();
</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(raiz, `${p.slug}.html`), html, 'utf8');
}

const urls = ['conheca', ...paginas.map((p) => p.slug)];
const hoje = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(raiz, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}/${u}</loc><lastmod>${hoje}</lastmod></url>`).join('\n')}\n</urlset>\n`, 'utf8');
fs.writeFileSync(path.join(raiz, 'robots.txt'), `User-agent: *\nAllow: /conheca\nAllow: /crm-para-clinicas\nAllow: /ia-para-whatsapp-de-clinicas\nAllow: /crm-para-empresas\nAllow: /privacidade.html\nDisallow: /api/\nDisallow: /indicacao/\nDisallow: /proposta\n\nSitemap: ${SITE}/sitemap.xml\n`, 'utf8');
console.log('ok', urls.length);
