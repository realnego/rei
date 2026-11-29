# Organiza o kit de personagens (folhas do ChatGPT, nov/2026) em assets/characters/ e escreve os
# metadados. Uso: python3 tools/kit-personagens/organizar.py <pasta com pecas/ corpos/ originais/>
# As peças já vêm recortadas por recortar-kit2.py (uma pasta por folha) e os corpos por limpar-corpo.py.
import sys, json, os, shutil, re, hashlib
from PIL import Image
src = sys.argv[1]; R = 'assets/characters'
FOLHA = {'biblioteca': 'bib', 'grade': 'grd', 'guardaroupa': 'gdr', 'sprites': 'spr'}
ORIG = {'biblioteca': 'Biblioteca Pixel Art de Moda Urbana.png', 'grade': 'Grade de Roupas Pixel Art em Transparência.png',
        'guardaroupa': 'Guarda-Roupa Streetwear em Pixel Art.png', 'sprites': 'Sprite de Roupas Streetwear em Pixel Art.png'}
def cat(folha, l, c):
  """(categoria, pasta) de cada peça, pela linha e coluna na folha (conferido a olho)."""
  if folha == 'biblioteca':
    if l == 1: return ('camiseta' if c <= 7 else 'camisa_time' if c <= 12 else 'regata', 'clothing/tops')
    if l == 2: return ('moletom' if c <= 5 else 'jaqueta', 'clothing/outerwear')
    if l == 3: return ('calca', 'clothing/bottoms')
    if l == 4: return ('bermuda', 'clothing/bottoms')
    if l == 5: return ('tenis', 'clothing/shoes')
    if l == 6: return ('tenis' if c <= 5 else 'chinelo', 'clothing/shoes')
    if l == 7: return (('bone' if c <= 8 else 'bucket' if c <= 10 else 'touca' if c <= 13 else 'balaclava' if c == 14 else 'durag' if c <= 17 else 'bandana'), 'accessories/head')
    if l == 8: return ('cabelo', 'hair')
    if l == 9: return ('oculos' if c <= 6 else 'bolsa' if c <= 13 else 'mochila', 'accessories/face' if c <= 6 else 'accessories/bags')
    if l == 10:
      if c <= 13: return ('corrente', 'accessories/neck')
      if c <= 17: return ('relogio', 'accessories/wrist')
      if c <= 21: return ('anel', 'accessories/hands')
      if c <= 34: return ('brinco', 'accessories/ears')
      if c <= 39: return ('luva', 'accessories/hands')
      return ('meia', 'clothing/shoes')
  if folha == 'grade':
    return {1: 'camiseta', 2: 'camiseta', 3: 'regata', 4: 'moletom', 5: 'jaqueta', 6: 'jaqueta', 7: 'camisa_time', 8: 'camisa_time'}[l], \
           {1: 'clothing/tops', 2: 'clothing/tops', 3: 'clothing/tops', 4: 'clothing/outerwear', 5: 'clothing/outerwear', 6: 'clothing/outerwear', 7: 'clothing/tops', 8: 'clothing/tops'}[l]
  if folha == 'guardaroupa':
    if l in (1, 3): return ('camiseta', 'clothing/tops')
    if l == 2: return ('regata', 'clothing/tops')
    if l == 4: return ('moletom' if c <= 5 else 'jaqueta', 'clothing/outerwear')
    if l == 5: return ('bermuda', 'clothing/bottoms')
    if l == 6: return ('calca', 'clothing/bottoms')
    if l == 7: return (('bone' if c <= 6 else 'touca' if c <= 8 else 'bucket') if c <= 11 else 'corrente', 'accessories/head' if c <= 11 else 'accessories/neck')
  if folha == 'sprites':
    if l == 1: return ('camiseta', 'clothing/tops')
    if l in (2, 3): return ('regata' if c <= 5 else 'camiseta', 'clothing/tops')
    if l == 4: return ('bermuda', 'clothing/bottoms')
    if l == 5: return ('calca' if c <= 6 else 'moletom' if c <= 12 else 'jaqueta', 'clothing/bottoms' if c <= 6 else 'clothing/outerwear')
    if l == 6: return ('bone' if c <= 9 else 'bucket' if c <= 12 else 'touca', 'accessories/head')
    if l == 7: return ('corrente', 'accessories/neck')
  raise ValueError((folha, l, c))
