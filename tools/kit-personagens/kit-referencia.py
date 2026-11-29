# Monta o kit de referência técnica pra quem desenha as peças (ChatGPT): corpos-base na tela padrão,
# gabaritos com as linhas, máscaras das regiões do corpo, exemplos de camadas posicionadas e dados.
# Uso: python3 tools/kit-personagens/kit-referencia.py <posicoes.json> <pasta de saída>
#   posicoes.json vem de tools/kit-personagens/posicoes.cjs (o próprio motor do jogo calcula).
import sys, json, os
from PIL import Image, ImageDraw, ImageFont
import numpy as np

POS, SAIDA = sys.argv[1], sys.argv[2]
R = 'assets/characters'
TELA = (1024, 1536)          # tela padrão de cada camada
CHAO, CENTRO = 1440, 512     # linha do chão (sola) e centro do corpo na tela
FONTE = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f = lambda n: ImageFont.truetype(FONTE, n) if os.path.exists(FONTE) else ImageFont.load_default()
NOMES = {'masc_adulto': 'masculino adulto', 'fem_adulto': 'feminino adulto'}
posicoes = json.load(open(POS))
corpos = json.load(open(f'{R}/metadata/corpos.json'))['corpos']

def pasta(*p):
    d = os.path.join(SAIDA, *p); os.makedirs(d, exist_ok=True); return d

def deslocamento(c):
    return CENTRO - c['ancoras']['centro_x'], CHAO - c['altura']

def corpo_na_tela(cid):
    c = corpos[cid]; ox, oy = deslocamento(c)
    t = Image.new('RGBA', TELA, (0, 0, 0, 0)); t.alpha_composite(Image.open(f"{R}/{c['arquivo']}").convert('RGBA'), (ox, oy))
    return t

def ancoras_tela(cid):
    c = corpos[cid]; ox, oy = deslocamento(c)
    a = {k: (v + oy if k != 'centro_x' else v + ox) for k, v in c['ancoras'].items()}
    return a

def regioes(cid):
    """Máscaras (bool, na tela) de cada região do corpo: separa braços, mãos, tronco e pernas por linha."""
    corpo = np.array(corpo_na_tela(cid))[..., 3] > 0; A = ancoras_tela(cid); H, W = corpo.shape
    segs = lambda y: [(p[0], p[-1]) for p in np.split(np.nonzero(corpo[y])[0], np.where(np.diff(np.nonzero(corpo[y])[0]) > 1)[0] + 1)] if corpo[y].any() else []
    braco = np.zeros_like(corpo); centro = np.zeros_like(corpo)
    # limites do tronco na axila: primeira linha abaixo dos ombros em que o braço se separa
    axila = next(y for y in range(A['ombros'], A['cos']) if len(segs(y)) >= 3)
    t0, t1 = sorted(segs(axila), key=lambda s: abs((s[0] + s[1]) / 2 - A['centro_x']))[0]
    for y in range(A['ombros'], A['tornozelos']):
        ss = segs(y)
        if not ss: continue
        if len(ss) == 1 and y < axila:          # ombro: divide pela largura do tronco na axila
            a0, a1 = ss[0]; centro[y, t0:t1 + 1] = True; braco[y, a0:t0] = True; braco[y, t1 + 1:a1 + 1] = True; continue
        lados = [s for s in ss if s[1] < t0 - 4 or s[0] > t1 + 4] if y < A['virilha'] + 120 else []
        for s in ss:
            (braco if s in lados else centro)[y, s[0]:s[1] + 1] = True
    linhas = np.arange(H)[:, None]
    entre = lambda a, b: (linhas >= A[a]) & (linhas < A[b])
    maos = braco & (linhas >= A['pulsos'] - 6)
    braco_sem_mao = braco & ~maos
    r = {
        'cabeca_topo': corpo & (linhas < A['olhos']),
        'cabeca': corpo & (linhas < A['queixo']),
        'pescoco': corpo & entre('queixo', 'ombros') & ~braco,
        'tronco': centro & entre('ombros', 'cos') | (corpo & entre('pescoco', 'ombros') & ~braco),
        'bracos_curto': braco_sem_mao & (linhas < A['ombros'] + 0.42 * (A['pulsos'] - A['ombros'])),
        'bracos_longo': braco_sem_mao,
        'maos': maos,
        'quadril_short': centro & entre('cos', 'roupa_baixo_fim'),
        'pernas': centro & entre('cos', 'tornozelos'),
        'pes': corpo & (linhas >= A['tornozelos']),
    }
    return r

