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
<footer><div class="wrap"><a href="/conheca">Lumia</a><a href="/blog/">Blog</a><a href="/privacidade.html">Privacidade</a><a href="/">Entrar</a><div style="margin-top:8px">© ${new Date().getFullYear()} Lumia · lumia-marketing.com</div></div></footer>
<script>
(()=>{const d=${JSON.stringify(p.dores.map((x) => x[1]))};const r=document.getElementById('resp');const cs=[...document.querySelectorAll('.chip')];
cs.forEach((c)=>c.addEventListener('click',()=>{cs.forEach((x)=>x.setAttribute('aria-pressed',x===c?'true':'false'));r.innerHTML='';const b=document.createElement('b');b.textContent='Com a Lumia: ';r.append(b,document.createTextNode(d[Number(c.dataset.i)]));}));})();
</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(raiz, `${p.slug}.html`), html, 'utf8');
}


// ---------- blog ----------
const artigos = [
  {
    slug: 'como-reduzir-faltas-em-consultas-na-clinica',
    titulo: 'Como reduzir faltas em consultas na clínica: 7 ações que funcionam',
    desc: 'Faltas em consulta custam caro para a clínica. Veja 7 ações práticas para reduzir o não comparecimento, com lembretes no WhatsApp, remarcação fácil e contato com quem faltou.',
    data: '2026-12-15',
    min: 5,
    zap: 'Olá! Quero reduzir as faltas na minha clínica com a Lumia.',
    intro: 'Paciente que marca e não aparece deixa um horário vazio, atrasa a agenda do dia e é receita que não volta. A boa notícia é que boa parte das faltas é esquecimento ou imprevisto, e dá para reduzir com processo simples. Estas são 7 ações que qualquer clínica pode aplicar.',
    secoes: [
      ['1. Confirme a consulta antes do dia', ['Mande uma mensagem de confirmação 1 a 2 dias antes e outra poucas horas antes. Deixe claro o dia, o horário, o profissional e o endereço, e peça uma resposta curta como "1 para confirmar, 2 para remarcar".', 'Quem responde "confirmo" assume o compromisso. Quem não responde vira alvo de uma ligação ou de um segundo contato da recepção.']],
      ['2. Facilite remarcar', ['Muita falta é de quem queria vir, mas surgiu um compromisso e ficou sem graça de avisar. Deixe explícito que remarcar é fácil, e responda rápido quando alguém pedir.', 'Se a pessoa precisa esperar até o dia seguinte para remarcar, ela tende a sumir. Atendimento no WhatsApp 24 horas resolve isso.']],
      ['3. Use mensagens curtas e pessoais', ['Texto longo e frio é ignorado. Use o nome do paciente, o nome do profissional e uma frase simples. Evite parecer cobrança.']],
      ['4. Tenha uma lista de espera', ['Quando alguém cancela com antecedência, o horário pode ser oferecido a quem está esperando. Assim a falta deixa de ser perda total.']],
      ['5. Fale com quem faltou no mesmo dia', ['Entre em contato com o paciente que não veio ainda no dia da consulta, com tom acolhedor, e ofereça um novo horário. Quanto mais tempo passa, menor a chance de voltar.']],
      ['6. Reforce o valor da consulta', ['Explique no agendamento por que a consulta importa e o que será feito, principalmente em tratamentos em etapas. Quem entende o motivo falta menos.']],
      ['7. Meça sua taxa de faltas', ['Calcule: faltas no período dividido pelo total de consultas agendadas. Acompanhe por mês e por profissional. Sem medir, não dá para saber se as ações estão funcionando.']]
    ],
    lumia: 'Na Lumia, esse processo roda sozinho: ela guarda a consulta agendada no Clinicorp, manda lembretes antes do dia, atende no WhatsApp quando o paciente quer remarcar e retoma o contato com quem faltou, com intervalo e horário que você define. A sua equipe só entra quando a conversa pede uma pessoa.',
    faq: [
      ['Qual é uma taxa de faltas considerada boa?', 'Varia por especialidade e região, então compare principalmente com a sua própria clínica ao longo dos meses. O importante é medir e ver a taxa cair depois das ações.'],
      ['Lembrete automático no WhatsApp funciona?', 'Em geral sim, porque a pessoa vê a mensagem rápido e pode responder na hora. O texto curto, com nome e horário, costuma funcionar melhor.']
    ]
  },
{
  "slug": "follow-up-de-orcamento-na-clinica",
  "titulo": "Follow-up de orçamento na clínica: como cobrar retorno sem parecer insistente",
  "desc": "Muitos orçamentos de clínica ficam sem resposta. Veja como fazer follow-up de orçamento no WhatsApp com cadência, tom certo e o momento de parar.",
  "data": "2026-12-15",
  "min": 5,
  "zap": "Olá! Quero fazer follow-up dos orçamentos da minha clínica com a Lumia.",
  "intro": "Quem pede um orçamento demonstrou interesse, mas raramente decide na hora. Sem retorno da clínica, a pessoa esfria, compara preço ou simplesmente esquece. Follow-up bem feito recupera esses casos sem pressionar. Veja como.",
  "secoes": [
    [
      "1. Entenda por que o paciente não respondeu",
      [
        "As razões mais comuns são dúvida sobre o valor, medo do tratamento, falta de tempo e esquecimento. Cada uma pede uma abordagem diferente, então a primeira mensagem deve abrir espaço para a pessoa dizer o que a trava, e não só perguntar se vai fechar."
      ]
    ],
    [
      "2. Defina uma cadência, e não uma cobrança só",
      [
        "Em vez de uma mensagem isolada, planeje uma sequência curta: um primeiro contato poucos dias depois do orçamento, um segundo com informação útil (como o tratamento funciona, formas de pagamento) e um terceiro mais leve. Espaçar os contatos evita parecer insistência."
      ]
    ],
    [
      "3. Mude o conteúdo a cada mensagem",
      [
        "Repetir a mesma pergunta cansa. Alterne: dúvida sobre o tratamento, condição de pagamento, horário disponível, depoimento ou antes e depois, sempre respeitando as regras do seu conselho profissional."
      ]
    ],
    [
      "4. Escreva no tom de conversa",
      [
        "Use o nome, uma frase curta e uma pergunta aberta. Compare: 'Oi, Ana! Ficou alguma dúvida sobre o orçamento?' funciona melhor que um texto longo com todos os valores de novo."
      ]
    ],
    [
      "5. Saiba a hora de parar",
      [
        "Quando a pessoa responde, o follow-up automático deve parar e a conversa seguir de forma normal. E quem pediu para não receber mais mensagens nunca deve receber de novo. Respeitar isso protege sua marca e seu número de WhatsApp."
      ]
    ],
    [
      "6. Meça o que fecha",
      [
        "Acompanhe quantos orçamentos viram tratamento fechado, por tipo de procedimento e por etapa da cadência. Isso mostra qual mensagem funciona e quando vale insistir."
      ]
    ]
  ],
  "lumia": "A Lumia faz esse follow-up por etapa do funil: busca os orçamentos em aberto no Clinicorp, envia a cadência nos dias e horários que você definir, muda o texto a cada contato, para quando o paciente responde e segue o atendimento pela IA. Sua equipe só entra quando o paciente quer fechar ou precisa de uma pessoa.",
  "faq": [
    [
      "Quantas mensagens de follow-up são demais?",
      "Não há número mágico, mas uma sequência curta, espaçada em dias e com conteúdo diferente em cada contato costuma ser bem aceita. Pare quando houver resposta ou pedido para não receber mais."
    ],
    [
      "Posso mandar o valor de novo no follow-up?",
      "Pode, mas o melhor é variar. Alterne informação sobre o tratamento, condições de pagamento e disponibilidade de agenda, em vez de repetir o mesmo valor."
    ]
  ]
},
{
  "slug": "atendimento-whatsapp-clinica-fora-do-horario",
  "titulo": "Atendimento no WhatsApp da clínica fora do horário: como não perder pacientes",
  "desc": "Muitos pacientes chamam a clínica à noite e no fim de semana. Veja como atender no WhatsApp fora do horário, com resposta rápida, agendamento e a ajuda da IA.",
  "data": "2026-12-15",
  "min": 5,
  "zap": "Olá! Quero atender o WhatsApp da minha clínica fora do horário com a Lumia.",
  "intro": "Boa parte das pessoas pesquisa e chama uma clínica à noite, no fim de semana ou no intervalo do trabalho. Se a resposta só chega no dia seguinte, ela já falou com outra clínica. Atender fora do horário não precisa significar trabalhar fora do horário.",
  "secoes": [
    [
      "1. Responda rápido, mesmo que não seja uma pessoa",
      [
        "O primeiro retorno costuma pesar mais do que o preço. Uma resposta em segundos mostra que a clínica é organizada e mantém o interesse do paciente vivo até a conversa continuar."
      ]
    ],
    [
      "2. Tenha uma mensagem de ausência útil",
      [
        "Evite só 'estamos fechados'. Informe o horário de funcionamento, o que você já pode resolver na hora e quando o retorno acontece. Melhor ainda: ofereça horários de avaliação para a pessoa já escolher."
      ]
    ],
    [
      "3. Prepare respostas para as dúvidas mais comuns",
      [
        "Valor de avaliação, convênios, endereço, formas de pagamento e como funciona o primeiro atendimento respondem a maioria das conversas. Escreva essas respostas com cuidado e mantenha-as atualizadas."
      ]
    ],
    [
      "4. Agende sem depender da recepção",
      [
        "A conversa que termina em 'a recepção entra em contato amanhã' perde força. Se o paciente já pode escolher dia e horário no momento em que está interessado, a chance de comparecer sobe."
      ]
    ],
    [
      "5. Deixe claro quando uma pessoa assume",
      [
        "Casos delicados, reclamações e negociações precisam de gente. O ideal é que a IA saiba passar a conversa para a equipe e que a equipe consiga assumir com um clique, com o histórico à vista."
      ]
    ],
    [
      "6. Respeite horários de mensagens ativas",
      [
        "Uma coisa é responder a quem chamou, outra é mandar mensagem por iniciativa da clínica. Para follow-ups e lembretes, defina uma janela de horário razoável e evite madrugada."
      ]
    ]
  ],
  "lumia": "A Lumia atende o WhatsApp e o Instagram 24 horas por dia: responde em segundos, entende áudios, consulta os horários e agenda direto no Clinicorp, e passa para sua equipe só o que precisa de uma pessoa. Você define o que ela pode falar, e pode pausar a IA em qualquer conversa e assumir na hora.",
  "faq": [
    [
      "A IA responde qualquer coisa ao paciente?",
      "Não. Ela segue as instruções que você escreve: o que pode falar, o que oferecer e as regras da clínica. Você pode pausá-la em qualquer conversa."
    ],
    [
      "Preciso trocar meu número de WhatsApp?",
      "Não. Você conecta o número que já usa, lendo um QR code como no WhatsApp Web."
    ]
  ]
},
{
  "slug": "custo-por-lead-clinica-como-medir-retorno-do-anuncio",
  "titulo": "Custo por lead de clínica: como medir o retorno do anúncio de verdade",
  "desc": "Custo por lead não diz se o anúncio da clínica deu certo. Veja como medir conversas, agendamentos e tratamentos fechados por campanha e calcular o retorno real.",
  "data": "2026-12-15",
  "min": 6,
  "zap": "Olá! Quero saber de qual anúncio vêm os pacientes da minha clínica com a Lumia.",
  "intro": "Muita clínica olha só o custo por lead e conclui se o anúncio foi bom ou ruim. O problema é que um lead barato pode nunca agendar, e um lead mais caro pode virar um tratamento grande. Para saber o retorno real, é preciso acompanhar o caminho inteiro, do clique ao paciente que fecha.",
  "secoes": [
    [
      "1. Defina o que conta como resultado",
      [
        "Em anúncios que levam ao WhatsApp, o resultado costuma ser a conversa iniciada. Em outros, é um formulário preenchido. Escolha uma definição e use a mesma em todos os relatórios, ou os números não vão bater entre si."
      ]
    ],
    [
      "2. Calcule o custo por resultado",
      [
        "Divida o valor investido pelo número de resultados do período. Se você gastou R$ 1.000 e iniciaram 50 conversas, o custo por conversa foi de R$ 20. É um bom começo, mas ainda não é o retorno."
      ]
    ],
    [
      "3. Acompanhe cada etapa do funil",
      [
        "Depois da conversa vêm o agendamento, o comparecimento, o orçamento e o fechamento. Meça quantos passam de uma etapa para a outra. Uma campanha com muitas conversas e pouco agendamento tem problema de atendimento ou de público, não só de anúncio."
      ]
    ],
    [
      "4. Descubra a origem de cada lead",
      [
        "Sem saber de qual campanha veio cada paciente, não dá para comparar o que funciona. Registre a origem no momento da primeira conversa e leve essa informação até o fechamento."
      ]
    ],
    [
      "5. Calcule o retorno",
      [
        "Some o valor dos tratamentos fechados que vieram da campanha e compare com o que foi investido. Valor fechado dividido pelo investimento mostra quanto cada real aplicado devolveu."
      ]
    ],
    [
      "6. Decida com base em um período suficiente",
      [
        "Poucos dias de dados enganam. Evite desligar ou escalar uma campanha olhando um período muito curto, principalmente em tratamentos de decisão mais longa."
      ]
    ]
  ],
  "lumia": "A Lumia identifica a campanha de origem de cada lead quando ele clica no anúncio para o WhatsApp, acompanha o paciente pelo funil até o fechamento e mostra os resultados por campanha, de forma compatível com o que o Gerenciador de Anúncios do Meta mostra. Assim você vê qual anúncio realmente traz paciente que fecha.",
  "faq": [
    [
      "Custo por lead baixo significa anúncio bom?",
      "Nem sempre. O que importa é quantos desses leads agendam, comparecem e fecham tratamento. Um custo por lead baixo com pouco fechamento pode sair mais caro no fim."
    ],
    [
      "Quanto tempo devo esperar para avaliar uma campanha?",
      "Depende do volume e do tipo de tratamento, mas evite decidir com poucos dias de dados. Compare períodos mais longos e acompanhe o funil inteiro."
    ]
  ]
}
];

