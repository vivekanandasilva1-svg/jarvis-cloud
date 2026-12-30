// Painel de vagas: le a planilha de escala que a propria clinica preenche (uma aba por mes, "Janeiro 2027",
// com os dias nas colunas e um codigo por dentista: T, M, M2...), cruza com a agenda do Clinicorp e devolve
// vagas preenchidas/livres por dentista, dia, semana e mes, e o uso das cadeiras.
// Vaga = 1 hora. Dia cheio = 08-12 e 14-18 (8 vagas por dentista). Conta de segunda a sexta.
// Quem atende mais de um paciente por hora (regra da clinica, ex.: { thales: 2 }) tem essa quantidade de
// vagas em cada hora, mas continua ocupando 1 cadeira.
export const HORAS = [8, 9, 10, 11, 14, 15, 16, 17];
const MANHA = [8, 9, 10, 11];
const TARDE = [14, 15, 16, 17];
const CODIGOS = { T: HORAS, A: HORAS, ORT: HORAS, M: MANHA, M2: TARDE };
export const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const DIA_SEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const dois = (n) => String(n).padStart(2, '0');
const txt = (v) => String(v ?? '').trim();

const limpar = (s) => txt(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/^(dra?)\b\.?\s*/, '').replace(/y/g, 'i').replace(/k/g, 'c').replace(/\s+/g, ' ').trim();

// "Janeiro 2027" -> { ano: 2027, mes: 1 }
export function mesDaAba(titulo) {
  const m = /^\s*(\S+)\s+(\d{4})\s*$/.exec(titulo || '');
  if (!m) return null;
  const i = MESES.findIndex((n) => limpar(n) === limpar(m[1]));
  return i < 0 ? null : { ano: +m[2], mes: i + 1 };
}

// matriz de celulas da aba -> { cadeiras, feriados:Set(dia), dentistas:[{nome, dias:{dia:codigo}}] }
export function lerAbaEscala(linhas) {
  const num = (v) => (/^\d{1,2}(\.0)?$/.test(txt(v)) ? Number(txt(v)) : null);
  const iCab = linhas.findIndex((l) => l && l.some((v, c) => num(v) === 1 && num(l[c + 1]) === 2 && num(l[c + 2]) === 3));
  if (iCab < 0) return null;
  const cab = linhas[iCab];
  const col1 = cab.findIndex((v, c) => num(v) === 1 && num(cab[c + 1]) === 2);
  const colDia = [];
  for (let c = col1; c < cab.length && num(cab[c]) === colDia.length + 1; c++) colDia.push(c);
  const colNome = col1 - 1;
  const dentistas = [];
  const feriados = new Set();
  let cadeiras = 6;
  for (let r = iCab + 1; r < linhas.length; r++) {
    const l = linhas[r] || [];
    const i = l.findIndex((v) => /cadeiras$/i.test(txt(v)) && /^n/i.test(txt(v)));
    if (i >= 0) { const n = l.slice(i + 1).map(Number).find((x) => x > 0); if (n) cadeiras = n; }
  }
  for (let r = iCab + 1; r < linhas.length; r++) {
    const l = linhas[r] || [];
    const primeira = txt(l[0]).toUpperCase();
    if (primeira.startsWith('FERIADO')) { colDia.forEach((c, d) => { if (txt(l[c]).toUpperCase() === 'X') feriados.add(d + 1); }); break; }
    const nome = txt(l[colNome]);
    if (!nome) continue;
    const dias = {};
    colDia.forEach((c, d) => { const v = txt(l[c]).toUpperCase(); if (CODIGOS[v]) dias[d + 1] = v; });
    dentistas.push({ nome, dias });
  }
  return { cadeiras, feriados, dentistas };
}

const minutos = (s) => { const m = /^(\d{1,2}):(\d{2})/.exec(txt(s)); return m ? +m[1] * 60 + +m[2] : null; };

// liga o nome da planilha ("Dra. Leticia") ao profissional do Clinicorp ("DRA. MARIA LETICIA TIBERIO SILVA")
export function acharProfissional(nome, profs, comAgenda = new Set()) {
  const partes = limpar(nome).split(' ');
  const cand = profs.filter((p) => { const t = limpar(p.nome).split(' '); return partes.every((x) => t.includes(x)); });
  cand.sort((a, b) => (comAgenda.has(String(b.id)) - comAgenda.has(String(a.id))) || (limpar(b.nome).startsWith(partes[0]) - limpar(a.nome).startsWith(partes[0])));
  return cand[0] || null;
}

