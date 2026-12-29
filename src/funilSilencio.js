// Regra pura do funil "parou de responder" (Follow Up Inteligente, modo silencio): dado o que aconteceu na conversa,
// diz o que fazer agora. Sem banco, pra poder ser testada.
const H = 60 * 60 * 1000;
const ms = (v) => (v ? new Date(v).getTime() : 0);

// estado = { entrou, enviados, ultima, finalizado } do ciclo anterior (entrou = ultima mensagem do lead que abriu o ciclo)
export function proximoToque({ intervalosHoras, perdidoAposHoras, agora, ultimaEntrada, nossaEm, estado }) {
  if (!intervalosHoras?.length || !ultimaEntrada || ms(nossaEm) <= ms(ultimaEntrada)) return { tipo: 'nada' }; // o lead e quem esta esperando
  const reiniciar = !estado || ms(ultimaEntrada) > ms(estado.entrou);
  const e = reiniciar ? { enviados: 0, ultima: null, finalizado: false } : estado;
  if (e.finalizado) return { tipo: 'nada' };
  // a espera conta do nosso contato mais recente (mensagem da equipe no meio do funil adia o proximo toque)
  const base = Math.max(ms(nossaEm), ms(e.ultima));
  if (e.enviados >= intervalosHoras.length) {
    return perdidoAposHoras && agora - base >= perdidoAposHoras * H ? { tipo: 'perdido', reiniciar } : { tipo: 'nada' };
  }
  if (agora - base < intervalosHoras[e.enviados] * H) return { tipo: 'nada' };
  return { tipo: 'enviar', indice: e.enviados, reiniciar };
}