const cssArt = `.artigo{max-width:720px;margin:0 auto;padding:40px 20px}.artigo h1{font-size:clamp(28px,4.4vw,40px);line-height:1.15;margin:0 0 10px}.meta{color:var(--dim);font-size:14px;margin-bottom:22px}.artigo h2{text-align:left;font-size:22px;margin:30px 0 10px}.artigo p{color:#d6d4cd;margin:0 0 14px;font-size:17px}.caixa{border:1px solid var(--bo);border-radius:16px;padding:18px 20px;background:var(--fundo-2);margin:28px 0}.lista-art{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));margin-top:16px}.lista-art a{display:block;background:var(--card);border:1px solid var(--borda);border-radius:16px;padding:18px;text-decoration:none}.lista-art a:hover{border-color:var(--ouro)}.lista-art small{color:var(--dim)}`;
const topo = (zapMsg) => `<header><div class="wrap"><a class="marca" href="/conheca"><img src="/login-logo.png" alt="" />LUMIA</a><a class="btn btn-ouro" href="https://wa.me/${ZAP}?text=${encodeURIComponent(zapMsg)}" target="_blank" rel="noopener">Falar com a Lumia</a></div></header>`;
const rodape = `<footer><div class="wrap"><a href="/conheca">Lumia</a><a href="/blog/">Blog</a><a href="/privacidade.html">Privacidade</a><a href="/">Entrar</a><div style="margin-top:8px">© ${new Date().getFullYear()} Lumia · lumia-marketing.com</div></div></footer>`;
const cabeca = (titulo, desc, url, tipo, extraLd, bodyAttrs = '') => `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}" />
<link rel="canonical" href="${url}" />
<meta name="robots" content="index,follow,max-image-preview:large" />
<meta property="og:type" content="${tipo}" /><meta property="og:site_name" content="Lumia" /><meta property="og:locale" content="pt_BR" />
<meta property="og:title" content="${esc(titulo)}" /><meta property="og:description" content="${esc(desc)}" />
<meta property="og:url" content="${url}" /><meta property="og:image" content="${SITE}/login-logo.png" />
<meta name="theme-color" content="#1c1d20" /><link rel="icon" href="/icon.svg" />
<script type="application/ld+json">${JSON.stringify(extraLd)}</script>
<style>${css}${cssArt}</style>
<link rel="stylesheet" href="/blog/blog.css?v=2" />
<script src="/blog/blog.js?v=2" defer></script>
</head>
<body ${bodyAttrs}>
`;

