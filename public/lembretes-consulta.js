// Lembretes da consulta agendada - secao dentro da aba "Follow Up Inteligente" (src/lembretesConsulta.js).
// Usa helpers do app.js (appPassword, arquivoParaBase64, mostrarAviso, marcarSalvo) - carregado depois dele.
const lcH = () => ({ 'x-app-password': appPassword, 'Content-Type': 'application/json' });
let lcEstado = { config: null, arquivos: [], consultas: [], profissionais: [], agendadosSemConsulta: [] };

function lcEl(tag, cls, txt) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt !== undefined) e.textContent = txt;
  return e;
}

const LC_MOMENTOS = [
  { marco: 'conf', titulo: 'Na hora em que a IA agenda — confirmação', dica: 'Sai na hora, com data, hora e o nome da doutora.', campos: [['conf', 'Texto']] },
  { marco: 'd4', titulo: '4 dias antes — depoimento ou antes e depois', dica: 'Anexe aqui o depoimento ou as fotos aprovadas. Só use antes e depois com autorização do paciente e dentro das regras do CFO.', campos: [['d4', 'Texto']] },
  { marco: 'd3', titulo: '3 dias antes — história de transformação', dica: 'A Lumia usa a versão feminina ou masculina conforme o nome do paciente. Conte só histórias reais e autorizadas, ou mantenha o relato geral.', campos: [['d3f', 'Versão para mulher'], ['d3m', 'Versão para homem']] },
  { marco: 'd2', titulo: '2 dias antes — lembrete caloroso', dica: 'Mensagem curta lembrando data e hora e oferecendo ajuda com dúvidas ou com o caminho até a clínica.', campos: [['d2', 'Texto']] },
  { marco: 'd1', titulo: '1 dia antes — pedir confirmação de presença', dica: '', campos: [['d1', 'Texto']] },
  { marco: 'dia', titulo: 'No dia da consulta — lembrete + áudio da doutora + endereço', dica: 'Anexe aqui o ÁUDIO da doutora (gravado por ela). Logo depois do áudio sai o endereço, o ponto de referência e o link do mapa preenchidos acima. Se o paciente agendar para o MESMO dia, esta mensagem sai logo depois da confirmação.', campos: [['dia', 'Texto do lembrete']] },
  { marco: null, titulo: 'Nos outros dias — mensagem leve diária', dica: 'Para quem agenda com mais de 4 dias de antecedência: a IA escreve uma mensagem curta e diferente por dia, nos dias que sobram antes do "4 dias antes", seguindo estas instruções.', campos: [['diaria', 'Instruções para a IA']] },
];

async function lcCarregar() {
  const raiz = document.getElementById('lcSecao');
  if (!raiz) return;
  try {
    const r = await fetch('/api/fu-inteligente/lembretes', { headers: lcH() });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'erro desconhecido');
    lcEstado = d;
    lcDesenhar(raiz);
  } catch (err) {
    raiz.textContent = '';
    raiz.appendChild(lcEl('p', 'agenda-erro', `Não consegui carregar os lembretes da consulta: ${err.message}`));
  }
}

function lcCampoTexto(rotulo, valor, { tipo = 'text', placeholder = '' } = {}) {
  const wrap = lcEl('div');
  wrap.appendChild(lcEl('label', 'auto-label', rotulo));
  const inp = lcEl('input');
  inp.type = tipo; inp.value = valor || ''; inp.placeholder = placeholder;
  wrap.appendChild(inp);
  return { wrap, inp };
}