export function calcularMes({ ano, mes, escala, agendamentos, profissionais, porHoraDentista = {} }) {
  const nDias = new Date(Date.UTC(ano, mes, 0)).getUTCDate();
  const porDentDia = new Map(); // `${id}|${dia}` -> [[ini,fim]]
  const nomeAg = new Map();
  for (const a of agendamentos) {
    if (a.Canceled === 'X' || a.Deleted === 'X' || a.Deleted === true) continue;
    const data = txt(a.date).slice(0, 10);
    if (Number(data.slice(5, 7)) !== mes) continue;
    const ini = minutos(a.fromTime);
    if (ini == null) continue;
    let fim = minutos(a.toTime);
    if (fim == null || fim <= ini) fim = ini + 30;
    const id = String(a.Dentist_PersonId);
    const chave = `${id}|${Number(data.slice(8, 10))}`;
    if (!porDentDia.has(chave)) porDentDia.set(chave, []);
    porDentDia.get(chave).push([ini, fim]);
    nomeAg.set(id, true);
  }
  const comAgenda = new Set(nomeAg.keys());
  const avisos = [];
  const dentistas = escala.dentistas.filter((d) => Object.keys(d.dias).length).map((d) => {
    const prof = acharProfissional(d.nome, profissionais, comAgenda);
    if (!prof) avisos.push(`"${d.nome}" está na escala mas não foi achado no Clinicorp (contando como sem paciente).`);
    const partes = limpar(d.nome).split(' ');
    const cap = Number(Object.entries(porHoraDentista || {}).find(([k]) => partes.includes(limpar(k)))?.[1]) || 1;
    return { ...d, cap, id: prof ? String(prof.id) : null, nomeClinicorp: prof?.nome || null, vagas: 0, preenchidas: 0, livres: 0, porDia: {} };
  });

  const dias = [];
  const fora = [];
  for (let dia = 1; dia <= nDias; dia++) {
    const sem = new Date(Date.UTC(ano, mes - 1, dia)).getUTCDay();
    if (sem === 0 || sem === 6 || escala.feriados.has(dia)) continue;
    const item = { dia, data: `${ano}-${dois(mes)}-${dois(dia)}`, sem: DIA_SEM[sem], escalados: 0, vagas: 0, preenchidas: 0, livres: 0, semDentista: 0, cheias: 0, ociosas: 0, dentistas: [] };
    const porHora = Object.fromEntries(HORAS.map((h) => [h, { dent: 0, pac: 0 }]));
    for (const d of dentistas) {
      const horas = CODIGOS[d.dias[dia]];
      if (!horas) continue;
      const ags = d.id ? porDentDia.get(`${d.id}|${dia}`) || [] : [];
      let ocup = 0;
      const ocupadas = [];
      const restam = {}; // hora -> vagas livres nela
      for (const h of horas) {
        porHora[h].dent++;
        const pacientes = ags.filter(([a, b]) => a < (h + 1) * 60 && b > h * 60).length;
        const usadas = Math.min(d.cap, pacientes);
        ocup += usadas;
        restam[h] = d.cap - usadas;
        if (pacientes) porHora[h].pac++;
        if (usadas === d.cap) ocupadas.push(h);
      }
      const vagas = horas.length * d.cap;
      item.escalados++;
      item.vagas += vagas; item.preenchidas += ocup; item.livres += vagas - ocup;
      d.vagas += vagas; d.preenchidas += ocup; d.livres += vagas - ocup;
      d.porDia[dia] = { vagas, preenchidas: ocup };
      item.dentistas.push({ nome: d.nome, turno: d.dias[dia], cap: d.cap, vagas, preenchidas: ocup, horas, ocupadas, restam });
    }
    item.horas = {};
    for (const h of HORAS) {
      const cheias = Math.min(escala.cadeiras, porHora[h].pac);
      item.cheias += cheias;
      item.horas[h] = { cheias, escalados: porHora[h].dent };
      item.ociosas += escala.cadeiras - cheias;
      item.semDentista += Math.max(0, escala.cadeiras - porHora[h].dent);
      if (porHora[h].dent > escala.cadeiras) avisos.push(`${dois(dia)}/${dois(mes)} às ${h}h: ${porHora[h].dent} dentistas para ${escala.cadeiras} cadeiras.`);
    }
    // paciente marcado para quem nao esta na escala naquele dia
    for (const [chave, ags] of porDentDia) {
      const [id, d] = chave.split('|');
      if (Number(d) !== dia || dentistas.some((x) => x.id === id && x.dias[dia])) continue;
      const nome = dentistas.find((x) => x.id === id)?.nome || profissionais.find((p) => String(p.id) === id)?.nome || 'profissional não identificado';
      fora.push({ dia, nome, agendamentos: ags.length });
    }
    dias.push(item);
  }

  const somar = (lista) => lista.reduce((t, d) => {
    for (const k of ['vagas', 'preenchidas', 'livres', 'cheias', 'ociosas', 'semDentista']) t[k] = (t[k] || 0) + d[k];
    return t;
  }, { dias: lista.length, vagas: 0, preenchidas: 0, livres: 0, cheias: 0, ociosas: 0, semDentista: 0 });
  const semanas = new Map();
  for (const d of dias) {
    const seg = d.dia - ((new Date(`${d.data}T12:00:00Z`).getUTCDay() + 6) % 7);
    if (!semanas.has(seg)) semanas.set(seg, []);
    semanas.get(seg).push(d);
  }
  return {
    chave: `${ano}-${dois(mes)}`, ano, mes, nome: `${MESES[mes - 1]} ${ano}`, cadeiras: escala.cadeiras,
    total: somar(dias),
    semanas: [...semanas.values()].map((l) => ({ de: l[0].dia, ate: l[l.length - 1].dia, ...somar(l) })),
    dias,
    dentistas: dentistas.map((d) => ({ cap: d.cap, nome: d.nome, nomeClinicorp: d.nomeClinicorp, vagas: d.vagas, preenchidas: d.preenchidas, livres: d.livres })).filter((d) => d.vagas).sort((a, b) => b.livres - a.livres),
    foraDaEscala: fora,
    avisos: [...new Set(avisos)].slice(0, 20),
  };
}
