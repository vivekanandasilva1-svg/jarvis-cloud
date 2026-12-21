"""Reporta ao medidor de saldo do Google (Lumia) o gasto de cada geracao de video/musica/imagem feita em scripts do PC.

Uso dentro de um script Python que chama o Google:
    from video_gasto import reportar
    r = chamar_google(...)                       # dict da resposta (generateContent)
    reportar('gemini-omni-1.2-flash', r.get('usageMetadata'), projeto='nome-do-projeto', quantidade=segundos)
    reportar_resumo('nome-do-projeto')           # (opcional) manda no WhatsApp o resumo do lote

O token fica em %USERPROFILE%\\.lumia-video-token (ou na variavel LUMIA_VIDEO_TOKEN). Nunca derruba o script: se falhar, so avisa.
Com usageMetadata o custo sai EXATO (tokens); sem ele usa segundos x preco do modelo. Veo: informe custo_usd ou ajuste o preco no painel.
"""
import json, os, urllib.request

URL = os.environ.get('LUMIA_URL', 'https://lumia-marketing.com').rstrip('/')


def _token():
    t = os.environ.get('LUMIA_VIDEO_TOKEN')
    if t:
        return t.strip()
    try:
        return open(os.path.join(os.path.expanduser('~'), '.lumia-video-token'), encoding='utf8').read().strip()
    except OSError:
        return ''


def _enviar(corpo):
    t = _token()
    if not t:
        print('[gasto] sem token (.lumia-video-token): gasto NAO reportado')
        return None
    try:
        req = urllib.request.Request(f'{URL}/api/saldo-videos/uso', data=json.dumps(corpo).encode(), headers={'Content-Type': 'application/json', 'x-uso-token': t})
        return json.load(urllib.request.urlopen(req, timeout=15))
    except Exception as e:  # nunca atrapalha a geracao
        print('[gasto] nao consegui reportar:', str(e)[:120])
        return None


def reportar(modelo, usage_metadata=None, projeto='', quantidade=0, custo_usd=None, descricao=''):
    corpo = {'modelo': modelo, 'quantidade': quantidade, 'projeto': projeto, 'descricao': descricao}
    if usage_metadata:
        corpo['usageMetadata'] = usage_metadata
    if custo_usd is not None:
        corpo['custoUsd'] = custo_usd
    r = _enviar(corpo)
    if r:
        print(f"[gasto] R$ {r.get('custoBrl', 0):.2f} descontados; saldo ~R$ {r.get('saldoBrl') if r.get('saldoBrl') is not None else '?'}")
    return r


def reportar_resumo(projeto):
    return _enviar({'resumo': True, 'projeto': projeto})