# ordem de pintura da visão geral: a de baixo primeiro (pernas antes do short, braço longo antes do curto)
COR = {'cabeca_topo': (255, 80, 200), 'pescoco': (255, 200, 60), 'tronco': (60, 140, 255), 'bracos_longo': (120, 230, 255), 'bracos_curto': (0, 190, 190),
       'maos': (255, 140, 0), 'pernas': (255, 90, 90), 'quadril_short': (170, 80, 255), 'pes': (60, 220, 120)}
COBRE = {'cabeca_topo': 'boné, touca, bucket, durag, bandana; cabelo cobre daqui pra cima',
         'pescoco': 'gola de camiseta/moletom; correntes ficam em cima',
         'tronco': 'camiseta, regata, camisa de time, moletom, jaqueta (até o cós)',
         'bracos_curto': 'manga curta de camiseta e camisa de time', 'bracos_longo': 'manga comprida de moletom e jaqueta (até o pulso)',
         'maos': 'só luva (relógio fica no pulso)', 'quadril_short': 'bermuda, short e saia (no mínimo)',
         'pernas': 'calça (do cós ao tornozelo)', 'pes': 'tênis, chinelo, bota, meia'}

for cid in corpos:
    nome = NOMES.get(cid, cid); A = ancoras_tela(cid); c = corpos[cid]; ox, oy = deslocamento(c)
    base = corpo_na_tela(cid)
    base.save(os.path.join(pasta('01-corpos-base'), f'corpo_{cid}.png'))
    # gabarito com as linhas
    g = Image.new('RGBA', TELA, (238, 238, 232, 255)); g.alpha_composite(base); d = ImageDraw.Draw(g)
    ultimo = -99   # rótulos nunca se encostam: cada um desce até ter espaço, com um traço até a linha
    for k, y in sorted(A.items(), key=lambda kv: kv[1]):
        if k == 'centro_x': continue
        principal = k in ('ombros', 'peito', 'cintura', 'cos', 'quadril', 'joelhos', 'tornozelos', 'pes')
        d.line([(40, y), (TELA[0] - 290, y)], fill=(220, 0, 120) if principal else (90, 90, 200), width=3 if principal else 1)
        ty = max(y - 12, ultimo + 22); ultimo = ty
        d.line([(TELA[0] - 290, y), (TELA[0] - 262, ty + 11)], fill=(150, 150, 150), width=1)
        d.text((TELA[0] - 258, ty), f'{k}  y={y}', fill=(150, 0, 90) if principal else (60, 60, 150), font=f(19 if principal else 15))
    d.line([(A['centro_x'], 70), (A['centro_x'], TELA[1] - 40)], fill=(220, 0, 120), width=2)
    d.text((A['centro_x'] + 8, TELA[1] - 70), f"centro x={A['centro_x']}", fill=(150, 0, 90), font=f(18))
    d.rectangle([ox, oy, ox + c['largura'] - 1, oy + c['altura'] - 1], outline=(0, 150, 0), width=2)
    d.text((ox, oy + c['altura'] + 8), f"corpo {c['largura']}×{c['altura']} px, canto em x={ox}, y={oy}", fill=(0, 110, 0), font=f(18))
    d.text((40, 24), f'GABARITO {nome.upper()} — tela {TELA[0]}×{TELA[1]}', fill=(30, 30, 30), font=f(26))
    g.save(os.path.join(pasta('02-gabaritos'), f'gabarito_{cid}.png'))
    # máscaras
    rg = regioes(cid); pm = pasta('03-mascaras', cid)
    geral = Image.new('RGBA', TELA, (30, 32, 38, 255)); gm = np.array(geral)
    b = np.array(base); gm[b[..., 3] > 0, :3] = (b[b[..., 3] > 0, :3] * 0.35).astype(np.uint8)
    for k, m in rg.items():
        Image.fromarray(np.where(m[..., None], np.array([255, 255, 255, 255], np.uint8), np.array([0, 0, 0, 0], np.uint8))).save(os.path.join(pm, f'mascara_{k}.png'))
    for k in COR:   # pinta na ordem de COR (a de baixo primeiro)
        m = rg[k]
        gm[m, :3] = (b[m, :3] * 0.25 + np.array(COR[k]) * 0.75).astype(np.uint8)
    geral = Image.fromarray(gm); d = ImageDraw.Draw(geral); yl = 60
    d.text((40, 20), f'REGIÕES QUE A ROUPA COBRE — {nome}', fill=(240, 240, 240), font=f(24))
    for k in COR:
        d.rectangle([40, yl, 64, yl + 24], fill=COR[k]); d.text((74, yl), k, fill=(240, 240, 240), font=f(18)); d.text((74, yl + 22), COBRE[k], fill=(170, 170, 170), font=f(13)); yl += 56
    geral.save(os.path.join(pm, '00_visao_geral.png'))
    # exemplos: cada peça numa camada do tamanho da tela, na posição certa (calculada pelo motor)
    pe = pasta('04-exemplos', cid); montado = base.copy(); camadas = {}
    for l in posicoes[cid]['pecas']:
        im = Image.open(f"{R}/{l['arquivo']}").convert('RGBA'); L = l['lugar']
        w, h = max(1, round(L['w'])), max(1, round(L['h'])); im = im.resize((w, h), Image.LANCZOS)
        if L.get('espelho'): im = im.transpose(Image.FLIP_LEFT_RIGHT)
        cat = {'camiseta': 'camiseta', 'regata': 'camiseta', 'calca': 'calca', 'tenis': 'calcado'}[l['categoria']]
        cam = camadas.setdefault(cat, Image.new('RGBA', TELA, (0, 0, 0, 0)))
        cam.alpha_composite(im, (round(L['x'] + ox), round(L['y'] + oy)))
    ordem = ['calcado', 'calca', 'camiseta']
    for cat in ordem:
        camadas[cat].save(os.path.join(pe, f'camada_{cat}.png')); montado.alpha_composite(camadas[cat])
    fundo = Image.new('RGBA', TELA, (40, 46, 58, 255)); fundo.alpha_composite(montado); fundo.save(os.path.join(pe, 'exemplo_montado.png'))
    # prancha: corpo | camadas separadas | montado
    pr = Image.new('RGBA', (TELA[0] * 5 // 2, TELA[1] // 2 + 60), (40, 46, 58, 255)); dp = ImageDraw.Draw(pr)
    for i, (rot, im) in enumerate([('corpo-base', base), ('camada camiseta', camadas['camiseta']), ('camada calça', camadas['calca']), ('camada calçado', camadas['calcado']), ('tudo junto', montado)]):
        x = i * TELA[0] // 2; quad = Image.new('RGBA', TELA, (0, 0, 0, 0)); quad.alpha_composite(im)
        xad = Image.new('RGBA', TELA, (52, 58, 70, 255)); dd = ImageDraw.Draw(xad)
        for yy in range(0, TELA[1], 64):
            for xx in range(0, TELA[0], 64):
                if (xx // 64 + yy // 64) % 2: dd.rectangle([xx, yy, xx + 63, yy + 63], fill=(46, 52, 63, 255))
        xad.alpha_composite(quad); pr.alpha_composite(xad.resize((TELA[0] // 2, TELA[1] // 2), Image.LANCZOS), (x, 60)); dp.text((x + 16, 18), rot, fill=(240, 240, 240), font=f(22))
    pr.save(os.path.join(pe, '00_prancha.png'))
    # dados
    json.dump({'corpo': cid, 'tela': {'largura': TELA[0], 'altura': TELA[1]}, 'linha_do_chao_y': CHAO, 'centro_x': CENTRO,
               'caixa_do_corpo': {'x': ox, 'y': oy, 'largura': c['largura'], 'altura': c['altura']},
               'ancoras': A, 'medidas_px': c['medidas'],
               'regioes_bbox': {k: (lambda ys, xs: {'x': int(xs.min()), 'y': int(ys.min()), 'largura': int(xs.max() - xs.min() + 1), 'altura': int(ys.max() - ys.min() + 1)})(*np.nonzero(m)) for k, m in rg.items() if m.any()},
               'exemplo': [{'id': l['id'], 'categoria': l['categoria'], 'x': round(l['lugar']['x'] + ox), 'y': round(l['lugar']['y'] + oy), 'largura': round(l['lugar']['w']), 'altura': round(l['lugar']['h']), 'espelhado': bool(l['lugar'].get('espelho'))} for l in posicoes[cid]['pecas']]},
              open(os.path.join(pasta('05-dados'), f'ancoras_{cid}.json'), 'w'), ensure_ascii=False, indent=1)
    print(cid, 'ok', {k: int(m.sum()) for k, m in rg.items()})