function lcAnexos(marco, profissional = null) {
  const caixa = lcEl('div', 'lc-anexos');
  const lista = lcEl('div');
  const desenharLista = () => {
    lista.textContent = '';
    for (const a of lcEstado.arquivos.filter((x) => x.marco === marco && (x.profissional || null) === profissional)) {
      const linha = lcEl('div', 'fui-anexo');
      linha.appendChild(lcEl('span', '', `📎 ${a.nome} (${Math.max(1, Math.round(a.tamanho / 1024))} KB)`));
      const x = lcEl('button', 'crm-btn-secundario', '✕');
      x.type = 'button';
      x.addEventListener('click', async () => {
        const r = await fetch(`/api/fu-inteligente/lembretes/arquivos/${a.id}`, { method: 'DELETE', headers: lcH() });
        if (r.ok) { lcEstado.arquivos = lcEstado.arquivos.filter((y) => y.id !== a.id); desenharLista(); } else mostrarAviso('Não consegui remover o anexo.', 'erro');
      });
      linha.appendChild(x);
      lista.appendChild(linha);
    }
  };
  const input = lcEl('input');
  input.type = 'file'; input.hidden = true; input.accept = 'audio/*,image/*,video/*,.pdf,application/pdf';
  const btn = lcEl('button', 'crm-btn-secundario', '📎 Anexar áudio, foto ou vídeo');
  btn.type = 'button';
  btn.addEventListener('click', () => input.click());
  input.addEventListener('change', async () => {
    const file = input.files[0];
    input.value = '';
    if (!file) return;
    if (file.size > 12 * 1024 * 1024) return mostrarAviso('Arquivo grande demais - o máximo é 12 MB.', 'erro');
    btn.disabled = true; btn.textContent = 'Enviando...';
    try {
      const base64 = await arquivoParaBase64(file);
      const r = await fetch('/api/fu-inteligente/lembretes/arquivos', {
        method: 'POST', headers: lcH(),
        body: JSON.stringify({ marco, profissional, nomeArquivo: file.name, mediaType: file.type || 'application/octet-stream', base64 }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.erro || 'erro desconhecido');
      lcEstado.arquivos.push(d.arquivo);
      desenharLista();
    } catch (err) {
      mostrarAviso(`Não consegui anexar: ${err.message}`, 'erro');
    } finally {
      btn.disabled = false; btn.textContent = '📎 Anexar áudio, foto ou vídeo';
    }
  });
  desenharLista();
  caixa.append(lista, btn, input);
  return caixa;
}

const LC_NOME_MARCO = { conf: 'Confirmação', d4: '4 dias antes', d3: '3 dias antes', d2: '2 dias antes', d1: '1 dia antes', dia: 'Dia da consulta' };

function lcDesenhar(raiz) {
  raiz.textContent = '';
  const c = lcEstado.config;
  raiz.appendChild(lcEl('label', 'auto-label', 'Lembretes da consulta agendada'));
  raiz.appendChild(lcEl('div', 'auto-aviso',
    'Quando a Lumia agenda um paciente (direto, pré-agendamento ou agenda interna), ela acompanha até o dia da consulta: confirmação na hora, depois mensagens por dia, contadas de trás para frente a partir da data marcada (4, 3, 2 e 1 dia antes, e no dia) e, se a consulta for daqui a mais de 4 dias, uma mensagem leve nos outros dias. Para sozinha se a consulta for cancelada ou remarcada. Cada profissional pode ter a sua própria confirmação, vídeo e lembretes (veja mais abaixo). Use [NOME], [DATA], [HORA], [MEDICA] e [CLINICA] nos textos.'));

  const tg = lcEl('div', 'auto-toggle-row');
  const sw = lcEl('label', 'auto-switch');
  const ativo = lcEl('input'); ativo.type = 'checkbox'; ativo.checked = !!c.ativo;
  sw.append(ativo, lcEl('span', 'auto-switch-track'));
  sw.lastChild.appendChild(lcEl('span', 'auto-switch-thumb'));
  const rotuloAtivo = lcEl('span', '', c.ativo ? 'Ativado' : 'Desativado');
  ativo.addEventListener('change', () => { rotuloAtivo.textContent = ativo.checked ? 'Ativado' : 'Desativado'; });
  tg.append(sw, rotuloAtivo);
  raiz.appendChild(tg);

  const clinica = lcCampoTexto('Nome da clínica', c.clinica, { placeholder: 'Ex: White Clinic' });
  const medica = lcCampoTexto('Doutora/doutor da avaliação (nome usado se o agendamento não trouxer)', c.medica, { placeholder: 'Ex: Dra. Luanny Calheiros' });
  const endereco = lcCampoTexto('Endereço', c.endereco);
  const referencia = lcCampoTexto('Ponto de referência', c.pontoReferencia);
  const mapa = lcCampoTexto('Link da localização (mapa)', c.linkMapa, { placeholder: 'https://...' });
  const hIni = lcCampoTexto('Enviar a partir das', c.horaInicio, { tipo: 'time' });
  const hFim = lcCampoTexto('Enviar até às', c.horaFim, { tipo: 'time' });
  const hDia = lcCampoTexto('Lembrete do dia sai às', c.horaDia, { tipo: 'time' });
  const hDiaria = lcCampoTexto('Mensagens dos dias antes (4, 3, 2, 1 e nos outros dias) saem às', c.horaDiaria, { tipo: 'time' });
  for (const f of [clinica, medica, endereco, referencia, mapa]) raiz.appendChild(f.wrap);
  const linhaHoras = lcEl('div', 'auto-upload-row');
  for (const f of [hIni, hFim]) linhaHoras.appendChild(f.wrap);
  raiz.appendChild(linhaHoras);
  const linhaHoras2 = lcEl('div', 'auto-upload-row');
  for (const f of [hDia, hDiaria]) linhaHoras2.appendChild(f.wrap);
  raiz.appendChild(linhaHoras2);

  const tgD = lcEl('label', 'auto-checkbox-row');
  const diaria = lcEl('input'); diaria.type = 'checkbox'; diaria.checked = c.diariaAtiva !== false;
  tgD.append(diaria, lcEl('span', '', 'Nos outros dias (consulta marcada para mais de 4 dias), mandar uma mensagem leve por dia para manter o contato'));
  raiz.appendChild(tgD);

  const tgM = lcEl('label', 'auto-checkbox-row');
  const manuais = lcEl('input'); manuais.type = 'checkbox'; manuais.checked = c.incluirManuais !== false;
  tgM.append(manuais, lcEl('span', '', 'Incluir também quem a recepção agendou à mão: todo lead na coluna "Agendado" com consulta futura no Clinicorp recebe este mesmo funil (confere o Clinicorp a cada 30 min)'));
  raiz.appendChild(tgM);

  const areas = {};
  for (const m of LC_MOMENTOS) {
    const bloco = lcEl('div', 'lc-bloco');
    bloco.appendChild(lcEl('label', 'auto-label', m.titulo));
    if (m.dica) bloco.appendChild(lcEl('p', 'agenda-vazia', m.dica));
    for (const [chave, rotulo] of m.campos) {
      if (m.campos.length > 1) bloco.appendChild(lcEl('p', 'agenda-vazia', rotulo));
      const ta = lcEl('textarea');
      ta.rows = 5; ta.value = c.textos[chave] || '';
      areas[chave] = ta;
      bloco.appendChild(ta);
    }
    if (m.marco) bloco.appendChild(lcAnexos(m.marco));
    raiz.appendChild(bloco);
  }

  const salvar = lcEl('button', '', 'Salvar lembretes da consulta');
  salvar.type = 'button';
  const erro = lcEl('p', 'agenda-erro'); erro.hidden = true;
  salvar.addEventListener('click', async () => {
    erro.hidden = true; salvar.disabled = true;
    try {
      const textos = {};
      for (const k of Object.keys(areas)) textos[k] = areas[k].value;
      const r = await fetch('/api/fu-inteligente/lembretes', {
        method: 'POST', headers: lcH(),
        body: JSON.stringify({
          ativo: ativo.checked, clinica: clinica.inp.value, medica: medica.inp.value, endereco: endereco.inp.value, pontoReferencia: referencia.inp.value, linkMapa: mapa.inp.value,
          horaInicio: hIni.inp.value, horaFim: hFim.inp.value, horaDia: hDia.inp.value, horaDiaria: hDiaria.inp.value, diariaAtiva: diaria.checked, incluirManuais: manuais.checked, textos,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.erro || 'erro desconhecido');
      marcarSalvo(salvar, 'Lembretes da consulta salvos');
      lcCarregar();
    } catch (err) {
      erro.textContent = err.message; erro.hidden = false;
    } finally {
      salvar.disabled = false;
    }
  });
  raiz.append(salvar, erro);

  lcDesenharProfissionais(raiz);

  // leads na coluna Agendado que ainda nao estao no funil (nao achei a consulta futura deles no Clinicorp pelo telefone)
  if ((lcEstado.agendadosSemConsulta || []).length) {
    raiz.appendChild(lcEl('label', 'auto-label', 'Em "Agendado" sem consulta futura encontrada no Clinicorp'));
    raiz.appendChild(lcEl('p', 'agenda-vazia', 'Estes leads estão na coluna Agendado, mas não achei uma consulta futura com o telefone deles no Clinicorp (consulta no passado, cancelada, telefone diferente ou ainda não lançada). Confira o cadastro e a agenda: sem a consulta, eles não recebem o funil.'));
    for (const q of lcEstado.agendadosSemConsulta) raiz.appendChild(lcEl('div', 'fui-anexo', `${q.nome || q.numero} — ${q.numero}`));
  }

  // acompanhamento: consultas que a Lumia esta seguindo
  raiz.appendChild(lcEl('label', 'auto-label', 'Consultas em acompanhamento'));
  if (!lcEstado.consultas.length) {
    raiz.appendChild(lcEl('p', 'agenda-vazia', 'Nenhuma consulta agendada pela Lumia ainda.'));
  } else {
    const rotulos = { ativa: 'em acompanhamento', cancelada: 'cancelada', remarcada: 'remarcada', concluida: 'concluída' };
    const origens = { clinicorp: 'agendada no Clinicorp', ia: 'agendada pela Lumia', ia_pre: 'pré-agendada pela Lumia' };
    for (const q of lcEstado.consultas) {
      const linha = lcEl('div', 'fui-anexo');
      const quando = new Date(q.inicio).toLocaleString('pt-BR', { timeZone: 'America/Maceio', weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
      const enviados = q.enviados.filter((k) => LC_NOME_MARCO[k]).map((k) => LC_NOME_MARCO[k]);
      const diarias = q.enviados.filter((k) => k.startsWith('diaria')).length;
      linha.appendChild(lcEl('span', '', `${q.nome || q.numero} — ${quando}${q.medico ? ` — ${q.medico}` : ''} — ${rotulos[q.status] || q.status}${origens[q.origem] ? ` (${origens[q.origem]})` : ''}${enviados.length ? ` — enviados: ${enviados.join(', ')}` : ''}${diarias ? ` + ${diarias} diária(s)` : ''}`));
      raiz.appendChild(linha);
    }
  }
}

// ---------- confirmacao e lembretes proprios por profissional ----------
const LC_CAMPOS_PROF = [
  ['conf', 'Confirmação (na hora em que agenda)', 'conf'],
  ['d4', '4 dias antes', 'd4'],
  ['d3f', '3 dias antes — versão para mulher', 'd3'],
  ['d3m', '3 dias antes — versão para homem', null],
  ['d2', '2 dias antes', 'd2'],
  ['d1', '1 dia antes', 'd1'],
  ['dia', 'No dia da consulta', 'dia'],
];

function lcDesenharProfissionais(raiz) {
  raiz.appendChild(lcEl('label', 'auto-label', 'Confirmação e lembretes por profissional'));
  raiz.appendChild(lcEl('div', 'auto-aviso',
    'Escolha o profissional e defina a mensagem e o vídeo (ou áudio, foto, PDF) que o paciente recebe quando agenda com ele. Na hora de enviar, a Lumia olha com qual profissional o paciente ficou agendado e usa o conteúdo dele; o que ficar vazio usa o padrão da clínica acima. Dica: deixe no padrão da clínica só o que serve para todos.'));

  const lista = lcEl('div');
  raiz.appendChild(lista);
  for (const p of lcEstado.profissionais || []) lista.appendChild(lcCartaoProfissional(p));

  const nova = lcEl('div', 'lc-bloco');
  nova.appendChild(lcEl('label', 'auto-label', 'Adicionar profissional'));
  const inp = lcEl('input');
  inp.type = 'text'; inp.placeholder = 'Ex: Dra. Luanny Calheiros'; inp.setAttribute('list', 'lcNomesClinicorp');
  const dl = lcEl('datalist'); dl.id = 'lcNomesClinicorp';
  fetch('/api/fu-inteligente/lembretes/profissionais-clinicorp', { headers: lcH() }).then((r) => r.json()).then((d) => { for (const n of d.nomes || []) dl.appendChild(Object.assign(document.createElement('option'), { value: n })); }).catch(() => {});
  const btn = lcEl('button', 'crm-btn-secundario', '+ Adicionar');
  btn.type = 'button';
  btn.addEventListener('click', async () => {
    const nome = inp.value.trim();
    if (!nome) return mostrarAviso('Digite ou escolha o nome do profissional.', 'erro');
    btn.disabled = true;
    try {
      const r = await fetch('/api/fu-inteligente/lembretes/profissionais', { method: 'POST', headers: lcH(), body: JSON.stringify({ nome, textos: {} }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.erro || 'erro desconhecido');
      if (!lcEstado.profissionais.some((x) => x.chave === d.profissional.chave)) lcEstado.profissionais.push(d.profissional);
      inp.value = '';
      lista.textContent = '';
      for (const p of lcEstado.profissionais) lista.appendChild(lcCartaoProfissional(p, p.chave === d.profissional.chave));
    } catch (err) { mostrarAviso(err.message, 'erro'); }
    btn.disabled = false;
  });
  nova.append(inp, dl, btn);
  raiz.appendChild(nova);
}

function lcCartaoProfissional(p, aberto = false) {
  const det = lcEl('details', 'lc-bloco');
  det.open = aberto;
  det.appendChild(lcEl('summary', 'auto-label', `👩‍⚕️ ${p.nome}`));
  const areas = {};
  for (const [chave, rotulo, marcoAnexo] of LC_CAMPOS_PROF) {
    det.appendChild(lcEl('p', 'agenda-vazia', rotulo));
    const ta = lcEl('textarea');
    ta.rows = 4; ta.value = p.textos[chave] || '';
    ta.placeholder = 'Vazio = usa o texto padrão da clínica';
    areas[chave] = ta;
    det.appendChild(ta);
    if (marcoAnexo) det.appendChild(lcAnexos(marcoAnexo, p.chave));
  }
  const salvar = lcEl('button', '', `Salvar ${p.nome}`);
  salvar.type = 'button';
  salvar.addEventListener('click', async () => {
    salvar.disabled = true;
    try {
      const textos = {};
      for (const k of Object.keys(areas)) textos[k] = areas[k].value;
      const r = await fetch('/api/fu-inteligente/lembretes/profissionais', { method: 'POST', headers: lcH(), body: JSON.stringify({ nome: p.nome, textos }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.erro || 'erro desconhecido');
      p.textos = d.profissional.textos;
      marcarSalvo(salvar, `${p.nome} salvo`);
    } catch (err) { mostrarAviso(err.message, 'erro'); }
    salvar.disabled = false;
  });
  const apagar = lcEl('button', 'crm-btn-secundario', 'Remover este profissional');
  apagar.type = 'button';
  apagar.addEventListener('click', async () => {
    if (!confirm(`Remover as mensagens e os anexos próprios de ${p.nome}? Os pacientes dele passam a receber o padrão da clínica.`)) return;
    const r = await fetch(`/api/fu-inteligente/lembretes/profissionais/${encodeURIComponent(p.chave)}`, { method: 'DELETE', headers: lcH() });
    if (r.ok) { lcEstado.profissionais = lcEstado.profissionais.filter((x) => x.chave !== p.chave); lcEstado.arquivos = lcEstado.arquivos.filter((x) => x.profissional !== p.chave); det.remove(); } else mostrarAviso('Não consegui remover.', 'erro');
  });
  det.append(salvar, apagar);
  return det;
}
window.lcCarregar = lcCarregar;
