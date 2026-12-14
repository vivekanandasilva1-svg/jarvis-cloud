// Alteracoes em campanhas JA EXISTENTES para o Sonar Digital (fase 4a): ATIVAR, PAUSAR e MUDAR O ORCAMENTO DIARIO. Sempre com TRAVAS:
//   - so em conta liberada (SONAR_DIGITAL_ESCRITA_CONTAS) e so em campanha que realmente pertence a essa conta (conferido no Meta)
//   - ATIVAR so campanha criada pelo Sonar (nome "Sonar | ...") que esteja pausada e completa (conjunto e anuncios); ativa anuncios, conjunto e campanha juntos
//     e, se algo falhar no meio, volta tudo para PAUSADO
//   - PAUSAR vale para qualquer campanha da conta liberada (pausar nunca gasta)
//   - ORCAMENTO: so campanha com UM conjunto; minimo R$ 10, maximo o teto da Lumia, e no maximo o dobro do valor atual de uma vez
//   - tudo isso so acontece depois de o dono aprovar no Sonar; aqui so se valida de novo e se executa
const erro = (m, status = 400) => { const e = new Error(m); e.status = status; return e; };
export const MAX_DIARIO_PADRAO = 300;
const semAct = (c) => String(c).replace(/^act_/, '');

export function validarAlteracao(b = {}, { maxDiario = MAX_DIARIO_PADRAO } = {}) {
  const conta = String(b.conta || ''); if (!/^act_\d{3,20}$/.test(conta)) throw erro('Conta inválida.');
  const campanhaId = String(b.campanhaId || '').replace(/\D/g, ''); if (!campanhaId) throw erro('Campanha inválida.');
  if (b.acao === 'ativar' || b.acao === 'pausar') return { conta, campanhaId, acao: b.acao };
  if (b.acao === 'orcamento') {
    const orcamento = Number(b.orcamentoDiario);
    if (!Number.isFinite(orcamento) || orcamento < 10) throw erro('Orçamento diário mínimo: R$ 10,00.');
    if (orcamento > maxDiario) throw erro(`Orçamento diário acima do limite de segurança da Lumia (R$ ${maxDiario},00).`);
    return { conta, campanhaId, acao: 'orcamento', orcamento: Math.round(orcamento * 100) / 100 };
  }
  throw erro('Ação inválida.');
}

// deps: { ler(conta, path, query), escrever(conta, path, body) } ligados ao token da conta liberada
export async function executarAlteracao(deps, v, { maxDiario = MAX_DIARIO_PADRAO } = {}) {
  const camp = await deps.ler(v.conta, `/${v.campanhaId}`, { fields: 'name,status,effective_status,account_id' });
  if (!camp?.id || semAct(camp.account_id) !== semAct(v.conta)) throw erro('Essa campanha não pertence a essa conta.', 403);
  const adsets = (await deps.ler(v.conta, `/${v.campanhaId}/adsets`, { fields: 'id,status,daily_budget,lifetime_budget', limit: 50 })).data || [];
  const anuncios = (await deps.ler(v.conta, `/${v.campanhaId}/ads`, { fields: 'id,status', limit: 100 })).data || [];
  const antes = { status: camp.status, statusEfetivo: camp.effective_status, orcamentoDiario: adsets.length === 1 && adsets[0].daily_budget ? Number(adsets[0].daily_budget) / 100 : null };

  if (v.acao === 'pausar') {
    if (camp.status === 'PAUSED') return { acao: 'pausar', antes, depois: antes, aviso: 'A campanha já estava pausada.' };
    await deps.escrever(v.conta, `/${v.campanhaId}`, { status: 'PAUSED' });
  } else if (v.acao === 'ativar') {
    if (!String(camp.name || '').startsWith('Sonar | ')) throw erro('Por segurança o Sonar só ativa campanhas criadas por ele (nome começa com "Sonar | ").', 403);
    if (camp.status === 'ACTIVE') return { acao: 'ativar', antes, depois: antes, aviso: 'A campanha já estava ativa.' };
    if (camp.status !== 'PAUSED') throw erro(`A campanha está "${camp.status}" e não pode ser ativada por aqui.`, 409);
    if (!adsets.length || !anuncios.length) throw erro('A campanha está incompleta (sem conjunto ou sem anúncios).', 422);
    if (adsets.some((a) => !a.daily_budget && !a.lifetime_budget)) throw erro('Um conjunto está sem orçamento definido.', 422);
    if (adsets.length === 1 && Number(adsets[0].daily_budget) / 100 > maxDiario) throw erro(`O orçamento passa do teto de segurança (R$ ${maxDiario},00).`, 422);
    const mexidos = [];
    try {
      for (const a of anuncios) if (a.status === 'PAUSED') { await deps.escrever(v.conta, `/${a.id}`, { status: 'ACTIVE' }); mexidos.push(a.id); }
      for (const s of adsets) if (s.status === 'PAUSED') { await deps.escrever(v.conta, `/${s.id}`, { status: 'ACTIVE' }); mexidos.push(s.id); }
      await deps.escrever(v.conta, `/${v.campanhaId}`, { status: 'ACTIVE' }); mexidos.push(v.campanhaId);
    } catch (e) {
      for (const id of mexidos.reverse()) { try { await deps.escrever(v.conta, `/${id}`, { status: 'PAUSED' }); } catch { /* melhor esforco */ } }
      e.desfeito = true; throw e;
    }
  } else {
    if (adsets.length !== 1) throw erro(adsets.length ? 'A campanha tem mais de um conjunto de anúncios: altere o orçamento no Gerenciador.' : 'A campanha não tem conjunto de anúncios.', 422);
    const atual = adsets[0].daily_budget ? Number(adsets[0].daily_budget) / 100 : null;
    if (atual === null) throw erro('Essa campanha usa orçamento vitalício ou na campanha: altere no Gerenciador.', 422);
    if (v.orcamento > atual * 2) throw erro(`Aumento grande demais de uma vez (de R$ ${atual.toFixed(2)} para R$ ${v.orcamento.toFixed(2)}). O máximo por vez é o dobro do valor atual.`, 422);
    await deps.escrever(v.conta, `/${adsets[0].id}`, { daily_budget: String(Math.round(v.orcamento * 100)) });
  }
  const depoisCamp = await deps.ler(v.conta, `/${v.campanhaId}`, { fields: 'status,effective_status' });
  const adsetsDepois = (await deps.ler(v.conta, `/${v.campanhaId}/adsets`, { fields: 'id,status,daily_budget', limit: 50 })).data || [];
  return { acao: v.acao, antes, depois: { status: depoisCamp.status, statusEfetivo: depoisCamp.effective_status, orcamentoDiario: adsetsDepois.length === 1 && adsetsDepois[0].daily_budget ? Number(adsetsDepois[0].daily_budget) / 100 : null } };
}