const extrasArt = {
  'como-reduzir-faltas-em-consultas-na-clinica': { cat: 'Agenda e faltas', ferramenta: 'faltas', quiz: [
    { p: 'Quando enviar a confirmação da consulta?', ops: ['Só no dia, na hora da consulta', '1 a 2 dias antes e de novo poucas horas antes', 'Nunca, para não incomodar'], certa: 1, expl: 'Dois lembretes, com tempo para remarcar e outro perto do horário, funcionam melhor.' },
    { p: 'O que fazer com quem faltou?', ops: ['Esquecer o paciente', 'Contato acolhedor no mesmo dia oferecendo novo horário', 'Cobrar de forma firme'], certa: 1, expl: 'Quanto mais tempo passa, menor a chance de a pessoa voltar.' }] },
  'follow-up-de-orcamento-na-clinica': { cat: 'Vendas e orçamentos', ferramenta: 'followup', quiz: [
    { p: 'Qual é a melhor cadência de follow-up?', ops: ['Uma mensagem só', 'Sequência curta, espaçada em dias, com conteúdo diferente', 'Várias mensagens por dia'], certa: 1, expl: 'Espaçar e variar o conteúdo evita parecer insistência.' },
    { p: 'O que fazer quando o paciente responde?', ops: ['Continuar mandando a sequência', 'Parar o automático e seguir a conversa', 'Apagar o contato'], certa: 1, expl: 'A conversa passa a ser normal, e quem pede para parar nunca mais recebe.' }] },
  'atendimento-whatsapp-clinica-fora-do-horario': { cat: 'Atendimento', ferramenta: 'horario', quiz: [
    { p: 'O que costuma pesar mais no primeiro contato?', ops: ['Resposta rápida', 'Texto bem longo', 'Muitos emojis'], certa: 0, expl: 'O primeiro retorno costuma pesar mais do que o preço.' },
    { p: 'Mensagens ativas (como follow-up) devem sair...', ops: ['A qualquer hora', 'Numa janela de horário razoável, evitando madrugada', 'Só de madrugada'], certa: 1, expl: 'Responder a quem chamou é diferente de abordar por iniciativa da clínica.' }] },
  'custo-por-lead-clinica-como-medir-retorno-do-anuncio': { cat: 'Anúncios e resultados', ferramenta: 'cpl', quiz: [
    { p: 'Custo por lead baixo significa anúncio bom?', ops: ['Sempre', 'Nem sempre: importa quantos agendam e fecham', 'Nunca'], certa: 1, expl: 'Um lead barato que não agenda pode sair mais caro no fim.' },
    { p: 'Por que registrar a origem de cada lead?', ops: ['Para comparar quais campanhas realmente trazem pacientes', 'Para enfeitar o relatório', 'Não serve para nada'], certa: 0, expl: 'Sem a origem não dá para comparar o que funciona.' }] }
};
for (const a of artigos) Object.assign(a, extrasArt[a.slug] || { cat: 'Atendimento', quiz: [] });
const promoHtml = `<section class="promo" aria-label="Novidades da Lumia">
<div class="cx"><span class="tag">NOVIDADE</span><h3>Lumia: CRM com IA para clínicas e empresas</h3><p>Atende no WhatsApp e no Instagram 24h, agenda, faz follow-up e mostra de qual anúncio vem cada lead.</p><a class="btn-s" href="/conheca">Conhecer a Lumia</a></div>
<div class="cx"><span class="tag">BÔNUS</span><h3>Oca Digital: roteiros, agenda anual e IA Ads</h3><p>Área exclusiva da sua clínica, com roteiros de vídeo prontos, datas e eventos do ano e uma IA para entender seus anúncios. Bônus para clientes da Lumia.</p><a class="btn-s" href="/conheca#bonus">Ver o bônus</a></div>
</section>`;
fs.mkdirSync(path.join(raiz, 'blog'), { recursive: true });
for (const a of artigos) {
  const url = `${SITE}/blog/${a.slug}`;
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: a.titulo, description: a.desc, datePublished: a.data, dateModified: a.data, inLanguage: 'pt-BR', mainEntityOfPage: url, author: { '@type': 'Organization', name: 'Lumia' }, publisher: { '@type': 'Organization', name: 'Lumia', logo: { '@type': 'ImageObject', url: `${SITE}/login-logo.png` } } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: a.faq.map(([q, r]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: r } })) }
  ];
  const html = cabeca(`${a.titulo} | Lumia`, a.desc, url, 'article', ld, `data-pagina="artigo" data-slug="${a.slug}"`) + topo(`Olá! Li o artigo "${a.titulo}" e quero conhecer a Lumia.`) + `<main><article class="artigo">
<h1>${esc(a.titulo)}</h1>
<div class="meta">Por Lumia · ${a.data.split('-').reverse().join('/')} · ${a.min} min de leitura</div>
<p>${esc(a.intro)}</p>
${a.secoes.map(([h, ps]) => `<h2>${esc(h)}</h2>\n${ps.map((t) => `<p>${esc(t)}</p>`).join('\n')}`).join('\n')}
<span id="fim-artigo"></span>
<div class="caixa"><h2 style="margin-top:0">Como a Lumia ajuda</h2><p>${esc(a.lumia)}</p>
<a class="btn btn-ouro" href="https://wa.me/${ZAP}?text=${encodeURIComponent(a.zap || 'Olá! Quero conhecer a Lumia.')}" target="_blank" rel="noopener">Quero ver a Lumia funcionando</a></div>
<h2>Perguntas frequentes</h2>
${a.faq.map(([q, r]) => `<details><summary>${esc(q)}</summary><p>${esc(r)}</p></details>`).join('\n')}
<div id="blog-extras" data-ferramenta="${a.ferramenta || ''}" data-quiz="${esc(JSON.stringify(a.quiz || []))}"></div>
${promoHtml}
<p style="margin-top:26px"><a href="/crm-para-clinicas" style="color:var(--oc)">Conheça o CRM para clínicas da Lumia →</a></p>
</article></main>
` + rodape + `\n</body>\n</html>\n`;
  fs.writeFileSync(path.join(raiz, 'blog', `${a.slug}.html`), html, 'utf8');
}
const ldIdx = [{ '@context': 'https://schema.org', '@type': 'Blog', name: 'Blog da Lumia', url: `${SITE}/blog/`, inLanguage: 'pt-BR' }];
const cats = ['todas', ...new Set(artigos.map((a) => a.cat))];
const idxHtml = cabeca('Blog da Lumia: atendimento, CRM e marketing para clínicas', 'Artigos práticos, ferramentas e quizzes sobre atendimento no WhatsApp, CRM, follow-up e marketing para clínicas e empresas. Pergunte e ganhe nível lendo.', `${SITE}/blog/`, 'website', ldIdx, 'data-pagina="indice"') + topo('Olá! Quero conhecer a Lumia.') + `<main><div class="artigo" style="max-width:920px">
<h1>Blog da <span class="ouro">Lumia</span></h1>
<p>Conteúdo prático, ferramentas e quizzes para clínicas e empresas que atendem pelo WhatsApp. Leia, teste, pergunte e suba de nível.</p>
${promoHtml}
<div class="busca"><input id="blog-busca" type="search" placeholder="Buscar artigos..." aria-label="Buscar artigos" /></div>
<div class="cats">${cats.map((c, k) => `<button class="cat" type="button" data-cat="${esc(c)}" aria-pressed="${k === 0}">${c === 'todas' ? 'Todas' : esc(c)}</button>`).join('')}</div>
<div class="lista-art">${artigos.map((a) => `<a href="/blog/${a.slug}" data-slug="${a.slug}" data-cat="${esc(a.cat)}" data-txt="${esc((a.titulo + ' ' + a.desc + ' ' + a.cat).toLowerCase())}"><span class="cat-tag">${esc(a.cat)}</span><br><b>${esc(a.titulo)}</b><br><small>${a.min} min de leitura · ferramenta e quiz</small></a>`).join('')}</div>
<p class="vazio escondido" id="blog-vazio">Nenhum artigo encontrado. Tente outra palavra ou pergunte abaixo.</p>
<div id="blog-gamif"></div>
<div id="blog-perguntas"></div>
</div></main>
` + rodape + `\n</body>\n</html>\n`;
fs.writeFileSync(path.join(raiz, 'blog', 'index.html'), idxHtml, 'utf8');
fs.writeFileSync(path.join(raiz, 'blog', 'artigos.json'), JSON.stringify(artigos.map((a) => ({ slug: a.slug, titulo: a.titulo, cat: a.cat, min: a.min, data: a.data }))), 'utf8');

const urls = ['conheca', ...paginas.map((p) => p.slug), 'blog/', ...artigos.map((a) => `blog/${a.slug}`)];
const hoje = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(raiz, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}/${u}</loc><lastmod>${hoje}</lastmod></url>`).join('\n')}\n</urlset>\n`, 'utf8');
fs.writeFileSync(path.join(raiz, 'robots.txt'), `User-agent: *\nAllow: /conheca\nAllow: /crm-para-clinicas\nAllow: /ia-para-whatsapp-de-clinicas\nAllow: /crm-para-empresas\nAllow: /blog/\nAllow: /privacidade.html\nDisallow: /api/\nDisallow: /blog-admin.html\nDisallow: /indicacao/\nDisallow: /proposta\n\nSitemap: ${SITE}/sitemap.xml\n`, 'utf8');
console.log('ok', urls.length);
