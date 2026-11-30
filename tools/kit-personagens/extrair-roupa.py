# Extrai uma roupa de uma imagem do corpo-base VESTIDO (o ChatGPT veste o corpo do kit com uma peça):
# alinha a imagem ao corpo-base, compara pixel a pixel e fica só com o que mudou (a roupa), na tela
# padrão 1024×1536 — o formato que o motor encaixa 1:1 ("tela": true em pecas.json).
# Uso: python3 tools/kit-personagens/extrair-roupa.py <vestido.png> <masc_adulto|fem_adulto> <saida.png> [--previa previa.png]
import sys, json
from PIL import Image, ImageFilter
import numpy as np
from collections import deque

R = 'assets/characters'; TELA = (1024, 1536); CHAO, CENTRO = 1440, 512

def corpo_na_tela(cid):
    c = json.load(open(f'{R}/metadata/corpos.json'))['corpos'][cid]
    t = Image.new('RGBA', TELA, (0, 0, 0, 0)); t.alpha_composite(Image.open(f"{R}/{c['arquivo']}").convert('RGBA'), (CENTRO - c['ancoras']['centro_x'], CHAO - c['altura']))
    A = {k: (v + CHAO - c['altura'] if k != 'centro_x' else v + CENTRO - c['ancoras']['centro_x']) for k, v in c['ancoras'].items()}
    return t, A