# status de encaixe por categoria, do teste visual de 29/11/2026 (production/qa/evidence/kit-encaixe-*.png)
STATUS = {'regata': 'ok', 'bermuda': 'ok', 'calca': 'ok', 'corrente': 'ok', 'cabelo': 'ok', 'oculos': 'ok', 'bone': 'ok',
          'touca': 'ok', 'bucket': 'ok', 'moletom': 'ajuste', 'jaqueta': 'ajuste', 'camiseta': 'ajuste', 'camisa_time': 'ajuste',
          'durag': 'ajuste', 'bandana': 'ajuste', 'balaclava': 'ajuste', 'relogio': 'ajuste', 'brinco': 'ajuste', 'anel': 'incompativel',
          'luva': 'incompativel', 'meia': 'incompativel', 'tenis': 'incompativel', 'chinelo': 'incompativel', 'bolsa': 'incompativel', 'mochila': 'incompativel'}
NOTA = {'camiseta': 'Desenhada estendida (foto de loja): fica curta e com as mangas abertas; serve bem de ícone.',
        'camisa_time': 'Desenhada estendida: fica curta e com as mangas abertas; serve bem de ícone.',
        'moletom': 'Mangas estendidas: o braço do corpo aparece do lado da manga.', 'jaqueta': 'Mangas estendidas: o braço do corpo aparece do lado da manga.',
        'tenis': 'Desenhado de perfil: os dois pés apontam pro mesmo lado. Precisa de versão de frente.',
        'chinelo': 'Desenhado de lado/de cima: precisa de versão de frente.', 'meia': 'Ícone solto: precisa de versão vestida na perna.',
        'luva': 'Ícone solto: precisa de versão nas mãos do gabarito.', 'anel': 'Pequeno demais pra aparecer no corpo: fica só como item.',
        'bolsa': 'Ícone de frente: precisa de versão transversal no corpo (alça cruzando o peito).',
        'mochila': 'Vista de frente cobre o corpo: precisa de versão de costas/alças.',
        'relogio': 'Ícone de frente: no pulso fica pequeno; posição a conferir no Laboratório.', 'brinco': 'Posição a conferir no Laboratório.'}
pecas = []
for folha, pref in FOLHA.items():
  for r in json.load(open(f'{src}/pecas/{folha}/{folha}.json')):
    c, pasta = cat(folha, r['linha'], r['col'])
    pid = f"{pref}-{r['linha']:02d}-{r['col']:02d}"
    os.makedirs(f'{R}/{pasta}', exist_ok=True)
    destino = f'{R}/{pasta}/{pid}.png'
    shutil.copyfile(f"{src}/pecas/{folha}/{r['id']}.png", destino)
    w, h = Image.open(destino).size
    pecas.append({'id': pid, 'categoria': c, 'arquivo': destino.split(R + '/')[1], 'largura': w, 'altura': h,
                  'origem': {'folha': ORIG[folha], 'linha': r['linha'], 'coluna': r['col'], 'caixa': r['box']},
                  'corpos': ['masc_adulto', 'fem_adulto'], 'idades': ['adulto_jovem', 'adulto', 'meia_idade'],
                  'status': STATUS[c], **({'nota': NOTA[c]} if c in NOTA else {})})
os.makedirs(f'{R}/bodies', exist_ok=True)
for n in ('masc_adulto', 'fem_adulto'): shutil.copyfile(f'{src}/corpos/{n}.png', f'{R}/bodies/{n}.png')
os.makedirs(f'{R}/references/originals', exist_ok=True)
for f in sorted(os.listdir(f'{src}/originais')):
  limpo = re.sub(r'#U00e[a-f0-9]', lambda m: {'#U00ea': 'e', '#U00e7': 'c', '#U00e3': 'a'}.get(m.group(0), ''), f)
  shutil.copyfile(f'{src}/originais/{f}', f'{R}/references/originals/{limpo}')
os.makedirs(f'{R}/metadata', exist_ok=True)
json.dump({'versao': 1, 'pecas': pecas}, open(f'{R}/metadata/pecas.json', 'w'), ensure_ascii=False, indent=1)
from collections import Counter
print(len(pecas), dict(Counter(p['categoria'] for p in pecas)))
print(dict(Counter(p['status'] for p in pecas)))
