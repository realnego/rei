# Abre a gola das camisetas, regatas e camisas de time: a parte de dentro da gola (atrás do pescoço)
# vira transparente, pra o pescoço do corpo aparecer por dentro, como numa roupa vestida.
# Acha o lado de dentro por cor a partir do meio da gola, limitado pelos contornos escuros.
# Uso: python3 tools/kit-personagens/abrir-gola.py [ids...]   (sem ids: todas as peças de cima)
# Grava a original em assets/characters/references/sem-gola-aberta/ antes de mudar (uma vez só).
import sys, os, json, shutil
from PIL import Image
import numpy as np
from collections import deque

R = 'assets/characters'
M = json.load(open(f'{R}/metadata/pecas.json'))
alvo = set(sys.argv[1:])
os.makedirs(f'{R}/references/sem-gola-aberta', exist_ok=True)

def gola(a):
    """Máscara do lado de dentro da gola (ou None), na peça a (RGBA)."""
    H, W = a.shape[:2]; cx = W // 2; rgb = a[..., :3].astype(int); al = a[..., 3]
    lum = rgb @ np.array([0.3, 0.59, 0.11])
    tecido = np.median(rgb[int(H * .4):int(H * .5), cx - 3:cx + 4].reshape(-1, 3), axis=0)
    # desce pela coluna do meio: contorno de trás (escuro), depois o lado de dentro
    y = 0
    while y < H * .2 and al[y, cx] < 200: y += 1
    while y < H * .2 and lum[y, cx] < 60: y += 1
    if y >= H * .2: return None
    # pula a borda clara da gola de trás: a semente é a primeira cor bem diferente do tecido
    while y < H * .2 and (np.abs(rgb[y, cx] - tecido).sum() < 60 or lum[y, cx] < 45): y += 1
    if y >= H * .2: return None                                  # sem diferença: gola fechada
    semente = rgb[y, cx]
    lim = int(H * .25); m = np.zeros((H, W), bool); q = deque([(y, cx)]); m[y, cx] = True
    while q:
        yy, xx = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            u, v = yy + dy, xx + dx
            if 0 <= u < lim and 0 <= v < W and not m[u, v] and al[u, v] > 200 and lum[u, v] > 45 and np.abs(rgb[u, v] - tecido).sum() > 45 and abs(lum[u, v] - lum[y, cx]) < 115:
                m[u, v] = True; q.append((u, v))
    xs = np.nonzero(m.any(0))[0]
    if not len(xs) or xs.min() < W * .15 or xs.max() > W * .85 or m.sum() < 30: return None  # vazou pro ombro: desiste
    # o buraco inteiro: em cada coluna, do alto da peça até o ponto mais baixo do lado de dentro
    # (a borda de trás da gola fica atrás do pescoço), e em cada linha sem furos no meio
    for x in xs:
        ys = np.nonzero(m[:, x])[0]
        m[:ys.max() + 1, x] = True
    for yy in np.nonzero(m.any(1))[0]:
        xx = np.nonzero(m[yy])[0]; m[yy, xx.min():xx.max() + 1] = True
    return m

feitas, puladas = [], []
for p in M['pecas']:
    if p['categoria'] not in ('camiseta', 'camisa_time', 'regata'): continue
    if alvo and p['id'] not in alvo: continue
    arq = f"{R}/{p['arquivo']}"; orig = f"{R}/references/sem-gola-aberta/{p['id']}.png"
    if not os.path.exists(orig): shutil.copyfile(arq, orig)
    a = np.array(Image.open(orig).convert('RGBA'))
    m = gola(a)
    if m is None: puladas.append(p['id']); shutil.copyfile(orig, arq); continue
    # uma borda de 1px de transição pra não ficar serrilhado
    a[m, 3] = 0
    Image.fromarray(a).save(arq); p['gola_aberta'] = True; feitas.append(p['id'])
json.dump(M, open(f'{R}/metadata/pecas.json', 'w'), ensure_ascii=False, indent=1)
print('golas abertas:', len(feitas), '· mantidas (sem gola de dentro visível ou não achou):', len(puladas))
print('mantidas:', ' '.join(puladas))