def sem_fundo(im):
    """Se a imagem não tem transparência de verdade, apaga o fundo liso ligado às bordas."""
    a = np.array(im.convert('RGBA')); al = a[..., 3]
    if (al < 10).mean() > 0.2: return a, None
    rgb = a[..., :3].astype(int); H, W = al.shape
    borda = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]]); cor = np.median(borda, axis=0)
    perto = np.abs(rgb - cor).sum(-1) < 40; fundo = np.zeros((H, W), bool); q = deque()
    for y in range(H):
        for x in (0, W - 1):
            if perto[y, x] and not fundo[y, x]: fundo[y, x] = True; q.append((y, x))
    for x in range(W):
        for y in (0, H - 1):
            if perto[y, x] and not fundo[y, x]: fundo[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            u, v = y + dy, x + dx
            if 0 <= u < H and 0 <= v < W and perto[u, v] and not fundo[u, v]: fundo[u, v] = True; q.append((u, v))
    a[fundo, 3] = 0; return a, cor

def alinhar(vest, base, A):
    """Acha escala e deslocamento que põem o rosto da imagem vestida em cima do rosto do corpo-base."""
    if vest.shape[:2] != (TELA[1], TELA[0]):
        im = Image.fromarray(vest); k = min(TELA[0] / im.width, TELA[1] / im.height)
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        t = Image.new('RGBA', TELA, (0, 0, 0, 0)); t.alpha_composite(im, ((TELA[0] - im.width) // 2, (TELA[1] - im.height) // 2)); vest = np.array(t)
    y0, y1 = A['olhos'] - 20, A['queixo']; x0, x1 = A['centro_x'] - 60, A['centro_x'] + 60
    ref = base[y0:y1, x0:x1, :3].astype(float)
    melhor = (1e18, 1.0, 0, 0); img = Image.fromarray(vest)
    def busca(ks, dys, dxs):
      nonlocal melhor
      for k in ks:
        esc = np.array(img.resize((round(TELA[0] * k), round(TELA[1] * k)), Image.BILINEAR)).astype(float)
        for dy in dys:
            for dx in dxs:
                # posição na imagem escalada que cai em (y0, x0) da base
                yy, xx = round(y0 - (TELA[1] / 2 - TELA[1] * k / 2 + dy)), round(x0 - (TELA[0] / 2 - TELA[0] * k / 2 + dx))
                if yy < 0 or xx < 0 or yy + (y1 - y0) > esc.shape[0] or xx + (x1 - x0) > esc.shape[1]: continue
                d = ((esc[yy:yy + y1 - y0, xx:xx + x1 - x0, :3] - ref) ** 2).mean()
                if d < melhor[0]: melhor = (d, k, dy, dx)
    busca(np.arange(0.92, 1.081, 0.01), range(-40, 41, 4), range(-40, 41, 4))          # grosso
    _, k0, dy0, dx0 = melhor
    busca(np.arange(k0 - 0.01, k0 + 0.0101, 0.0025), range(dy0 - 5, dy0 + 6), range(dx0 - 5, dx0 + 6))   # fino
    _, k, dy, dx = melhor
    esc = img.resize((round(TELA[0] * k), round(TELA[1] * k)), Image.LANCZOS)
    t = Image.new('RGBA', TELA, (0, 0, 0, 0))
    t.alpha_composite(esc, (round(TELA[0] / 2 - TELA[0] * k / 2 + dx), round(TELA[1] / 2 - TELA[1] * k / 2 + dy)))
    return np.array(t), (round(float(k), 3), dy, dx), melhor[0]

def tapar(m):
    """Enche os buracos fechados de uma máscara (o que não alcança a borda por fora dela)."""
    H, W = m.shape; fora = np.zeros_like(m); q = deque()
    for y in range(H):
        for x in (0, W - 1):
            if not m[y, x]: fora[y, x] = True; q.append((y, x))
    for x in range(W):
        for y in (0, H - 1):
            if not m[y, x] and not fora[y, x]: fora[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            u, v = y + dy, x + dx
            if 0 <= u < H and 0 <= v < W and not m[u, v] and not fora[u, v]: fora[u, v] = True; q.append((u, v))
    return ~fora

def roupa(vest, base, cor_fundo=None):
    """O que mudou em relação ao corpo-base: pixels de cor diferente, ou que eram fundo e agora têm algo."""
    vo, bo = vest[..., 3] > 128, base[..., 3] > 128
    if cor_fundo is not None:   # bolsões do fundo presos entre braço e corpo não são roupa
        vo &= ~(~bo & (np.abs(vest[..., :3].astype(int) - np.array(cor_fundo)).sum(-1) < 40))
    dif = np.abs(vest[..., :3].astype(int) - base[..., :3].astype(int)).sum(-1)
    m = vo & (~bo | (dif > 70))
    im = Image.fromarray((m * 255).astype(np.uint8))
    im = im.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))   # fecha furos pequenos (dobras parecidas com a pele)
    im = im.filter(ImageFilter.MinFilter(7)).filter(ImageFilter.MaxFilter(7))   # tira linhas finas (contorno desalinhado)
    m = np.array(im) > 128
    # fica com os pedaços grandes
    H, W = m.shape; lab = np.zeros((H, W), np.int32); n = 0; tam = {}
    for y0, x0 in zip(*np.nonzero(m)):
        if lab[y0, x0]: continue
        n += 1; q = deque([(y0, x0)]); lab[y0, x0] = n; c = 0
        while q:
            y, x = q.popleft(); c += 1
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                u, v = y + dy, x + dx
                if 0 <= u < H and 0 <= v < W and m[u, v] and not lab[u, v]: lab[u, v] = n; q.append((u, v))
        tam[n] = c
    grandes = [k for k, c in tam.items() if c >= 1500]   # tênis, boné e corrente são pequenos: tamanho fixo, não proporção
    m = tapar(np.isin(lab, grandes)) & vo      # roupa da mesma cor da roupa de baixo: enche o buraco
    out = np.zeros_like(vest); out[m] = vest[m]; out[..., 3] = np.where(m, 255, 0)
    return out

if __name__ == '__main__':
    vest_arq, cid, saida = sys.argv[1:4]
    base_im, A = corpo_na_tela(cid); base = np.array(base_im)
    vest, cor_fundo = sem_fundo(Image.open(vest_arq))
    vest, (k, dy, dx), erro = alinhar(vest, base, A)
    r = roupa(vest, base, cor_fundo)
    Image.fromarray(r).save(saida)
    print(f'alinhado: escala {k}, deslocamento x {dx} y {dy}, erro no rosto {erro:.0f}; roupa: {int((r[..., 3] > 0).sum())} px')
    if '--previa' in sys.argv:
        p = sys.argv[sys.argv.index('--previa') + 1]
        fundo = Image.new('RGBA', (TELA[0] * 2, TELA[1]), (40, 46, 58, 255)); fundo.alpha_composite(Image.fromarray(r)); m = base_im.copy(); m.alpha_composite(Image.fromarray(r)); fundo.alpha_composite(m, (TELA[0], 0)); fundo.save(p)
